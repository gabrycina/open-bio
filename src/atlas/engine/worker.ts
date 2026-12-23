// The map draws in this worker, so the page stays responsive whatever is loading.
import * as THREE from 'three'
import { Atlas } from './atlas'
import type { Command, Size, Update } from './messages'

type Frame = Extract<Update, { type: 'frame' }>
const send = (u: Update) => postMessage(u)
let atlas: Atlas | undefined,
  size: Size,
  /** how much of the full sharpness is drawn, in each direction, while things move */
  share = 1,
  visible = true,
  running = false,
  shown: Frame | undefined,
  last = 0,
  slow = 0,
  settled = 0
const waiting: Command[] = []

function tick(now: number) {
  // the first frame can be stamped a moment before run() was called
  const ms = Math.max(0, now - last)
  last = now
  shown = { type: 'frame', ...atlas!.frame(Math.min(0.05, ms / 1000)), ms }
  send(shown)
  const place = atlas!.bound()
  if (place) send({ type: 'picked', place })
  // A map that nobody touches costs nothing.
  running = visible && !shown.rest
  if (!running) return
  requestAnimationFrame(tick)
  // a machine that cannot keep up gets fewer pixels while moving, never fewer frames
  if (++settled > 20 && ms < 250) {
    slow = ms > 21 ? slow + 1 : Math.max(0, slow - 0.4)
    if (slow > 10 && size.ratio * share > 0.6) {
      share *= 0.8
      slow = settled = 0
      atlas!.resize(size, share)
    }
  }
}
function run() {
  atlas?.wake()
  if (running || !visible || !atlas) return
  running = true
  settled = 0
  last = performance.now()
  requestAnimationFrame(tick)
}
function handle(c: Command) {
  if (c.type === 'visible') {
    visible = c.on
    run()
  } else if (!atlas) waiting.push(c)
  else if (c.type === 'point') {
    atlas.point(c.x, c.y)
    // a resting map stays at rest: only the page needs to know what is under the pointer
    if (running || !shown) return
    const now = atlas.report()
    if (now.over !== shown.over) send((shown = { ...shown, ...now }))
  } else {
    act(atlas, c)
    run()
  }
}
function act(atlas: Atlas, c: Command) {
  if (c.type === 'size') atlas.resize((size = c.size), share)
  else if (c.type === 'fly') c.quick ? atlas.jump(c) : atlas.fly(c)
  else if (c.type === 'orbit') atlas.orbit(c.x, c.y)
  else if (c.type === 'pan') atlas.pan(c.x, c.y)
  else if (c.type === 'zoom') atlas.zoom(c.amount, c.x, c.y, c.into)
  else if (c.type === 'back') atlas.back()
  else if (c.type === 'click') {
    const place = atlas.at(c.x, c.y)
    if (place) send({ type: 'picked', place })
  } else if (c.type === 'warm') atlas.warm(c.place)
  else if (c.type === 'play') atlas.play()
  else if (c.type === 'pause') atlas.pause()
  else if (c.type === 'story') atlas.tell(c.at)
  else if (c.type === 'pins') atlas.setPins(c.pins)
}
async function open(c: Extract<Command, { type: 'open' }>) {
  const renderer = new THREE.WebGLRenderer({
      canvas: c.canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
    }),
    a = new Atlas(renderer, c.calm, run)
  size = c.size
  // dense screens have pixels to spare
  share = size.ratio > 1.5 ? 0.75 : 1
  a.resize(size, share)
  await a.open(c.go)
  a.frame(0)
  atlas = a
  send({ type: 'ready' })
  waiting.splice(0).forEach(handle)
  run()
}
self.onmessage = ({ data }: MessageEvent<Command>) => {
  if (data.type === 'open') open(data).catch((e: Error) => send({ type: 'failed', message: e.message }))
  else handle(data)
}
