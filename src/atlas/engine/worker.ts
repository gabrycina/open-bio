// The map draws in this worker, so the page stays responsive whatever is loading.
import * as THREE from 'three'
import { Atlas } from './atlas'
import type { Command, Size, Update } from './messages'

const send = (u: Update) => postMessage(u)
let atlas: Atlas | undefined,
  size: Size,
  scale = 1,
  visible = true,
  running = false,
  last = 0,
  slow = 0,
  settled = 0
const waiting: Command[] = []

function tick(now: number) {
  if (!visible) {
    running = false
    return
  }
  requestAnimationFrame(tick)
  // the first frame can be stamped a moment before run() was called
  const ms = Math.max(0, now - last)
  last = now
  send({ type: 'frame', ...atlas!.frame(Math.min(0.05, ms / 1000)), ms })
  // a machine that cannot keep up gets fewer pixels, never fewer frames
  if (++settled > 40 && ms < 250) {
    slow = ms > 21 ? slow + 1 : Math.max(0, slow - 0.4)
    if (slow > 14 && size.ratio * scale > 0.75) {
      scale *= 0.85
      slow = settled = 0
      atlas!.resize(size, scale)
    }
  }
}
function run() {
  if (running) return
  running = true
  last = performance.now()
  requestAnimationFrame(tick)
}
function handle(c: Command) {
  if (c.type === 'visible') {
    visible = c.on
    if (visible && atlas) run()
  } else if (!atlas) waiting.push(c)
  else if (c.type === 'size') atlas.resize((size = c.size), scale)
  else if (c.type === 'fly') c.quick ? atlas.jump(c) : atlas.fly(c)
  else if (c.type === 'orbit') atlas.orbit(c.x, c.y)
  else if (c.type === 'pan') atlas.pan(c.x, c.y)
  else if (c.type === 'zoom') atlas.zoom(c.amount, c.x, c.y)
  else if (c.type === 'point') atlas.point(c.x, c.y)
  else if (c.type === 'click') {
    const place = atlas.at(c.x, c.y)
    if (place) send({ type: 'picked', place })
  } else if (c.type === 'warm') atlas.warm(c.place)
  else if (c.type === 'style') atlas.setDetail(c.detail)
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
    a = new Atlas(renderer, c.calm, c.detail)
  size = c.size
  a.resize(size, scale)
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
