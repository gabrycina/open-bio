import { rng } from '../../engine/geometry'
// Where other receptor pairs stand around the focal one, in nanometres. Both the
// cell-scale and the molecular scene draw this list, so nothing jumps between them.
export interface Neighbour {
  x: number
  z: number
  yaw: number
  /** on the dendritic cell above, or on the T cell below */
  top: boolean
  /** true when the two cells face each other with matching receptors */
  pair: boolean
}
let cache: Neighbour[] | undefined
export function receptors() {
  if (cache) return cache
  const r = rng(77),
    out: Neighbour[] = []
  for (let k = 0; k < 6000 && out.length < 150; k++) {
    const x = (r() - 0.5) * 720,
      z = -(r() ** 1.2) * 300 - 9,
      pair = r() < 0.45
    if (Math.hypot(x - 3, z) < 26 || out.some((o) => Math.hypot(o.x - x, o.z - z) < 17)) continue
    const behind = x + z * 0.15 // seen past the focal complex in the closing view: keep that line clear
    if (z > -190 && behind > -17 && behind < 26) continue
    const yaw = r() * 6.28
    if (pair) out.push({ x, z, yaw, top: true, pair }, { x, z, yaw, top: false, pair })
    else out.push({ x, z, yaw, top: r() < 0.45, pair })
  }
  return (cache = out)
}
