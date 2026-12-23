// Things laid side by side: clones, bands in a tube, an embryo and its stripes, fly mutants,
// one protein in four species, sizes, and two proteins that hold each other. Those from the
// Protein Data Bank are measured, the rest is drawn by hand.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { HUE } from '../../../src/atlas/palette'
import { Tubes, resample, rng } from '../../../src/engine/geometry'
import { Film, type Bead } from '../film'
import { Bench, frame, moved, readEntry, type Residue } from '../molecule'
import { ELEMENT, V, centre, readSDF, skin } from '../molecules'
import { Pack } from '../pack'
import { STEP, wound } from './machines-of-dna-stories'
import { at, named, of, polymer } from './proteins'

const list = (n: number) => Array.from({ length: n }, (_, i) => i),
  Z = V(0, 0, 1),
  spin = (a: number) => new THREE.Quaternion().setFromAxisAngle(Z, a)

// ---- a library of clones -------------------------------------------------------------
/** Mutant fission yeast, each with one human message on a ring. Micrometres. */
export function library() {
  const film = new Film(2),
    // too long, and still one cell: middle, angle, half the length
    stuck: [number, number, number, number][] = [
      [-27, 17.5, 0.12, 15],
      [9, 20.5, -0.1, 14],
      [-31, 1, -0.32, 13],
      [-27, -17, 0.16, 15.5],
      [7, -20.5, -0.05, 15],
      [36, 15, 1.15, 12.5],
      [37, -13.5, -1.2, 13.5],
    ],
    tints = [HUE.navy, HUE.brick, HUE.honey, HUE.plum, HUE.sky, HUE.berry, HUE.slate],
    // short cells that keep dividing
    colony: [number, number, number, number][] = [
      [-6.5, 5.6, 0.12, 5.2],
      [5.2, 7.2, 0.1, 5.4],
      [-8.4, 0.4, -0.08, 5],
      [3.2, 1.9, 0.05, 5.8],
      [14.6, 3.2, -0.25, 4.8],
      [-3.2, -4.6, 0.1, 5.6],
      [8.8, -3.6, -0.06, 5.2],
      [2.6, -9.4, 0.05, 5],
      [18, -1.9, -0.2, 4.6],
    ]
  const rod = (half: number, w = 1.95) =>
      new THREE.CapsuleGeometry(w, 2 * (half - w), 8, 20).rotateZ(Math.PI / 2),
    ring = (name: string, x: number, y: number, a: number, off: number, gene: string) => {
      const n = 34,
        c = V(x, y, 0.4).add(V(off, 0, 0).applyAxisAngle(Z, a)),
        beads = list(n + 1).map((i): Bead => {
          const u = (i / n) * 2 * Math.PI
          return {
            p: V(1.95 * Math.cos(u), 1.2 * Math.sin(u), 0)
              .applyAxisAngle(Z, a)
              .add(c),
          }
        })
      film.rope(
        name,
        0.36,
        (i) => (i > 1 && i < 16 ? gene : HUE.stone),
        () => beads,
      )
    },
    glass = { alpha: 0.25, alphaRim: 0.95, alphaPow: 1.5, order: 4, spec: 0.1 },
    cells = (rows: typeof stuck, name: string, color: string, gene: (i: number) => string) => {
      const nuclei = rows.map(([x, y, a, half]) => ({
        p: V(x, y, 0).add(V(half * 0.12, 0, 0).applyAxisAngle(Z, a)),
        s: 1.25,
      }))
      film.pack.balls(`${name} nuclei`, nuclei, HUE.iris, { spec: 0.15 })
      rows.forEach(([x, y, a, half], i) => {
        ring(`${name} ring ${i}`, x, y, a, -half * 0.42 - 0.7, gene(i))
        film.pack.swarm(`${name} ${i}`, rod(half), [{ p: V(x, y, 0), q: spin(a) }], color, glass)
      })
    }
  cells(stuck, 'stuck', HUE.peach, (i) => tints[i])
  cells(colony, 'rescued', HUE.mint, () => HUE.leaf)
  return { 'library-0': film.pack }
}

// ---- heavy and light DNA ---------------------------------------------------------------
/** Three generations of DNA, and how deep each kind floats. Helices in nanometres. */
export function generations() {
  const film = new Film(2),
    pack = film.pack,
    X = 21,
    n = 25,
    helix = (name: string, x: number, y: number, one: string, two: string) => {
      for (const k of [0, 1] as const) {
        const c = k ? two : one
        film.rope(
          `${name} ${k}`,
          0.5,
          () => c,
          () => list(n).map((i) => wound(V(x + (i - (n - 1) / 2) * STEP, y, 0), i, k)),
          { letter: () => c },
        )
      }
    },
    [OLD, NEW] = [HUE.navy, HUE.coral],
    TOP = -4.5,
    LOW = -24,
    level = { heavy: -19.5, middle: -14.8, light: -10.1 },
    glass = { alpha: 0.12, alphaRim: 0.75, alphaPow: 1.6, order: 4, spec: 0.3 },
    tube = new THREE.LatheGeometry(
      [
        ...list(9).map(
          (i) =>
            new THREE.Vector2(
              4 * Math.sin((i / 8) * (Math.PI / 2)),
              LOW + 4 - 4 * Math.cos((i / 8) * (Math.PI / 2)),
            ),
        ),
        new THREE.Vector2(4, TOP),
        new THREE.Vector2(4.35, TOP + 0.2),
      ],
      40,
    )
  helix('first', -X, 13, OLD, OLD)
  helix('second a', 0, 16.6, OLD, NEW)
  helix('second b', 0, 9.4, NEW, OLD)
  ;[22.4, 16.1, 9.8, 3.5].forEach((y, i) =>
    helix(`third ${i}`, X, y, i === 0 ? OLD : NEW, i === 3 ? OLD : NEW),
  )
  tube.deleteAttribute('uv')
  pack.swarm(
    'tubes',
    tube,
    [-X, 0, X].map((x) => ({ p: V(x, 0, 0) })),
    HUE.sky,
    { ...glass, side: 'front' },
  )
  // a band is as thick as its share of the DNA
  const band = (x: number, y: number, share: number, color: string) =>
    pack.mesh(`band ${x} ${y}`, new THREE.CylinderGeometry(3.7, 3.7, 2.5 * share, 40).translate(x, y, 0), {
      color,
      spec: 0.15,
    })
  band(-X, level.heavy, 1, HUE.navy)
  band(0, level.middle, 1, HUE.iris)
  band(X, level.middle, 0.5, HUE.iris)
  band(X, level.light, 0.5, HUE.coral)
  // the same depth in every tube
  pack.sticks(
    'levels',
    Object.values(level).flatMap((y) =>
      [
        [-X + 4.8, -4.8],
        [4.8, X - 4.8],
      ].map(([a, b]): [Vector3, Vector3] => [V(a, y, 0), V(b, y, 0)]),
    ),
    0.1,
    HUE.stone,
    { dash: 0.8 },
  )
  return { 'generations-0': pack }
}

// ---- where a gene is on ------------------------------------------------------------------
/** A fly embryo with seven bands of cells that read the gene fushi tarazu. Micrometres. */
export function embryo() {
  const A = 250,
    B = 90,
    r = rng(4),
    /** fuller behind than in front, and flatter along the back */
    thick = (u: number) => B * Math.sqrt(Math.max(0, 1 - u * u)) * (1 + 0.06 * u),
    N = 2900,
    on: { p: Vector3; s: number }[] = [],
    off: typeof on = []
  for (const i of list(N)) {
    const u = 1 - (2 * i + 1) / N,
      a = i * 2.399963
    if (Math.sin(a) < -0.25) continue
    const w = thick(u),
      p = V(A * u, w * Math.cos(a) * (Math.cos(a) > 0 ? 0.93 : 1.04), w * Math.sin(a)),
      // from the front end, 0 to 1; the bands lean a little
      along = (u + 1) / 2 + 0.02 * Math.cos(a) * (u - 0.2),
      phase = (along - 0.335) / 0.0735,
      stripe = phase > 0 && phase < 7 && phase % 1 < 0.5,
      size = 6.5 * (1 + 0.1 * (r() - 0.5))
    ;(stripe ? on : off).push({ p, s: stripe ? size * 1.04 : size })
  }
  const yolk = new THREE.SphereGeometry(1, 48, 32),
    q = yolk.attributes.position
  for (let i = 0; i < q.count; i++) {
    const u = q.getX(i),
      s = Math.sqrt(Math.max(1e-9, 1 - u * u)),
      w = (thick(u) - 3) / s,
      y = q.getY(i)
    q.setXYZ(i, (A - 3) * u, y * w * (y > 0 ? 0.93 : 1.04), q.getZ(i) * w)
  }
  yolk.computeVertexNormals()
  return {
    'fly-embryo-0': new Pack()
      .mesh('yolk', yolk, { color: HUE.sand, spec: 0.05 })
      .balls('cells that do not', off, HUE.sand, { spec: 0.12 })
      .balls('cells that read the gene', on, HUE.navy, { spec: 0.12 }),
  }
}

// ---- two fly mutants ----------------------------------------------------------------------
/** Larvae from below and wings, usual and changed. Larvae are drawn four times too large. */
export function mutants() {
  const pack = new Pack(),
    r = rng(13),
    X = 1090,
    UP = 600
  // ---- larvae: thin in front, round behind
  const larva = (name: string, x: number, half: number, wide: number, belts: boolean) => {
    const width = (u: number) =>
        wide * Math.pow(Math.max(0, 1 - Math.abs(u) ** 3.2), 0.5) * (0.84 + 0.16 * Math.tanh(u * 2 + 1.2)),
      folds = 11.6,
      segment = (u: number) => ((u + 0.9) / 1.75) * folds,
      swell = (u: number) => 1 + (belts ? 0.035 * Math.cos(segment(u) * 2 * Math.PI) : 0),
      g = new THREE.SphereGeometry(1, 96, 40).rotateZ(Math.PI / 2),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        s = Math.sqrt(Math.max(1e-9, 1 - u * u)),
        w = (width(u) * swell(u)) / s
      p.setXYZ(i, u * half, p.getY(i) * w, p.getZ(i) * w)
    }
    g.computeVertexNormals()
    pack.mesh(`${name} larva`, g.translate(x, UP, 0), { color: HUE.sand, spec: 0.12 })
    const teeth: { p: Vector3; s: number }[] = [],
      put = (u: number, v: number, s: number) => {
        const w = width(u) * swell(u)
        teeth.push({ p: V(x + u * half, UP + v * w, Math.sqrt(1 - v * v) * w), s })
      }
    if (belts)
      for (const k of list(11)) {
        const chest = k < 3,
          rows = chest ? 2 : 5
        for (const row of list(rows)) {
          const u = ((k + 0.72 + row * (chest ? 0.1 : 0.115)) / folds) * 1.75 - 0.9,
            reach = chest ? 0.4 : 0.66 - row * 0.045,
            n = chest ? 11 : 15
          for (const j of list(n))
            put(u + (r() - 0.5) * 0.008, (j / (n - 1) - 0.5) * 2 * reach + (r() - 0.5) * 0.03, chest ? 8 : 11)
        }
      }
    else
      for (const i of list(560)) {
        const u = -0.86 + 1.74 * ((i * 0.618034) % 1),
          v = (((i + 0.5) / 560) * 2 - 1) * 0.72
        put(u + (r() - 0.5) * 0.02, v, 11)
      }
    pack.balls(`${name} hooks`, teeth, HUE.brick, { spec: 0.1 })
  }
  larva('usual', -X, 960, 250, true)
  larva('hedgehog', X, 610, 255, false)
  // ---- wings: 2 mm long, with five long veins and two short ones
  const edge = [
      [-1000, 40],
      [-820, 190],
      [-520, 330],
      [-120, 420],
      [320, 420],
      [700, 320],
      [940, 130],
      [1000, -60],
      [900, -260],
      [640, -420],
      [260, -500],
      [-160, -480],
      [-520, -380],
      [-780, -230],
      [-930, -90],
    ].map(([x, y]) => V(x, y, 0)),
    line = new THREE.CatmullRomCurve3(edge, true),
    inside = (q: Vector3) => {
      let odd = false
      for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {
        const [a, b] = [rim[i], rim[j]]
        if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) odd = !odd
      }
      return odd
    }
  let rim: Vector3[] = []
  const wing = (name: string, x: number, nicks: [number, number, number][], vein: number) => {
    rim = line.getPoints(420).map((p) => {
      let deep = 0
      for (const [a, wide, d] of nicks)
        deep = Math.max(deep, d * Math.exp(-(((Math.atan2(p.y, p.x) - a) / wide) ** 4)))
      return p.multiplyScalar(1 - deep)
    })
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(rim.map((p) => new THREE.Vector2(p.x, p.y))), {
      depth: 14,
      bevelEnabled: false,
    })
    pack.mesh(`${name} wing`, g.translate(x, -UP, 0), { color: HUE.ice, spec: 0.1 })
    const t = new Tubes(),
      vessel = (pts: number[][], w: number) => {
        const curve = new THREE.CatmullRomCurve3(pts.map(([a, b]) => V(a, b, 0))).getPoints(70)
        // a vein stops where the wing does
        const stop = curve.findIndex((p, i) => i > 6 && !inside(p)),
          kept = stop < 0 ? curve : curve.slice(0, stop)
        const [P, R] = resample(
          kept.map((p) => p.add(V(x, -UP, 12))),
          kept.map(() => w),
          1,
        )
        t.add(P, R, 8, HUE.slate)
      }
    vessel(
      [
        [-960, 60],
        [-500, 250],
        [0, 330],
        [420, 330],
        [760, 235],
      ],
      vein,
    )
    vessel(
      [
        [-800, 60],
        [-300, 170],
        [300, 195],
        [960, 60],
      ],
      vein,
    )
    vessel(
      [
        [-800, 20],
        [-300, -20],
        [300, -60],
        [985, -130],
      ],
      vein,
    )
    vessel(
      [
        [-800, -10],
        [-350, -180],
        [150, -290],
        [620, -420],
      ],
      vein,
    )
    vessel(
      [
        [60, 190],
        [70, 60],
        [70, -40],
      ],
      vein * 0.8,
    )
    vessel(
      [
        [230, -55],
        [215, -180],
        [205, -300],
      ],
      vein * 0.8,
    )
    const border = [...rim, rim[0]].filter((_, i) => i % 2 === 0).map((p) => p.clone().add(V(x, -UP, 7)))
    border.push(border[0].clone())
    t.add(
      border,
      border.map(() => 13),
      8,
      HUE.slate,
    )
    pack.mesh(`${name} veins`, t.build(), { spec: 0.1 })
  }
  wing('usual', -X, [], 13)
  wing(
    'notch',
    X,
    [
      [-0.12, 0.085, 0.2],
      [-0.5, 0.1, 0.22],
      [0.27, 0.07, 0.13],
    ],
    22,
  )
  return { 'mutants-0': pack }
}

// ---- one protein in four living things ---------------------------------------------------
/** Cytochrome c from 3ZCF, 5CYT, 1CCR and 1YCC. Red where the letters differ from ours. */
export const COUSINS = [
  ['human', '3ZCF', 'A'],
  ['tuna', '5CYT', 'R'],
  ['rice', '1CCR', 'A'],
  ['yeast', '1YCC', 'A'],
] as const
export function cousins() {
  const b = new Bench(),
    W = 45,
    chainOf = (id: string, chain: string) => {
      const all = of(readEntry(id).atoms, chain),
        // three changed lysines count as lysine
        ca = all
          .filter((a) => a.name === 'CA')
          .map((a) => ({ i: a.i, res: a.res === 'M3L' ? 'LYS' : a.res })),
        // lined up at the two cysteines that hold the heme
        start = ca.findIndex(
          (a, i) => a.res === 'CYS' && ca[i + 3]?.res === 'CYS' && ca[i + 4]?.res === 'HIS',
        )
      return { all, ca, start }
    },
    ours = chainOf('3ZCF', 'A'),
    counts: Record<string, number> = {},
    points: Record<string, Vector3> = {}
  COUSINS.forEach(([name, id, chain], k) => {
    const e = readEntry(id),
      { all, ca, start } = chainOf(id, chain),
      differ = new Set(ca.filter((a, i) => ours.ca[i - start + ours.start]?.res !== a.res).map((a) => a.i))
    counts[name] = ours.ca.filter((a, i) => ca[i - ours.start + start]?.res !== a.res).length
    const heme = named(all, 'HEC', 'HEM'),
      one = (n: string) => heme.find((a) => a.name === n)!.p,
      fe = one('FE'),
      up = one('NA').clone().add(one('NB')).sub(one('NC')).sub(one('ND')),
      side = one('NB').clone().add(one('NC')).sub(one('NA')).sub(one('ND')),
      protein = all.filter((a) => a.res !== 'HEC' && a.res !== 'HEM'),
      turn = frame(all, { c: fe, up, front: up.clone().cross(side).negate() }),
      place = new THREE.Matrix4().makeTranslation((k % 2 ? 1 : -1) * (W / 2), k < 2 ? 18 : -18, 0),
      mid = centre(
        moved(
          protein.filter((a) => a.name === 'CA'),
          turn,
        ),
      ),
      m = place.multiply(new THREE.Matrix4().makeTranslation(-mid.x, -mid.y, -mid.z)).multiply(turn),
      here = moved(protein, m) as Residue[]
    b.ribbons(name, e, here, (a) => (differ.has(a.i) ? HUE.brick : HUE.sky), { fine: 5 })
    b.sticks(`${name} heme`, moved(heme, m), HUE.ink, { ball: 0.55, rod: 0.4 })
    points[name] = centre(here)
    points[`${name} heme`] = fe.clone().applyMatrix4(m)
  })
  return { 'cousins-0': b.done(), points, counts }
}

// ---- held without a chemical bond ----------------------------------------------------------
/** 1BRS: barnase and barstar, chains A and D, and the contacts across the gap. */
export function embrace() {
  const raw = readEntry('1BRS'),
    // the file names chain A for the four helices of barstar
    helices = raw.spans.filter((s) => s.type === 'H' && s.chain === 'A').slice(3),
    e = {
      ...raw,
      spans: raw.spans.map((s) => (helices.includes(s) ? { ...s, chain: 'D' } : s)),
    },
    all = polymer(of(e.atoms, 'AD')),
    [a, d] = [of(all, 'A'), of(all, 'D')],
    polar = (x: Residue) => x.el === 'N' || x.el === 'O',
    pairs = a.filter(polar).flatMap((p) =>
      d
        .filter(polar)
        .filter((q) => p.p.distanceTo(q.p) < 3.3)
        .map((q) => [p, q] as const),
    ),
    // left and right of the line between them
    across = centre(d).sub(centre(a)),
    seam = centre(pairs.map(([p]) => p)),
    spread = pairs.map(([p]) => p.p.clone().sub(seam)),
    axis = across.clone().normalize(),
    // look where the contacts lie widest apart
    wide = spread
      .map((s) => s.addScaledVector(axis, -s.dot(axis)))
      .reduce((s, v) => (v.length() > s.length() ? v : s)),
    m = frame(all, { c: seam, front: across.clone().cross(wide), up: wide }),
    here = moved(all, m) as Residue[],
    touch = new Set(pairs.flat().map((x) => x.chain + x.i)),
    side = here.filter((x) => touch.has(x.chain + x.i)),
    put = (x: Residue) => x.p.clone().applyMatrix4(m)
  const charged = (x: Residue) => ['ARG', 'LYS', 'ASP', 'GLU'].includes(x.res)
  return {
    'embrace-0': new Bench()
      .ribbons('barnase', e, of(here, 'A'), HUE.sky, { fine: 5 })
      .ribbons('barstar', e, of(here, 'D'), HUE.peach, { fine: 5 })
      .sticks(
        'contacts',
        side.filter(
          (x) =>
            !['C', 'O', 'N'].includes(x.name) ||
            pairs.flat().some((q) => q.chain === x.chain && q.i === x.i && q.name === x.name),
        ),
        (x) => (x.chain === 'A' ? HUE.blue : HUE.amber),
        { ball: 0.5, rod: 0.32 },
      )
      .dashes(
        'pulls',
        pairs.map(([p, q]) => [put(p), put(q)]),
        HUE.ink,
        0.2,
        0.5,
      )
      .done(),
    points: {
      barnase: centre(of(here, 'A')),
      barstar: centre(of(here, 'D')),
      asp39: at(here, 'D', 39, 'CG'),
      arg83: at(here, 'A', 83, 'CZ'),
      arg59: at(here, 'A', 59, 'CZ'),
      glu76: at(here, 'D', 76, 'CD'),
      his102: at(here, 'A', 102, 'CG'),
    },
    pairs: pairs.map(
      ([p, q]) => `${p.res}${p.i}${p.name}-${q.res}${q.i}${q.name}${charged(p) && charged(q) ? '*' : ''}`,
    ),
  }
}

// ---- from a molecule to a person ------------------------------------------------------------
/** Five things, each much larger than the one before, all drawn about equally large. */
export function ladder() {
  const pack = new Pack(),
    AT = [-41, -22, -2, 21, 43]
  const sugar = readSDF('GLC'),
    g = sugar.atoms.map((a) => ({
      ...a,
      p: a.p
        .clone()
        .multiplyScalar(1.75)
        .add(V(AT[0], 0, 0)),
    }))
  pack
    .balls(
      'sugar',
      g.map((a) => ({ p: a.p, s: a.el === 'H' ? 1.35 : 2.1 })),
      g.map((a) => (a.el === 'C' ? HUE.slate : ELEMENT[a.el])),
      { spec: 0.3 },
    )
    .sticks(
      'sugar bonds',
      sugar.bonds.map(([a, b]): [Vector3, Vector3] => [g[a].p, g[b].p]),
      0.6,
      HUE.slate,
    )
  // virus: a ball with a few knobs
  const N = 26,
    knobs = list(N).map((i) => {
      const y = 1 - (2 * i + 1) / N,
        s = Math.sqrt(1 - y * y)
      return V(s * Math.cos(i * 2.4), y, s * Math.sin(i * 2.4))
    })
  pack
    .mesh('virus', new THREE.IcosahedronGeometry(6.4, 14).translate(AT[1], 0, 0), {
      color: HUE.lilac,
      spec: 0.15,
    })
    .sticks(
      'virus stalks',
      knobs.map((d): [Vector3, Vector3] => [
        d
          .clone()
          .multiplyScalar(6)
          .add(V(AT[1], 0, 0)),
        d
          .clone()
          .multiplyScalar(7.6)
          .add(V(AT[1], 0, 0)),
      ]),
      0.4,
      HUE.plum,
    )
    .balls(
      'virus knobs',
      knobs.map((d) => ({
        p: d
          .clone()
          .multiplyScalar(7.8)
          .add(V(AT[1], 0, 0)),
        s: 0.95,
      })),
      HUE.plum,
    )
  // red blood cell, the shape used elsewhere in the atlas
  const disc = new THREE.IcosahedronGeometry(1, 16),
    p = disc.attributes.position
  for (let i = 0; i < p.count; i++) {
    const q = Math.min(1, Math.hypot(p.getX(i), p.getZ(i))),
      thick = 0.5 * Math.sqrt(1 - q * q) * (0.207 + 2.003 * q * q - 1.123 * q ** 4)
    p.setXYZ(i, p.getX(i) * 9, Math.sign(p.getY(i)) * thick * 9, p.getZ(i) * 9)
  }
  disc.computeVertexNormals()
  // darker in the dent, where the cell is thin
  const deep = new THREE.Color(),
    shade = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    deep
      .set(HUE.brick)
      .multiplyScalar(0.72 + 0.28 * Math.min(1, Math.hypot(p.getX(i), p.getZ(i)) / 5.5) ** 1.6)
    shade.set([deep.r, deep.g, deep.b], i * 3)
  }
  disc.setAttribute('color', new THREE.BufferAttribute(shade, 3))
  pack.mesh('red blood cell', disc.rotateX(1.05).rotateZ(0.25).translate(AT[2], 0, 0), {
    color: HUE.brick,
    spec: 0.3,
  })
  // worm
  const worm = new THREE.CatmullRomCurve3([
      V(-10, -5.5),
      V(-6, -1),
      V(-1.5, 1.5),
      V(3, -1.5),
      V(6.5, -1.5),
      V(9.8, 5.5),
    ]).getPoints(60),
    t = new Tubes()
  t.add(
    worm.map((q) => q.add(V(AT[3], 0, 0))),
    worm.map(
      (_, i) => 1.45 * Math.min(1, Math.sqrt((i + 0.4) / 9)) * Math.min(1, ((60 - i) / 22) ** 0.75 + 0.03),
    ),
    16,
    HUE.honey,
  )
  pack.mesh('worm', t.build(), { spec: 0.2 })
  // person
  const limb = (a: Vector3, b: Vector3, ra: number, rb: number) =>
      list(26).map((i) => ({ p: a.clone().lerp(b, i / 25), r: ra + (rb - ra) * (i / 25) })),
    body = [
      ...limb(V(0, 11.3), V(0, 12.4), 1.1, 1.3),
      ...limb(V(0, 8.6), V(0, 10.4), 0.72, 0.62),
      ...limb(V(-2, 7.6), V(2, 7.6), 0.85, 0.85),
      ...limb(V(-1, 7), V(-0.75, 3.4), 1.25, 1),
      ...limb(V(1, 7), V(0.75, 3.4), 1.25, 1),
      ...limb(V(-0.75, 3.4), V(-1, 1), 1, 1.2),
      ...limb(V(0.75, 3.4), V(1, 1), 1, 1.2),
      ...[-1, 1].flatMap((s) => [
        ...limb(V(s * 2.6, 7.5), V(s * 3.7, 3.7), 0.78, 0.55),
        ...limb(V(s * 3.7, 3.7), V(s * 4.3, 0.4, 0.6), 0.52, 0.38),
        ...limb(V(s * 4.3, 0.4, 0.6), V(s * 4.4, -0.7, 0.7), 0.42, 0.3),
        ...limb(V(s * 1.25, 0.6), V(s * 1.65, -5.6), 1.1, 0.68),
        ...limb(V(s * 1.65, -5.6), V(s * 1.85, -11.8), 0.68, 0.42),
        ...limb(V(s * 1.85, -12.2, 0), V(s * 2.1, -12.4, 1.5), 0.48, 0.42),
      ]),
    ]
  pack.mesh('person', skin(body, 0.34, 0, 2.6).translate(AT[4], 0, 0), { color: HUE.peach, spec: 0.12 })
  return { 'ladder-0': pack }
}

// ---- three genomes ------------------------------------------------------------------------------
/** Three rings of DNA at the same scale. The thread is far too thick. Micrometres. */
export const GENOMES = [
  ['E. coli', 4_639_221],
  ['syn1.0', 1_079_000],
  ['syn3.0', 531_000],
] as const
export function genomes() {
  const film = new Film(2),
    width = (letters: number) => (letters * 0.34e-3) / Math.PI,
    spots = [V(0, 0, 0), V(-62, 0, 0), V(118, 0, 0)],
    pairs = [
      [HUE.blue, HUE.navy],
      [HUE.coral, HUE.brick],
      [HUE.honey, HUE.amber],
    ]
  GENOMES.forEach(([name, letters], g) => {
    const R = width(letters) / 2,
      thread = 5.2,
      turns = Math.round((2 * Math.PI * R) / 32),
      n = turns * 12
    for (const k of [0, 1] as const)
      film.rope(
        `${name} ${k}`,
        3.1,
        () => pairs[g][k],
        () =>
          list(n + 1).map((i) => {
            const a = (i / n) * 2 * Math.PI,
              b = a * turns + k * Math.PI,
              out = R + thread * Math.cos(b)
            return { p: V(out * Math.cos(a), out * Math.sin(a), thread * Math.sin(b)).add(spots[g]) }
          }),
      )
  })
  return { 'genomes-0': film.pack }
}
