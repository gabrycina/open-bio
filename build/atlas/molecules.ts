// Reads measured structures and turns them into parts of a pack.
import { HUE } from '../../src/atlas/palette'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import type { BufferGeometry, Vector3 } from 'three'
import { molecularSurface } from '../../src/engine/geometry'

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export interface Atom {
  name: string
  res: string
  chain: string
  i: number
  el: string
  p: Vector3
}
const text = (file: string) => readFileSync(`build/atlas/data/${file}`, 'utf8')

export const readPDB = (id: string): Atom[] =>
  text(id + '.pdb')
    .split('\n')
    .filter((l) => /^(ATOM|HETATM)/.test(l))
    .map((l) => ({
      name: l.slice(12, 16).trim().replace('*', "'"),
      res: l.slice(17, 20).trim(),
      chain: l[21],
      i: +l.slice(22, 26),
      el: l.slice(76, 78).trim() || l.slice(12, 14).trim()[0],
      p: V(+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)),
    }))
/** A small molecule from the PDB's dictionary: atoms and its real bonds. */
export function readSDF(id: string) {
  const lines = text(id + '.sdf').split('\n'),
    n = +lines[3].slice(0, 3),
    m = +lines[3].slice(3, 6)
  return {
    atoms: lines.slice(4, 4 + n).map((l) => ({
      el: l.slice(31, 34).trim(),
      p: V(+l.slice(0, 10), +l.slice(10, 20), +l.slice(20, 30)),
    })),
    bonds: lines
      .slice(4 + n, 4 + n + m)
      .map((l) => [+l.slice(0, 3) - 1, +l.slice(3, 6) - 1, +l.slice(6, 9)] as [number, number, number]),
  }
}

export const centre = (A: { p: Vector3 }[]) => A.reduce((s, a) => s.add(a.p), V()).divideScalar(A.length)
/** Moves atoms so that `x` and `y` directions become the page's, with `c` at the origin. */
export function align<T extends { p: Vector3 }>(atoms: T[], c: Vector3, y: Vector3, zHint: Vector3) {
  const Y = y.clone().normalize(),
    X = Y.clone().cross(zHint).normalize(),
    Z = X.clone().cross(Y),
    m = new THREE.Matrix4().makeBasis(X, Y, Z).transpose()
  return atoms.map((a) => ({ ...a, p: a.p.clone().sub(c).applyMatrix4(m) }))
}

const VDW: Record<string, number> = { C: 1.7, N: 1.55, O: 1.52, P: 1.8, S: 1.8, H: 1.1, MG: 1.4, MN: 1.4 }
export const radius = (el: string) => VDW[el.toUpperCase()] ?? 1.6
export const ELEMENT: Record<string, string> = {
  C: HUE.slate,
  N: HUE.navy,
  O: HUE.brick,
  P: HUE.amber,
  S: HUE.honey,
  FE: HUE.amber,
  H: HUE.white,
}
/** The four letters keep the same colour everywhere in the atlas. */
export const LETTER: Record<string, string> = {
  A: HUE.leaf,
  T: HUE.brick,
  G: HUE.honey,
  C: HUE.blue,
  U: HUE.mauve,
}
export const letter = (res: string) =>
  (res.length === 2 ? res[1] : /^[ACGU]$/.test(res) ? res : MODIFIED[res]) ?? 'U'
/** Changed bases of yeast tRNA and the letter each was made from. */
const MODIFIED: Record<string, string> = {
  '2MG': 'G',
  H2U: 'U',
  M2G: 'G',
  OMC: 'C',
  OMG: 'G',
  YYG: 'G',
  PSU: 'U',
  '5MC': 'C',
  '7MG': 'G',
  '5MU': 'U',
  '1MA': 'A',
}

export function bondsOf(atoms: Atom[]) {
  const out: [number, number][] = []
  for (let i = 0; i < atoms.length; i++)
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i],
        b = atoms[j]
      if (a.chain !== b.chain || Math.abs(a.i - b.i) > 1) continue
      if (a.p.distanceTo(b.p) < (a.el === 'P' || b.el === 'P' ? 1.95 : 1.72)) out.push([i, j])
    }
  return out
}

/** A smooth skin over atoms. blur is in the units of the atoms: larger is coarser. */
export function skin(atoms: { p: Vector3; r?: number; el?: string }[], h: number, grow = 0, sharp = 1.6) {
  return molecularSurface(
    atoms.map((a) => ({ p: a.p, r: (a.r ?? radius(a.el ?? 'C')) + grow })),
    h,
    sharp,
  )
}
/** Gives every point the colour of the nearest atom, softened by the ones around it. */
export function paint<T extends { p: Vector3 }>(
  g: BufferGeometry,
  atoms: T[],
  colorOf: (a: T) => string,
  reach: number,
) {
  const grid = new Map<string, T[]>(),
    key = (x: number, y: number, z: number) =>
      `${Math.floor(x / reach)},${Math.floor(y / reach)},${Math.floor(z / reach)}`
  for (const a of atoms) {
    const k = key(a.p.x, a.p.y, a.p.z)
    if (grid.has(k)) grid.get(k)!.push(a)
    else grid.set(k, [a])
  }
  const pos = g.attributes.position,
    out = new Float32Array(pos.count * 3),
    c = new THREE.Color(),
    sum = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    let w = 0
    sum.setRGB(0, 0, 0)
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++)
        for (let d = -1; d <= 1; d++)
          for (const t of grid.get(key(x + a * reach, y + b * reach, z + d * reach)) ?? []) {
            const q = 1 / ((t.p.x - x) ** 2 + (t.p.y - y) ** 2 + (t.p.z - z) ** 2 + 0.01) ** 3
            c.set(colorOf(t))
            sum.r += c.r * q
            sum.g += c.g * q
            sum.b += c.b * q
            w += q
          }
    if (w) sum.multiplyScalar(1 / w)
    out.set([sum.r, sum.g, sum.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3))
  return g
}

type Small = ReturnType<typeof readSDF>
/**
 * Turns the free single bonds of a small molecule until `score` is as high as it gets.
 * Bond lengths and angles stay as measured; double bonds never turn.
 */
export function pose(m: Small, score: (p: Vector3[]) => number, rounds = 5) {
  const near = m.atoms.map(() => [] as number[]),
    heavy = (i: number) => m.atoms[i].el !== 'H'
  m.bonds.forEach(([a, b]) => (near[a].push(b), near[b].push(a)))
  const beyond = (from: number, to: number) => {
    const seen = new Set([from, to]),
      queue = [to]
    for (let q; (q = queue.pop()) !== undefined;)
      for (const n of near[q]) if (!seen.has(n)) (seen.add(n), queue.push(n))
    seen.delete(from)
    return [...seen]
  }
  const free = m.bonds
      .filter(
        ([a, b, o]) =>
          o === 1 &&
          heavy(a) &&
          heavy(b) &&
          near[a].filter(heavy).length > 1 &&
          near[b].filter(heavy).length > 1,
      )
      .map(([a, b]) => {
        const [x, y] = [beyond(a, b), beyond(b, a)]
        return x.length < y.length ? { a, b, move: x } : { a: b, b: a, move: y }
      }),
    P = m.atoms.map((a) => a.p.clone()),
    hits = () => {
      let n = 0
      for (let i = 0; i < P.length; i++)
        if (heavy(i))
          for (let j = i + 1; j < P.length; j++)
            if (heavy(j) && !near[i].includes(j))
              n +=
                Math.max(0, 3.1 - P[i].distanceTo(P[j])) ** 2 *
                (near[i].some((k) => near[k].includes(j)) ? 0 : 1)
      return n
    },
    q = new THREE.Quaternion(),
    spin = (f: (typeof free)[number], angle: number) => {
      q.setFromAxisAngle(P[f.b].clone().sub(P[f.a]).normalize(), angle)
      for (const i of f.move) P[i].sub(P[f.a]).applyQuaternion(q).add(P[f.a])
    }
  for (let k = 0; k < rounds; k++)
    for (const f of free) {
      let best = -Infinity,
        at = 0
      const N = k < 2 ? 24 : 72
      for (let i = 0; i < N; i++) {
        const v = score(P) - 6 * hits()
        if (v > best + 1e-6) ((best = v), (at = i))
        spin(f, (2 * Math.PI) / N)
      }
      spin(f, (at * 2 * Math.PI) / N)
    }
  return { ...m, atoms: m.atoms.map((a, i) => ({ ...a, p: P[i] })) }
}
