// Reading PDB entries and drawing them. Works with any file from rcsb.org.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { V } from './geometry'

/** H is helix, E is strand, C is everything else. */
export type Fold = 'H' | 'E' | 'C'
export interface Strand {
  type: Fold
  a: number
  b: number
}
export interface PdbAtom {
  name: string
  res: string
  /** residue number */
  i: number
  el: string
  het: boolean
  p: Vector3
}
export interface Structure {
  ss: Strand[]
  protein: PdbAtom[]
  hetero: PdbAtom[]
}

export function parsePDB(text: string): Structure {
  const atoms: PdbAtom[] = [],
    ss: Strand[] = []
  for (const l of text.split('\n')) {
    const rec = l.slice(0, 6).trim()
    if (rec === 'HELIX') ss.push({ type: 'H', a: +l.slice(21, 25), b: +l.slice(33, 37) })
    else if (rec === 'SHEET') ss.push({ type: 'E', a: +l.slice(22, 26), b: +l.slice(33, 37) })
    else if (rec === 'ATOM' || rec === 'HETATM') {
      if (l[16] !== ' ' && l[16] !== 'A') continue
      const el = l.slice(76, 78).trim()
      if (el === 'H') continue
      atoms.push({
        name: l.slice(12, 16).trim(),
        res: l.slice(17, 20).trim(),
        i: +l.slice(22, 26),
        el,
        het: rec === 'HETATM',
        p: V(+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)),
      })
    }
  }
  return { ss, protein: atoms.filter((a) => !a.het), hetero: atoms.filter((a) => a.het) }
}

export const centroid = (A: { p: Vector3 }[]) =>
  A.reduce((s, a) => s.add(a.p), V(0, 0, 0)).divideScalar(A.length)

export function bondsOf(atoms: PdbAtom[]) {
  const out: [PdbAtom, PdbAtom][] = []
  for (let i = 0; i < atoms.length; i++)
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i],
        b = atoms[j]
      if (Math.abs(a.i - b.i) > 1) continue
      const d = a.p.distanceTo(b.p),
        max = a.el === 'S' || b.el === 'S' || a.el === 'P' || b.el === 'P' ? 1.95 : 1.68
      if (d < max) out.push([a, b])
    }
  return out
}

// ---- cartoon ribbon ---------------------------------------------------------
export function ribbon(
  s: { ss: Strand[]; protein: Pick<PdbAtom, 'name' | 'i' | 'p'>[] },
  colorOf: (residue: number, type: Fold) => THREE.ColorRepresentation,
  { sub = 10, seg = 18 } = {},
) {
  const ca: typeof s.protein = [],
    ox: typeof s.protein = []
  for (const a of s.protein) {
    if (a.name === 'CA') ca.push(a)
    if (a.name === 'O') ox.push(a)
  }
  const n = ca.length,
    type: Fold[] = ca.map((a) => s.ss.find((r) => a.i >= r.a && a.i <= r.b)?.type ?? 'C')
  const P = ca.map((a, i) =>
    type[i] === 'E' && i && i < n - 1
      ? ca[i - 1].p
          .clone()
          .add(ca[i + 1].p)
          .addScaledVector(a.p, 2)
          .multiplyScalar(0.25)
      : a.p.clone(),
  )
  const side: Vector3[] = []
  for (let i = 0; i < n; i++) {
    const t = P[Math.min(n - 1, i + 1)]
      .clone()
      .sub(P[Math.max(0, i - 1)])
      .normalize()
    const o = ox[i].p.clone().sub(ca[i].p)
    // helices: broad face follows the helix axis; strands: broad face lies in the sheet
    if (type[i] === 'H') {
      const a = ca[Math.max(0, i - 2)].p,
        b = ca[Math.min(n - 1, i + 2)].p
      const mid = ca[Math.max(0, i - 1)].p
        .clone()
        .add(ca[Math.min(n - 1, i + 1)].p)
        .multiplyScalar(0.5)
      o.crossVectors(b.clone().sub(a), ca[i].p.clone().sub(mid))
      o.crossVectors(ca[i].p.clone().sub(mid), t).negate()
    }
    o.addScaledVector(t, -o.dot(t)).normalize()
    if (i && o.dot(side[i - 1]) < 0) o.negate()
    side.push(o)
  }
  for (let k = 0; k < 2; k++)
    for (let i = 1; i < n - 1; i++)
      if (type[i] !== 'H')
        side[i]
          .multiplyScalar(2)
          .add(side[i - 1])
          .add(side[i + 1])
          .normalize()
  const shape = (i: number, f: number): [number, number] => {
    const t = type[i]
    if (t === 'H') return [1.35, 0.3]
    if (t === 'E') {
      if (type[i + 1] !== 'E') return [0.35 + 1.75 * (1 - f), 0.32]
      return [1.15, 0.32]
    }
    return [0.34, 0.34]
  }
  const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal')
  const pos: number[] = [],
    nor: number[] = [],
    col: number[] = [],
    idx: number[] = [],
    c = new THREE.Color(),
    c2 = new THREE.Color()
  const total = (n - 1) * sub
  let w = 0.34,
    h = 0.34
  for (let q = 0; q <= total; q++) {
    const i = Math.min(n - 1, Math.floor(q / sub)),
      f = q / sub - i,
      j = Math.min(n - 1, i + 1)
    const p = curve.getPoint(q / total),
      t = curve.getTangent(q / total)
    const u = side[i].clone().lerp(side[j], f)
    u.addScaledVector(t, -u.dot(t)).normalize()
    const v = t.clone().cross(u)
    const [tw, th] = shape(i, f),
      arrow = type[i] === 'E' && type[i + 1] !== 'E'
    const k = arrow ? 1 : 0.3
    w += (tw - w) * k
    h += (th - h) * k
    c.set(colorOf(ca[i].i, type[i])).lerp(
      c2.set(colorOf(ca[j].i, type[j])),
      THREE.MathUtils.smoothstep(f, 0.3, 0.7),
    )
    for (let a = 0; a <= seg; a++) {
      const g = (a / seg) * Math.PI * 2,
        cs = Math.cos(g),
        sn = Math.sin(g)
      // slightly squared ellipse gives ribbons a crisp edge
      const e = 0.8,
        x = Math.sign(cs) * Math.abs(cs) ** e * w,
        y = Math.sign(sn) * Math.abs(sn) ** e * h
      const nn = u
        .clone()
        .multiplyScalar(cs / w)
        .addScaledVector(v, sn / h)
        .normalize()
      pos.push(p.x + u.x * x + v.x * y, p.y + u.y * x + v.y * y, p.z + u.z * x + v.z * y)
      nor.push(nn.x, nn.y, nn.z)
      col.push(c.r, c.g, c.b)
    }
    if (q < total)
      for (let a = 0; a < seg; a++) {
        const A = q * (seg + 1) + a,
          B = A + seg + 1
        idx.push(A, A + 1, B, B, A + 1, B + 1)
      }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  g.setIndex(idx)
  return g
}
