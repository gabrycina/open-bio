// Draws measured structures in one style, so a new one takes a few lines: ribbons for
// proteins, soft skins, strands and rungs for DNA and RNA, balls and rods for small molecules.
// Contact shading is worked out here and saved in the colors, so visitors get it for free.
import { HUE } from '../../src/atlas/palette'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as THREE from 'three'
import type { BufferGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Tubes, resample } from '../../src/engine/geometry'
import { ribbon, type Fold } from '../../src/engine/structures'
import type { Look } from '../../src/atlas/types'
import { Pack } from './pack'
import { ELEMENT, LETTER, V, centre, letter, paint, skin, type Atom } from './molecules'

export interface Residue extends Atom {
  het: boolean
}
interface Span {
  chain: string
  type: Fold
  a: number
  b: number
}
export interface Entry {
  atoms: Residue[]
  spans: Span[]
  /** how the copies in the crystal make the whole thing */
  copies: THREE.Matrix4[]
}
export function readEntry(id: string): Entry {
  const atoms: Residue[] = [],
    spans: Span[] = [],
    rows: number[][] = []
  for (const l of gunzipSync(readFileSync(`build/atlas/data/${id}.pdb.gz`))
    .toString()
    .split('\n')) {
    if (l.startsWith('HELIX'))
      spans.push({ chain: l[19], type: 'H', a: +l.slice(21, 25), b: +l.slice(33, 37) })
    else if (l.startsWith('SHEET'))
      spans.push({ chain: l[21], type: 'E', a: +l.slice(22, 26), b: +l.slice(33, 37) })
    else if (/^REMARK 350 +BIOMT/.test(l)) rows.push(l.slice(23).trim().split(/\s+/).map(Number))
    else if (/^(ATOM|HETATM)/.test(l) && ' A'.includes(l[16])) {
      const el = l.slice(76, 78).trim()
      if (el === 'H' || el === 'D') continue
      atoms.push({
        name: l.slice(12, 16).trim(),
        res: l.slice(17, 20).trim(),
        chain: l[21],
        i: +l.slice(22, 26),
        el,
        het: l.startsWith('HET'),
        p: V(+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)),
      })
    }
  }
  const copies: THREE.Matrix4[] = []
  for (let i = 0; i + 2 < rows.length; i += 3)
    copies.push(new THREE.Matrix4().set(...([...rows.slice(i, i + 3).flat(), 0, 0, 0, 1] as Sixteen)))
  return { atoms, spans, copies }
}
type Sixteen = Parameters<THREE.Matrix4['set']>

/** Long side along x, thin side towards the viewer; or tell it which way is up and front. */
export function frame(
  atoms: { p: Vector3 }[],
  {
    c = centre(atoms),
    up,
    front,
    turn,
  }: { c?: Vector3; up?: Vector3; front?: Vector3; turn?: number[] } = {},
) {
  let X: Vector3, Y: Vector3, Z: Vector3
  if (up || front) {
    const lead = (front ?? up)!.clone().normalize(),
      other = (front ? (up ?? V(0.1, 1, 0.2)) : V(0.2, 0.1, 1)).clone(),
      flat = other.addScaledVector(lead, -other.dot(lead)).normalize()
    ;[Y, Z] = front ? [flat, lead] : [lead, flat]
    X = Y.clone().cross(Z)
  } else {
    // power iteration on the spread of the atoms, longest direction first
    const spread = (v: Vector3, not?: Vector3) => {
      for (let k = 0; k < 60; k++) {
        const s = V()
        for (const a of atoms) {
          const d = a.p.clone().sub(c)
          s.addScaledVector(d, d.dot(v))
        }
        if (not) s.addScaledVector(not, -s.dot(not))
        v = s.normalize()
      }
      return v
    }
    X = spread(V(1, 0.31, 0.17))
    Y = spread(V(0.2, 1, 0.37).cross(X), X)
    Z = X.clone().cross(Y)
  }
  const m = new THREE.Matrix4().makeBasis(X, Y, Z).transpose()
  if (turn)
    m.premultiply(
      new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(turn as [number, number, number]))),
    )
  return m.multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z))
}
export const moved = <T extends { p: Vector3 }>(atoms: T[], m: THREE.Matrix4) =>
  atoms.map((a) => ({ ...a, p: a.p.clone().applyMatrix4(m) }))

/** Finer for the painted pictures; see bake.ts. */
const HD = !!process.env.HD
type Paint = string | ((a: Residue) => string)
const say = (c: Paint, a: Residue) => (typeof c === 'string' ? c : c(a))
export const NUCLEIC = /^(D?[ACGTU]|DI|DOC|DDG|5IU|2DA|G46|ATP)$/
const isLetter = (a: Residue) => /^D?[ACGTU]$/.test(a.res)

export class Bench {
  private pack = new Pack()
  private meshes: { name: string; g: BufferGeometry; look: Look; shade: number }[] = []
  private casts: Vector3[] = []

  /** Things nearby that should darken what they touch, although they are not drawn here. */
  cast(atoms: { p: Vector3 }[]) {
    this.casts.push(...atoms.map((a) => a.p))
    return this
  }
  private put(name: string, g: BufferGeometry, look: Look = {}, shade = 1) {
    this.meshes.push({ name, g, look: { spec: 0.18, ...look }, shade })
    return this
  }
  /** `grow` enlarges the finished drawing around the origin. */
  ribbons(
    name: string,
    e: Pick<Entry, 'spans'>,
    atoms: Residue[],
    color: Paint,
    { fine = 4, look = {} as Look, grow = 1 } = {},
  ) {
    const made: BufferGeometry[] = []
    for (const chain of new Set(atoms.map((a) => a.chain))) {
      const mine = atoms.filter((a) => a.chain === chain),
        have = (n: string) => new Map(mine.filter((a) => a.name === n).map((a) => [a.i, a])),
        ca = have('CA'),
        ox = have('O'),
        ss = e.spans.filter((s) => s.chain === chain)
      let run: Residue[] = []
      const flush = () => {
        if (run.length > 3)
          made.push(
            ribbon({ ss, protein: run.flatMap((a) => [a, ox.get(a.i)!]) }, (i) => say(color, ca.get(i)!), {
              sub: HD ? 10 : fine,
              seg: HD ? 20 : fine > 5 ? 12 : 8,
            }),
          )
        run = []
      }
      for (const a of [...ca.values()].sort((a, b) => a.i - b.i)) {
        if (!ox.has(a.i)) continue
        if (run.length && run.at(-1)!.p.distanceTo(a.p) > 4.4) flush()
        run.push(a)
      }
      flush()
      this.cast([...ca.values()].map((a) => ({ p: a.p.clone().multiplyScalar(grow) })))
    }
    return this.put(name, mergeGeometries(made)!.scale(grow, grow, grow), look)
  }
  /** A shaded ribbon on its own, for drawings that change shape. */
  sheet(e: Pick<Entry, 'spans'>, atoms: Residue[], color: Paint) {
    this.ribbons('sheet', e, atoms, color, { fine: 7 })
    return this.shaded()[0].g
  }
  /** The first shape on its own, shaded, for drawings in which it travels. */
  shape() {
    return this.shaded()[0].g
  }
  /** All shapes so far as one, shaded. */
  all() {
    return mergeGeometries(this.shaded().map((m) => m.g))!
  }
  /** One smooth surface. Give an alpha to see through it. */
  skin(
    name: string,
    atoms: Residue[],
    color: Paint,
    { h = 1.2, r = 1.9, look = {} as Look, shade = 1, reach = 5 } = {},
  ) {
    const g = paint(
      skin(
        atoms.map((a) => ({ p: a.p, r })),
        HD ? h * 0.5 : h,
        0,
        1.5,
      ),
      atoms,
      (a) => say(color, a),
      reach,
    )
    if (look.alpha === undefined)
      this.cast(atoms.filter((a) => a.name === 'CA' || a.name === "C1'" || a.name === 'P'))
    return this.put(name, g, look, look.alpha === undefined ? shade : 0)
  }
  /** Balls and rods. Carbon takes the color given; the other elements keep theirs. `scale` says
   * how much the atoms were enlarged, so that bonds are still found. */
  sticks(
    name: string,
    atoms: Residue[],
    carbon: Paint,
    { ball = 0.42, rod = 0.24, whole = false, scale = 1 } = {},
  ) {
    const color = (a: Residue) => (whole || a.el === 'C' ? say(carbon, a) : (ELEMENT[a.el] ?? HUE.sea)),
      pairs: [Residue, Residue][] = []
    atoms.forEach((a, i) => {
      for (const b of atoms.slice(i + 1)) {
        const near = a.p.distanceTo(b.p),
          max = [a.el, b.el].includes('FE')
            ? 2.2
            : ['P', 'S'].includes(a.el) || ['P', 'S'].includes(b.el)
              ? 1.95
              : 1.68
        if (near < max * scale && a.chain === b.chain) pairs.push([a, b])
      }
    })
    this.pack.balls(
      name,
      atoms.map((a) => ({ p: a.p, s: ball * (a.el === 'FE' ? 1.9 : 1) })),
      atoms.map(color),
      { spec: 0.35 },
    )
    if (pairs.length)
      this.pack.sticks(
        name + ' bonds',
        pairs.map(([a, b]) => [a.p, b.p]),
        rod,
        pairs.map(([a, b]) => [color(a), color(b)]),
        { spec: 0.3 },
      )
    return this
  }
  balls(name: string, atoms: Residue[], color: Paint, size: number) {
    this.pack.balls(
      name,
      atoms.map((a) => ({ p: a.p, s: size })),
      atoms.map((a) => say(color, a)),
      { spec: 0.3 },
    )
    return this
  }
  /** A round tube through the points. */
  cord(name: string, points: Vector3[], color: string, r: number, seg = 8) {
    const [P, R] = resample(
        points,
        points.map(() => r),
        4,
      ),
      t = new Tubes()
    t.add(P, R, seg, color)
    return this.put(name, t.build(), {}, 0.6)
  }
  dashes(name: string, lines: [Vector3, Vector3][], color: string, r = 0.13, dash = 0.7) {
    this.pack.sticks(name, lines, r, color, { dash })
    return this
  }
  /** Strands as tubes, one rung for each base. */
  strands(name: string, atoms: Residue[], color: Paint, { r = 1.25, rung = 0.75, letters = true } = {}) {
    const t = new Tubes(),
      rungs: [Vector3, Vector3][] = [],
      tints: [string, string][] = []
    for (const chain of new Set(atoms.map((a) => a.chain))) {
      const mine = atoms.filter((a) => a.chain === chain && isLetter(a)),
        line = mine.filter((a) => a.name === "C4'" || a.name === 'P')
      let run: Residue[] = []
      const flush = () => {
        if (run.length > 2) {
          const [P, R] = resample(
            run.map((a) => a.p),
            run.map(() => r),
            3,
          )
          t.add(P, R, 10, say(color, run[0]))
        }
        run = []
      }
      for (const a of line) {
        if (run.length && run.at(-1)!.p.distanceTo(a.p) > 7.5) flush()
        run.push(a)
      }
      flush()
      for (const s of mine.filter((a) => a.name === "C1'")) {
        const base = mine.filter((a) => a.i === s.i && !a.name.includes("'") && !/P/.test(a.name))
        if (!base.length) continue
        const c = centre(base),
          tip = c.clone().addScaledVector(c.clone().sub(s.p), /[AG]$/.test(s.res) ? 0.75 : 0.95),
          tint = letters ? LETTER[letter(s.res)] : say(color, s)
        rungs.push([s.p, tip])
        tints.push([tint, tint])
      }
      this.cast(line)
    }
    this.put(name, t.build(), {}, 0.8)
    if (rungs.length) this.pack.sticks(name + ' bases', rungs, rung, tints, { spec: 0.25 })
    return this
  }
  /** Darker where it is tucked away. */
  private shaded() {
    const R = 13,
      grid = new Map<string, Vector3[]>(),
      key = (x: number, y: number, z: number) =>
        `${Math.floor(x / R)},${Math.floor(y / R)},${Math.floor(z / R)}`
    for (const p of this.casts) {
      const k = key(p.x, p.y, p.z)
      if (grid.has(k)) grid.get(k)!.push(p)
      else grid.set(k, [p])
    }
    const deep = [0.5, 0.42, 0.6]
    for (const { g, shade } of this.meshes) {
      const p = g.attributes.position,
        n = g.attributes.normal,
        c = g.attributes.color
      if (shade)
        for (let i = 0; i < p.count; i++) {
          const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
          let dark = 0
          for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++)
              for (let d = -1; d <= 1; d++)
                for (const q of grid.get(key(x + a * R, y + b * R, z + d * R)) ?? []) {
                  const [u, v, w] = [q.x - x, q.y - y, q.z - z],
                    far = Math.hypot(u, v, w)
                  if (far > R || far < 0.5) continue
                  const facing = (u * n.getX(i) + v * n.getY(i) + w * n.getZ(i)) / far
                  if (facing > 0) dark += facing * (1 - far / R) ** 1.5
                }
          const k = shade * (1 - Math.exp(-Math.max(0, dark - 0.6) * 0.16)),
            f = deep.map((d) => 1 + (d - 1) * k)
          // steps too small to see, but coarse enough to pack well
          c.setXYZ(
            i,
            ...([0, 1, 2].map((j) => Math.round(c.getComponent(i, j) * f[j] * 96) / 96) as [
              number,
              number,
              number,
            ]),
          )
        }
    }
    return this.meshes
  }
  done() {
    for (const { name, g, look } of this.shaded()) this.pack.mesh(name, g, look)
    return this.pack
  }
}
