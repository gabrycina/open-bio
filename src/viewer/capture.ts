// Dev-only page behind `npm run shots`: draws exact moments of one scene with no
// interface. Open /capture.html?scene=<slug>&at=0.5 to look at one yourself.
import SceneWorker from './worker?worker'
import type { Command, Update } from './messages'

const q = new URLSearchParams(location.search),
  canvas = document.body.appendChild(document.createElement('canvas')),
  worker = new SceneWorker(),
  offscreen = canvas.transferControlToOffscreen()
const send = (c: Command, transfer: Transferable[] = []) => worker.postMessage(c, transfer)

let done: ((u: Update) => void) | undefined
worker.onmessage = ({ data }: MessageEvent<Update>) => {
  if (data.type === 'failed') document.body.dataset.failed = data.message
  if (data.type === 'frame') {
    document.body.dataset.ready = '1'
    done?.(data)
  }
}
send(
  {
    type: 'open',
    slug: q.get('scene') ?? '',
    canvas: offscreen,
    width: innerWidth,
    height: innerHeight,
    ratio: Number(q.get('ratio') ?? 1),
    quality: Number(q.get('quality') ?? 1),
    still: true,
    start: Number(q.get('at') ?? 0),
  },
  [offscreen],
)

declare global {
  interface Window {
    drawAt(progress: number): Promise<Update>
  }
}
window.drawAt = (progress) =>
  new Promise((resolve) => {
    done = (u) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(u)))
    send({ type: 'jump', progress })
  })
