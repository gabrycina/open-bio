import * as THREE from 'three'
import type { BufferGeometry, Material, Quaternion, Vector3 } from 'three'
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js'

export type Rand = () => number
export type Triple = [number, number, number]
export interface Atom {
  p: Vector3
  r: number
}

// ---- deterministic randomness and noise -------------------------------------
export function rng(seed: number): Rand {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const perlin = new ImprovedNoise()
export const noise = (x: number, y: number, z: number) => perlin.noise(x + 91.7, y + 47.3, z + 13.1)
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const smax = (a: number, b: number, k: number) => {
  const h = clamp(0.5 - (0.5 * (b - a)) / k)
  return a * h + b * (1 - h) + k * h * (1 - h)
}

export const smin = (a: number, b: number, k: number) => -smax(-a, -b, k)

export function randomDir(r: Rand) {
  const y = r() * 2 - 1,
    a = r() * Math.PI * 2,
    s = Math.sqrt(1 - y * y)
  return V(Math.cos(a) * s, y, Math.sin(a) * s)
}

// ---- isosurface by naive surface nets (negative = inside) -------------------
export function surfaceNets(field: Float32Array, [nx, ny, nz]: number[], origin: number[], h: number) {
  const idx = new Int32Array(nx * ny * nz).fill(-1)
  const pos: number[] = [],
    tri: number[] = []
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  const c = new Float32Array(8)
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0
        for (let n = 0; n < 8; n++) {
          c[n] = field[at(i + (n & 1), j + ((n >> 1) & 1), k + (n >> 2))]
          if (c[n] < 0) mask |= 1 << n
        }
        if (mask === 0 || mask === 255) continue
        let x = 0,
          y = 0,
          z = 0,
          m = 0
        for (let a = 0; a < 8; a++)
          for (let b = 1; b < 8; b <<= 1) {
            if (a & b) continue
            const e = a | b
            if (c[a] < 0 === c[e] < 0) continue
            const t = c[a] / (c[a] - c[e])
            x += (a & 1) + (b === 1 ? t : 0)
            y += ((a >> 1) & 1) + (b === 2 ? t : 0)
            z += (a >> 2) + (b === 4 ? t : 0)
            m++
          }
        idx[at(i, j, k)] = pos.length / 3
        pos.push(origin[0] + (i + x / m) * h, origin[1] + (j + y / m) * h, origin[2] + (k + z / m) * h)
      }
  const quad = (a: number, b: number, c2: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c2 < 0 || d < 0) return
    if (flip) tri.push(a, c2, b, a, d, c2)
    else tri.push(a, b, c2, a, c2, d)
  }
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const f = field[at(i, j, k)] < 0
        if (f !== field[at(i + 1, j, k)] < 0)
          quad(idx[at(i, j - 1, k - 1)], idx[at(i, j, k - 1)], idx[at(i, j, k)], idx[at(i, j - 1, k)], !f)
        if (f !== field[at(i, j + 1, k)] < 0)
          quad(idx[at(i - 1, j, k - 1)], idx[at(i - 1, j, k)], idx[at(i, j, k)], idx[at(i, j, k - 1)], !f)
        if (f !== field[at(i, j, k + 1)] < 0)
          quad(idx[at(i - 1, j - 1, k)], idx[at(i, j - 1, k)], idx[at(i, j, k)], idx[at(i - 1, j, k)], !f)
      }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(tri)
  g.computeVertexNormals()
  return g
}

export function meshSDF(
  fn: (x: number, y: number, z: number) => number,
  min: number[],
  max: number[],
  h: number,
) {
  const n = [0, 1, 2].map((a) => Math.ceil((max[a] - min[a]) / h) + 1)
  const f = new Float32Array(n[0] * n[1] * n[2])
  let q = 0
  for (let k = 0; k < n[2]; k++)
    for (let j = 0; j < n[1]; j++)
      for (let i = 0; i < n[0]; i++) f[q++] = fn(min[0] + i * h, min[1] + j * h, min[2] + k * h)
  return surfaceNets(f, n, min, h)
}

// Smooth molecular surface: Gaussian density around atoms [{p:Vector3, r}]
export function molecularSurface(atoms: Atom[], h: number, sharp = 1.6, iso = 1) {
  const box = new THREE.Box3()
  atoms.forEach((a) => box.expandByPoint(a.p))
  const rMax = Math.max(...atoms.map((a) => a.r))
  box.expandByScalar(rMax * 2 + h * 2)
  const n = (['x', 'y', 'z'] as const).map((k) => Math.ceil((box.max[k] - box.min[k]) / h) + 1)
  const f = new Float32Array(n[0] * n[1] * n[2]).fill(iso)
  for (const { p, r } of atoms) {
    const R = r * 1.95,
      g = [p.x - box.min.x, p.y - box.min.y, p.z - box.min.z]
    const lo = g.map((x) => Math.max(0, Math.ceil((x - R) / h))),
      hi = g.map((x, a) => Math.min(n[a] - 1, Math.floor((x + R) / h)))
    for (let k = lo[2]; k <= hi[2]; k++)
      for (let j = lo[1]; j <= hi[1]; j++)
        for (let i = lo[0]; i <= hi[0]; i++) {
          const d2 = (i * h - g[0]) ** 2 + (j * h - g[1]) ** 2 + (k * h - g[2]) ** 2
          if (d2 < R * R) f[i + n[0] * (j + n[1] * k)] -= Math.exp(sharp * (1 - d2 / (r * r)))
        }
  }
  return surfaceNets(f, n, box.min.toArray(), h)
}

// Lumpy generic protein, Goodsell style
export function blobProtein(seed: number, lobes: number, r = 1, h = 0.32) {
  const R = rng(seed),
    atoms: Atom[] = []
  let c = V(0, 0, 0)
  for (let l = 0; l < lobes; l++) {
    for (let i = 0; i < 26; i++)
      atoms.push({
        p: randomDir(R)
          .multiplyScalar(r * Math.cbrt(R()) * 1.05)
          .add(c),
        r: r * (0.3 + R() * 0.12),
      })
    c = c.clone().add(randomDir(R).multiplyScalar(r * 1.35))
  }
  const g = molecularSurface(atoms, h * r, 1.4)
  g.center()
  return g
}

// ---- tubes ------------------------------------------------------------------
export function resample(points: Vector3[], radii: number[], sub: number): [Vector3[], number[]] {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
  const n = (points.length - 1) * sub
  const P: Vector3[] = [],
    R: number[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    P.push(curve.getPoint(t))
    const x = t * (radii.length - 1),
      a = Math.min(radii.length - 2, Math.floor(x))
    R.push(radii.length > 1 ? radii[a] + (radii[a + 1] - radii[a]) * (x - a) : radii[0])
  }
  return [P, R]
}

export class Tubes {
  pos: number[] = []
  nor: number[] = []
  col: number[] = []
  uv: number[] = []
  idx: number[] = []
  add(
    P: Vector3[],
    R: number | number[],
    seg = 6,
    color?: THREE.ColorRepresentation | null,
    colorFn?: (u: number) => THREE.Color,
  ) {
    const base = this.pos.length / 3,
      n = P.length
    const T = V(0, 0, 0),
      N = V(0, 0, 0),
      B = V(0, 0, 0),
      d = V(0, 0, 0)
    const c = color ? new THREE.Color(color) : new THREE.Color(1, 1, 1)
    let len = 0
    for (let i = 0; i < n; i++) {
      T.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize()
      if (i === 0) N.set(Math.abs(T.y) > 0.9 ? 1 : 0, Math.abs(T.y) > 0.9 ? 0 : 1, 0)
      else len += P[i].distanceTo(P[i - 1])
      N.addScaledVector(T, -N.dot(T)).normalize()
      B.crossVectors(T, N)
      const r = Array.isArray(R) ? R[i] : R
      const cc = colorFn ? colorFn(i / (n - 1)) : c
      for (let s = 0; s <= seg; s++) {
        const a = (s / seg) * Math.PI * 2
        d.set(0, 0, 0).addScaledVector(N, Math.cos(a)).addScaledVector(B, Math.sin(a))
        this.pos.push(P[i].x + d.x * r, P[i].y + d.y * r, P[i].z + d.z * r)
        this.nor.push(d.x, d.y, d.z)
        this.col.push(cc.r, cc.g, cc.b)
        this.uv.push(len, s / seg)
      }
    }
    const w = seg + 1
    for (let i = 0; i < n - 1; i++)
      for (let s = 0; s < seg; s++) {
        const a = base + i * w + s,
          b = a + w
        this.idx.push(a, a + 1, b, b, a + 1, b + 1)
      }
    return this
  }
  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.idx)
    return g
  }
}

// ---- volume-filling branching tree (after Tawhai et al.) --------------------
// Each branch heads for the centroid of the tissue it supplies, then the tissue
// is split in two. This is the standard way to grow anatomical airway models.
export function growTree(
  start: Vector3,
  cloud: Vector3[],
  {
    step = 0.42,
    stop = 5,
    rTip = 0.05,
    exp = 0.38,
    r,
  }: { step?: number; stop?: number; rTip?: number; exp?: number; r: Rand },
) {
  interface Branch {
    p: Vector3[]
    r: number[]
  }
  const paths: Branch[] = []
  const rad = (n: number) => rTip * Math.pow(Math.max(1, n / stop), exp)
  const walk = (node: Vector3, pts: Vector3[], path: Branch) => {
    const c = V(0, 0, 0)
    pts.forEach((p) => c.add(p))
    c.divideScalar(pts.length)
    const next = node.clone().lerp(c, step)
    next.add(randomDir(r).multiplyScalar(node.distanceTo(next) * 0.12))
    path.p.push(next)
    path.r.push(rad(pts.length))
    if (pts.length <= stop || node.distanceTo(next) < rTip * 1.5) {
      path.p.push(next.clone().lerp(pts[0], 0.6))
      path.r.push(rTip * 0.55)
      paths.push(path)
      return
    }
    const d = next.clone().sub(node).normalize()
    // split plane contains the branch direction and the cloud's short axis
    let best = { s: -1, n: d }
    for (let k = 0; k < 6; k++) {
      const n = randomDir(r).cross(d).normalize()
      let s = 0
      pts.forEach((p) => {
        s += Math.abs((p.x - c.x) * n.x + (p.y - c.y) * n.y + (p.z - c.z) * n.z)
      })
      if (s > best.s) best = { s, n }
    }
    const off = (r() - 0.5) * 0.3 * (best.s / pts.length)
    const A: Vector3[] = [],
      B: Vector3[] = []
    pts.forEach((p) =>
      ((p.x - c.x) * best.n.x + (p.y - c.y) * best.n.y + (p.z - c.z) * best.n.z > off ? A : B).push(p),
    )
    const [big, small] = A.length > B.length ? [A, B] : [B, A]
    if (small.length) walk(next, small, { p: [next.clone()], r: [rad(small.length)] })
    walk(next, big, path)
  }
  walk(start, cloud, { p: [start.clone()], r: [rad(cloud.length)] })
  return paths
}

// ---- instancing helper ------------------------------------------------------
const _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _s = V(1, 1, 1),
  _c = new THREE.Color()
export interface Instance {
  p: Vector3
  q?: Quaternion
  s?: number | Vector3
  c?: THREE.ColorRepresentation
}
export function instanced<M extends Material>(geo: BufferGeometry, mat: M, items: Instance[]) {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length)
  mesh.frustumCulled = false
  items.forEach((it, i) => {
    if (it.s instanceof THREE.Vector3) _s.copy(it.s)
    else _s.setScalar(it.s ?? 1)
    mesh.setMatrixAt(i, _m.compose(it.p, it.q || _q.identity(), _s))
    if (it.c !== undefined) mesh.setColorAt(i, _c.set(it.c))
  })
  return mesh
}
const _up = V(0, 1, 0)
export const alignY = (dir: Vector3) =>
  new THREE.Quaternion().setFromUnitVectors(_up, dir.clone().normalize())
export const randomQuat = (r: Rand) =>
  new THREE.Quaternion().setFromAxisAngle(randomDir(r), r() * Math.PI * 2)

// Normals that point straight out from the origin, for spheres and lumpy cells.
export function smoothNormals<T extends BufferGeometry>(g: T) {
  const p = g.attributes.position,
    n = g.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i))
    n.setXYZ(i, p.getX(i) / l, p.getY(i) / l, p.getZ(i) / l)
  }
  return g
}
