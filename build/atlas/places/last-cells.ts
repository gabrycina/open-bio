// Cargo on the move, a crawling edge, two dishes, a cell made young again and a virus that
// borrows ribosomes. Drawn by hand, except the ribosome (4UG0) and the virus shell (2PLV).
// Long films are cut into many short steps with an even pace, so nothing pulses.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Tubes, noise, randomDir, resample, rng, smooth } from '../../../src/engine/geometry'
import { HUE } from '../../../src/atlas/palette'
import { Pack, type Item } from '../pack'
import { V, align, centre, paint, skin } from '../molecules'
import { gone } from './cells-that-divide'

/** Look of everything that moves at an even pace. */
const EVEN = { spread: -1 }
const mix = (a: number, b: number, f: number) => a + (b - a) * f
/** A soft step from 0 to 1 while t runs from a to b. */
const step = (a: number, b: number, t: number) => smooth(0, 1, Math.min(1, Math.max(0, (t - a) / (b - a))))
/** Even moments from a to b, n steps. */
const film = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n))
const up = V(0, 1, 0)

/** A wall cut in half: an outline given as [distance from the axis, height], turned halfway round
 *  the back. The cut edge is pale, as in every membrane of the atlas. */
function cutWall(line: [number, number][], color: string, T: number, B = 26) {
  const A = line.length - 1,
    pos: number[] = [],
    col: number[] = [],
    idx: number[] = [],
    side = line.map((_, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(A, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    })
  // on the axis itself the wall is level
  side[0] = [0, Math.sign(side[0][1]) || 1]
  if (line[A][0] < 1e-6) side[A] = [0, Math.sign(side[A][1]) || 1]
  const at = (i: number, a: number, off: number) => {
    const q = Math.max(0, line[i][0] + side[i][0] * off)
    return [q * Math.cos(a), line[i][1] + side[i][1] * off, q * Math.sin(a)]
  }
  const grid = (w: number, point: (i: number, j: number) => number[], c: string, flip: boolean) => {
    const first = pos.length / 3,
      k = new THREE.Color(c)
    for (let i = 0; i <= A; i++)
      for (let j = 0; j <= w; j++) {
        pos.push(...point(i, j))
        col.push(k.r, k.g, k.b)
      }
    for (let i = 0; i < A; i++)
      for (let j = 0; j < w; j++) {
        const a = first + i * (w + 1) + j,
          [b, c2, d] = [a + 1, a + w + 1, a + w + 2]
        if (flip) idx.push(a, c2, b, b, c2, d)
        else idx.push(a, b, c2, b, d, c2)
      }
  }
  const turn = (j: number) => Math.PI + (j / B) * Math.PI
  grid(B, (i, j) => at(i, turn(j), T), color, true)
  grid(B, (i, j) => at(i, turn(j), -T), color, false)
  grid(1, (i, j) => at(i, Math.PI, j ? T : -T), HUE.sand, true)
  grid(1, (i, j) => at(i, 0, j ? T : -T), HUE.sand, false)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// ---- a parcel between two compartments --------------------------------------
/** Units: nanometres. Below, a sac of the endoplasmic reticulum; above, one of the Golgi. What
 *  happens at the upper sac is what happened at the lower one, upside down and backwards. */
export function traffic() {
  const pack = new Pack(),
    r = rng(31),
    R = 29, // middle of the wall of the parcel, 63 nm across from outside to outside
    T = 2.5,
    S0 = 2.05 * R,
    H = 36,
    W = 232,
    LEVEL = 96, // height of the two walls that face each other
    A = 30,
    SWAP = 0.6
  const radiusOf = (o: number) => Math.max(R, S0 / o),
    neckOf = (o: number) => (o > 0.3 && o < 3.1 ? Math.min(9, radiusOf(o) * Math.sin(o) * 0.25 + 3) : 0)
  // how far each bud has closed: 0.03 is flat, pi is a ball
  const shutLow = (t: number) => (t > 0.38 ? Math.PI : mix(0.03, 3.02, step(0.07, 0.37, t))),
    shutHigh = (t: number) => (t < 0.7 ? Math.PI : mix(3.02, 0.03, step(0.7, 0.92, t)))
  const ballLow = -LEVEL + 6 + R,
    fly = step(0.41, 0.66, 0) || 0,
    way = (t: number) => mix(ballLow, LEVEL - 6 - R, step(0.4, 0.66, t)) + fly
  /** The parcel seen from the wall it belongs to: s runs along it from its pole. */
  const bud = (o: number, s: number, a: number, lift: number, centre?: number) => {
      const b = radiusOf(o),
        f = (s / S0) * o,
        n = V(Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)),
        y = centre === undefined ? -LEVEL + neckOf(o) + b * (Math.cos(f) - Math.cos(o)) : centre + b * n.y
      return V(b * n.x, y, b * n.z).addScaledVector(n, lift)
    },
    rimOf = (o: number) => Math.max(radiusOf(o) * Math.sin(o), 0.01),
    /** the wall of the sac at u, 0 to 1, from the bud to its edge */
    flat = (o: number, u: number): [number, number] => {
      const rim = rimOf(o),
        q = rim + u ** 1.5 * (W - H - rim)
      return [q, -LEVEL + neckOf(o) * Math.exp(-(q - rim) / 7)]
    }
  const over = (p: Vector3) => V(p.x, -p.y, p.z)
  const budLine = (o: number, centre?: number) =>
      Array.from({ length: A + 1 }, (_, i): [number, number] => {
        const p = bud(o, (i / A) * S0, 0, 0, centre)
        return [Math.max(0, p.x), p.y]
      }),
    sacLine = (o: number) => {
      const line: [number, number][] = []
      for (let i = 0; i <= 22; i++) line.push(flat(o, i / 22))
      for (let i = 1; i <= 14; i++) {
        const a = Math.PI / 2 - (i / 14) * Math.PI
        line.push([W - H + H * Math.cos(a), -LEVEL - H + H * Math.sin(a)])
      }
      for (let i = 1; i <= 8; i++) line.push([(W - H) * (1 - i / 8), -LEVEL - 2 * H])
      return line
    },
    turnOver = (line: [number, number][]) => line.map(([q, y]): [number, number] => [q, -y])
  const rise = film(0.07, 0.37, 9),
    sink = film(0.7, 0.92, 8),
    look = { side: 'double' as const, spec: 0.2, ...EVEN }
  // the two sacs
  pack.mesh(
    'reticulum',
    [...rise, 0.38, 0.4].map((t, i) => cutWall(sacLine(i < 10 ? shutLow(t) : Math.PI), HUE.sky, T)),
    { ...look, times: [...rise, 0.38, 0.4] },
  )
  pack.mesh(
    'Golgi',
    [0.68, ...sink].map((t, i) => cutWall(turnOver(sacLine(i ? shutHigh(t) : Math.PI)), HUE.honey, T)),
    { ...look, times: [0.68, ...sink] },
  )
  // the parcel, first as a part of the lower wall, then of the upper one
  const early = [...rise, 0.38, ...film(0.4, SWAP, 6)],
    first = early.map((t) => cutWall(t < 0.375 ? budLine(shutLow(t)) : budLine(Math.PI, way(t)), HUE.sky, T)),
    late = [SWAP + 0.001, 0.63, 0.66, 0.69, ...sink],
    second = late.map((t) =>
      cutWall(t < 0.695 ? turnOver(budLine(Math.PI, -way(t))) : turnOver(budLine(shutHigh(t))), HUE.sky, T),
    ),
    mid = V(0, way(SWAP), -6)
  pack.mesh('parcel', [...first, gone(first[0], mid)], { ...look, times: [...early, SWAP + 0.001] })
  pack.mesh('parcel, arriving', [gone(second[0], mid), ...second], { ...look, times: [SWAP, ...late] })

  // what travels, and what stays at home
  const all = film(0, 1, 30),
    inside = (t: number) => (t < 0.375 ? bud(shutLow(t), 0, 0, -R).y : way(t))
  const seats: Vector3[] = []
  while (seats.length < 11) {
    const p = randomDir(r).multiplyScalar(20 * Math.cbrt(r()))
    p.z = -Math.abs(p.z) * 0.9
    if (seats.every((q) => q.distanceTo(p) > 9.6)) seats.push(p)
    else if (r() < 0.002) seats.length = 0
  }
  const rooms = (n: number, y: number, wide: number, taken: Vector3[] = []) => {
    const out: Vector3[] = []
    while (out.length < n) {
      const p = V((r() * 2 - 1) * wide, y + (r() * 2 - 1) * 23, -4 - r() * 26)
      if ([...taken, ...out].every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 12)) out.push(p)
    }
    return out
  }
  const low = -LEVEL - H,
    from = rooms(seats.length, low, 120),
    stay = rooms(24, low, 205, from),
    to = rooms(seats.length, -low, 130),
    there = rooms(15, -low, 205, to)
  const sway = (p: Vector3, i: number, t: number) =>
    V(p.x + 5 * Math.sin(t * 9 + i * 2.1), p.y + 3 * Math.sin(t * 7 + i * 1.3), p.z)
  pack.balls(
    'cargo',
    all.map((t) =>
      seats.map((s, i): Item => {
        const gather = step(0.02 + (i % 4) * 0.02, 0.24, t),
          out = step(0.8 + (i % 5) * 0.012, 0.99, t),
          o = shutHigh(t),
          // in the upper sac the parcel melts into its wall, and what it held is let go
          hold =
            t < 0.7
              ? s.clone().add(V(0, inside(t), 0))
              : V(s.x, over(bud(o, 0, 0, 0)).y + R + s.y * mix(1, 0.8, out), s.z),
          a = sway(from[i], i, t).lerp(hold, gather)
        return { p: a.lerp(sway(to[i], i, t), out), s: 4.8 }
      }),
    ),
    HUE.berry,
    { times: all, spec: 0.2, ...EVEN },
  )
  pack.balls(
    'those that stay',
    film(0, 1, 15).map((t) => [...stay, ...there].map((p, i): Item => ({ p: sway(p, i, t), s: 4.8 }))),
    [...stay.map(() => HUE.navy), ...there.map(() => HUE.amber)],
    { times: film(0, 1, 15), spec: 0.2, ...EVEN },
  )
  // the coat: pieces that gather on the wall, bend it, and fall off again
  const tiles: { s: number; a: number }[] = []
  for (let ring = 0; ring < 8; ring++) {
    const f = ((ring + 0.5) / 8) * Math.PI * 0.93,
      n = Math.max(1, Math.round((Math.PI * Math.sin(f) * (R + 8)) / 12.5))
    for (let j = 0; j <= n; j++) tiles.push({ s: (f / Math.PI) * S0, a: Math.PI + (j / n) * Math.PI })
  }
  // loose pieces wait on the right, so that the left stays free for words
  const pool: Vector3[] = []
  while (pool.length < tiles.length) {
    const p = V(74 + r() * 134, (r() * 2 - 1) * 60, -8 - r() * 44)
    if (pool.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 11)) pool.push(p)
  }
  const spin = tiles.map(() => new THREE.Quaternion().setFromAxisAngle(randomDir(r), 1 + r() * 2)),
    tile = new THREE.IcosahedronGeometry(1, 2).scale(6.6, 4.2, 6.6),
    coat = film(0, 0.72, 27)
  pack.swarm(
    'coat',
    tile,
    coat.map((t) =>
      tiles.map(({ s, a }, i) => {
        const f = s / S0,
          on = step(0.04 + f * 0.16, 0.14 + f * 0.2, t),
          off = step(0.41 + (1 - f) * 0.05, 0.58 + (i % 5) * 0.025, t),
          o = shutLow(t),
          c = t < 0.375 ? undefined : way(t),
          p = bud(t < 0.375 ? o : Math.PI, s, a, 8, c),
          n = p
            .clone()
            .sub(bud(t < 0.375 ? o : Math.PI, s, a, 0, c))
            .normalize(),
          q = new THREE.Quaternion().setFromUnitVectors(up, n),
          home = pool[i],
          k = on * (1 - off),
          // pieces that fall off step sideways first, clear of the parcel
          at = home.clone().lerp(p, k)
        return { p: at.addScaledVector(n, Math.sin(Math.PI * k) * 8), q: spin[i].clone().slerp(q, k) }
      }),
    ),
    HUE.sea,
    { times: coat, spec: 0.15, ...EVEN },
  )
  // two halves of a clasp: one on the parcel, one on the wall it is meant for
  const pins = [0, 0.27, 0.73, 1].map((x) => Math.PI + x * Math.PI),
    ride = film(0, 1, 40)
  const parcelAt = (t: number, a: number, lift: number) => {
    if (t < 0.375) return bud(shutLow(t), 0.17 * S0, a, lift)
    if (t < 0.7) return bud(Math.PI, 0.17 * S0, a, lift, way(t))
    return over(bud(shutHigh(t), 0.83 * S0, a, lift))
  }
  pack.sticks(
    'clasp of the parcel',
    ride.map((t) => pins.map((a): [Vector3, Vector3] => [parcelAt(t, a, 0), parcelAt(t, a, 12)])),
    1.9,
    HUE.plum,
    { times: ride, ...EVEN },
  )
  pack.sticks(
    'clasp of the Golgi',
    ride.map((t) =>
      pins.map((a): [Vector3, Vector3] => {
        const o = shutHigh(t),
          x = Math.max(12, (t < 0.7 ? 0 : rimOf(o)) + 7),
          y = LEVEL - (t < 0.7 ? 0 : neckOf(o) * Math.exp(-(x - rimOf(o)) / 7)),
          p = V(x * Math.cos(a), y, x * Math.sin(a)),
          // it leans over to its partner, and lies along it once the walls are one
          reach = V(Math.cos(a) * 3, -12, Math.sin(a) * 3)
        return [p, p.clone().add(reach)]
      }),
    ),
    1.9,
    HUE.coral,
    { times: ride, ...EVEN },
  )
  return { 'traffic-0': pack, parcel: V(0, way(0.5), 0), pool: pool[0] }
}

// ---- the front edge of a crawling cell --------------------------------------
/** Units: nanometres. A thin slice, seen from the side. The ground and the threads stand still;
 *  only the edge moves, because the threads grow at their tips. */
export function crawl() {
  const pack = new Pack(),
    r = rng(44),
    H = 88, // half of the 176 nm measured in living cells
    D = 96,
    LEFT = -470,
    F0 = -70,
    F1 = 205,
    T = 3.2,
    front = (t: number) => mix(F0, F1, t),
    /** where the membrane is at height y */
    skinAt = (F: number, y: number) => F - H + Math.sqrt(Math.max(0, H * H - y * y))
  // the membrane, a hairpin
  const hairpin = (F: number) => {
    const line: [number, number][] = []
    for (let i = 0; i <= 24; i++) line.push([mix(LEFT, F - H, i / 24), H])
    for (let i = 1; i < 24; i++) {
      const a = Math.PI / 2 - (i / 24) * Math.PI
      line.push([F - H + H * Math.cos(a), H * Math.sin(a)])
    }
    for (let i = 0; i <= 24; i++) line.push([mix(F - H, LEFT, i / 24), -H])
    return line
  }
  const wall = (F: number) => {
    const line = hairpin(F),
      A = line.length - 1,
      B = 5,
      pos: number[] = [],
      col: number[] = [],
      idx: number[] = []
    const at = (i: number, z: number, off: number) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(A, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [line[i][0] - ((b[1] - a[1]) / l) * off, line[i][1] + ((b[0] - a[0]) / l) * off, z]
    }
    const grid = (w: number, point: (i: number, j: number) => number[], c: string, flip: boolean) => {
      const first = pos.length / 3,
        k = new THREE.Color(c)
      for (let i = 0; i <= A; i++)
        for (let j = 0; j <= w; j++) {
          pos.push(...point(i, j))
          col.push(k.r, k.g, k.b)
        }
      for (let i = 0; i < A; i++)
        for (let j = 0; j < w; j++) {
          const a = first + i * (w + 1) + j,
            [b, c2, d] = [a + 1, a + w + 1, a + w + 2]
          if (flip) idx.push(a, c2, b, b, c2, d)
          else idx.push(a, b, c2, b, d, c2)
        }
    }
    grid(B, (i, j) => at(i, -D * (1 - j / B), T), HUE.coral, true)
    grid(B, (i, j) => at(i, -D * (1 - j / B), -T), HUE.coral, false)
    grid(1, (i, j) => at(i, 0, j ? T : -T), HUE.sand, false)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const ends = { times: [0, 1], ...EVEN }
  pack.mesh('membrane', [wall(F0), wall(F1)], { ...ends, side: 'double', spec: 0.2 })
  // the inside of the cell, a pale sheet behind everything
  const back = (F: number) => {
    const line = hairpin(F),
      pos = [LEFT, 0, -D],
      idx: number[] = []
    line.forEach(([x, y], i) => {
      pos.push(x, y, -D)
      if (i) idx.push(0, i + 1, i)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  pack.mesh('inside', [back(F0), back(F1)], { ...ends, side: 'double', color: HUE.sand, spec: 0, rimAmt: 0 })

  // the threads: each branch leaves the side of another at 70 degrees
  interface Thread {
    from: Vector3
    lean: 1 | -1
    long: number
    /** some come apart sooner than others */
    late: number
  }
  const LEAN = (35 / 180) * Math.PI,
    along = (f: Thread, s: number) =>
      V(f.from.x + Math.cos(LEAN) * s, f.from.y + f.lean * Math.sin(LEAN) * s, f.from.z),
    threads: Thread[] = [],
    joints: Vector3[] = [],
    crowd = new Map<string, number>()
  const longest = (y: number, lean: number) => (H - 11 - lean * y) / Math.sin(LEAN)
  let wait: Thread[] = []
  for (let i = 0; i < 9; i++) {
    const y = -64 + i * 16,
      lean = i % 2 ? 1 : -1
    wait.push({
      from: V(LEFT + 10 + r() * 40, y, -14 - ((i * 37) % 70)),
      lean,
      long: 0,
      late: (r() - 0.5) * 110,
    })
  }
  while (wait.length) {
    wait.sort((a, b) => a.from.x - b.from.x)
    const f = wait.shift()!,
      bin = `${Math.floor(f.from.x / 40)},${Math.floor((f.from.y + H) / 59)}`
    if (f.from.x > F1 + 5 || (crowd.get(bin) ?? 0) >= 2) continue
    f.long = Math.min(90 + r() * 80, longest(f.from.y, f.lean))
    if (f.long < 26) continue
    crowd.set(bin, (crowd.get(bin) ?? 0) + 1)
    threads.push(f)
    for (let s = 20 + r() * 14; s < f.long - 14; s += 26 + r() * 22) {
      const p = along(f, s)
      p.z = Math.min(-10, Math.max(-D + 12, p.z + (r() - 0.5) * 16))
      wait.push({ from: p, lean: f.lean > 0 ? -1 : 1, long: 0, late: (r() - 0.5) * 110 })
    }
    wait = wait.slice(0, 90)
  }
  threads.forEach((f) => joints.push(f.from))
  const times = film(0, 1, 24),
    GAP = 8,
    OLD = 400 // how far behind the edge the threads come apart
  /** how much of a thread has grown when the edge is at F, and how much of it has gone */
  const grown = (f: Thread, F: number) => {
      let lo = 0,
        hi = f.long
      const free = (s: number) => {
        const p = along(f, s)
        return p.x < skinAt(F, p.y) - GAP
      }
      if (free(hi)) return hi
      if (!free(0)) return 0
      for (let i = 0; i < 20; i++) {
        const m = (lo + hi) / 2
        if (free(m)) lo = m
        else hi = m
      }
      return lo
    },
    lost = (f: Thread, F: number) =>
      Math.min(f.long, Math.max(0, (F - OLD - f.late - f.from.x) / Math.cos(LEAN)))
  pack.sticks(
    'actin',
    times.map((t) =>
      threads.map((f): [Vector3, Vector3] => {
        const F = front(t),
          b = grown(f, F),
          a = Math.min(lost(f, F), b)
        return [along(f, a), along(f, b)]
      }),
    ),
    3.7,
    HUE.blue,
    { times, ...EVEN },
  )
  // round ends, so that a thread does not look sawn off
  pack.balls(
    'ends',
    times.map((t) =>
      threads.flatMap((f): Item[] => {
        const b = grown(f, front(t)),
          a = Math.min(lost(f, front(t)), b),
          s = b > 1 && a < b ? 3.7 : 0
        return [
          { p: along(f, a), s },
          { p: along(f, b), s },
        ]
      }),
    ),
    HUE.blue,
    { times, spec: 0.1, ...EVEN },
  )
  pack.balls(
    'joints',
    times.map((t) =>
      threads.map((f, i): Item => {
        const F = front(t),
          s = grown(f, F) > 2 && lost(f, F) < 4 ? 6 : 0
        return { p: joints[i], s }
      }),
    ),
    HUE.honey,
    { times, spec: 0.15, ...EVEN },
  )
  // loose pieces of actin, carried along to the edge
  const loose = Array.from({ length: 70 }, () => ({
    x: -r() * 330 - 20,
    y: (r() * 2 - 1) * 70,
    z: -6 - r() * (D - 14),
  }))
  pack.balls(
    'loose actin',
    [0, 1].map((t) => loose.map(({ x, y, z }): Item => ({ p: V(skinAt(front(t), y) + x, y, z), s: 3.7 }))),
    HUE.sky,
    { ...ends, spec: 0.1 },
  )

  // the ground: thick fibers that never move
  const fibers = new Tubes(),
    rows = [-10, -46, -82],
    TOP = -H - 23
  rows.forEach((z, k) => {
    const line = Array.from({ length: 16 }, (_, i) =>
        V(-470 + i * 64, TOP - 11 + 1.2 * Math.sin(i * 1.3 + k * 2), z),
      ),
      [P] = resample(line, [1, 1], 4)
    fibers.add(P, 11, 12, HUE.stone)
  })
  for (const [y, z, lean] of [
    [-38, -28, 10],
    [-44, -66, -12],
    [-62, -8, -8],
    [-66, -48, 9],
  ]) {
    const line = Array.from({ length: 16 }, (_, i) =>
        V(-470 + i * 64, TOP + y + (lean * (i - 7.5)) / 7.5 + 2 * Math.sin(i * 1.7 + z), z),
      ),
      [P] = resample(line, [1, 1], 4)
    fibers.add(P, 10, 12, HUE.stone)
  }
  pack.mesh('ground', fibers.build(), { spec: 0.05 })

  // the grips: they reach through the membrane, hold a fiber below and the threads above
  const grips: { x: number; z: number; link: Vector3 }[] = []
  for (let i = 0; i < 17; i++) {
    const x = -330 + i * 33 + (r() - 0.5) * 8,
      z = rows[(i * 2) % 3]
    // the nearest point of a thread above it
    let best = V(x, -50, z),
      near = 1e9
    for (const f of threads)
      for (let s = 0; s < f.long; s += 6) {
        const p = along(f, s),
          d = Math.hypot(p.x - x - 4, (p.y + H - 26) * 1.1, (p.z - z) * 0.7)
        if (d < near && p.y > -H + 12) [near, best] = [d, p]
      }
    grips.push({ x, z, link: best })
  }
  const hold = (x: number, t: number) => {
    const F = front(t)
    return smooth(H + 8, H + 62, F - x) * (1 - smooth(OLD - 24, OLD + 10, F - x))
  }
  const legs = (k: -1 | 1) =>
    times.map((t) =>
      grips.map(({ x, z }): [Vector3, Vector3] => {
        const on = hold(x, t),
          y = -H - (T + 18) * on
        return [V(x + k * 2.2 * on, y, z), V(x + k * 5 * Math.min(1, on * 5), mix(-H, -H + 9, on), z)]
      }),
    )
  for (const k of [-1, 1] as const)
    pack.sticks(k < 0 ? 'integrin' : 'integrin, other half', legs(k), 2.5, k < 0 ? HUE.berry : HUE.plum, {
      times,
      ...EVEN,
    })
  pack.balls(
    'integrin heads',
    times.map((t) =>
      grips.flatMap(({ x, z }) => {
        const on = hold(x, t)
        return [-1, 1].map((k): Item => ({
          p: V(x + k * 3.4, -H - T - 18.5 * on, z),
          s: 5.2 * smooth(0, 0.3, on),
        }))
      }),
    ),
    grips.flatMap(() => [HUE.berry, HUE.plum]),
    { times, spec: 0.15, ...EVEN },
  )
  pack.balls(
    'integrin feet',
    times.map((t) =>
      grips.flatMap(({ x, z }) => {
        const on = hold(x, t)
        return [-1, 1].map((k): Item => ({
          p: V(x + k * 5, mix(-H, -H + 9, on), z),
          s: 3 * smooth(0, 0.3, on),
        }))
      }),
    ),
    grips.flatMap(() => [HUE.berry, HUE.plum]),
    { times, spec: 0.1, ...EVEN },
  )
  pack.sticks(
    'links',
    times.map((t) =>
      grips.map(({ x, z, link }): [Vector3, Vector3] => {
        const a = V(x, mix(-H, -H + 9, hold(x, t)), z),
          on = smooth(0.35, 1, hold(x, t))
        return [a, a.clone().lerp(link, on)]
      }),
    ),
    2.2,
    HUE.leaf,
    { times, ...EVEN },
  )
  return {
    'crawl-0': pack,
    joints: joints.filter((p) => p.z > -40 && p.x > -20 && p.x < 40),
    grip: grips.map((g) => V(g.x, -H - 20, g.z)),
  }
}

// ---- cells lying flat on a dish ---------------------------------------------
/** A cell stuck to the ground: broad, thin at the edge, higher in the middle, its foot at y = 0.
 *  `reach`: only the part of its skin within this distance of the middle, a hair above it. */
function flatCell(shape: (a: number) => number, tall: number, reach = Infinity, A = 56, R = 9) {
  const pos: number[] = [0, 0, 0],
    idx: number[] = []
  for (let i = 0; i <= R; i++)
    for (let j = 0; j < A; j++) {
      const a = (j / A) * 2 * Math.PI,
        long = shape(a),
        q = Math.min(Math.sin(((i / R) * Math.PI) / 2), reach / long),
        high = 1 - q * q
      pos.push(
        Math.cos(a) * long * q,
        tall * (0.4 * Math.sqrt(high) + 0.6 * high) + (reach < Infinity ? 0.3 : 0),
        Math.sin(a) * long * q,
      )
      if (!i) continue
      const at = 1 + i * A + j,
        next = 1 + i * A + ((j + 1) % A)
      idx.push(at, at - A, next, next, at - A, next - A)
    }
  pos[1] = pos[4]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
/** Pushes points apart until they are `gap` from each other, and keeps them within `room`. */
function settle(
  ps: Vector3[],
  gap: (i: number, j: number) => number,
  room: number,
  pull = 0.01,
  rounds = 500,
) {
  for (let t = 0; t < rounds; t++)
    ps.forEach((p, i) => {
      p.multiplyScalar(1 - pull)
      ps.forEach((q, j) => {
        const d = p.clone().sub(q),
          l = d.length() || 0.01
        if (i !== j && l < gap(i, j)) p.addScaledVector(d, ((gap(i, j) - l) / l) * 0.3)
      })
      if (p.length() > room) p.setLength(room)
    })
  return ps
}
/** Halves a crowd again and again, so that every early cell stands where its children will be. */
function familyOf(last: Vector3[], r: () => number) {
  const stages: number[][][] = [[last.map((_, i) => i)]]
  while (stages[0][0].length > 1)
    stages.unshift(
      stages[0].flatMap((g) => {
        const m = g.reduce((s, i) => s.add(last[i]), V()).divideScalar(g.length)
        let best = V(1, 0, 0),
          wide = 0
        for (let k = 0; k < 24; k++) {
          const a = r() * Math.PI,
            d = V(Math.cos(a), 0, Math.sin(a)),
            w = g.reduce((s, i) => s + last[i].clone().sub(m).dot(d) ** 2, 0)
          if (w > wide) [wide, best] = [w, d]
        }
        const line = [...g].sort((a, b) => last[a].dot(best) - last[b].dot(best))
        return [line.slice(0, g.length / 2), line.slice(g.length / 2)]
      }),
    )
  return stages.reverse() // 1 group, 2, 4 ...
}

/** Two dishes with the same cells at the start. Units: micrometres. The dishes are far too small. */
export function dishes() {
  const pack = new Pack(),
    r = rng(9),
    ROOM = 66,
    FAR = 88, // from the middle to the centre of either dish
    N = 64,
    left = V(-FAR, 0, 0),
    right = V(FAR, 0, 0)
  // the crowd at the end: a full floor, and a second layer on top of it
  const floor = 46,
    spots = Array.from({ length: N }, (_, i) => {
      const a = i * 2.399963,
        q = Math.sqrt(((i % floor) + 0.5) / floor) * (i < floor ? ROOM - 8 : 36)
      return V(Math.cos(a) * q, 0, Math.sin(a) * q)
    })
  const low = settle(spots.slice(0, floor), () => 17.2, ROOM - 9, 0.002),
    high = settle(spots.slice(floor), () => 16, 38, 0.004),
    last = [...low, ...high],
    stages = familyOf(last, r).slice(3) // 8, 16, 32, 64
  const placed = stages.map((groups, k) => {
    const ps = groups.map((g) => g.reduce((s, i) => s.add(last[i]), V()).divideScalar(g.length))
    return k < 3
      ? settle(ps, () => 19, ROOM - 12, 0, 300)
      : last.map((_, i) => ps[groups.findIndex((g) => g[0] === i)])
  })
  // one item for every cell of the end; those that are not born yet hide in their mother
  const stateOf = (k: number) => {
    const at: { p: Vector3; lead: boolean }[] = []
    stages[k].forEach((g, j) => g.forEach((i) => (at[i] = { p: placed[k][j], lead: i === Math.min(...g) })))
    return at
  }
  const all = stages.map((_, k) => stateOf(k)),
    // when each cell divides: a little apart from each other
    jitter = Array.from({ length: N }, () => r()),
    turns = [
      [0.06, 0.24],
      [0.42, 0.62],
      [0.7, 0.92],
    ],
    times = film(0, 1, 40),
    /** where cell i is at moment t if it can keep dividing up to stage `most` */
    walk = (i: number, t: number, most: number) => {
      let p = all[0][i].p.clone(),
        grown = all[0][i].lead ? 1 : 0
      for (let k = 0; k < most; k++) {
        const mother = stages[k].findIndex((g) => g.includes(i)),
          [a, b] = turns[k],
          from = a + jitter[mother] * (b - a) * 0.5,
          f = step(from, from + (b - a) * 0.5, t)
        p = p.lerp(all[k + 1][i].p, f)
        if (!all[k][i].lead && all[k + 1][i].lead) grown = f > 0 ? 1 : 0
      }
      return { p, s: grown }
    }
  // one outline for all, turned and sized a little differently
  const cell = flatCell((a) => 9.4 * (1 + 0.07 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a)), 5),
    turnOf = Array.from({ length: N }, () => new THREE.Quaternion().setFromAxisAngle(up, r() * 6.28)),
    sizeOf = Array.from({ length: N }, () => 0.93 + r() * 0.14),
    lift = (i: number, t: number) => (i < floor ? 0 : 5.4 * step(0.7, 0.92, t))
  pack.swarm(
    'tumor cells',
    cell,
    times.map((t) =>
      last.map((_, i): Item => {
        const w = walk(i, t, 3)
        return { p: w.p.clone().add(right).setY(lift(i, t)), q: turnOf[i], s: w.s * sizeOf[i] }
      }),
    ),
    HUE.coral,
    { times, spec: 0.15, ...EVEN },
  )
  pack.balls(
    'tumor nuclei',
    times.map((t) =>
      last.map((_, i): Item => {
        const w = walk(i, t, 3)
        return {
          p: w.p
            .clone()
            .add(right)
            .setY(3.1 + lift(i, t)),
          s: w.s * 3.6,
        }
      }),
    ),
    HUE.brick,
    { times, spec: 0.1, ...EVEN },
  )
  // the normal cells start the same, stop at sixteen, and seven of them die
  const kept = last.map((_, i) => i).filter((i) => all[1][i].lead),
    order = [...kept].sort((a, b) => jitter[a] - jitter[b]),
    doomed = new Map(order.slice(0, 7).map((i, n) => [i, 0.5 + n * 0.055])),
    life = (i: number, t: number) => 1 - step(doomed.get(i) ?? 9, (doomed.get(i) ?? 9) + 0.12, t)
  pack.swarm(
    'normal cells',
    cell,
    times.map((t) =>
      kept.map((i): Item => {
        const w = walk(i, t, 1),
          l = life(i, t)
        return {
          p: w.p.clone().add(left),
          q: turnOf[i],
          s: w.s * sizeOf[i] * (l > 0.02 ? mix(0.34, 1, l) : 0),
        }
      }),
    ),
    HUE.sky,
    { times, spec: 0.15, ...EVEN },
  )
  pack.balls(
    'normal nuclei',
    times.map((t) =>
      kept.map((i): Item => {
        const w = walk(i, t, 1)
        return { p: w.p.clone().add(left).setY(2.4), s: w.s * 3.4 * life(i, t) }
      }),
    ),
    HUE.navy,
    { times, spec: 0.1, ...EVEN },
  )
  // a dying cell shrinks and falls into small round pieces
  const crumbs = [...doomed].flatMap(([i, start]) =>
    Array.from({ length: 9 }, (_, n) => ({
      i,
      start,
      d: V(Math.cos(n * 2.4) * Math.sqrt(n) * 1.9, 1.6, Math.sin(n * 2.4) * Math.sqrt(n) * 1.9),
      s: 1.3 + r() * 1.2,
      dark: n % 3 === 0,
    })),
  )
  pack.balls(
    'what is left of them',
    times.map((t) =>
      crumbs.map(({ i, start, d, s }): Item => ({
        p: walk(i, 1, 1)
          .p.clone()
          .add(left)
          .addScaledVector(d, step(start + 0.03, start + 0.16, t)),
        s: s * step(start + 0.03, start + 0.1, t),
      })),
    ),
    crumbs.map((c) => (c.dark ? HUE.navy : HUE.sky)),
    { times, spec: 0.15, ...EVEN },
  )
  // the signals, afloat above both dishes, until they are washed away
  const signals: Vector3[] = []
  while (signals.length < 46) {
    const a = r() * 6.28,
      p = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(Math.sqrt(r()) * (ROOM - 6))
    p.y = 9 + r() * 5
    if (signals.every((q) => q.distanceTo(p) > 10.5)) signals.push(p)
  }
  const calm = [0, 0.24, 0.27, 0.3, 0.33, 0.36, 1]
  pack.balls(
    'signals',
    calm.map((t) =>
      [left, right].flatMap((c) =>
        signals.map((p, i): Item => ({
          p: p.clone().add(c),
          s: 1.9 * (1 - step(0.24 + (i % 5) * 0.012, 0.3 + (i % 5) * 0.012, t)),
        })),
      ),
    ),
    HUE.honey,
    { times: calm, spec: 0.2, ...EVEN },
  )
  // the two dishes
  const rim = [
      [0, -1.6], [ROOM + 4, -1.6], [ROOM + 5.4, -0.6], [ROOM + 5.4, 13], [ROOM + 4.6, 13.8], [ROOM + 3.6, 13],
      [ROOM + 3.6, 0.2], [ROOM + 3, -0.4], [0, -0.4],
    ].map(([x, y]) => new THREE.Vector2(x, y)), // prettier-ignore
    glass = new THREE.LatheGeometry(rim.slice(1, 8), 90),
    base = new THREE.CylinderGeometry(ROOM + 3.6, ROOM + 3.6, 0.8, 90).translate(0, -0.9, 0)
  const both = [left, right].map((p) => ({ p }))
  pack
    .swarm('floor of the dish', base, both, HUE.ice, { spec: 0.05 })
    .swarm('glass, far side', glass, both, HUE.sky, { side: 'back', alpha: 0.35, alphaRim: 0.75, order: 1 })
    .swarm('glass', glass, both, HUE.sky, { alpha: 0.18, alphaRim: 0.8, alphaPow: 1.8, order: 9, spec: 0.4 })
  const deadAt = walk(order[0], 1, 1).p.clone().add(left)
  return {
    'dishes-0': pack,
    dead: deadAt,
    alive: order.slice(7, 11).map((i) => walk(i, 1, 1).p.clone().add(left)),
  }
}

// ---- a grown cell made young again ------------------------------------------
/** Units: micrometres. Seen from above at a slant. */
export function young() {
  const pack = new Pack(),
    r = rng(27),
    N = 32,
    RED = HUE.brick
  /** a long, thin skin cell: distance to its edge at angle a */
  const spindle = (long: number, wide: number, seed: number) => (a: number) => {
    const c = Math.abs(Math.cos(a)),
      s = Math.abs(Math.sin(a)),
      f = ((c / long) ** 1.15 + (s / wide) ** 1.15) ** (-1 / 1.15)
    return f * (1 + 0.1 * noise(Math.cos(a) * 1.8 + seed, Math.sin(a) * 1.8, seed))
  }
  const grownup = flatCell(spindle(56, 17, 1), 5),
    // the others lie around it and never change
    others = [
      { p: V(-79, 0, -26), a: 0.95, k: 0.86 },
      { p: V(-80, 0, 37), a: -0.85, k: 0.82 },
      { p: V(80, 0, -27), a: -0.9, k: 0.84 },
      { p: V(78, 0, 38), a: 0.95, k: 0.86 },
      { p: V(-4, 0, -58), a: 0.1, k: 0.9 },
      { p: V(6, 0, 62), a: -0.08, k: 0.86 },
    ].map(({ p, a, k }) => ({ p, q: new THREE.Quaternion().setFromAxisAngle(up, a), s: k }))
  pack.swarm('other skin cells', flatCell(spindle(46, 13, 4), 4.6), others, HUE.leaf, {
    side: 'double',
    spec: 0.12,
  })
  pack.swarm(
    'nuclei of the others',
    new THREE.SphereGeometry(1, 24, 16).scale(8, 3.4, 5.6),
    others.map((o) => ({ ...o, p: o.p.clone().setY(3.4) })),
    HUE.plum,
    { spec: 0.1 },
  )
  // the one that changes: a new color spreads from its nucleus, and it draws in its arms
  const shapeAt = (t: number) => {
      const f = step(0.36, 0.52, t),
        s = spindle(56, 17, 1)
      return (a: number) => mix(s(a), 11 * (1 + 0.04 * Math.sin(3 * a)), f)
    },
    spreadAt = (t: number) => mix(0, 60, step(0.24, 0.42, t)),
    then = [0, ...film(0.36, 0.52, 8)],
    paint = film(0.24, 0.52, 14),
    tall = (t: number) => mix(5, 7.5, step(0.36, 0.52, t)),
    away = gone(grownup, V(0, 1, 0))
  pack.mesh('skin cell', [...then.map((t) => flatCell(shapeAt(t), tall(t))), away], {
    times: [...then, 0.521],
    color: HUE.leaf,
    spec: 0.12,
    ...EVEN,
  })
  pack.mesh(
    'the new state',
    [...paint.map((t) => flatCell(shapeAt(t), tall(t), Math.max(0.01, spreadAt(t)))), away],
    { times: [...paint, 0.521], color: RED, spec: 0.12, ...EVEN },
  )
  // its nucleus, with the DNA inside, and four proteins that settle on it
  const NUC = V(0, 6, 0),
    wide = V(12.5, 7, 9.5),
    room = [0, 0.4, 0.5, 0.512],
    big = [1, 1, 0.74, 0],
    nucleus = new THREE.SphereGeometry(1, 40, 24).scale(wide.x, wide.y, wide.z),
    shell = room.map((_, k) => [{ p: NUC, s: big[k] }])
  pack
    .swarm('nucleus, far side', nucleus, shell, HUE.plum, {
      times: room,
      side: 'back',
      alpha: 0.4,
      alphaRim: 0.7,
      order: 1,
    })
    .swarm('nucleus', nucleus, shell, HUE.plum, {
      times: room,
      alpha: 0.1,
      alphaRim: 0.95,
      alphaPow: 1.9,
      order: 8,
    })
  const DNA: Vector3[] = []
  for (let s = 0; s < 4; s++) {
    const p = randomDir(r).multiplyScalar(0.5),
      d = randomDir(r)
    for (let i = 0; i < 110; i++) {
      d.addScaledVector(randomDir(r), 0.42).normalize()
      p.addScaledVector(d, 0.062)
      if (p.length() > 0.8) {
        p.setLength(0.8)
        d.addScaledVector(p, -1.2).normalize()
      }
      DNA.push(p.clone())
    }
  }
  const inNucleus = (p: Vector3, k = 1) => V(p.x * wide.x * k, p.y * wide.y * k, p.z * wide.z * k).add(NUC)
  pack.balls(
    'DNA',
    room.map((_, k) => DNA.map((p): Item => ({ p: inNucleus(p, big[k]), s: 0.46 * big[k] }))),
    HUE.navy,
    { times: room, spec: 0.1 },
  )
  const FOUR = [HUE.honey, HUE.sky, HUE.coral, HUE.mint],
    keys = Array.from({ length: 20 }, (_, i) => {
      const a = (i % 4) * (Math.PI / 2) + Math.PI / 4 + (r() - 0.5) * 0.36
      return {
        from: V(Math.cos(a) * (40 + r() * 13), 9 + r() * 4, Math.sin(a) * (30 + r() * 9) + 4),
        to: DNA[Math.floor(((i * 37) % 97) * 4.4) + 8].clone().multiplyScalar(0.95),
        late: (i % 7) * 0.012,
      }
    }),
    steps = [...film(0, 0.3, 10), 0.4, 0.5, 0.512]
  pack.balls(
    'four proteins',
    steps.map((t) =>
      keys.map(({ from, to, late }, i): Item => {
        const f = step(0.05 + late, 0.2 + late, t),
          k = t > 0.45 ? (t < 0.51 ? 0.74 : 0) : 1,
          p = from.clone().lerp(inNucleus(to, k || 0.7), f)
        p.y += Math.sin(Math.PI * f) * 5
        return { p: p.add(V(Math.sin(i + t * 20) * 0.8 * (1 - f), 0, 0)), s: 1.75 * k }
      }),
    ),
    keys.map((_, i) => FOUR[i % 4]),
    { times: steps, spec: 0.2, ...EVEN },
  )
  // the colony: small round cells with large nuclei, close together, that keep dividing
  const last = settle(
      Array.from({ length: N }, (_, i) => {
        const a = i * 2.399963,
          q = Math.sqrt(i + 0.5) * 6
        return V(Math.cos(a) * q * 1.12, 0, Math.sin(a) * q * 0.9)
      }),
      () => 11.7,
      46,
      0.02,
    ),
    stages = familyOf(last, r),
    placed = stages.map((groups, k) => {
      const ps = groups.map((g) => g.reduce((s, i) => s.add(last[i]), V()).divideScalar(g.length))
      return k === stages.length - 1 ? ps : settle(ps, () => 13, 40, 0.01, 200)
    }),
    find = stages.map((groups) => last.map((_, i) => groups.findIndex((g) => g.includes(i)))),
    lead = (k: number, i: number) => Math.min(...stages[k][find[k][i]]) === i,
    late = film(0.52, 1, 32),
    size = [11, 9.6, 8.6, 7.9, 7.5, 7.3],
    jitter = Array.from({ length: N }, () => r()),
    grow = (i: number, t: number) => {
      let p = placed[0][0].clone(),
        s = size[0],
        there = i === 0
      for (let k = 0; k < 5; k++) {
        const a = 0.54 + k * 0.088,
          f = step(a + jitter[find[k][i]] * 0.03, a + 0.055 + jitter[find[k][i]] * 0.03, t)
        p = p.lerp(placed[k + 1][find[k + 1][i]], f)
        s = mix(s, size[k + 1], f)
        if (!lead(k, i) && lead(k + 1, i)) there = f > 0
      }
      return { p, s: there ? s : 0 }
    },
    small = flatCell((a) => 1 + 0.04 * Math.sin(3 * a), 0.7, Infinity, 36, 6),
    after = late.slice(1)
  // it waits, unseen, until the old cell has drawn in to exactly its shape
  pack.swarm(
    'stem cells',
    small,
    [0, 0.518, 0.519, ...after].map((t) =>
      last.map((_, i): Item => {
        const w = grow(i, Math.max(0.521, t))
        return { p: w.p, s: t < 0.5185 ? 0 : w.s }
      }),
    ),
    RED,
    { times: [0, 0.518, 0.519, ...after], side: 'double', spec: 0.15, ...EVEN },
  )
  // the solid nucleus fills the see-through one from within, then takes its place
  pack.balls(
    'nuclei of the stem cells',
    [0, 0.45, 0.5, 0.521, ...after].map((t) =>
      last.map((_, i): Item => {
        const w = grow(i, Math.max(0.521, t))
        return { p: w.p.clone().setY(0.42 * w.s + 1), s: t < 0.46 ? 0 : w.s * 0.56 }
      }),
    ),
    HUE.plum,
    { times: [0, 0.45, 0.5, 0.521, ...after], spec: 0.12, ...EVEN },
  )
  return { 'young-0': pack }
}

// ---- a virus that borrows ribosomes -----------------------------------------
/** Units: nanometres. Virus and ribosome are measured shapes at one scale: they are the same size. */
export function borrow() {
  const pack = new Pack(),
    r = rng(63),
    TOPS = 66, // the skin of the cell
    HALF = 215,
    LOW = -118
  // the shell: 60 copies of three proteins, each protein one ball at its measured centre
  const entry = gunzipSync(readFileSync('build/atlas/data/2PLV.pdb.gz')).toString().split('\n'),
    rows = entry
      .filter((l) => /^REMARK 350 +BIOMT/.test(l))
      .map((l) => l.slice(23).trim().split(/\s+/).map(Number)),
    turns = Array.from({ length: 60 }, (_, k) => {
      const [a, b, c] = rows.slice(k * 3, k * 3 + 3)
      return new THREE.Matrix4().set(
        ...([...a.slice(0, 4), ...b.slice(0, 4), ...c.slice(0, 4), 0, 0, 0, 1] as Parameters<
          THREE.Matrix4['set']
        >),
      )
    }),
    CA = entry
      .filter((l) => l.startsWith('ATOM') && l.slice(12, 16).trim() === 'CA' && '123'.includes(l[21]))
      .map((l) => ({ chain: l[21], p: V(+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)) })),
    whole = turns.flatMap((m) => CA.map((a) => a.p.clone().applyMatrix4(m))),
    heart = whole.reduce((s, p) => s.add(p), V()).divideScalar(whole.length),
    wideShell = whole.reduce((m, p) => Math.max(m, p.distanceTo(heart)), 0) / 5,
    proteins = turns.flatMap((m) =>
      ['1', '2', '3'].map((c) => {
        const mine = CA.filter((a) => a.chain === c)
        return mine
          .reduce((s, a) => s.add(a.p), V())
          .divideScalar(mine.length)
          .applyMatrix4(m)
          .sub(heart)
          .divideScalar(10)
      }),
    ),
    PARTS = proteins.length,
    tintOf = (i: number) => [HUE.sea, HUE.mint, HUE.leaf][i % 3]
  // the cell: a pale block with its skin on top
  const wave = (x: number, z = 0) => TOPS + 2.4 * noise(x * 0.012, 2, z * 0.02),
    floorShape = new THREE.Shape()
  floorShape.moveTo(-HALF, wave(-HALF))
  for (let x = -HALF + 5; x <= HALF; x += 5) floorShape.lineTo(x, wave(x))
  floorShape.lineTo(HALF, LOW + 26)
  floorShape.quadraticCurveTo(HALF, LOW, HALF - 26, LOW)
  floorShape.lineTo(-HALF + 26, LOW)
  floorShape.quadraticCurveTo(-HALF, LOW, -HALF, LOW + 26)
  const pane = new THREE.ShapeGeometry(floorShape, 12).scale(1.095, 1.04, 1).translate(0, 0, -52)
  pack.mesh('inside of the cell', pane, { color: HUE.sand, spec: 0, rimAmt: 0, side: 'double' })
  const T = 2.6,
    skinOf = () => {
      const pos: number[] = [],
        col: number[] = [],
        idx: number[] = [],
        A = 60,
        coral = new THREE.Color(HUE.coral),
        sand = new THREE.Color(HUE.sand)
      const grid = (z0: number, y0: number, z1: number, y1: number, c: THREE.Color) => {
        const first = pos.length / 3
        for (let i = 0; i <= A; i++)
          for (const [z, y] of [
            [z0, y0],
            [z1, y1],
          ]) {
            const x = mix(-HALF, HALF, i / A)
            pos.push(x, wave(x, z < -1 ? z : 0) + y, z)
            col.push(c.r, c.g, c.b)
          }
        for (let i = 0; i < A; i++) {
          const a = first + i * 2
          idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
        }
      }
      grid(0, T, -54, T, coral)
      grid(-54, -T, 0, -T, coral)
      grid(0, -T, 0, T, sand)
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
      g.setIndex(idx)
      g.computeVertexNormals()
      return g
    }
  pack.mesh('skin of the cell', skinOf(), { side: 'double', spec: 0.2 })

  // the genome of the virus: a coil in the shell, a thread in the cell
  const DOOR = -150,
    N = 330,
    coil = (n: number, wide: number) => {
      const out: Vector3[] = [],
        p = V(0, 0, 0),
        d = V(1, 0, 0)
      for (let i = 0; i < n; i++) {
        d.addScaledVector(randomDir(r), 0.5).normalize()
        p.addScaledVector(d, 1.7)
        if (p.length() > wide) {
          p.setLength(wide)
          d.addScaledVector(p, -0.12).normalize()
        }
        out.push(p.clone())
      }
      return out
    },
    path = (() => {
      const pts: Vector3[] = [],
        curve = new THREE.CatmullRomCurve3(
          Array.from({ length: 200 }, (_, i) => {
            const u = i / 199
            return V(
              mix(-176, 176, u),
              6 + 17 * Math.sin(u * 23) * Math.sin(Math.PI * Math.min(1, u * 6 + 0.1) * 0.5),
              -20 + 5 * Math.cos(u * 23),
            )
          }),
        )
      curve.arcLengthDivisions = 1200
      for (let i = 0; i < N; i++) pts.push(curve.getPointAt(i / (N - 1)))
      return pts
    })(),
    start = V(DOOR, TOPS + 62, -8),
    sit = V(DOOR, wave(DOOR) + T + wideShell / 2 + 0.5, -8),
    virusAt = (t: number) => start.clone().lerp(sit, step(0.02, 0.11, t)),
    curled = coil(N, 9),
    door = V(DOOR, wave(DOOR), -8)
  /** the way of one bead: out of the shell, through the door, along to its place */
  const enter = (i: number, t: number) => {
    const a = 0.13 + (1 - i / N) * 0.1,
      home = virusAt(t).add(curled[i]),
      f = (t - a) / 0.035,
      g = step(a + 0.035, a + 0.115, t)
    if (f <= 0) return home
    if (f < 1) return home.lerp(door.clone().add(V(0, -9 * f, 0)), f)
    return door
      .clone()
      .add(V(0, -9, 0))
      .lerp(path[i], g)
  }
  const sip = [0, ...film(0.02, 0.12, 5), ...film(0.13, 0.35, 22)]
  pack.balls(
    'genome',
    sip.map((t) => path.map((_, i): Item => ({ p: enter(i, t), s: 1.45 }))),
    HUE.berry,
    { times: sip, spec: 0.12, ...EVEN },
  )
  const land = film(0, 0.12, 6)
  pack.balls(
    'first virus',
    land.map((t) => proteins.map((p): Item => ({ p: p.clone().add(virusAt(t)), s: 3.1 }))),
    proteins.map((_, i) => tintOf(i)),
    { times: land, spec: 0.12, ...EVEN },
  )

  // ribosomes of the cell: they wait, take hold of the thread, and read along it
  const pts = readFileSync('build/atlas/data/4UG0.txt', 'utf8')
      .split('\n')
      .filter((l) => l && l[0] !== '#')
      .map((l) => {
        const [chain, name, x, y, z] = l.split(' ')
        return { chain, name, p: V(+x, +y, +z) }
      }),
    small = (c: string) => c[0] === 'S',
    ca = centre(pts.filter((a) => small(a.chain))),
    cb = centre(pts.filter((a) => !small(a.chain))),
    atoms = align(pts, centre(pts), ca.clone().sub(cb), V(0.2, 0.1, 1)),
    halves = [true, false].map((s) => {
      const mine = atoms.filter((a) => small(a.chain) === s)
      return paint(
        skin(
          mine.map((a) => ({ p: a.p, r: 6.5 })),
          11,
          0,
          1.5,
        ),
        mine,
        (a) => (a.name === 'CA' ? (s ? HUE.brick : HUE.navy) : s ? HUE.amber : HUE.blue),
        22,
      )
    }),
    machine = mergeGeometries(
      halves.map((g) => {
        const x = g.index ? g.toNonIndexed() : g
        for (const k of Object.keys(x.attributes))
          if (!['position', 'normal', 'color'].includes(k)) x.deleteAttribute(k)
        return x
      }),
    )!.scale(0.1, 0.1, 0.1)
  // the thread runs between the two halves
  const LINE = 5.5
  const readers = [0, 1, 2, 3].map((k) => ({
      rest: V(104 - k * 64, k % 2 ? -72 : -58, -22),
      on: 0.35 + k * 0.03,
      from: 0.62 - k * 0.17,
      to: 0.97 - k * 0.19,
    })),
    readAt = (k: number, t: number) => {
      const x = readers[k],
        u = mix(x.from, x.to, step(x.on + 0.05, 0.9, t)),
        p = path[Math.round(u * (N - 1))].clone().add(V(0, -LINE, 0)),
        f = step(x.on - 0.06, x.on + 0.05, t)
      return x.rest.clone().lerp(p, f)
    },
    works = [0, ...film(0.28, 0.92, 24)]
  pack.swarm(
    'ribosomes',
    machine,
    works.map((t) => readers.map((_, k): Item => ({ p: readAt(k, t), q: new THREE.Quaternion() }))),
    HUE.white,
    { times: works, spec: 0.15, ...EVEN },
  )

  // new threads, copied from the first
  const NEW = 7,
    M = 110,
    seats = Array.from({ length: NEW }, (_, k) => V(-174 + k * 58, k % 2 ? -83 : -60, -18)),
    packed = Array.from({ length: NEW }, () => coil(M, 9)),
    copy = film(0.4, 0.9, 26)
  pack.balls(
    'new genomes',
    [0, ...copy].map((t) =>
      packed.flatMap((c, k) =>
        c.map((p, i): Item => {
          const a = 0.42 + k * 0.05 + (i / M) * 0.06,
            f = step(a, a + 0.1, t),
            // copied along the stretch of the thread above its later home
            mould = path[Math.min(N - 1, Math.round(((k + i / M) / NEW) * (N - 1)))],
            q = mould
              .clone()
              .add(V(0, 0, 4))
              .lerp(p.clone().add(seats[k]), f)
          return { p: q, s: 1.45 * step(a - 0.01, a + 0.02, t) }
        }),
      ),
    ),
    HUE.berry,
    { times: [0, ...copy], spec: 0.12, ...EVEN },
  )
  // new shell proteins come out of the ribosomes and close around the new threads
  const born = Array.from({ length: NEW * PARTS }, (_, n) => {
      const k = Math.floor(n / PARTS),
        i = n % PARTS,
        at = 0.42 + k * 0.05 + ((n * 0.618034) % 1) * 0.09,
        // the nearest reader makes them
        maker = [0, 1, 2, 3].sort(
          (a, b) => Math.abs(readAt(a, at).x - seats[k].x) - Math.abs(readAt(b, at).x - seats[k].x),
        )[0]
      return { k, i, maker, at, by: randomDir(r).multiplyScalar(18 + r() * 9) }
    }),
    close = [0, ...film(0.42, 0.98, 34)]
  pack.balls(
    'new shell proteins',
    close.map((t) =>
      born.map(({ k, i, maker, at, by }): Item => {
        const out = step(at, at + 0.08, t),
          shut = step(0.55 + k * 0.05 + (i % 9) * 0.004, 0.63 + k * 0.05 + (i % 9) * 0.004, t),
          from = readAt(maker, Math.min(t, at)).add(V(0, -12, 0)),
          near = seats[k].clone().addScaledVector(by, 1),
          p = from.lerp(near, out).lerp(seats[k].clone().add(proteins[i]), shut)
        return { p, s: 3.1 * step(at - 0.005, at + 0.03, t) }
      }),
    ),
    born.map((b) => tintOf(b.i)),
    { times: close, spec: 0.12, ...EVEN },
  )
  return {
    'borrow-0': pack,
    wide: V(wideShell, 0, 0),
    seat: seats[3],
    corners: V(machine.attributes.position.count, 0, 0),
  }
}

export const drawings = { traffic, crawl, dishes, young, borrow }
