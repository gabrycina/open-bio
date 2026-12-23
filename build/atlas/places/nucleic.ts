// DNA, its pieces, the nucleosome and transfer RNA. Units: ångströms, from PDB entries
// 1BNA (DNA), 1KX5 (nucleosome) and 1EHZ (transfer RNA).
import { HUE } from '../../../src/atlas/palette'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Tubes, resample } from '../../../src/engine/geometry'
import { Pack, type Item } from '../pack'
import {
  ELEMENT,
  LETTER,
  V,
  align,
  bondsOf,
  centre,
  letter,
  paint,
  radius,
  readPDB,
  skin,
  type Atom,
} from '../molecules'

export const STRAND = [HUE.navy, HUE.amber],
  HISTONE = [HUE.iris, HUE.lilac, HUE.rose, HUE.peach]
const BACKBONE = new Set([
  'P',
  'OP1',
  'OP2',
  'O1P',
  'O2P',
  "O5'",
  "C5'",
  "C4'",
  "O4'",
  "C3'",
  "O3'",
  "C2'",
  "O2'",
  "C1'",
])
const isBase = (a: Atom) => !BACKBONE.has(a.name)
/** Phosphorus and oxygen keep their usual colours; everything else says which part it is. */
const partColor = (a: Atom, strand: number) =>
  a.el === 'P' ? ELEMENT.P : isBase(a) ? LETTER[letter(a.res)] : a.el === 'O' ? HUE.brick : STRAND[strand]

/** 1BNA standing upright, first strand running up. */
export function duplex() {
  const raw = readPDB('1BNA'),
    c1 = (chain: string, i: number) => raw.find((a) => a.chain === chain && a.i === i && a.name === "C1'")!.p,
    mid = (i: number) =>
      c1('A', i)
        .clone()
        .add(c1('B', 25 - i))
        .multiplyScalar(0.5),
    low = mid(1).add(mid(2)).add(mid(3)),
    high = mid(10).add(mid(11)).add(mid(12))
  return align(raw, centre(raw), high.sub(low), V(0.3, 0.2, 1))
}

function molecule(
  pack: Pack,
  name: string,
  atoms: Atom[],
  colorOf: (a: Atom) => string,
  k = 0.27,
  rod = 0.16,
) {
  pack.balls(
    name,
    atoms.map((a) => ({ p: a.p, s: radius(a.el) * k })),
    atoms.map(colorOf),
    { spec: 0.35 },
  )
  const bonds = bondsOf(atoms)
  pack.sticks(
    name + ' bonds',
    bonds.map(([i, j]) => [atoms[i].p, atoms[j].p]),
    rod,
    bonds.map(([i, j]) => [colorOf(atoms[i]), colorOf(atoms[j])]),
    { spec: 0.3 },
  )
}
function backbone(atoms: Atom[], color: (chain: string) => string, r: number, sub = 5, sides = 10) {
  const t = new Tubes()
  for (const chain of new Set(atoms.map((a) => a.chain))) {
    const P = atoms.filter((a) => a.chain === chain && (a.name === 'P' || a.name === "C4'")).map((a) => a.p),
      [Q, R] = resample(
        P,
        P.map(() => r),
        sub,
      )
    t.add(Q, R, sides, color(chain))
  }
  return t.build()
}
/** Atoms that hold the two bases of a pair together. */
const HOLD: Record<string, [string, string][]> = {
  A: [
    ['N6', 'O4'],
    ['N1', 'N3'],
  ],
  G: [
    ['O6', 'N4'],
    ['N1', 'N3'],
    ['N2', 'O2'],
  ],
}
export function holds(atoms: Atom[]): [Vector3, Vector3][] {
  const out: [Vector3, Vector3][] = []
  for (const a of atoms.filter((x) => x.name === "C1'" && 'AG'.includes(letter(x.res)))) {
    const other = a.chain === 'A' ? 'B' : 'A',
      find = (chain: string, i: number, name: string) =>
        atoms.find((x) => x.chain === chain && x.i === i && x.name === name)
    for (const [n, m] of HOLD[letter(a.res)]) {
      const p = find(a.chain, a.i, n),
        q = find(other, 25 - a.i, m)
      if (p && q) out.push([p.p, q.p])
    }
  }
  return out
}

export function dna() {
  const atoms = duplex(),
    strand = (a: Atom) => (a.chain === 'A' ? 0 : 1)
  const far = new Pack().mesh(
      'strands',
      backbone(atoms, (c) => STRAND[c === 'A' ? 0 : 1], 2.2),
    ),
    rungs = Array.from({ length: 12 }, (_, k) => k + 1).map((i) => {
      const tip = (c: string, j: number) => atoms.find((a) => a.chain === c && a.i === j && a.name === "C1'")!
      return [tip('A', i), tip('B', 25 - i)] as const
    })
  far.sticks(
    'rungs',
    rungs.map(([a, b]) => [a.p, b.p]),
    1.1,
    rungs.map(([a, b]) => [LETTER[letter(a.res)], LETTER[letter(b.res)]]),
  )
  const near = new Pack()
  molecule(near, 'atoms', atoms, (a) => partColor(a, strand(a)), 0.3, 0.2)
  near.mesh(
    'strands',
    backbone(atoms, (c) => STRAND[c === 'A' ? 0 : 1], 0.75),
    {
      alpha: 0.34,
      alphaRim: 0.75,
      order: 2,
    },
  )
  near.sticks('hydrogen bonds', holds(atoms), 0.1, HUE.slate, { dash: 0.55 })
  return { 'dna-0': far, 'dna-1': near }
}

/** Two real pairs from 1BNA, laid flat side by side. */
export function pairs() {
  const all = duplex(),
    pack = new Pack()
  for (const [i, x] of [
    [5, -8.5],
    [4, 8.5],
  ]) {
    const mine = all.filter((a) => (a.chain === 'A' && a.i === i) || (a.chain === 'B' && a.i === 25 - i)),
      base = mine.filter(isBase),
      left = mine.find((a) => a.chain === 'A' && a.name === "C1'")!.p,
      right = mine.find((a) => a.chain === 'B' && a.name === "C1'")!.p,
      across = right.clone().sub(left),
      n1 = base
        .find((a) => a.chain === 'A' && a.name === 'N1')!
        .p.clone()
        .sub(left),
      normal = across.clone().cross(n1).normalize(),
      up = normal.clone().cross(across)
    let flat = align(mine, centre(base), up, normal)
    if (flat.find((a) => a.chain === 'A' && a.name === "C1'")!.p.x > 0)
      flat = flat.map((a) => ({ ...a, p: V(-a.p.x, a.p.y, -a.p.z) }))
    // keep the sugar that carries each base, drop the rest of the backbone
    flat = flat
      .filter((a) => isBase(a) || ["C1'", "C2'", "C3'", "C4'", "O4'"].includes(a.name))
      .map((a) => ({ ...a, p: a.p.clone().add(V(x, 0, 0)) }))
    molecule(
      pack,
      i === 5 ? 'AT' : 'GC',
      flat,
      (a) => (isBase(a) ? (a.el === 'C' ? LETTER[letter(a.res)] : ELEMENT[a.el]) : HUE.stone),
      0.32,
      0.2,
    )
    pack.sticks((i === 5 ? 'AT' : 'GC') + ' hydrogen bonds', holds(flat), 0.13, HUE.ink, { dash: 0.5 })
  }
  return { 'pairs-0': pack }
}

/** One building block of DNA (1BNA, residue A5) spread out for a clear look. */
export function nucleotide() {
  const all = duplex(),
    next = all.find((a) => a.chain === 'A' && a.i === 5 && a.name === 'P')!,
    mine = all.filter((a) => a.chain === 'A' && a.i === 5),
    c1 = mine.find((a) => a.name === "C1'")!.p,
    n9 = mine.find((a) => a.name === 'N9')!.p,
    flat = align(mine, centre(mine), next.p.clone().sub(c1), n9.clone().sub(c1).cross(next.p.clone().sub(c1)))
  const pack = new Pack()
  molecule(
    pack,
    'nucleotide',
    flat,
    (a) =>
      a.el === 'P' || /^O[P12]|P$|^O5'$/.test(a.name)
        ? a.el === 'P'
          ? ELEMENT.P
          : HUE.honey
        : isBase(a)
          ? a.el === 'N'
            ? HUE.leaf
            : LETTER.A
          : a.el === 'O'
            ? HUE.iris
            : STRAND[0],
    0.36,
    0.22,
  )
  return { 'nucleotide-0': pack, at: flat }
}

/** The same piece of DNA and of RNA: the sugar and the base each differ by one group. */
export function sugars() {
  const lay = (atoms: Atom[], x: number) => {
      const p = atoms.find((a) => a.name === 'P')!.p,
        c1 = atoms.find((a) => a.name === "C1'")!.p,
        n = atoms.find((a) => a.name === "C4'")!.p,
        flat = align(atoms, centre(atoms), p.clone().sub(c1), p.clone().sub(c1).cross(n.clone().sub(c1)))
      return flat.map((a) => ({ ...a, p: a.p.add(V(x, 0, 0)) }))
    },
    dt = lay(
      duplex().filter((a) => a.chain === 'A' && a.i === 8),
      -6.5,
    ),
    u = lay(
      readPDB('1EHZ').filter((a) => a.chain === 'A' && a.i === 7),
      6.5,
    ),
    extra = (a: Atom) => (a.name === 'C7' && a.res === 'DT') || (a.name === "O2'" && a.res === 'U'),
    pack = new Pack(),
    color = (a: Atom) =>
      a.el === 'P'
        ? ELEMENT.P
        : isBase(a)
          ? LETTER[letter(a.res)]
          : a.el === 'O'
            ? HUE.brick
            : a.res === 'DT'
              ? STRAND[0]
              : HUE.mauve
  molecule(pack, 'pair', [...dt, ...u], color, 0.34, 0.2)
  const marked = [...dt, ...u].filter(extra)
  pack.balls(
    'difference',
    marked.map((a) => ({ p: a.p, s: 1.25 })),
    HUE.berry,
    { alpha: 0.16, alphaRim: 0.7, spec: 0.5, order: 3 },
  )
  return { 'sugars-0': pack, marked, dt, u }
}

/** Transfer RNA (1EHZ) folding: every residue moves as a rigid piece from a loose thread. */
export function trna() {
  const raw = readPDB('1EHZ').filter((a) => a.chain === 'A' && a.i <= 76),
    pick = (n: string, i: number) => raw.find((a) => a.i === i && a.name === n)?.p,
    arm = pick('P', 72)!.clone().sub(pick('P', 35)!),
    c = centre(raw),
    atoms = align(raw, c, arm, pick('P', 56)!.clone().sub(c).cross(arm)),
    ids = [...new Set(atoms.map((a) => a.i))]
  const mark = ids.map((i) => {
    const mine = atoms.filter((a) => a.i === i),
      back = mine.find((a) => a.name === 'P') ?? mine.find((a) => a.name === "O5'")!,
      sugar = mine.find((a) => a.name === "C1'")!,
      base = mine.filter(isBase),
      tip = centre(base)
    tip.addScaledVector(tip.clone().sub(sugar.p), 0.55)
    return { back: back.p, sugar: mine.find((a) => a.name === "C4'")!.p, tip, res: mine[0].res }
  })
  // a loose thread: the same steps, but along a lazy wave
  const loose = ids.map((_, k) => {
    const x = (k - 37.5) * 2.5,
      y = 11 * Math.sin(k * 0.21) + 4 * Math.sin(k * 0.55 + 1),
      z = 9 * Math.cos(k * 0.17),
      a = k * 0.5
    const back = V(x, y, z)
    return {
      back,
      sugar: back.clone().add(V(1.2, 1.6 * Math.cos(a), 1.6 * Math.sin(a))),
      tip: back.clone().add(V(1, 7.5 * Math.cos(a), 7.5 * Math.sin(a))),
    }
  })
  const half = mark.map((m, k) => {
    const f = (a: Vector3, b: Vector3) => a.clone().multiplyScalar(1.25).lerp(b, 0.35)
    return { back: f(m.back, loose[k].back), sugar: f(m.sugar, loose[k].sugar), tip: f(m.tip, loose[k].tip) }
  })
  const S = [loose, half, mark],
    times = [0, 0.55, 1],
    colors = mark.map((m) => LETTER[letter(m.res)]),
    // hairpins close first, the corner of the L last
    delays = [ids.map((i) => Math.abs(i - 38) / 38), ids.map((i) => 1 - Math.abs(i - 38) / 38)],
    look = { times, delays, spread: 0.7 }
  const pack = new Pack()
  pack.balls(
    'phosphates',
    S.map((s) => s.map((m): Item => ({ p: m.back, s: 1.75 }))),
    HUE.mauve,
    look,
  )
  const links = ids.slice(0, -1).map((_, k) => k)
  pack.sticks(
    'thread',
    S.map((s) => links.map((k) => [s[k].back, s[k + 1].back] as [Vector3, Vector3])),
    1.25,
    HUE.mauve,
    { ...look, delays: delays.map((d) => links.map((k) => (d[k] + d[k + 1]) / 2)) },
  )
  pack.sticks(
    'bases',
    S.map((s) => s.map((m) => [m.back.clone().lerp(m.sugar, 0.6), m.tip] as [Vector3, Vector3])),
    1.05,
    colors.map((x) => [HUE.mauve, x]),
    look,
  )
  pack.balls(
    'tips',
    S.map((s) => s.map((m): Item => ({ p: m.tip, s: 1.35 }))),
    colors,
    look,
  )
  return { 'trna-0': pack }
}

let farBead: THREE.BufferGeometry | undefined
/** The far shape of a nucleosome in nanometres, for the crowd in chromatin. */
export function bead() {
  if (!farBead) nucleosome()
  return farBead!
}
export function nucleosome() {
  const raw = readPDB('1KX5').filter((a) => a.res !== 'MN' && a.res !== 'CL'),
    dnaAtoms = raw.filter((a) => a.chain === 'I' || a.chain === 'J'),
    c = centre(dnaAtoms)
  // the axis of the disc is the direction the DNA spreads least
  const m = new THREE.Matrix3().set(0, 0, 0, 0, 0, 0, 0, 0, 0)
  for (const a of dnaAtoms) {
    const d = a.p.clone().sub(c)
    const e = m.elements
    e[0] += d.x * d.x
    e[4] += d.y * d.y
    e[8] += d.z * d.z
    e[1] += d.x * d.y
    e[2] += d.x * d.z
    e[5] += d.y * d.z
    e[3] = e[1]
    e[6] = e[2]
    e[7] = e[5]
  }
  const inv = m.clone().invert(),
    axis = V(0.3, 0.5, 0.8)
  for (let i = 0; i < 60; i++) axis.applyMatrix3(inv).normalize()
  const end = dnaAtoms.find(
      (a) => a.chain === 'I' && a.i === Math.min(...dnaAtoms.filter((x) => x.chain === 'I').map((x) => x.i)),
    )!,
    side = end.p.clone().sub(c)
  // z along the axis, the DNA ends at the top
  const atoms = align(raw, c, side.addScaledVector(axis, -side.dot(axis)), axis),
    D = atoms.filter((a) => a.chain === 'I' || a.chain === 'J'),
    H = atoms.filter((a) => a.chain !== 'I' && a.chain !== 'J'),
    colorH = (a: Atom) => HISTONE['ABCDEFGH'.indexOf(a.chain) % 4],
    colorD = (a: Atom) => (isBase(a) ? HUE.lilac : STRAND[a.chain === 'I' ? 0 : 1])
  // tails of the histones flop about and hide the disc from far away
  const coreH = H.filter((a) => Math.hypot(a.p.x, a.p.y) < 40 && Math.abs(a.p.z) < 28)
  const lump = paint(
      skin(
        coreH.filter((a) => a.name === 'CA').map((a) => ({ p: a.p, r: 4.6 })),
        5,
      ),
      coreH,
      colorH,
      9,
    ),
    wrap = backbone(D, (ch) => STRAND[ch === 'I' ? 0 : 1], 4.2, 2, 6)
  wrap.deleteAttribute('uv')
  // chromatin shows many of these at the size of a thumbnail
  const plain = paint(
      skin(
        coreH.filter((a) => a.name === 'CA').map((a) => ({ p: a.p, r: 4.6 })),
        9,
      ),
      coreH,
      colorH,
      12,
    ),
    cord = backbone(D, (ch) => STRAND[ch === 'I' ? 0 : 1], 4.2, 1, 5)
  cord.deleteAttribute('uv')
  farBead = mergeGeometries([plain.toNonIndexed(), cord.toNonIndexed()])!.scale(0.1, 0.1, 0.1)
  const far = new Pack().mesh('histones', lump).mesh('dna', wrap)
  const mid = new Pack()
    .mesh('histones', paint(skin(H, 1.7, 0.3), H, colorH, 5), { spec: 0.18 })
    .mesh('dna', paint(skin(D, 1.7, 0.3), D, colorD, 5), { spec: 0.18 })
  const near = new Pack()
    .balls(
      'histones',
      H.map((a) => ({ p: a.p, s: radius(a.el) })),
      H.map(colorH),
      { spec: 0.16 },
    )
    .balls(
      'dna',
      D.map((a) => ({ p: a.p, s: radius(a.el) })),
      D.map(colorD),
      { spec: 0.16 },
    )
  return {
    'nucleosome-0': far,
    'nucleosome-1': mid,
    'nucleosome-2': near,
    ends: [D.filter((a) => a.chain === 'I').at(0)!.p, D.filter((a) => a.chain === 'I').at(-1)!.p],
  }
}
