// Where everything is, in metres. JavaScript numbers carry 16 digits, enough to place an
// atom correctly inside a whole body, so one set of coordinates covers the entire map.
import * as THREE from 'three'
import type { Quaternion, Vector3 } from 'three'
import { V, clamp } from '../../engine/geometry'
import { places } from '../places'
import type { Place, Shot } from '../types'

export const FOV = 32
export const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))

export interface Spot {
  place: Place
  /** centre in metres */
  p: Vector3
  q: Quaternion
  /** radius in metres */
  r: number
  depth: number
}
export const spots = new Map<string, Spot>()
for (const place of places) {
  const up = place.in ? spots.get(place.in) : undefined
  if (place.in && !up) throw new Error(`${place.id} comes before the place it sits in, ${place.in}.`)
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(place.turn ?? [0, 0, 0]))),
    p = V(...place.at)
  if (up) {
    p.multiplyScalar(up.place.unit).applyQuaternion(up.q).add(up.p)
    q.premultiply(up.q)
  }
  spots.set(place.id, { place, p, q, r: place.radius * place.unit, depth: up ? up.depth + 1 : 0 })
}
export const spotOf = (id: string) => {
  const s = spots.get(id)
  if (!s) throw new Error(`There is no place called ${id}.`)
  return s
}
/** A point given in a place's own units, in metres. */
export const pointIn = ({ place, p, q }: Spot, at: readonly number[]) =>
  V(at[0], at[1], at[2]).multiplyScalar(place.unit).applyQuaternion(q).add(p)

/** The camera looks at c from the direction q, with a frame h metres high. */
export interface Camera {
  /** see Shot.wide */
  wide?: number
  c: Vector3
  h: number
  q: Quaternion
}
export function cameraFor(id: string, shot: Shot = {}): Camera {
  const s = spotOf(id),
    own = s.place.shot ?? {},
    { height, at, yaw, pitch, wide } = { ...own, ...shot }
  return {
    wide: wide ?? 1.2,
    c: pointIn(s, at ?? [0, 0, 0]),
    h: (height ?? s.place.radius * 2.7) * s.place.unit,
    q: s.q
      .clone()
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-(pitch ?? 0), yaw ?? 0, 0, 'YXZ'))),
  }
}

/**
 * The route online maps use: rise until both ends are in reach, cross, and come down, with
 * the picture flowing past at an even pace. From van Wijk and Nuij, "Smooth and efficient
 * zooming and panning" (2003).
 */
export function makeFlight(from: Camera, to: Camera) {
  const RHO = 1.35,
    way = to.c.clone().sub(from.c),
    d = way.length(),
    w0 = from.h,
    w1 = to.h
  let length: number, at: (s: number) => [share: number, height: number]
  if (d < 1e-6 * Math.min(w0, w1)) {
    length = Math.abs(Math.log(w1 / w0)) / RHO
    at = (s) => [s / (length || 1), w0 * Math.exp(Math.sign(w1 - w0) * RHO * s)]
  } else {
    const k = RHO * RHO,
      b0 = (w1 * w1 - w0 * w0 + k * k * d * d) / (2 * w0 * k * d),
      b1 = (w1 * w1 - w0 * w0 - k * k * d * d) / (2 * w1 * k * d),
      r0 = -Math.asinh(b0),
      r1 = -Math.asinh(b1)
    length = (r1 - r0) / RHO
    at = (s) => {
      const r = RHO * s + r0
      return [
        (w0 / k / d) * (Math.cosh(r0) * Math.tanh(r) - Math.sinh(r0)),
        (w0 * Math.cosh(r0)) / Math.cosh(r),
      ]
    }
  }
  const turn = from.q.angleTo(to.q),
    seconds = clamp(0.42 + length * 0.17 + turn * 0.16, 0.45, 2.4)
  return {
    seconds,
    at(t: number, out: Camera) {
      const e = t * t * t * (t * (t * 6 - 15) + 10)
      if (t >= 1) {
        out.c.copy(to.c)
        out.h = to.h
        out.q.copy(to.q)
        return
      }
      const [share, h] = at(e * length)
      // measured from the nearer end, so rounding never shows at either
      if (share < 0.5) out.c.copy(from.c).addScaledVector(way, share)
      else out.c.copy(to.c).addScaledVector(way, share - 1)
      out.h = h
      out.q.copy(from.q).slerp(to.q, e)
    },
  }
}
/**
 * Between two places with nothing to see on the way: a push into the one, then out of the push
 * at the other. In to something smaller, back from something larger.
 */
export function makeCut(from: Camera, to: Camera): Flight {
  const way = to.h > from.h * 4 ? 1 : -1,
    ease = (t: number) => 1 - (1 - t) ** 3
  return {
    seconds: 0.62,
    cut: true,
    at(t, out) {
      const [cam, by] =
        t <= CUT ? [from, (t / CUT) ** 2 * 0.3] : [to, -(1 - ease((t - CUT) / (1 - CUT))) * 0.3]
      out.c.copy(cam.c)
      out.q.copy(cam.q)
      out.h = cam.h * Math.exp(way * by)
    },
  }
}
/** share of a flight after which the destination is the subject */
export const CUT = 0.42
export interface Flight {
  seconds: number
  /** the picture changes at once: the last one should fade out over the next */
  cut?: boolean
  /** t runs from 0 to 1 */
  at(t: number, out: Camera): void
}
