// Chromosomes, whole cells and tissues at work, drawn by hand. Units: micrometres, unless a
// drawing says nanometres. Chromosomes are strings of overlapping balls: they bend, swap ends
// and unwind freely, and cost almost nothing.
import * as THREE from 'three'
import type { BufferGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { randomDir, rng, smin, smooth, type Rand } from '../../../src/engine/geometry'
import { HUE } from '../../../src/atlas/palette'
import { Pack, type Item } from '../pack'
import { V } from '../molecules'

/** One color for what came from the mother, one for what came from the father, in every picture. */
export const MOTHER = HUE.berry,
  FATHER = HUE.blue

// ---- soft bodies ------------------------------------------------------------
/** Half of a round cell that splits in two along x. c: how far each daughter's centre is from
 *  the middle; r: radius of a daughter. At c = 0 the two halves make one ball. */
export function half(side: 1 | -1, c: number, r: number, k = 0.5, A = 34, B = 36) {
  // the outline, found by walking along x and looking for the wall
  const far = c + r,
    line: [number, number][] = [],
    wall = (x: number) => {
      const f = (q: number) => smin(Math.hypot(x - c, q) - r, Math.hypot(x + c, q) - r, Math.max(1e-4, k))
      if (f(0) >= 0) return 0
      let lo = 0,
        hi = r * 1.6
      for (let i = 0; i < 30; i++) {
        const m = (lo + hi) / 2
        if (f(m) < 0) lo = m
        else hi = m
      }
      return lo
    },
    apart = c >= r
  for (let i = 0; i <= 400; i++) {
    const a = (i / 400) * Math.PI
    if (apart) line.push([c - r * Math.cos(a), r * Math.sin(a)])
    else {
      const x = far * (0.5 - 0.5 * Math.cos(a))
      line.push([x, i === 400 ? 0 : wall(x)])
    }
  }
  const long = [0]
  for (let i = 1; i < line.length; i++)
    long.push(long[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const pos: number[] = [],
    idx: number[] = []
  for (let i = 0, j = 0; i <= A; i++) {
    const s = (i / A) * long[long.length - 1]
    while (j < long.length - 2 && long[j + 1] < s) j++
    const f = (s - long[j]) / (long[j + 1] - long[j] || 1),
      x = line[j][0] + (line[j + 1][0] - line[j][0]) * f,
      q = line[j][1] + (line[j + 1][1] - line[j][1]) * f
    for (let b = 0; b < B; b++) {
      const a = (b / B) * 2 * Math.PI
      pos.push(side * x, q * Math.cos(a), q * Math.sin(a))
    }
  }
  for (let i = 0; i < A; i++)
    for (let b = 0; b < B; b++) {
      const p = i * B + b,
        q = i * B + ((b + 1) % B)
      if (side > 0) idx.push(p, q, p + B, q, q + B, p + B)
      else idx.push(p, p + B, q, q, p + B, q + B)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  // the ring in the middle belongs to both halves, so its light must agree with both
  const n = g.attributes.normal
  if (!apart)
    for (let b = 0; b < B; b++) {
      const a = (b / B) * 2 * Math.PI
      n.setXYZ(b, 0, Math.cos(a), Math.sin(a))
    }
  return g
}
export const mergeHalves = (...g: BufferGeometry[]) => mergeGeometries(g)!
export const shift = (g: BufferGeometry, at: Vector3, turn?: THREE.Quaternion) => {
  if (turn) g.applyQuaternion(turn)
  return g.translate(at.x, at.y, at.z)
}
/** Everything at one point: how a part waits unseen. */
export const gone = (g: BufferGeometry, at: Vector3) => {
  const x = g.clone(),
    p = x.attributes.position
  for (let i = 0; i < p.count; i++) p.setXYZ(i, at.x, at.y, at.z)
  return x
}
/** A see-through cell: a soft body behind, a clear wall in front. */
export function body(
  pack: Pack,
  name: string,
  gs: BufferGeometry[],
  times: number[],
  color: string,
  order = 0,
) {
  pack
    .mesh(`${name} back`, gs, {
      color,
      times,
      side: 'back',
      alpha: 0.3,
      alphaRim: 0.62,
      alphaPow: 1.4,
      rimAmt: 0.1,
      order: 1 + order,
      spec: 0.2,
    })
    .mesh(name, gs, {
      color,
      times,
      alpha: 0.04,
      alphaRim: 0.95,
      alphaPow: 2.6,
      rimAmt: 0.15,
      order: 9 + order,
      spec: 0.4,
    })
}

// ---- chromosomes ------------------------------------------------------------
export interface Strand {
  /** beads from one tip to the other */
  p: Vector3[]
  r: number[]
}
/** A tidy rod: two arms that meet at a waist. `fold` swings the arms back, as when it is pulled. */
export function rod(
  n: number,
  long: number,
  thick: number,
  at: Vector3,
  up: Vector3,
  back: Vector3,
  { waist = 0.42, fold = 0, splay = 0, arms = 0.5 } = {},
): Strand {
  const p: Vector3[] = [],
    r: number[] = []
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1),
      s = (u - waist) * long,
      a = Math.abs(s),
      bend = fold * (a - 0.35 * (1 - Math.exp(-a / 0.35))),
      along = Math.sign(s) * a * Math.sqrt(Math.max(0.05, 1 - fold * fold))
    p.push(
      at
        .clone()
        .addScaledVector(up, along)
        .addScaledVector(back, bend + splay * smooth(0, arms * long, a)),
    )
    r.push(thick * (1 - 0.34 * Math.exp(-((s / (thick * 0.75)) ** 2))))
  }
  return { p, r }
}
/** A loose thread wandering inside a ball: a chromosome between two divisions. */
export function loose(
  n: number,
  home: Vector3,
  centre: Vector3,
  room: number,
  step: number,
  thick: number,
  r: Rand,
) {
  const p: Vector3[] = [],
    d = randomDir(r)
  let q = home.clone()
  for (let i = 0; i < n; i++) {
    if (i % 3 === 0) d.addScaledVector(randomDir(r), 0.75).normalize()
    d.addScaledVector(home.clone().sub(q), 0.05).normalize()
    q = q.clone().addScaledVector(d, step)
    const off = q.clone().sub(centre)
    if (off.length() > room) {
      q = centre.clone().addScaledVector(off.normalize(), room)
      d.addScaledVector(off, -0.8).normalize()
    }
    p.push(q)
  }
  return { p, r: p.map(() => thick) }
}
export const beads = (list: Strand[]): Item[] => list.flatMap((s) => s.p.map((p, i) => ({ p, s: s.r[i] })))

/** Points spread evenly over a ball. */
export const even = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n,
      a = i * 2.399963,
      s = Math.sqrt(1 - y * y)
    return V(Math.cos(a) * s, y, Math.sin(a) * s)
  })
const X = V(1, 0, 0),
  Y = V(0, 1, 0)

// ---- mitosis ----------------------------------------------------------------
/** Four chromosomes: two sizes, one of each from either parent. `at`: its spot in the nucleus. */
const SET = [
  { long: 3.2, y: 5.1, z: 0.4, color: MOTHER, at: [-1.9, 1.5], tip: 0.5 },
  { long: 2.3, y: 1.35, z: -0.4, color: FATHER, at: [1.6, 2.1], tip: 1.9 },
  { long: 3.2, y: -2.35, z: 0.4, color: FATHER, at: [1.4, -1.5], tip: -0.6 },
  { long: 2.3, y: -6.1, z: -0.4, color: MOTHER, at: [-1.7, -1.9], tip: 1.2 },
]
export function mitosis() {
  const times = [0, 0.15, 0.25, 0.4, 0.48, 0.63, 0.78, 0.88, 1],
    R = 9.5,
    r1 = R * 0.794,
    // centre and radius of the daughters at each moment
    cut: [c: number, r: number, k: number][] = [
      [0, R, 0.01],
      [0, R, 0.01],
      [0, R, 0.01],
      [0, R, 0.01],
      [0, R, 0.01],
      [3.5, 8.8, 3],
      [6.4, 7.9, 1.6],
      [r1 + 0.02, r1, 0.01],
      [r1 + 0.5, r1, 0.01],
    ],
    pack = new Pack(),
    N = 64,
    T = 0.44
  for (const side of [-1, 1] as const)
    body(
      pack,
      `cell ${side}`,
      cut.map(([c, r, k]) => half(side, c, r, k)),
      times,
      HUE.peach,
    )

  const strands = times.map((_, k) =>
    SET.flatMap((c, i) =>
      ([-1, 1] as const).map((side): Strand => {
        const seat = V(0, c.y + 0.35, c.z)
        if (k === 0) {
          // the two copies wander side by side
          const s = loose(N, seat.clone().multiplyScalar(0.55), V(), 3.7, 0.34, 0.2, rng(40 + i))
          s.p.forEach((p, j) => p.add(V(0.16 * side, 0.1 * side * Math.sin(j / 5), 0.12 * side)))
          return s
        }
        if (k === 8) {
          const home = V(side * cut[8][0], 0, 0)
          return loose(
            N,
            home.clone().add(seat.clone().multiplyScalar(0.42)),
            home,
            2.95,
            0.3,
            0.19,
            rng(80 + i),
          )
        }
        if (k <= 2) {
          const home = V(c.at[0], c.at[1], c.z * 0.6).multiplyScalar(k === 1 ? 1 : 1.12),
            up = V(Math.sin(c.tip), Math.cos(c.tip), 0.15),
            out = V(up.y, -up.x, 0).normalize()
          return rod(N, c.long, T, home.addScaledVector(out, side * T * 0.8), up, out.multiplyScalar(side), {
            splay: 0.28,
          })
        }
        const up = V(0, 1, 0)
        if (k <= 4)
          return rod(N, c.long, T, seat.addScaledVector(X, side * T * 0.82), up, V(side, 0, 0), {
            splay: 0.34,
          })
        // pulled by the waist, the arms trail behind
        const squeeze = [0.74, 0.62, 0.5][k - 5],
          x = [5.4, 8.6, cut[7][0] + 0.9][k - 5]
        return rod(
          N,
          c.long * [1, 0.92, 0.86][k - 5],
          T,
          V(side * x, (c.y + 0.35) * squeeze, c.z * squeeze),
          up,
          V(-side, 0, 0),
          {
            fold: [0.72, 0.66, 0.5][k - 5],
          },
        )
      }),
    ),
  )
  pack.balls(
    'chromosomes',
    strands.map(beads),
    SET.flatMap((c) => Array.from({ length: N * 2 }, () => c.color)),
    { times, spec: 0.2 },
  )

  // the wall of the nucleus: it falls to pieces, and two new ones form
  const dots = even(700),
    d2 = even(400),
    wall = (list: Vector3[], at: Vector3, r: number, s: number) =>
      list.map((d): Item => ({ p: at.clone().addScaledVector(d, r), s }))
  pack.balls(
    'nuclear envelope',
    times.map((_, k) => wall(dots, V(), k ? (k === 1 ? 4.5 : 5.3) : 4.4, k <= 1 ? 0.12 : 0)),
    HUE.iris,
    { times, spread: 1.4, spec: 0.1 },
  )
  for (const side of [-1, 1])
    pack.balls(
      `new envelope ${side}`,
      times.map((_, k) => wall(d2, V(side * cut[Math.max(k, 6)][0], 0, 0), 3.5, k < 8 ? 0 : 0.12)),
      HUE.iris,
      { times, spread: 0.6, spec: 0.1 },
    )

  // the spindle: two poles and the threads between them
  const pole = [0.5, 5.8, 7, 7, 7, 8, 9.6, cut[7][0] + 3.6, cut[8][0] + 4.1],
    lift = [5, 1.2, 0, 0, 0, 0, 0, 0, 0.6],
    poles = times.map((_, k) => [-1, 1].map((s): Item => ({ p: V(s * pole[k], lift[k], 0), s: 0.42 })))
  pack.balls('poles', poles, HUE.sea, { times })
  const threads = times.map((_, k) => {
    const out: [Vector3, Vector3][] = []
    ;[-1, 1].forEach((side, e) => {
      const from = poles[k][e].p,
        on = k >= 3 && k <= 6
      // one bundle to each chromosome, held at its waist
      SET.forEach((_c, i) => {
        const s = strands[k][i * 2 + e],
          m = s.p[Math.round(0.42 * (N - 1))].clone()
        for (const o of [-0.12, 0.12]) out.push([from, on ? m.clone().add(V(0, o, o)) : from])
      })
      // and some that reach past the middle and hold the two sides apart
      for (let j = 0; j < 9; j++) {
        const a = (j / 9) * 6.283 + (e ? 0.35 : 0),
          wide = k === 5 ? 4.2 : k === 6 ? 2.2 : 5.6,
          mid = V(k >= 5 ? -side * 1.4 : side * 1.2, Math.cos(a) * wide, Math.sin(a) * wide),
          knee = from
            .clone()
            .lerp(mid, 0.5)
            .add(V(0, Math.cos(a) * 0.9, Math.sin(a) * 0.9))
        out.push([from, on ? knee : from], [on ? knee : from, on ? mid : from])
      }
      for (let j = 0; j < 9; j++) {
        const a = (j / 9) * 6.283,
          d = V(side * 0.55, Math.cos(a), Math.sin(a)).normalize(),
          grown = [0.6, 1.5, 2, 2, 2, 1.8, 1.4, 1, 0.8][k]
        out.push([from, from.clone().addScaledVector(d, grown)])
      }
    })
    return out
  })
  pack.sticks('spindle', threads, 0.055, HUE.sea, { times })
  return { 'mitosis-0': pack }
}

// ---- meiosis ----------------------------------------------------------------
/** Swaps the ends of two strands from bead `cut` on: position by position, so nothing is lost. */
const swap = (a: Strand, b: Strand, cut: number, half = 0): [Strand, Strand] => {
  const x: Strand = { p: [...a.p], r: [...a.r] },
    y: Strand = { p: [...b.p], r: [...b.r] }
  for (let i = cut; i < a.p.length; i++) {
    if (half) {
      // on the way one passes in front, the other behind
      const m = a.p[i].clone().lerp(b.p[i], 0.5)
      x.p[i] = m.clone().add(V(0, 0, half))
      y.p[i] = m.clone().add(V(0, 0, -half))
    } else [x.p[i], y.p[i], x.r[i], y.r[i]] = [b.p[i], a.p[i], b.r[i], a.r[i]]
  }
  return [x, y]
}
/** Three pairs. flip: which way round the pair stands, which is chance. */
const PAIRS = [
  { long: 3.1, y: 3.4, flip: 1, cut: 0.7 },
  { long: 2.4, y: -0.42, flip: -1, cut: 0.24 },
  { long: 1.8, y: -3.9, flip: 1, cut: 0.66 },
]
export function meiosis() {
  const times = [0, 0.12, 0.19, 0.26, 0.36, 0.49, 0.6, 0.74, 0.87, 1],
    R = 8,
    r1 = R * 0.794,
    r2 = r1 * 0.794,
    c1 = r1 + 0.5,
    ce = r2 + 0.3, // where the cells of the end stand
    pack = new Pack(),
    N = 56,
    T = 0.42,
    quarter = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2)
  // first cut: one cell becomes two, side by side
  const first: [number, number, number][] = [
    [0, R, 0.01],
    [0, R, 0.01],
    [2.9, 7.4, 2.6],
    [r1 * 0.96, r1 * 1.01, 0.5],
    [c1, r1, 0.01],
  ]
  for (const side of [-1, 1] as const) {
    const gs = first.map(([c, r, k]) => half(side, c, r, k)),
      home = V(side * c1, 0, 0)
    body(
      pack,
      `cell ${side}`,
      [...gs, gone(gs[0], home)],
      [0, times[4], times[5], 0.56, times[6], times[6] + 0.001],
      HUE.peach,
    )
    // second cut: each of the two becomes two, one above the other
    const second: [number, number, number][] = [
      [0, r1, 0.01],
      [0, r1, 0.01],
      [2.7, 5.9, 2],
      [r2 * 0.96, r2 * 1.01, 0.4],
      [r2 + 0.3, r2, 0.01],
    ]
    for (const up of [-1, 1] as const) {
      const hs = second.map(([c, r, k], j) =>
        shift(half(up, c, r, k, 28, 30), j === 4 ? V(side * ce, 0, 0) : home, quarter),
      )
      body(
        pack,
        `cell ${side} ${up}`,
        [gone(hs[0], home), gone(hs[0], home), ...hs],
        [0, times[6], times[6] + 0.001, times[7], times[8], 0.95, times[9]],
        HUE.peach,
      )
    }
  }
  // slots: for each pair, two chromatids of the mother's and two of the father's
  const strands = times.map((_, k) =>
    PAIRS.flatMap((c, i) => {
      const slot = ([-1, 1] as const).flatMap((homolog) =>
        ([-1, 1] as const).map((sister): Strand => {
          const side = homolog * c.flip,
            nest = V([-1.75, 1.8, 0][i], [0.9, 1.2, -2.5][i], [0.4, 0, 0.6][i])
          if (k === 0) {
            const s = loose(
              N,
              nest.clone().add(V(homolog * 1.1, homolog * 0.8, 0)),
              V(),
              3.3,
              0.32,
              0.18,
              rng(20 + i * 2 + homolog),
            )
            s.p.forEach((p) => p.add(V(0.14 * sister, 0, 0.12 * sister)))
            return s
          }
          const waist = [0.45, 0.5, 0.4][i],
            x = side * 1.02 + sister * side * -0.44
          if (k <= 3) {
            const at = k < 3 ? nest : V(0, c.y * 0.9, 0)
            return rod(N, c.long, T, at.clone().add(V(x, 0, 0)), Y, X, { waist })
          }
          if (k === 4)
            return rod(N, c.long, T, V(x * 1.02, c.y, 0), Y, V(-sister * side, 0, 0), { waist, splay: 0.16 })
          if (k <= 6)
            return rod(
              N,
              c.long,
              T,
              V(side * [5.4, c1][k - 5] - sister * side * 0.4, c.y * [0.86, 0.8][k - 5], 0),
              Y,
              V(-sister * side, 0, 0),
              { waist, splay: 0.24 },
            )
          // now the sisters part, up and down
          // each cell turns its row the way that keeps the sisters side by side
          const along = side * c.y,
            row = V(side, 0, 0),
            home = V(side * [c1, c1, ce][k - 7] + along * [1, 0.9, 0.55][k - 7], 0, 0)
          if (k === 7)
            return rod(N, c.long, T, home.add(V(0, sister * 0.4, 0)), row, V(0, sister, 0), {
              waist,
              splay: 0.22,
            })
          if (k === 9) {
            const tip = [1.05, 1.75, 2.3][i] + 0.25 * side * sister
            return rod(
              N,
              c.long * 0.88,
              T * 0.95,
              home.add(V(0, sister * (r2 + 0.3) + [0.7, -0.6, 0.6][i], 0)),
              V(side * Math.sin(tip), Math.cos(tip), 0),
              V(Math.cos(tip), -side * Math.sin(tip), 0),
              { waist, fold: 0.25 },
            )
          }
          return rod(N, c.long * 0.95, T, home.add(V(0, sister * 4.4, 0)), row, V(0, -sister, 0), {
            waist,
            fold: 0.6,
          })
        }),
      )
      // the two inner ones trade ends
      const cut = Math.round(c.cut * N)
      if (k >= 2) {
        const h = k === 2 ? 0.62 : 0
        ;[slot[1], slot[3]] =
          c.cut > 0.5 ? swap(slot[1], slot[3], cut, h) : swapHead(slot[1], slot[3], cut, h)
      }
      return slot
    }),
  )
  pack.balls(
    'chromosomes',
    strands.map(beads),
    PAIRS.flatMap(() => [MOTHER, MOTHER, FATHER, FATHER].flatMap((c) => Array.from({ length: N }, () => c))),
    { times, spec: 0.2 },
  )
  const wall = even(600)
  pack.balls(
    'nuclear envelope',
    times.map((_, k) => wall.map((d): Item => ({ p: d.clone().multiplyScalar(4.4), s: k <= 2 ? 0.11 : 0 }))),
    HUE.iris,
    { times, spread: 1.2, spec: 0.1 },
  )
  const ends = even(260)
  for (const side of [-1, 1])
    for (const up of [-1, 1])
      pack.balls(
        `new envelope ${side} ${up}`,
        times.map((_, k) =>
          ends.map((d): Item => ({
            p: V(side * ce, up * (r2 + 0.3), 0).addScaledVector(d, 3.35),
            s: k === 9 ? 0.1 : 0,
          })),
        ),
        HUE.iris,
        { times, spread: 0.6, spec: 0.1 },
      )
  // spindles: first across, then up and down
  const rays: [Vector3, Vector3][][] = times.map(() => [])
  times.forEach((_, k) => {
    for (const side of [-1, 1]) {
      const from = V(side * [6.4, 6.4, 6.4, 6.4, 6.4, 7.4, c1 + 3, c1 + 3, c1 + 3, ce + 3.8][k], 0, 0),
        on = k === 4 || k === 5
      PAIRS.forEach((c, i) => {
        const homolog = side * c.flip,
          s = strands[k][i * 4 + (homolog > 0 ? 2 : 0)],
          m = s.p[Math.round([0.45, 0.5, 0.4][i] * (N - 1))]
        for (const o of [-0.13, 0.13]) rays[k].push([from, on ? m.clone().add(V(0, o, 0)) : from])
      })
      for (let j = 0; j < 7; j++) {
        const a = (j / 7) * 6.283
        rays[k].push([
          from,
          on ? from.clone().add(V(side * 0.4, Math.cos(a) * 1.3, Math.sin(a) * 1.3)) : from,
        ])
      }
      for (const up of [-1, 1]) {
        const on2 = k === 7 || k === 8,
          tip = V(side * (k === 9 ? ce : c1), up * [0, 0, 0, 0, 0, 0, 4.9, 4.9, 6.6, r2 * 1.75][k], 0)
        PAIRS.forEach((c, i) => {
          const homolog = side * c.flip,
            s = strands[k][i * 4 + (homolog > 0 ? 2 : 0) + (up > 0 ? 1 : 0)],
            m = s.p[Math.round([0.45, 0.5, 0.4][i] * (N - 1))]
          for (const o of [-0.13, 0.13]) rays[k].push([tip, on2 ? m.clone().add(V(o, 0, 0)) : tip])
        })
        for (let j = 0; j < 7; j++) {
          const a = (j / 7) * 6.283
          rays[k].push([tip, on2 ? tip.clone().add(V(Math.cos(a) * 1.1, up * 0.35, Math.sin(a) * 1.1)) : tip])
        }
      }
    }
  })
  pack.sticks('spindle', rays, 0.055, HUE.sea, { times })
  return { 'meiosis-0': pack }
}
/** The same, for the ends before bead `cut`. */
const swapHead = (a: Strand, b: Strand, cut: number, half: number): [Strand, Strand] => {
  const back = (s: Strand): Strand => ({ p: [...s.p].reverse(), r: [...s.r].reverse() }),
    [x, y] = swap(back(a), back(b), a.p.length - cut, half)
  return [back(x), back(y)]
}

// ---- crossing over ----------------------------------------------------------
/** Two chromosomes that carry the same genes lie side by side and trade ends. Close up. */
export function crossing() {
  const times = [0, 0.26, 0.38, 0.54, 0.7, 1],
    N = 130,
    T = 0.4,
    long = 6.4,
    waist = 0.42,
    cut = Math.round(0.68 * N),
    pack = new Pack()
  const strands = times.map((_, k) => {
    const slot = ([-1, 1] as const).flatMap((homolog) =>
      ([-1, 1] as const).map((sister) => {
        const gap = [3.1, 0.88, 0.88, 0.88, 0.88, 2.7][k],
          x = homolog * gap + sister * 0.42,
          lean = [0.16, 0, 0, 0, 0, 0.1][k] * homolog
        return rod(N, long, T, V(x, -0.5, 0), V(lean, 1, 0).normalize(), V(sister, 0, 0), {
          waist,
          splay: [0.3, 0, 0, 0, 0, 0.42][k],
        })
      }),
    )
    // a break in both of the inner ones, the ends pass, and heal
    const [a, b] = [slot[1], slot[2]]
    if (k === 2)
      for (const s of [a, b]) for (let i = cut; i < N; i++) s.p[i].add(V(0, 1.05, s === a ? 0.62 : -0.62))
    if (k === 3) {
      const [x, y] = swap(a, b, cut)
      for (let i = cut; i < N; i++) {
        x.p[i] = x.p[i].clone().add(V(0, 1.05, 0.62))
        y.p[i] = y.p[i].clone().add(V(0, 1.05, -0.62))
      }
      ;[slot[1], slot[2]] = [x, y]
    }
    if (k >= 4) [slot[1], slot[2]] = swap(a, b, cut)
    return slot
  })
  pack.balls(
    'chromatids',
    strands.map(beads),
    [MOTHER, MOTHER, FATHER, FATHER].flatMap((c) => Array.from({ length: N }, () => c)),
    { times, spec: 0.2 },
  )
  return { 'crossing-0': pack }
}

// ---- two sets and one set ---------------------------------------------------
/** Length of each human chromosome and where its waist is, in millions of letters (GRCh38). */
const HUMAN: [long: number, waist: number][] = [
  [249, 125], [242, 93], [198, 91], [190, 50], [182, 48], [171, 61], [159, 60], [156, 61],
  [145, 46], [138, 49], [135, 54], [134, 40], [133, 36], [114, 18], [107, 18], [102, 19],
  [90, 37], [83, 24], [80, 17], [64, 28], [59, 27], [51, 15], [47, 13],
] // prettier-ignore
export function sets() {
  const pack = new Pack(),
    r = rng(6),
    rows = [4, 6, 7, 6],
    N = 44,
    all: Strand[] = [],
    colors: string[] = []
  const lay = (cx: number, two: boolean) => {
    const size = two ? 5.6 : 4.8
    let i = 0,
      y = two ? 10 : 8
    rows.forEach((n, row) => {
      const pitch = (two ? [3.1, 2.95, 2.7, 2.5] : [2.5, 2.35, 2.2, 1.9])[row],
        tall = (HUMAN[i][0] / 249) * size
      y -= tall / 2
      for (let j = 0; j < n; j++, i++) {
        const [long, waist] = HUMAN[i],
          l = (long / 249) * size
        for (const s of two ? [-1, 1] : [0]) {
          const lean = (r() - 0.5) * 0.12
          all.push(
            rod(
              N,
              l,
              0.4,
              V(cx + (j - (n - 1) / 2) * pitch + s * 0.52, y + (0.5 - waist / long) * l, 0),
              V(lean, -1, 0).normalize(),
              X,
              { waist: waist / long },
            ),
          )
          // in an egg or a sperm, each chromosome is a patchwork of both parents
          const from = r() < 0.5 ? [MOTHER, FATHER] : [FATHER, MOTHER],
            a = Math.round((0.25 + r() * 0.5) * N),
            b = long > 130 && r() < 0.6 ? Math.min(N, a + 8 + Math.round(r() * 14)) : N
          for (let q = 0; q < N; q++)
            colors.push(two ? (s < 0 ? MOTHER : FATHER) : from[q >= a && q < b ? 1 : 0])
        }
      }
      y -= tall / 2 + (two ? 1.15 : 0.7)
    })
  }
  lay(-9.6, true)
  lay(11.4, false)
  pack.balls('chromosomes', beads(all), colors, { spec: 0.2 })
  const cell = (r: number, x: number) =>
    shift(mergeHalves(half(1, 0, r, 0.01), half(-1, 0, r, 0.01)), V(x, 0, 0))
  body(pack, 'body cell', [cell(11.6, -9.6)], [0], HUE.peach)
  body(pack, 'egg or sperm', [cell(9.2, 11.4)], [0], HUE.peach)
  return { 'sets-0': pack }
}

// ---- the cell cycle ---------------------------------------------------------
/** Hours in each phase, in the order in which they come, and when the story is in them. */
const PHASES: [name: string, hours: number, color: string, from: number, to: number][] = [
  ['G1', 6.7, HUE.sky, 0, 0.25],
  ['S', 8.8, HUE.honey, 0.25, 0.52],
  ['G2', 3.2, HUE.leaf, 0.52, 0.66],
  ['M', 0.8, HUE.brick, 0.66, 1],
]
/** A clock around one cell: it grows, copies its DNA, checks, and divides. */
export function cycle() {
  const pack = new Pack(),
    RING = 13.1,
    on = (hour: number, r = RING) => {
      const a = (hour / 19.5) * 2 * Math.PI
      return V(Math.sin(a) * r, Math.cos(a) * r, 0)
    }
  let hour = 0
  const marks: Record<string, Vector3> = {}
  for (const [name, hours, color, from, to] of PHASES) {
    const a = hour + 0.22,
      b = hour + hours - 0.22,
      n = Math.max(4, Math.round((b - a) * 30)),
      spots = Array.from({ length: n }, (_, i) => on(a + ((b - a) * i) / (n - 1)))
    marks[name] = on(hour + hours / 2)
    pack.balls(
      `track ${name}`,
      spots.map((p) => ({ p, s: 0.34 })),
      HUE.stone,
      { spec: 0.1 },
    )
    // the arc fills like the hand of a clock: each ball waits for its turn
    const times = [0, from, to, 1].filter((t, i, l) => !i || t > l[i - 1]),
      delay = spots.map((_, i) => i / n),
      states = times.map((t) => spots.map((p): Item => ({ p, s: t >= to ? 0.85 : 0 })))
    pack.balls(name, states, color, {
      times,
      spread: 24,
      delays: states.slice(1).map(() => delay),
      spec: 0.2,
    })
    hour += hours
  }
  const times = [0, 0.25, 0.52, 0.66, 0.74, 0.8, 0.9, 1],
    r0 = 5.7,
    R = r0 / 0.794,
    ce = r0 + 0.3,
    cut: [number, number, number][] = [
      [0, r0, 0.01],
      [0, R * 0.93, 0.01],
      [0, R * 0.97, 0.01],
      [0, R, 0.01],
      [0, R, 0.01],
      [0, R, 0.01],
      [3.6, r0 * 1.1, 1.4],
      [ce, r0, 0.01],
    ]
  for (const side of [-1, 1] as const)
    body(
      pack,
      `cell ${side}`,
      cut.map(([c, r, k]) => half(side, c, r, k)),
      times,
      HUE.peach,
    )
  const N = 90,
    T = 0.42,
    two = [
      { long: 3.4, y: 2.2, color: MOTHER },
      { long: 2.6, y: -2.1, color: FATHER },
    ]
  const strands = times.map((_, k) =>
    two.flatMap((c, i) =>
      ([-1, 1] as const).map((side): Strand => {
        const room = k < 4 ? 2.95 : 2.7,
          home = V(k === 7 ? side * ce : 0, 0, 0)
        if (k <= 3 || k === 7) {
          const s = loose(N, home.clone().add(V(0, c.y * 0.45, 0)), home, room, 0.33, 0.2, rng(31 + i))
          // one thread until it is copied; the copy peels away from it
          if (k >= 2 && k < 4) s.p.forEach((p) => p.add(V(side * 0.21, side * 0.12, side * 0.16)))
          return s
        }
        if (k <= 5) return rod(N, c.long, T, V(side * T * 0.85, c.y, 0), Y, V(side, 0, 0), { splay: 0.3 })
        return rod(N, c.long * 0.95, T, V(side * 5.6, c.y * 0.7, 0), Y, V(-side, 0, 0), { fold: 0.6 })
      }),
    ),
  )
  pack.balls(
    'chromosomes',
    strands.map(beads),
    two.flatMap((c) => Array.from({ length: N * 2 }, () => c.color)),
    {
      times,
      spec: 0.2,
      spread: 1.2,
      delays: times
        .slice(1)
        .map((_, k) => Array.from({ length: N * 4 }, (_, i) => (k === 1 ? (i % N) / N : 0.4))),
    },
  )
  const dots = even(420),
    few = even(330)
  pack.balls(
    'nuclear envelope',
    times.map((_, k) => dots.map((d): Item => ({ p: d.clone().multiplyScalar(3.6), s: k <= 3 ? 0.11 : 0 }))),
    HUE.iris,
    { times, spread: 1.2, spec: 0.1 },
  )
  for (const side of [-1, 1])
    pack.balls(
      `new envelope ${side}`,
      times.map((_, k) =>
        few.map((d): Item => ({ p: V(side * ce, 0, 0).addScaledVector(d, 3.35), s: k === 7 ? 0.11 : 0 })),
      ),
      HUE.iris,
      { times, spread: 0.6, spec: 0.1 },
    )
  const rays = times.map((_, k) =>
    ([-1, 1] as const).flatMap((side, e) => {
      const from = V(side * (k < 6 ? 5.2 : 7.4), 0, 0),
        on = k >= 4 && k <= 6 ? 1 : 0
      return [
        ...two.flatMap((_c, i) =>
          [-0.13, 0, 0.13].map((o): [Vector3, Vector3] => [
            from,
            on ? strands[k][i * 2 + e].p[Math.round(0.42 * (N - 1))].clone().add(V(0, o, 0)) : from,
          ]),
        ),
        ...Array.from({ length: 7 }, (_, j): [Vector3, Vector3] => {
          const a = (j / 7) * 6.283
          return [from, from.clone().add(V(side * 0.4, Math.cos(a), Math.sin(a)).multiplyScalar(on))]
        }),
      ]
    }),
  )
  pack.sticks('spindle', rays, 0.055, HUE.sea, { times })
  return { 'cycle-0': pack, marks }
}

// ---- how DNA is packed ------------------------------------------------------
/** The same piece of DNA three times, at one scale: bare, wound on spools, and folded up.
 *  Units: nanometres. 147 letters lie on each spool and 50 between two; a letter is 0.34 long. */
export function packing() {
  const pack = new Pack(),
    SPOOLS = 3,
    ON = 147 * 0.34,
    GAP = 50 * 0.34,
    long = SPOOLS * ON + (SPOOLS + 1) * GAP,
    r = rng(3)
  const string = (points: Vector3[], step: number) => {
    const c = new THREE.CatmullRomCurve3(points, false, 'centripetal')
    c.arcLengthDivisions = points.length * 12
    return c.getSpacedPoints(Math.round(c.getLength() / step))
  }
  const spool = new THREE.SphereGeometry(1, 28, 20),
    p = spool.attributes.position
  for (let i = 0; i < p.count; i++) {
    // a drum with soft edges
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
      f = (Math.hypot(x, z) ** 4 + y ** 4) ** -0.25
    p.setXYZ(i, x * f * 3.25, y * f * 2.9, z * f * 3.25)
  }
  spool.computeVertexNormals()
  /** where the DNA runs around a spool, 1.65 turns of a left-handed coil */
  const coil = (at: Vector3, q: THREE.Quaternion) =>
      Array.from({ length: 23 }, (_, i) => {
        const u = i / 22 - 0.5,
          a = Math.PI / 2 - u * 1.65 * 2 * Math.PI + Math.PI
        return V(Math.cos(a) * 4.3, u * -4.3, Math.sin(a) * 4.3)
          .applyQuaternion(q)
          .add(at)
      }),
    threads: Vector3[] = [],
    spools: Item[] = []
  const lay = (seats: { at: Vector3; q: THREE.Quaternion }[], ends: [Vector3, Vector3]) => {
    const pts = [ends[0]]
    for (const { at, q } of seats) {
      pts.push(...coil(at, q))
      spools.push({ p: at, q })
    }
    threads.push(...string([...pts, ends[1]], 0.5))
  }
  const top = 40,
    mid = 5,
    low = -33
  threads.push(
    ...string(
      Array.from({ length: 12 }, (_, i) => V((i / 11 - 0.5) * long, top + (i % 2 ? 0.7 : -0.7), 0)),
      0.5,
    ),
  )
  const e = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))
  lay(
    Array.from({ length: SPOOLS }, (_, i) => ({
      at: V((i - 1) * 25, mid + (i % 2 ? 3.2 : -3.2), 0),
      q: e(0.32, 0, (i % 2 ? 1 : -1) * 0.12),
    })),
    [V(-25 - 20, mid - 1, -3), V(25 + 20, mid - 1, -3)],
  )
  lay(
    [V(-6.4, 4, 0), V(6, 4.6, -1.5), V(0.6, -5.6, 2)].map((v) => ({
      at: v.add(V(0, low, 0)),
      q: e((r() - 0.5) * 1.2, r() * 3, (r() - 0.5) * 1.6),
    })),
    [V(-16, low + 8, 0), V(14, low - 10, 0)],
  )
  pack
    .balls(
      'DNA',
      threads.map((p) => ({ p, s: 1 })),
      HUE.blue,
      { spec: 0.2 },
    )
    .swarm('histones', spool, spools, HUE.honey, { spec: 0.2 })
  return { 'packing-0': pack, long: V(long, 0, 0) }
}

export const drawings = { mitosis, meiosis, crossing, sets, cycle, packing }
