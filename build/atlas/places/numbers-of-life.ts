// Benches that go with a chart: enzymes and receptors from measured structures, and a few things
// drawn by hand, such as a family tree and an array of genes.
// `points` are spots worth a note: `npm run bake -- <name>` prints where they ended up.
import { HUE } from '../../../src/atlas/palette'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Tubes, noise, resample, rng, smoothNormals } from '../../../src/engine/geometry'
import { V, centre } from '../molecules'
import { Bench, frame, moved, readEntry, type Residue } from '../molecule'
import { Pack, type Item } from '../pack'
import { apart } from './sugars-genes-immunity'

type Points = Record<string, Vector3>
type Rod = [Vector3, Vector3]
const named = (atoms: Residue[], ...res: string[]) => atoms.filter((a) => res.includes(a.res)),
  polymer = (atoms: Residue[]) => atoms.filter((a) => !a.het),
  of = (atoms: Residue[], chains: string) => atoms.filter((a) => chains.includes(a.chain)),
  spine = (atoms: Residue[]) => atoms.filter((a) => ['N', 'CA', 'C', 'O', 'CB'].includes(a.name)),
  shift = (x: number, y = 0, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z),
  ca = (atoms: Residue[], i: number) => atoms.find((a) => a.i === i && a.name === 'CA')!.p,
  box = (atoms: { p: Vector3 }[]) => new THREE.Box3().setFromPoints(atoms.map((a) => a.p)),
  corners = (atoms: { p: Vector3 }[]) => ({ min: box(atoms).min, max: box(atoms).max }),
  // what hides the groups from the viewer is left out
  clear = (atoms: Residue[], groups: Residue[][], r: number, z = 3) => {
    const spots = groups.map(centre)
    return (a: Residue) =>
      spots.some((s) => a.p.z > s.z + z && Math.hypot(a.p.x - s.x, a.p.y - s.y) < r) && atoms.length > 0
  }

/** 1QSS: a DNA polymerase that has just added a letter without the hook for the next one. */
export function stopper() {
  const e = readEntry('1QSS'),
    protein = polymer(e.atoms).filter((a) => a.chain === 'A'),
    dna = polymer(e.atoms).filter((a) => 'BC'.includes(a.chain)),
    last = named(e.atoms, 'DDG'),
    next = named(e.atoms, 'DG3'),
    m = frame([...protein, ...dna], {
      front: apart(
        [...protein, ...dna.map((a) => ({ ...a, name: a.name === "C1'" ? 'CA' : a.name }))],
        [last, next],
      ),
      up: centre(dna).sub(centre(next)),
    }),
    [P, D, L, N] = [protein, dna, last, next].map((l) => moved(l, m)),
    hides = clear(P, [L, N, D], 15, 0),
    c3 = L.find((a) => a.name === "C3'")!.p
  return {
    'stopper-0': new Bench()
      .ribbons(
        'polymerase',
        e,
        P.filter((a) => !hides(a)),
        HUE.lilac,
        { fine: 4, look: { alpha: 0.4, alphaRim: 0.75, alphaPow: 1.3, order: 4, spec: 0.1 } },
      )
      .strands('DNA', D, (a) => (a.chain === 'B' ? HUE.amber : HUE.stone), { r: 1.2, rung: 0.8 })
      .sticks('last letter', L, HUE.ink, { ball: 0.95, rod: 0.55, whole: true })
      .sticks('next letter', N, HUE.honey, { ball: 0.8, rod: 0.45, whole: true })
      .done(),
    points: {
      last: centre(L),
      next: centre(N),
      c3,
      wait: V(c3.distanceTo(N.find((a) => a.name === 'PA')!.p)),
      dna: centre(D),
      copy: centre(D.filter((a) => a.chain === 'B')),
      template: centre(D.filter((a) => a.chain === 'C')),
      protein: centre(P),
      ...corners(P),
    } as Points,
  }
}

/** 1TH1: beta-catenin with a stretch of APC wound around it. */
export function polyps() {
  const e = readEntry('1TH1'),
    A = e.atoms.filter((a) => a.chain === 'A'),
    C = e.atoms.filter((a) => a.chain === 'C'),
    lying = frame(A),
    side = centre(C).applyMatrix4(lying),
    m = new THREE.Matrix4().makeRotationX(Math.atan2(side.y, side.z)).multiply(lying),
    B = moved(A, m),
    P = moved(C, m),
    phos = P.filter((a) => ['TPO', 'SEP'].includes(a.res)),
    touch = P.filter((a) => B.some((b) => b.p.distanceToSquared(a.p) < 16))
  return {
    'polyps-0': new Bench()
      .cast(P)
      .skin('beta-catenin', B, HUE.mint, { h: 1.7, r: 2 })
      .skin('APC', P, HUE.brick, { h: 1, r: 1.9 })
      .done(),
    points: {
      cat: centre(B),
      apc: centre(P),
      phos: centre(phos),
      from: ca(P, 1469),
      to: ca(P, 1528),
      touch: V(new Set(touch.map((a) => a.i)).size, new Set(P.map((a) => a.i)).size),
      ...corners(B),
    } as Points,
  }
}

/** 6XG5: the enzyme that trimethoprim blocks, and the places where it changed to escape. */
export const ESCAPE = [21, 26, 28, 30, 94]
export function escape() {
  const e = readEntry('6XG5'),
    protein = polymer(e.atoms),
    drug = named(e.atoms, 'TOP'),
    helper = named(e.atoms, 'NDP'),
    spots = protein.filter((a) => ESCAPE.includes(a.i)),
    m = frame(protein, { front: apart(protein, [drug, spots]), up: V(0.2, 1, 0.1) }),
    [P, T, H, S] = [protein, drug, helper, spots].map((l) => moved(l, m)),
    far = (l: Residue[]) => Math.min(...l.flatMap((a) => T.map((t) => t.p.distanceTo(a.p))))
  return {
    'escape-0': new Bench()
      .cast(T)
      .ribbons('enzyme', e, P, (a) => (ESCAPE.includes(a.i) ? HUE.brick : HUE.ice), { fine: 6 })
      .sticks('changed', S, HUE.brick, { ball: 0.62, rod: 0.4, whole: true })
      .sticks('drug', T, HUE.ink, { ball: 0.85, rod: 0.5, whole: true })
      .sticks('helper', H, HUE.stone, { ball: 0.42, rod: 0.26, whole: true })
      .done(),
    points: {
      drug: centre(T),
      helper: centre(H),
      ...Object.fromEntries(ESCAPE.map((i) => [`r${i}`, centre(S.filter((a) => a.i === i))])),
      far: V(...ESCAPE.slice(0, 3).map((i) => far(S.filter((a) => a.i === i)))),
      far2: V(...ESCAPE.slice(3).map((i) => far(S.filter((a) => a.i === i)))),
      ...corners(P),
    } as Points,
  }
}

/** 2I9L: a protein from the coat of the smallpox vaccine virus, held by an antibody. */
export function pox() {
  const e = readEntry('2I9L'),
    protein = polymer(e.atoms),
    L1 = of(protein, 'I'),
    arm = of(protein, 'AB'),
    up = centre(arm).sub(centre(L1)),
    wide = centre(of(arm, 'A')).sub(centre(of(arm, 'B'))),
    m = frame(protein, { up, front: wide.clone().cross(up) }),
    [X, Y] = [L1, arm].map((l) => moved(l, m)),
    near = X.filter((a) => Y.some((b) => b.p.distanceToSquared(a.p) < 16))
  return {
    'pox-0': new Bench()
      .skin('antibody', Y, (a) => (a.chain === 'A' ? HUE.ice : HUE.sky), { h: 1.6, r: 2 })
      .skin('coat protein', X, HUE.amber, { h: 1.4, r: 1.95 })
      .done(),
    points: {
      coat: centre(X),
      arm: centre(Y),
      grip: centre(near),
      touch: V(new Set(near.map((a) => a.i)).size),
      ...corners([...X, ...Y]),
    } as Points,
  }
}

/** Two enzymes that work in a row in mitochondria: 1MLD and, turned into its pair, 2CTS. */
export function pull() {
  const first = readEntry('1MLD'),
    second = readEntry('2CTS'),
    twin = (l: Residue[]) =>
      second.copies.flatMap((c, k) =>
        l.map((a) => ({ ...a, chain: 'AB'[k], p: a.p.clone().applyMatrix4(c) })),
      ),
    b = new Bench(),
    points: Points = {}
  for (const { name, atoms, seat, x, color } of [
    {
      name: 'first',
      atoms: polymer(first.atoms),
      seat: named(first.atoms, 'CIT'),
      x: -53,
      color: [HUE.sea, HUE.mint],
    },
    {
      name: 'second',
      atoms: twin(polymer(second.atoms)),
      seat: twin(named(second.atoms, 'CIT')),
      x: 53,
      color: [HUE.amber, HUE.peach],
    },
  ]) {
    const m = shift(x).multiply(frame(atoms)),
      A = moved(atoms, m),
      S = moved(seat, m)
    b.skin(name, spine(A), (a) => color[a.chain === 'A' ? 0 : 1], { h: 2.4, r: 2.5 })
    points[name] = centre(A)
    points[name + ' seat'] = centre(S)
    Object.assign(points, { [name + ' min']: box(A).min, [name + ' max']: box(A).max })
  }
  // oxaloacetate, on its way from one to the other
  const dots = [-1, 1].map((k): Item => ({ p: V(k * 6 - 1, k * -5, 14), s: 3 }))
  const pack = b.done().balls('product', dots, HUE.brick, { spec: 0.3 })
  points.product = dots[0].p
  return { 'pull-0': pack, points }
}

/** The same kind of receptor twice: with its partner, 3SN6, and with the plug that ends the
 * signal, 5W0P. */
export function plug() {
  const b = new Bench(),
    points: Points = {},
    sets: {
      id: string
      x: number
      name: string
      keep: (a: Residue) => 'r' | 'p' | ''
      tint: (a: Residue) => string
    }[] = [
      {
        id: '3SN6',
        x: -56,
        name: 'on',
        keep: (a) => (a.chain === 'R' ? (a.i < 1000 ? 'r' : '') : 'ABG'.includes(a.chain) ? 'p' : ''),
        tint: (a) => ({ A: HUE.amber, B: HUE.honey, G: HUE.peach })[a.chain]!,
      },
      {
        id: '5W0P',
        x: 42,
        name: 'off',
        keep: (a) => (a.i > 0 && a.i < 400 ? 'r' : a.i > 2000 ? 'p' : ''),
        tint: () => HUE.plum,
      },
    ]
  for (const { id, x, name, keep, tint } of sets) {
    const e = readEntry(id),
      all = e.atoms.filter((a) => !a.het || ['TPO', 'SEP'].includes(a.res)),
      r = all.filter((a) => keep(a) === 'r'),
      p = all.filter((a) => keep(a) === 'p'),
      core = r.filter((a) => a.i < 326 || name === 'on'),
      up = V(),
      down = centre(p).sub(centre(core)),
      chain = r[0].chain
    for (const s of e.spans.filter((s) => s.chain === chain && s.type === 'H' && s.b - s.a > 18)) {
      const [a, z] = [s.a, s.b].map((i) => core.find((q) => q.i === i && q.name === 'CA')?.p)
      if (!a || !z) continue
      const d = z.clone().sub(a).normalize()
      up.addScaledVector(d, d.dot(down) > 0 ? -1 : 1)
    }
    // the broad side of the partner faces the viewer
    const spread = p.reduce((s, a) => {
        const d = a.p.clone().sub(centre(p))
        return s.addScaledVector(d, Math.sign(d.dot(V(1, 0.3, 0.2))))
      }, V()),
      f = frame(core, {
        up,
        front: up
          .clone()
          .cross(spread)
          .multiplyScalar(name === 'on' ? 1 : -1),
      }),
      m = shift(x, 28).multiply(f),
      R = moved(r, m),
      Q = moved(p, m),
      tags = R.filter((a) => ['TPO', 'SEP'].includes(a.res))
    b.skin(name + ' partner', Q, tint, { h: 2.6, r: 2.3 }).ribbons(
      name + ' receptor',
      { spans: e.spans },
      R.filter((a) => a.i < 344),
      HUE.blue,
      { fine: 5 },
    )
    if (tags.length) {
      b.sticks('tags', tags, HUE.brick, { ball: 1.3, rod: 0.8, whole: true })
      points.tags = centre(tags)
    }
    points[name] = centre(R)
    points[name + ' partner'] = centre(Q)
    Object.assign(points, { [name + ' min']: box([...R, ...Q]).min, [name + ' max']: box([...R, ...Q]).max })
    for (const y of [-15, 15])
      b.cord(
        `${name} membrane ${y}`,
        [V(x - 36, 28 + y, -24), V(x, 28 + y, -24), V(x + 36, 28 + y, -24)],
        HUE.stone,
        0.5,
      )
  }
  return { 'plug-0': b.done(), points }
}

/** A sensor every cell is born with, 3FXI, next to an antibody, 1IGT. Same scale. */
export function guards() {
  const t = readEntry('3FXI'),
    g = readEntry('1IGT'),
    b = new Bench(),
    sensor = of(polymer(t.atoms), 'ABCD'),
    bait = t.atoms.filter((a) => a.het && a.res !== 'NAG'),
    pair = centre(of(sensor, 'B')).sub(centre(of(sensor, 'A'))),
    // both hooks stand in the same membrane, which their far ends point to
    ends = centre(sensor.filter((a) => 'AB'.includes(a.chain) && a.i > 590)),
    up = centre(sensor).sub(ends),
    m1 = shift(-88, 6).multiply(frame(sensor, { up, front: pair.clone().cross(up) })),
    T = moved(sensor, m1),
    B = moved(bait, m1),
    ig = polymer(g.atoms),
    fc = ig.filter((a) => 'BD'.includes(a.chain) && a.i > 246),
    up2 = centre(ig).sub(centre(fc)),
    arms = centre(of(ig, 'A')).sub(centre(of(ig, 'C'))),
    m2 = shift(98, 0).multiply(frame(ig, { front: arms.clone().cross(up2), up: up2 })),
    G = moved(ig, m2),
    tip = (a: Residue) => a.i < ('AC'.includes(a.chain) ? 108 : 114)
  return {
    'guards-0': b
      .cast(B)
      .skin('sensor', spine(T), (a) => ('AB'.includes(a.chain) ? HUE.leaf : HUE.mint), { h: 3.1, r: 2.7 })
      .skin('bait', B, HUE.brick, { h: 1.6, r: 2.2 })
      .skin('antibody', spine(G), (a) => (tip(a) ? HUE.navy : HUE.ice), { h: 3.1, r: 2.7 })
      .done(),
    points: {
      sensor: centre(T),
      bait: centre(B.filter((a) => a.p.x < -88)),
      bait2: centre(B.filter((a) => a.p.x > -88)),
      antibody: centre(G),
      tipL: centre(G.filter((a) => tip(a) && 'AB'.includes(a.chain))),
      tipR: centre(G.filter((a) => tip(a) && 'CD'.includes(a.chain))),
      sensorMin: box(T).min,
      sensorMax: box(T).max,
      antibodyMin: box(G).min,
      antibodyMax: box(G).max,
    } as Points,
  }
}

// ---- drawn by hand -----------------------------------------------------------
/** A soft round body. */
const lump = (R: number, seed: number, rough = 0.06, detail = 12) => {
  const g = new THREE.IcosahedronGeometry(1, detail),
    p = g.attributes.position,
    v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    v.multiplyScalar(R * (1 + rough * noise(v.x * 1.3 + seed, v.y * 1.3, v.z * 1.3)))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  return smoothNormals(g)
}
const GLASS = { alpha: 0.32, alphaRim: 0.9, alphaPow: 1.5, spec: 0.1, order: 4 }
/** A chromosome as a rod in pieces of different color; pieces run from top to bottom. */
function rod(c: Vector3, long: number, r: number, pieces: [to: number, color: string][]) {
  const t = new Tubes()
  let from = 0
  pieces.forEach(([to, color], k) => {
    const N = 30,
      y = (u: number) => c.clone().add(V(0, long * (0.5 - u), 0)),
      along = Array.from({ length: N + 1 }, (_, i) => (1 - Math.cos((i / N) * Math.PI)) / 2),
      P = along.map((u) => y(from + (to - from) * u)),
      R = along.map((u) => {
        // only the two outer ends are round
        const d = Math.min(
          k === 0 ? (to - from) * long * u : r,
          k === pieces.length - 1 ? (to - from) * long * (1 - u) : r,
        )
        return d >= r ? r : Math.max(0.02 * r, Math.sqrt(Math.max(0, r * r - (r - d) ** 2)))
      })
    t.add(P, R, 20, color)
    from = to
  })
  return t.build()
}

/** Four spores of one yeast cell in their sac, and one chromosome out of each of them. */
export function spores() {
  const pack = new Pack(),
    r = 1.28,
    mid = -6.2,
    at = [V(mid, 1.8), V(mid - 1.8, 0), V(mid + 1.8, 0), V(mid, -1.8)],
    sac = new THREE.SphereGeometry(1, 48, 32).scale(3.6, 3.6, 2.2).translate(mid, 0, 0)
  pack.mesh('sac', sac, { ...GLASS, alpha: 0.16, alphaRim: 0.75, color: HUE.stone, order: 6 })
  at.forEach((c, k) =>
    pack.mesh(`spore ${k + 1}`, lump(r, k * 3 + 1, 0.03).translate(c.x, c.y, c.z), {
      ...GLASS,
      color: HUE.honey,
      alpha: 0.3,
      alphaRim: 1,
      order: 4,
    }),
  )
  // two copies from each parent; at every swap two of the four trade all that lies below
  const swaps: [number, number, number][] = [
      [0.24, 1, 2],
      [0.55, 0, 3],
      [0.78, 1, 3],
    ],
    now = [HUE.blue, HUE.blue, HUE.brick, HUE.brick],
    pieces = now.map(() => [] as [number, string][])
  for (const [y, a, b] of swaps) {
    for (const k of [a, b]) pieces[k].push([y, now[k]])
    ;[now[a], now[b]] = [now[b], now[a]]
  }
  pieces.forEach((l, k) => l.push([1, now[k]]))
  const x = (k: number) => 0.4 + k * 2.4,
    long = 9.6
  pieces.forEach((l, k) => {
    // pieces of the same color that touch are one piece
    const own = l.filter(([, c], i) => l[i + 1]?.[1] !== c)
    pack.mesh(`chromosome ${k + 1}`, rod(V(x(k), 0), long, 0.52, own), { spec: 0.18 })
    const small = rod(V(at[k].x, at[k].y, at[k].z + 0.2), 1.7, 0.2, own)
    pack.mesh(`small chromosome ${k + 1}`, small, { spec: 0.18 })
  })
  return {
    'spores-0': pack,
    points: {
      ...Object.fromEntries(swaps.map(([y], k) => [`swap${k + 1}`, V(x(3) + 0.6, long * (0.5 - y))])),
      sac: V(mid, -3.6),
    } as Points,
  }
}

/** A made-up family with a dominant illness. One chromosome of each person's pair is drawn next to
 * the other; the ill grandparent's one is rose, and the part all ill members share is brick. */
export function family() {
  const pack = new Pack(),
    lines: Rod[] = [],
    points: Points = {},
    SHARED: [number, number] = [0.42, 0.62],
    // what is left of the grandparent's chromosome in each person, from and to
    people: { x: number; y: number; round: boolean; ill: boolean; has?: [number, number] }[] = [
      { x: -3.6, y: 8, round: true, ill: true, has: [0, 1] },
      { x: 3.6, y: 8, round: false, ill: false },
      { x: -13.8, y: 0, round: false, ill: false },
      { x: -8.4, y: 0, round: true, ill: true, has: [0, 0.62] },
      { x: 0, y: 0, round: false, ill: false, has: [0.62, 1] },
      { x: 8.4, y: 0, round: false, ill: true, has: [0.42, 1] },
      { x: 13.8, y: 0, round: true, ill: false },
      { x: -13.8, y: -8, round: true, ill: false, has: [0, 0.42] },
      { x: -8.4, y: -8, round: false, ill: true, has: [0.18, 0.62] },
      { x: 8.4, y: -8, round: true, ill: true, has: [0.42, 0.84] },
      { x: 13.8, y: -8, round: false, ill: false },
    ],
    long = 3.6,
    line = (...p: Vector3[]) => p.slice(1).forEach((q, k) => lines.push([p[k], q]))
  const plate = (round: boolean, s: number, deep: number) =>
    round
      ? new THREE.CylinderGeometry(s, s, deep, 48).rotateX(Math.PI / 2)
      : new RoundedBoxGeometry(s * 1.8, s * 1.8, deep, 3, 0.12)
  for (const [k, p] of people.entries()) {
    const c = V(p.x, p.y)
    pack.mesh(`person ${k}`, plate(p.round, 1.15, 0.5).translate(c.x, c.y, 0), {
      color: p.ill ? HUE.ink : HUE.stone,
      spec: 0.05,
    })
    if (!p.ill)
      pack.mesh(`inside ${k}`, plate(p.round, 0.97, 0.5).translate(c.x, c.y, 0.08), {
        color: HUE.white,
        spec: 0,
      })
    const cut: [number, string][] = [],
      [a, b] = p.has ?? [2, 2],
      stops = [...new Set([0, a, b, ...SHARED, 1])].filter((s) => s >= 0 && s <= 1).sort((s, t) => s - t)
    stops.slice(1).forEach((to, i) => {
      const mid = (stops[i] + to) / 2,
        color = mid > a && mid < b ? (mid > SHARED[0] && mid < SHARED[1] ? HUE.brick : HUE.rose) : HUE.ice
      if (cut.length && cut.at(-1)![1] === color) cut.at(-1)![0] = to
      else cut.push([to, color])
    })
    pack.mesh(`chromosome ${k}`, rod(V(p.x - 0.5, p.y - 3.55), long, 0.36, cut), { spec: 0.15 })
    pack.mesh(`other chromosome ${k}`, rod(V(p.x + 0.5, p.y - 3.55), long, 0.36, [[1, HUE.ice]]), {
      spec: 0.15,
    })
  }
  // a couple is joined by a line, and their children hang from it. The lines pass behind
  const z = -0.4,
    couple = (a: number, b: number, y: number, kids: number[]) => {
      const mid = (a + b) / 2,
        rail = y - 5.95
      line(V(a, y, z), V(b, y, z))
      line(V(mid, y, z), V(mid, rail, z))
      line(V(Math.min(mid, ...kids), rail, z), V(Math.max(mid, ...kids), rail, z))
      for (const k of kids) line(V(k, rail, z), V(k, y - 8, z))
    }
  couple(-3.6, 3.6, 8, [-8.4, 0, 8.4])
  couple(-13.8, -8.4, 0, [-13.8, -8.4])
  couple(8.4, 13.8, 0, [8.4, 13.8])
  pack.sticks('lines', lines, 0.09, HUE.slate, { spec: 0 })
  points.shared = V(8.4 - 0.5, -3.55 + long * (0.5 - 0.52))
  points.kid = V(8.4 - 0.5, -11.55 + long * (0.5 - 0.52))
  points.top = V(-4.1, 4.45)
  return { 'family-0': pack, points }
}

/** 320 spots of a gene array, colored by real measurements: GEO dataset GDS37. */
export function array() {
  const genes = readFileSync('build/atlas/data/GDS37.txt', 'utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((l) => ({ name: l.split(' ')[0], v: +l.split(' ')[1] })),
    W = 20,
    H = 16,
    step = 1,
    disc = new THREE.CylinderGeometry(0.4, 0.4, 0.14, 28).rotateX(Math.PI / 2),
    at = (i: number) => V(((i % W) - (W - 1) / 2) * step, ((H - 1) / 2 - Math.floor(i / W)) * step, 0.2),
    // even in both: pale; twofold already stands out, and eightfold is full color
    tint = (v: number) =>
      new THREE.Color(HUE.stone).lerp(
        new THREE.Color(v > 0 ? HUE.blue : HUE.brick),
        Math.min(1, Math.max(0, (Math.abs(v) - 0.35) / 1.9)) ** 0.75,
      ),
    pack = new Pack()
      .mesh('glass', new RoundedBoxGeometry(W + 1.4, H + 1.4, 0.3, 3, 0.15).translate(0, 0, -0.1), {
        color: HUE.white,
        spec: 0.05,
      })
      .mesh('edge', new RoundedBoxGeometry(W + 1.7, H + 1.7, 0.2, 3, 0.1).translate(0, 0, -0.2), {
        color: HUE.stone,
        spec: 0,
      })
      .swarm(
        'spots',
        disc,
        genes.map((_, i) => ({ p: at(i) })),
        genes.map((g) => tint(g.v)),
        { spec: 0.05 },
      ),
    order = genes.map((g, i) => ({ ...g, i })).sort((a, b) => a.v - b.v)
  return {
    'array-0': pack,
    points: { low: at(order[0].i), high: at(order.at(-1)!.i), high2: at(order.at(-2)!.i) } as Points,
  }
}

/** A skin cell, a clump of stem cells and a nerve cell, all grown from one person. */
export function patient() {
  const pack = new Pack(),
    r = rng(5),
    // a skin cell in a dish: long, flat and pointed at both ends
    spindle = lump(1, 3, 0.05, 20),
    p = spindle.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
      thin = 0.07 + 0.93 * Math.max(0, 1 - y * y) ** 0.6
    p.setXYZ(i, x * 17 * thin + 5 * Math.sin(y * 2.2), y * 58, z * 8 * thin)
  }
  smoothNormals(spindle)
  spindle.rotateZ(-0.32).translate(-104, 0, 0)
  pack
    .mesh('skin cell', spindle, { ...GLASS, color: HUE.amber, alpha: 0.5, alphaRim: 1 })
    .mesh('skin nucleus', lump(1, 8).scale(7, 11, 5).rotateZ(-0.35).translate(-104, 0, 1), {
      color: HUE.plum,
      spec: 0.1,
    })
  // stem cells: small, round, packed tight, almost all nucleus
  const cells: Vector3[] = []
  for (let a = -4; a <= 4; a++)
    for (let b = -4; b <= 4; b++) {
      const c = V((a + b / 2) * 11.6 + (r() - 0.5) * 2.6, b * 10 + (r() - 0.5) * 2.6),
        d = c.length()
      if (d < 37) cells.push(c.setZ((1 - (d / 38) ** 2) * 5).add(V(-22, 0, 0)))
    }
  const ball = lump(6.7, 2, 0.05, 7),
    core = lump(4.5, 6, 0.06, 6)
  pack
    .swarm(
      'stem cells',
      ball,
      cells.map((c) => ({ p: c })),
      HUE.leaf,
      { ...GLASS, alpha: 0.3, alphaRim: 1 },
    )
    .swarm(
      'stem nuclei',
      core,
      cells.map((c) => ({ p: c })),
      HUE.plum,
      { spec: 0.1 },
    )
  // a nerve cell: a body of 29 micrometers, short branches, and one long fiber
  const c = V(78, 22),
    t = new Tubes(),
    branch = (from: Vector3, dir: number, long: number, r0: number, depth: number) => {
      const P = [from],
        N = 7
      let a = dir
      for (let i = 1; i <= N; i++) {
        a += (r() - 0.5) * 0.32
        P.push(
          P.at(-1)!
            .clone()
            .add(V(Math.cos(a), Math.sin(a), (r() - 0.5) * 0.2).multiplyScalar(long / N)),
        )
      }
      const [Q, R] = resample(
        P,
        P.map((_, i) => r0 * (1 - (0.72 * i) / N)),
        4,
      )
      t.add(Q, R, 10, HUE.blue)
      if (depth) {
        branch(P[4], dir + 0.62, long * 0.55, r0 * 0.55, depth - 1)
        branch(P[N], dir - 0.35, long * 0.5, r0 * 0.32, depth - 1)
      }
    }
  for (const a of [0.35, 1.15, 2.0, 2.85, 5.75])
    branch(c.clone().add(V(Math.cos(a), Math.sin(a)).multiplyScalar(8)), a, 34, 3.4, 1)
  const fiber = [V(76, 14), V(72, -2), V(77, -18), V(72, -34), V(76, -50), V(73, -66)],
    [Q, R] = resample(fiber, [4, 1.9, 1.5, 1.4, 1.4, 1.2], 8)
  t.add(Q, R, 12, HUE.blue)
  for (const x of [-7, 0, 7])
    t.add([V(73, -65), V(73 + x * 0.6, -70), V(73 + x, -75)], [1.1, 0.9, 1.6], 8, HUE.blue)
  pack
    .mesh('nerve branches', t.build(), { spec: 0.12 })
    .mesh('nerve cell', lump(14.4, 11, 0.12, 16).translate(c.x, c.y, 0), { color: HUE.blue, spec: 0.12 })
    .mesh('nerve nucleus', lump(5.2, 4, 0.04, 8).translate(c.x, c.y, 11.5), { color: HUE.plum, spec: 0.1 })
  // arrows between them
  const arrow = new Tubes()
  for (const [x, l] of [
    [-79, 6],
    [27, 11],
  ]) {
    arrow.add([V(x, 0), V(x + l, 0)], 0.8, 10, HUE.slate)
    arrow.add([V(x + l - 0.5, 0), V(x + l + 5, 0)], [2.8, 0.05], 14, HUE.slate)
  }
  pack.mesh('arrows', arrow.build(), { spec: 0 })
  return { 'patient-0': pack, points: { body: c, cells: V(cells.length) } as Points }
}
