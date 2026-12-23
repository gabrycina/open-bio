// The outline of the cell, shared by its drawing and by the places that sit on its surface.
import { noise } from '../engine/geometry'

export const CELL = { radius: 8.6 }
export const NUCLEUS = { at: [0.9, -1.1, -0.2] as [number, number, number], radius: 3.15 }
/** Distance in micrometres from the centre to the membrane, along a unit direction. */
export const cellRadius = (x: number, y: number, z: number) =>
  7.7 * (1 + noise(x * 1.1, y * 1.1, z * 1.1) * 0.13 + noise(x * 3.2, y * 3.2, z * 3.2) * 0.035)

/** A spot on the membrane: where it is, and the turn that makes "up" point out of the cell. */
export function onSurface(x: number, y: number, z: number, lift = 0) {
  const l = Math.hypot(x, y, z),
    d = [x / l, y / l, z / l],
    r = cellRadius(d[0], d[1], d[2]) + lift
  // Euler angles (order XYZ) that carry +y onto d, keeping the view from the front
  const turn: [number, number, number] = [Math.atan2(d[2], d[1]), 0, -Math.asin(d[0])]
  return { at: d.map((v) => v * r) as [number, number, number], turn }
}
