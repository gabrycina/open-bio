// The whole flight is one camera path through one true-scale space. Nothing is
// compressed: 11 mm to 30 nm, in metres, as straight lines in log space that are then
// blurred in time, so position, speed and acceleration are all continuous.
import * as THREE from 'three'
import { V, smooth } from '../../engine/geometry'

export const SECONDS = 15,
  FOV = 32,
  TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
export const LOCK = { arrive: 9.05, flat: 9.95, bind: 12.98 } // T cell touches, contact is flat, receptor binds peptide

// second, view height in metres
const HEIGHT = [
  [-2, 12e-3],
  [0, 10.6e-3],
  [2.2, 7.9e-3],
  [3.3, 3.9e-3],
  [4.5, 2.0e-3],
  [6.0, 0.92e-3],
  [7.2, 92e-6],
  [8.9, 41e-6],
  [10.1, 12.5e-6],
  [11.25, 9e-6],
  [13.0, 35e-9],
  [13.6, 29e-9],
  [17, 26e-9],
]
// second, yaw, pitch (positive looks down)
const TURN = [
  [-2, -0.46, 0.2],
  [0, -0.36, 0.17],
  [4.5, -0.1, 0.05],
  [6.2, 0.02, 0.08],
  [8.2, 0.2, 0.13],
  [10.2, 0.16, -0.5],
  [11.3, 0.08, -0.46],
  [12.6, 0.02, -0.02],
  [15, -0.13, 0.015],
  [17, -0.2, 0.02],
]
// second, where the focal contact sits in the frame, in view heights from the centre
const PLACE = [
  [-2, -0.05, 0.15],
  [1.5, -0.05, 0.15],
  [4.5, 0, -0.2],
  [6.2, 0, -0.12],
  [7.6, 0.13, -0.2],
  [9, 0.12, -0.17],
  [10.3, 0, 0.09],
  [11.4, 0, 0.05],
  [12.4, 0, 0],
  [13.2, -0.1, 0.15],
  [17, -0.1, 0.18],
]

const lin = (K: number[][], c: number, t: number) => {
  let i = 0
  while (i < K.length - 2 && K[i + 1][0] < t) i++
  const [a, b] = [K[i], K[i + 1]],
    u = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])))
  return a[c] + (b[c] - a[c]) * u
}
const blur = (f: (t: number) => number, t: number, s: number) => {
  let a = 0,
    w = 0
  for (let k = -80; k <= 80; k++) {
    const g = Math.exp(-0.5 * (k / 25) ** 2)
    a += g * f(t + (k / 25) * s)
    w += g
  }
  return a / w
}
const LOGH = HEIGHT.map(([t, h]) => [t, Math.log(h)])

export function flight(t: number) {
  const H = Math.exp(blur((x: number) => lin(LOGH, 1, x), t, 0.34))
  const yaw = blur((x: number) => lin(TURN, 1, x), t, 0.5),
    pitch = blur((x: number) => lin(TURN, 2, x), t, 0.42)
  const sx = blur((x: number) => lin(PLACE, 1, x), t, 0.42),
    sy = blur((x: number) => lin(PLACE, 2, x), t, 0.42)
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, yaw, 0, 'YXZ'))
  return { H, q, sx, sy, shift: V(-sx, -sy, 0).applyQuaternion(q) } // look-at point = anchor + shift * H
}
// the swap to molecular detail, driven by magnification
export const molecular = (H: number) => smooth(Math.log(700e-9), Math.log(125e-9), Math.log(H))
