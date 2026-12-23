// Drawn by hand, at true sizes where there are any: microscopes, labels, signals between cells,
// and the way an antibody gene is put together.
import { HUE } from '../../../src/atlas/palette'
import * as THREE from 'three'
import type { BufferGeometry, Vector3 } from 'three'
import { Tubes, noise, resample, rng, smoothNormals } from '../../../src/engine/geometry'
import { V, centre, paint, skin } from '../molecules'
import { frame, moved, readEntry } from '../molecule'
import { Pack, type Item } from '../pack'
import { tubulin } from './machines'

type Points = Record<string, Vector3>
type Rod = [Vector3, Vector3]
const UP = V(0, 1, 0),
  soft = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }

// ---- microscopes, in nanometers ----------------------------------------------
const PF = 13,
  RISE = 8,
  WALL = 11.2
/** Light that fades towards its edge, as a blurred image does. */
const GLOW = { alpha: 0.62, alphaRim: 0, alphaPow: 1.15, spec: 0, order: 3 }
/** Three microtubules in a round field: two side by side, 110 nm apart, and one across. */
const field = (R: number) => {
  const d1 = V(0.5, 1, 0).normalize(),
    n1 = V(1, -0.5, 0).normalize(),
    d2 = V(1, -0.32, 0).normalize()
  return [
    { a: n1.clone().multiplyScalar(-55), d: d1, z: 0 },
    { a: n1.clone().multiplyScalar(55), d: d1, z: 0 },
    { a: V(-60, -190, 0), d: d2, z: 30 },
  ].map(({ a, d, z }) => {
    const along = -a.dot(d),
      half = Math.sqrt(Math.max(0, R * R - a.clone().addScaledVector(d, along).lengthSq())),
      at = (s: number) =>
        a
          .clone()
          .addScaledVector(d, along + s)
          .setZ(z)
    return { at, d, half }
  })
}
const ringLine = (c: Vector3, R: number, r: number) => {
  const t = new Tubes(),
    P = Array.from({ length: 121 }, (_, i) => {
      const a = (i / 120) * Math.PI * 2
      return c.clone().add(V(Math.cos(a) * R, Math.sin(a) * R, 0))
    })
  return t.add(P, r, 6, HUE.stone).build()
}
/** How a light microscope shows them: each point smeared over about 250 nm. */
function blurred(pack: Pack, name: string, c: Vector3, R: number) {
  const t = new Tubes()
  for (const { at, half } of field(R)) {
    const N = 40,
      P = Array.from({ length: N + 1 }, (_, i) =>
        at(-half * Math.cos((i / N) * Math.PI))
          .multiplyScalar(0.93)
          .add(c),
      ),
      // rounded ends, so nothing is cut off hard
      r = P.map((_, i) => {
        const e = (1 - Math.cos((Math.min(i, N - i) / N) * Math.PI)) / 2,
          k = Math.min(1, (e * 2 * half) / 125)
        return 125 * Math.sqrt(Math.max(0.0001, 1 - (1 - k) ** 2))
      })
    t.add(P, r, 28, HUE.leaf)
  }
  pack.mesh(name, t.build(), GLOW)
}
/** The front half of a microtubule, one ball for each protein. */
const wall = (at: (s: number) => Vector3, d: Vector3, half: number, c: Vector3) => {
  const side = V(-d.y, d.x, 0),
    out: { p: Vector3; beta: boolean }[] = []
  for (let l = Math.ceil(-half / RISE); l < half / RISE; l++)
    for (let k = 0; k < PF; k++)
      for (const beta of [false, true]) {
        const a = (k / PF) * Math.PI * 2,
          s = (l + (k * 1.5) / PF + (beta ? 0.5 : 0)) * RISE
        if (Math.sin(a) < -0.25 || Math.abs(s) > half) continue
        out.push({
          p: at(s)
            .addScaledVector(side, Math.cos(a) * WALL)
            .add(V(0, 0, Math.sin(a) * WALL))
            .add(c),
          beta,
        })
      }
  return out
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r() * 0.9999)) * Math.cos(6.2832 * r())

/** The same three tubes twice: smeared by light on the left, as they are on the right. */
export function limit() {
  const pack = new Pack(),
    R = 560,
    X = [V(-640), V(640)],
    balls: { p: Vector3; beta: boolean }[] = []
  X.forEach((c, i) => pack.mesh('field ' + i, ringLine(c, R + 30, 3.5), { spec: 0 }))
  blurred(pack, 'light', X[0], R)
  for (const { at, d, half } of field(R)) balls.push(...wall(at, d, half, X[1]))
  pack
    .balls(
      'tubes',
      balls.map(({ p }) => ({ p, s: 3.4 })),
      HUE.sea,
      { spec: 0.1 },
    )
    // 200 nm, with short ends, in both fields
    .sticks(
      'ruler',
      X.flatMap((c): Rod[] => {
        const a = c.clone().add(V(130, -400, 160)),
          b = a.clone().add(V(200))
        return [[a, b], ...[a, b].map((p): Rod => [p.clone().add(V(0, -22)), p.clone().add(V(0, 22))])]
      }),
      5,
      HUE.ink,
      { spec: 0 },
    )
  return { 'limit-0': pack }
}

/** The same 180 nm twice: a light microscope sees one smear, an electron microscope the wall. */
export function closer() {
  const pack = new Pack(),
    R = 92,
    X = [V(-112), V(112)],
    balls: { p: Vector3; beta: boolean }[] = [],
    disc = new THREE.CircleGeometry(R, 72).translate(X[0].x, 0, -2)
  X.forEach((c, i) => pack.mesh('field ' + i, ringLine(c, R + 1.5, 0.6), { spec: 0 }))
  pack.mesh('smear', disc, { color: HUE.leaf, alpha: 0.5, alphaRim: 0.5, spec: 0, order: 3 })
  for (const x of [-46, 40]) {
    const d = V(0.18, 1, 0).normalize(),
      a = V(x),
      along = -a.dot(d),
      half = Math.sqrt(R * R - a.clone().addScaledVector(d, along).lengthSq()) - 5
    balls.push(...wall((s) => a.clone().addScaledVector(d, along + s), d, half, X[1]))
  }
  pack.balls(
    'electrons',
    balls.map(({ p }) => ({ p, s: 2.55 })),
    balls.map((b) => (b.beta ? HUE.stone : HUE.slate)),
    { spec: 0.12 },
  )
  return { 'closer-0': pack, points: { count: V(balls.length) } }
}

/** One dot at a time: a few molecules light up, each smear gives one dot, and they add up. */
export function blinking() {
  const pack = new Pack(),
    r = rng(17),
    R = 560,
    X = [V(-640), V(640)],
    STEPS = 36,
    EACH = 9,
    lines = field(R),
    long = lines.reduce((s, l) => s + 2 * l.half, 0),
    spots: Vector3[] = []
  X.forEach((c, i) => pack.mesh('field ' + i, ringLine(c, R + 30, 3.5), { spec: 0 }))
  blurred(pack, 'light', X[0], R)
  while (spots.length < STEPS * EACH) {
    // those that blink together must stay apart, or their smears could not be told from each other
    const now = spots.slice(spots.length - (spots.length % EACH))
    for (let tries = 0; ; tries++) {
      let s = r() * long
      const l = lines.find((q) => (s -= 2 * q.half) < 0)!,
        side = V(-l.d.y, l.d.x, 0),
        p = l.at(s + l.half).addScaledVector(side, gauss(r) * 9)
      if (p.length() < R - 60 && (tries > 60 || now.every((q) => q.distanceTo(p) > 210))) {
        spots.push(p.setZ(0))
        break
      }
    }
  }
  const at = spots.map((p) => p.clone().add(X[1])),
    when = spots.map((_, i) => 1 + Math.floor(i / EACH)),
    N = STEPS + 3,
    times = Array.from({ length: N }, (_, k) => k / (N - 1)),
    states = Array.from({ length: N }, (_, k) => k),
    look = { times, spread: -1, spec: 0 }
  pack
    .swarm(
      'smears',
      new THREE.IcosahedronGeometry(1, 5),
      states.map((k) => at.map((p, i) => ({ p: p.clone().setZ(-130), s: when[i] === k ? 115 : 0.01 }))),
      HUE.leaf,
      { ...look, ...GLOW, alpha: 0.5 },
    )
    .balls(
      'dots',
      states.map((k) => at.map((p, i) => ({ p, s: when[i] <= k ? 9.5 : 0 }))),
      HUE.leaf,
      look,
    )
  return {
    'blinking-0': pack,
    points: { count: V(spots.length, EACH, STEPS), first: at[0], second: at[1], third: at[2] },
  }
}

// ---- labels, in nanometers ----------------------------------------------------
const nm = <T extends { p: Vector3 }>(a: T[]) => a.map((x) => ({ ...x, p: x.p.clone().multiplyScalar(0.1) }))
const plain = (atoms: { p: Vector3 }[], h: number, r: number) =>
  paint(
    skin(
      atoms.map((a) => ({ p: a.p, r })),
      h,
      0,
      1.6,
    ),
    atoms,
    () => HUE.white,
    1.2,
  )
/** An antibody with its two arms up, its stem at the bottom. */
function antibody() {
  const all = readEntry('1IGT').atoms.filter((a) => !a.het && a.name === 'CA'),
    stem = all.filter((a) => 'BD'.includes(a.chain) && a.i > 246),
    up = centre(all).sub(centre(stem)),
    arms = centre(all.filter((a) => a.chain === 'A')).sub(centre(all.filter((a) => a.chain === 'C')))
  return nm(moved(all, frame(all, { front: arms.clone().cross(up), up })))
}
function gfpShape() {
  const all = readEntry('1EMA').atoms.filter((a) => !a.het && ['CA', 'C', 'N', 'CB'].includes(a.name))
  return nm(moved(all, frame(all)))
}
/** The same protein marked in two ways: by antibodies that carry a dye, or by GFP grown onto it. */
export function labels() {
  const pack = new Pack(),
    X = [-62, 62],
    LAYERS = 11,
    H = LAYERS * RISE,
    ig = antibody(),
    top = Math.max(...ig.map((a) => a.p.y)),
    low = Math.min(...ig.map((a) => a.p.y)),
    tube = (x: number, layers: number) =>
      Array.from({ length: layers * PF }, (_, i): Item => {
        const k = i % PF,
          a = (k / PF) * Math.PI * 2
        return {
          p: V(
            x + WALL * Math.cos(a),
            (Math.floor(i / PF) + (k * 1.5) / PF) * RISE - H / 2,
            -WALL * Math.sin(a),
          ),
          q: new THREE.Quaternion().setFromAxisAngle(UP, a),
        }
      }),
    first: Item[] = [],
    second: Item[] = [],
    dye: Item[] = [],
    lamps: Item[] = [],
    ties: Rod[] = []
  const out = (a: number) => V(Math.cos(a), 0, Math.sin(a)),
    // arms towards the tube, stem away from it, then turned about that line
    towards = (d: Vector3, roll: number) =>
      new THREE.Quaternion()
        .setFromUnitVectors(UP, d.clone().negate())
        .multiply(new THREE.Quaternion().setFromAxisAngle(UP, roll))
  for (const [a, y, roll] of [
    [0.12, 27, 0.2],
    [0.3, -14, 0.5],
    [Math.PI - 0.15, 12, -0.2],
    [Math.PI - 0.3, -29, 0.4],
  ]) {
    const d = out(a),
      foot = V(X[0], y).addScaledVector(d, 13.4 + top),
      far = foot.clone().addScaledVector(d, -low + 0.2),
      // the second one leans, as it holds the side of the first one's stem
      lean = d
        .clone()
        .add(V(0, a > 1 ? 0.35 : -0.35, 0.1))
        .normalize(),
      mid = far.clone().addScaledVector(lean, top - 1.2)
    first.push({ p: foot, q: towards(d, roll) })
    second.push({ p: mid, q: towards(lean, roll + 0.9) })
    for (const [u, v] of [
      [-2.6, 1.6],
      [-5.2, -1.8],
      [1.2, 2.2],
    ])
      dye.push({
        p: mid.clone().add(V(v, u, 2.6).applyQuaternion(second.at(-1)!.q!)),
        s: 1.35,
      })
  }
  const r = rng(8)
  for (let i = 0; i < 26; i++) {
    const k = (i * 5) % PF,
      layer = (i * 3 + (r() < 0.5 ? 0 : 1)) % LAYERS,
      a = -(k / PF) * Math.PI * 2,
      d = out(a),
      y = (layer + (k * 1.5) / PF) * RISE - H / 2,
      from = V(X[1], y).addScaledVector(d, 13),
      p = V(X[1], y).addScaledVector(d, 17.2)
    if (lamps.some((l) => l.p.distanceTo(p) < 5.2)) continue
    lamps.push({ p, q: new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d) })
    ties.push([from, p])
  }
  const g = tubulin(1.1),
    pale = [HUE.mint, HUE.ice].map((c) => new THREE.Color(c)),
    old = new THREE.Color(HUE.sea),
    tint = g.attributes.color,
    size = (atoms: { p: Vector3 }[], k: 'x' | 'y') =>
      Math.max(...atoms.map((a) => a.p[k])) - Math.min(...atoms.map((a) => a.p[k])),
    lamp = gfpShape()
  // paler than usual, so the labels lead
  for (let i = 0; i < tint.count; i++) {
    const c = pale[Math.abs(tint.getX(i) - old.r) < 0.12 ? 0 : 1]
    tint.setXYZ(i, c.r, c.g, c.b)
  }
  pack
    .swarm('microtubules', g, [...tube(X[0], LAYERS), ...tube(X[1], LAYERS)], HUE.white, { spec: 0.16 })
    .swarm('first antibody', plain(ig, 0.55, 0.4), first, HUE.sky, { spec: 0.18 })
    .swarm('second antibody', plain(ig, 0.55, 0.4), second, HUE.iris, { spec: 0.18 })
    .balls('dye', dye, HUE.amber, { spec: 0.4 })
    .sticks('links', ties, 0.3, HUE.leaf, { spec: 0.1 })
    .swarm('GFP', plain(lamp, 0.42, 0.26), lamps, HUE.leaf, { spec: 0.2 })
  return {
    'labels-0': pack,
    points: {
      first: first[0].p,
      second: second[0].p,
      dye: dye[0].p,
      reach: V(Math.max(...dye.map((d) => Math.abs(d.p.x - X[0]))) - 13, 17.2 - 13, lamps.length),
      sizes: V(size(ig, 'x'), size(ig, 'y'), size(lamp, 'x')),
      lamp: lamps.reduce((s, l) => (l.p.x > s.x ? l.p : s), V(-99)),
      box: V(
        Math.min(...dye.map((d) => d.p.x)),
        Math.max(...dye.map((d) => d.p.x)),
        Math.max(...dye.map((d) => Math.abs(d.p.y))),
      ),
    } as Points,
  }
}

// ---- signals between cells, in micrometers --------------------------------------
const lump = (R: number, seed: number, detail = 14): BufferGeometry => {
  const g = new THREE.IcosahedronGeometry(1, detail),
    p = g.attributes.position,
    v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    v.multiplyScalar(R * (1 + 0.09 * noise(v.x * 1.3 + seed, v.y * 1.3, v.z * 1.3)))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  return smoothNormals(g)
}
export function reach() {
  const pack = new Pack(),
    r = rng(29),
    dots: Item[] = [],
    hooks: Rod[] = [],
    cups: Item[] = []
  const cell = (name: string, c: Vector3, R: number, color: string, seed: number) =>
      pack
        .mesh(name, lump(R, seed).translate(c.x, c.y, c.z), {
          color,
          alpha: 0.4,
          alphaRim: 0.95,
          alphaPow: 1.5,
          order: 4,
          spec: 0.1,
        })
        .mesh(name + ' nucleus', lump(R * 0.4, seed + 4, 8).translate(c.x, c.y - R * 0.08, c.z), {
          color: HUE.plum,
          spec: 0.1,
        }),
    // receptors stand on the side of a cell that faces the signal
    receptors = (c: Vector3, R: number, from: number, to: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const a = from + ((to - from) * i) / (n - 1),
          d = V(Math.cos(a), Math.sin(a), 0)
        hooks.push([c.clone().addScaledVector(d, R * 0.97), c.clone().addScaledVector(d, R + 1.5)])
        cups.push({ p: c.clone().addScaledVector(d, R + 1.7), s: 0.72 })
      }
    },
    dot = (p: Vector3) => {
      if (dots.every((q) => q.p.distanceTo(p) > 1.5)) dots.push({ p, s: 0.62 })
    }
  // the same cell: what it sends falls back on itself
  const A = V(-60, 0),
    RA = 10.5
  cell('same cell', A, RA, HUE.honey, 1)
  receptors(A, RA, 0.15, 2.99, 9)
  for (let i = 0; i < 120; i++) {
    const a = 0.1 + r() * 2.94
    dot(A.clone().add(V(Math.cos(a), Math.sin(a), 0).multiplyScalar(RA + 3.2 + r() * 4.4)))
  }
  // a neighbor
  const B = V(-26.5, 0),
    C = V(1, 0),
    RB = 9.6
  cell('sender', B, RB, HUE.honey, 7)
  cell('neighbor', C, RB, HUE.sky, 12)
  receptors(C, RB, Math.PI - 0.85, Math.PI + 0.85, 6)
  for (let i = 0; i < 60; i++) dot(V(-16 + r() * 4.8, (r() - 0.5) * 13))
  // a distant organ, through the blood
  const D = V(38, 17),
    E = V(74, -17),
    RD = 8.6,
    path = [V(26, 0), V(39, 1), V(56, -1), V(73, 0.4), V(86, 0)],
    [P, Q] = resample(
      path,
      path.map(() => 5),
      14,
    )
  cell('gland cell', D, RD, HUE.honey, 21)
  cell('distant cell', E, RD, HUE.sky, 33)
  receptors(E, RD, Math.PI / 2 - 0.8, Math.PI / 2 + 0.8, 6)
  pack.mesh('blood vessel', new Tubes().add(P, Q, 24, HUE.coral).build(), {
    alpha: 0.22,
    alphaRim: 0.85,
    alphaPow: 1.6,
    order: 5,
    spec: 0.1,
    side: 'double',
  })
  const disc = new THREE.SphereGeometry(1, 18, 10).scale(1, 0.34, 1)
  pack.swarm(
    'red blood cells',
    disc,
    [31, 42.5, 51, 62, 69.5, 80].map((x, i) => ({
      p: V(x, [1.2, -1.6, 1.4, -1.5, 1.7, -0.8][i], -1),
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.9, 0, [0.5, -0.6, 0.2, 0.7, -0.3, 0.4][i])),
      s: 2.6,
    })),
    HUE.brick,
    { spec: 0.15 },
  )
  for (let i = 0; i < 26; i++) dot(V(D.x + (r() - 0.5) * 7, 5.4 + r() * 2.2))
  for (let i = 0; i < 60; i++) dot(V(35 + r() * 42, (r() - 0.5) * 7, 2.5))
  for (let i = 0; i < 24; i++) dot(V(E.x + (r() - 0.5) * 8, -4.8 - r() * 1.4))
  pack
    .sticks('receptors', hooks, 0.32, HUE.navy, { spec: 0.1 })
    .balls('receptor heads', cups, HUE.navy, { spec: 0.15 })
    .balls('signal', dots, HUE.brick, { spec: 0.2 })
  return { 'reach-0': pack, points: { A, B, C, D, E, count: V(dots.length) } }
}

// ---- an antibody gene is put together ----------------------------------------------
/** One V, one D and one J are chosen. What lies between is looped out and cut away. */
export function shuffle() {
  type Bit = { from: number; to: number; color: string }
  const bits: Bit[] = [],
    mark: Record<string, [number, number]> = {}
  let s = 5
  const add = (
    kind: string,
    n: number,
    long: number,
    gap: number,
    pick: number,
    strong: string,
    pale: string,
  ) => {
    for (let i = 0; i < n; i++) {
      bits.push({ from: s, to: s + long, color: i === pick ? strong : pale })
      if (i === pick) mark[kind] = [s, s + long]
      if (!i) mark[kind + ' first'] = [s, s]
      s += long + gap
      mark[kind + ' last'] = [s - gap, s - gap]
    }
  }
  add('V', 8, 5.5, 2.6, 2, HUE.blue, HUE.ice)
  s += 3
  add('D', 5, 2.2, 2.6, 2, HUE.brick, HUE.rose)
  s += 3
  add('J', 5, 2.2, 2.6, 2, HUE.leaf, HUE.mint)
  s += 3
  add('C', 1, 11, 2.6, 0, HUE.slate, HUE.slate)
  const total = s + 2.4,
    // first D to J, then V to that
    cuts = [
      { a: mark.D[1], b: mark.J[0], fold: [0.06, 0.34], leave: [0.38, 0.6], to: V(33, 13.5) },
      { a: mark.V[1], b: mark.D[0], fold: [0.5, 0.8], leave: [0.84, 1], to: V(-16, 11) },
    ],
    base = -15,
    // where the point at `s` along the DNA is at time t
    place = (x: number, t: number) => {
      let left = 0
      const out = V(x, base)
      let inLoop: Vector3 | undefined
      for (const c of cuts) {
        const L = c.b - c.a,
          angle = Math.max(1e-3, soft(c.fold[0], c.fold[1], t) * Math.PI * 2),
          R = L / angle,
          chord = 2 * R * Math.sin(angle / 2),
          gone = L - chord
        if (x >= c.b) out.x -= gone
        else if (x > c.a) {
          const f = (x - c.a) / L - 0.5
          inLoop = V(
            c.a + chord / 2 + R * Math.sin(f * angle),
            R * Math.cos(f * angle) - R * Math.cos(angle / 2) + base,
          )
        }
        left += gone
      }
      const p = inLoop ?? out
      // a loop left of the second cut moves with its neighbors
      if (inLoop)
        for (const c of cuts)
          if (x >= c.b) {
            const L = c.b - c.a,
              angle = Math.max(1e-3, soft(c.fold[0], c.fold[1], t) * Math.PI * 2)
            p.x -= L - 2 * (L / angle) * Math.sin(angle / 2)
          }
      p.x -= (total - left) / 2
      const mine = cuts.find((c) => x > c.a && x < c.b)
      if (mine) {
        const go = soft(mine.leave[0], mine.leave[1], t),
          R = (mine.b - mine.a) / (2 * Math.PI)
        // the middle of the free circle glides to its resting place
        const middle = V(place0(mine.a, t).x, base + R)
        if (go > 0) p.sub(middle).add(middle.clone().lerp(mine.to, go))
      }
      return p
    }
  function place0(x: number, t: number) {
    let shift = 0,
      moved = x
    for (const c of cuts) {
      const L = c.b - c.a,
        angle = Math.max(1e-3, soft(c.fold[0], c.fold[1], t) * Math.PI * 2),
        gone = L - 2 * (L / angle) * Math.sin(angle / 2)
      if (x >= c.b) moved -= gone
      shift += gone
    }
    return V(moved - (total - shift) / 2, base)
  }
  const N = 46,
    times = Array.from({ length: N }, (_, k) => k / (N - 1)),
    // short rods, cut where the loops are cut, so nothing is ever stretched
    stops = [0, ...cuts.flatMap((c) => [c.a, c.b]), total].sort((a, b) => a - b),
    chop = (from: number, to: number, step: number) => {
      const n = Math.max(1, Math.round((to - from) / step))
      return Array.from({ length: n }, (_, i): [number, number] => [
        from + ((to - from) * i) / n,
        from + ((to - from) * (i + 1)) / n,
      ])
    },
    inside = ([a, b]: [number, number]): [number, number] => [a + 1e-6, b - 1e-6],
    thread = stops
      .slice(1)
      .flatMap((b, i) => chop(stops[i], b, 1.25))
      .map(inside),
    thick = bits.flatMap((b) => chop(b.from, b.to, 1.1).map((c) => ({ c: inside(c), color: b.color }))),
    look = { times, spread: -1, spec: 0.12 }
  const at = (kind: string, t: number) => place((mark[kind][0] + mark[kind][1]) / 2, t)
  return {
    'shuffle-0': new Pack()
      .sticks(
        'DNA',
        times.map((t) => thread.map(([a, b]): Rod => [place(a, t), place(b, t)])),
        0.42,
        HUE.stone,
        look,
      )
      .swarm(
        'gene pieces',
        new THREE.CylinderGeometry(1.9, 1.9, 1.13, 20),
        times.map((t) =>
          thick.map(({ c: [a, b] }): Item => {
            const [p, q] = [place(a, t), place(b, t)]
            return {
              p: p.clone().add(q).multiplyScalar(0.5),
              q: new THREE.Quaternion().setFromUnitVectors(UP, q.sub(p).normalize()),
            }
          }),
        ),
        thick.map(({ color }) => color),
        look,
      ),
    points: {
      total: V(total, cuts[0].b - cuts[0].a, cuts[1].b - cuts[1].a),
      ...Object.fromEntries(['V', 'D', 'J', 'C'].flatMap((k) => [0, 1].map((t) => [k + t, at(k, t)]))),
      loop: cuts[0].to,
      loop2: cuts[1].to,
    } as Points,
  }
}
