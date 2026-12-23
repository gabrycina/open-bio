// Every scene builds and draws in this worker. The page stays responsive however heavy a
// scene is, and leaving a scene is instant: the page just ends the worker.
import * as THREE from 'three'
import { clamp } from '../engine/geometry'
import type { SceneContext, SceneRuntime } from '../engine/types'
import { Player } from './player'
import type { Command, Update } from './messages'

const runtimes = import.meta.glob<{ default: (ctx: SceneContext) => Promise<SceneRuntime> }>(
  '../scenes/*/runtime.ts',
)
const send = (u: Update) => postMessage(u)

let renderer: THREE.WebGLRenderer,
  runtime: SceneRuntime | undefined,
  player: Player,
  still = false,
  visible = true,
  size = { width: 1, height: 1, ratio: 1 },
  /** lowered when the graphics chip cannot keep up */
  scale = 1,
  time = 0,
  last = 0,
  slow = 0,
  frames = 0,
  running = false
const look = { yaw: 0, pitch: 0, toYaw: 0, toPitch: 0 }
const waiting: Command[] = []

function resize() {
  const w = Math.max(2, Math.round(size.width * size.ratio * scale)),
    h = Math.max(2, Math.round(size.height * size.ratio * scale))
  renderer.setSize(w, h, false)
  runtime!.resize(w, h)
  player?.measure(runtime!.heightAt)
}

/** Draws a few moments of the flight and waits for each, to pick a resolution this machine can
 * hold at 60 frames a second. Changing it later would show as a hitch. */
function pickScale() {
  const gl = renderer.getContext(),
    pixel = new Uint8Array(4)
  let worst = 0
  for (let i = 0; i <= 10; i++) {
    const t = performance.now()
    runtime!.render({ progress: i / 10, time: 0, yaw: 0, pitch: 0 })
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
    if (i) worst = Math.max(worst, performance.now() - t)
  }
  scale = clamp(Math.sqrt(12.5 / worst), 0.8 / size.ratio, 1)
  if (scale > 0.95) scale = 1
  else resize()
}

function draw(ms = 0) {
  const labels = runtime!.render({ progress: player.progress, time, yaw: look.yaw, pitch: look.pitch })
  send({
    type: 'frame',
    progress: player.progress,
    height: runtime!.heightAt(player.progress),
    playing: player.playing,
    labels,
    ms,
    ratio: size.ratio * scale,
  })
}

function tick(now: number) {
  if (!visible) {
    running = false
    return
  }
  requestAnimationFrame(tick)
  // the first frame can be stamped a moment before run() was called; time must never go back
  const ms = Math.max(0, now - last),
    dt = Math.min(ms / 1000, 0.05)
  last = now
  time += dt
  const before = player.progress
  player.step(dt)
  // flying on turns the camera back to its own line
  const back = Math.exp(-Math.abs(player.toZoom(player.progress) - player.toZoom(before)) * 14),
    ease = 1 - Math.exp(-dt * 13)
  look.toYaw *= back
  look.toPitch *= back
  look.yaw += (look.toYaw - look.yaw) * ease
  look.pitch += (look.toPitch - look.pitch) * ease
  draw(ms)

  if (++frames > 20 && ms < 250) {
    slow = ms > 21 ? slow + 1 : Math.max(0, slow - 0.3)
    if (slow > 12 && size.ratio * scale > 0.7) {
      scale *= 0.84
      slow = 0
      frames = 0
      resize()
    }
  }
}
function run() {
  if (running || still) return
  running = true
  last = performance.now()
  requestAnimationFrame(tick)
}

async function open(c: Extract<Command, { type: 'open' }>) {
  const load = runtimes[`../scenes/${c.slug}/runtime.ts`]
  if (!load) throw new Error(`There is no scene called ${c.slug}.`)
  still = c.still
  size = c
  renderer = new THREE.WebGLRenderer({
    canvas: c.canvas,
    antialias: false,
    alpha: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: c.still,
  })
  const scene = await load()
  runtime = await scene.default({
    renderer,
    quality: c.quality,
    report: (progress) => {
      send({ type: 'building', progress })
      return new Promise((r) => setTimeout(r))
    },
  })
  player = new Player(runtime.heightAt)
  resize()
  if (!still) pickScale()
  player.jump(c.start)
  send({ type: 'ready', heights: Array.from({ length: 201 }, (_, i) => runtime!.heightAt(i / 200)) })
  draw()
  waiting.splice(0).forEach(handle)
  run()
}

function handle(c: Command) {
  if (c.type === 'visible') {
    visible = c.on
    if (visible && runtime) run()
    return
  }
  if (!runtime) {
    if (c.type === 'resize') size = c
    else waiting.push(c)
    return
  }
  if (c.type === 'resize') {
    size = c
    resize()
  } else if (c.type === 'play') player.play()
  else if (c.type === 'pause') player.pause()
  else if (c.type === 'goTo') still ? player.jump(c.progress) : player.goTo(c.progress)
  else if (c.type === 'jump') player.jump(c.progress)
  else if (c.type === 'zoomBy') player.zoomBy(c.amount)
  else if (c.type === 'look') {
    look.toYaw += c.yaw
    look.toPitch = clamp(look.toPitch + c.pitch, -1.2, 1.2)
  }
  if (still) {
    time = 4 + player.progress * player.seconds
    if (c.type === 'zoomBy') for (let i = 0; i < 240; i++) player.step(1 / 60)
    look.yaw = look.toYaw
    look.pitch = look.toPitch
    draw()
  }
}

self.onmessage = ({ data }: MessageEvent<Command>) => {
  if (data.type === 'open') open(data).catch((e: Error) => send({ type: 'failed', message: e.message }))
  else handle(data)
}
