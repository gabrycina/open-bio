// A bare page for looking at the map without the interface. Development only.
// npm run look -- <view or place>[@story] ...
import MapWorker from './engine/worker?worker'
import type { Command, Goal, Update } from './engine/messages'

const canvas = document.body.appendChild(document.createElement('canvas')),
  worker = new MapWorker(),
  off = canvas.transferControlToOffscreen(),
  send = (c: Command, t: Transferable[] = []) => worker.postMessage(c, t),
  ratio = Number(new URLSearchParams(location.search).get('ratio') ?? 1)
let last: Extract<Update, { type: 'frame' }> | undefined,
  steady = 0
worker.onmessage = ({ data }: MessageEvent<Update>) => {
  if (data.type === 'failed') document.body.dataset.failed = data.message
  if (data.type === 'ready') document.body.dataset.ready = ''
  if (data.type === 'frame') {
    steady = !data.flying && data.loaded === 1 ? steady + 1 : 0
    last = data
  }
}
Object.assign(window, {
  send,
  frame: () => last,
  /** goes somewhere and waits until everything there has loaded and faded in */
  async show(goal: Goal) {
    send({ type: 'fly', quick: true, ...goal })
    steady = 0
    await new Promise((r) => setTimeout(r, 60))
    steady = 0
    while (steady < 40) await new Promise((r) => setTimeout(r, 16))
  },
})
send(
  {
    type: 'open',
    canvas: off,
    size: { width: innerWidth, height: innerHeight, ratio, left: 0, bottom: 0 },
    calm: false,
    detail: new URLSearchParams(location.search).has('detail'),
    go: { place: 'cell' },
  },
  [off],
)
