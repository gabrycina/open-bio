// The animal cell and its larger parts. Units: micrometres.
import { HUE } from '../../../src/atlas/palette'
import * as THREE from 'three'
import type { BufferGeometry, Vector3 } from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {
  Tubes,
  meshSDF,
  noise,
  randomDir,
  randomQuat,
  resample,
  rng,
  smin,
  smoothNormals,
} from '../../../src/engine/geometry'
import { NUCLEUS, cellRadius } from '../../../src/atlas/shape'
import { places } from '../../../src/atlas/places'
import { Pack, type Item } from '../pack'
import { V } from '../molecules'
import { STRAND } from './nucleic'

const NUC = V(...NUCLEUS.at),
  NR = NUCLEUS.radius,
  R = (d: Vector3) => cellRadius(d.x, d.y, d.z)
const ball = (detail: number, shape: (d: Vector3) => number) => {
  const g = new THREE.IcosahedronGeometry(1, detail),
    p = g.attributes.position,
    v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    v.multiplyScalar(shape(v))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  return smoothNormals(g)
}
const nucleusR = (v: Vector3) => NR * (1 + noise(v.x * 1.4 + 5, v.y * 1.4, v.z * 1.4) * 0.12)
const heroes = ['mitochondrion', 'mitochondria', 'golgi', 'ribosome', 'microtubule'].map((id) => {
  const p = places.find((x) => x.id === id)!
  return { p: V(...p.at), r: p.radius * p.unit * 1e6 }
})
const tint = (g: BufferGeometry, c: string) => {
  const k = new THREE.Color(c)
  g.setAttribute(
    'color',
    new THREE.BufferAttribute(
      Float32Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [k.r, k.g, k.b][i % 3]),
      3,
    ),
  )
  g.deleteAttribute('uv')
  return g.index ? g.toNonIndexed() : g
}
export const capsule = () => smoothCapsule()
function smoothCapsule() {
  return new THREE.CapsuleGeometry(1, 2.6, 10, 20)
}

export function cell() {
  const r = rng(5),
    pack = new Pack()
  const inside = (margin: number, big = false) => {
    for (;;) {
      const d = randomDir(r),
        p = d.clone().multiplyScalar(R(d) * margin * Math.cbrt(0.12 + 0.88 * r()))
      // nothing large may stand in front of a place you can visit
      if (
        big &&
        [{ p: NUC, r: NR * 0.95 }, ...heroes].some(
          (h) => p.z > h.p.z && Math.hypot(p.x - h.p.x, p.y - h.p.y) < h.r + 0.45,
        )
      )
        continue
      if (p.distanceTo(NUC) > NR * 1.32 && heroes.every((h) => p.distanceTo(h.p) > Math.max(h.r * 1.1, 0.5)))
        return p
    }
  }
  const outer = ball(30, R)
  pack
    .mesh('membrane back', outer, {
      color: HUE.peach,
      side: 'back',
      alpha: 0.12,
      alphaRim: 0.6,
      alphaPow: 1.6,
      rimAmt: 0.1,
      skin: 'membrane',
      order: 1,
      spec: 0.4,
      shade: [0.8, 0.62, 0.72],
    })
    .mesh('membrane', outer, {
      color: HUE.coral,
      alpha: 0.05,
      alphaRim: 1,
      alphaPow: 2.6,
      rimAmt: 0.25,
      skin: 'membrane',
      order: 9,
      spec: 0.5,
      shade: [0.8, 0.62, 0.72],
    })

  const coat: Item[] = [],
    coatColor: string[] = []
  for (let i = 0; i < 1500; i++) {
    const d = randomDir(r)
    if (d.z > 0.62) continue
    coat.push({ p: d.clone().multiplyScalar(R(d) * 1.008), s: 0.05 + r() * 0.05 })
    coatColor.push([HUE.sea, HUE.iris, HUE.honey, HUE.blue][(r() * 4) | 0])
  }
  const hair = new Tubes()
  for (let i = 0; i < 230; i++) {
    const d = randomDir(r)
    if (Math.abs(d.z) > 0.6) continue
    const l = 0.35 + r() * 0.75,
      b = d.clone().multiplyScalar(R(d) * 0.99),
      [P, Q] = resample(
        [
          b,
          b
            .clone()
            .addScaledVector(d, l * 0.5)
            .add(randomDir(r).multiplyScalar(0.25)),
          b.clone().addScaledVector(d, l),
        ],
        [0.075, 0.055, 0.03],
        5,
      )
    hair.add(P, Q, 7, HUE.coral)
  }
  pack
    .balls('receptors', coat, coatColor, { spec: 0.2, fine: true, crowd: true })
    .mesh('surface', hair.build(), { fine: true })

  // rough endoplasmic reticulum: sheets with holes, wrapped around the nucleus
  pack.swarm(
    'endoplasmic reticulum',
    ball(20, nucleusR),
    [1.13, 1.24, 1.35, 1.47].map((s) => ({ p: NUC, s })),
    [HUE.blue, HUE.sky, HUE.blue, HUE.sky],
    { skin: 'er', side: 'double', spec: 0.3, rim: HUE.ice, shade: [0.55, 0.62, 0.78] },
  )
  // mitochondria; the one you can enter is a place of its own
  const mito: Item[] = [],
    colors: string[] = []
  while (mito.length < 32) {
    const p = inside(0.86, true)
    if (mito.some((m) => m.p.distanceTo(p) < 1.7)) continue
    mito.push({ p, q: randomQuat(r), s: 0.36 + r() * 0.1 })
    colors.push([HUE.brick, HUE.coral, HUE.brick][(r() * 3) | 0])
  }
  // the first picture has a few of everything, the rest arrives after it
  const some = 11,
    skin = {
      skin: 'mitochondrion',
      spec: 0.4,
      shade: [0.72, 0.42, 0.55] as [number, number, number],
    }
  pack
    .swarm('mitochondria', capsule(), mito.slice(0, some), colors.slice(0, some), skin)
    .swarm('more mitochondria', capsule(), mito.slice(some), colors.slice(some), { ...skin, fine: true })

  const bubbles: Item[] = [],
    bubbleColor: string[] = [],
    dust: Item[] = [],
    dustColor: string[] = []
  for (let i = 0; i < 190; i++) {
    bubbles.push({ p: inside(0.92, true), s: 0.09 + r() * r() * 0.32 })
    bubbleColor.push([HUE.leaf, HUE.honey, HUE.iris, HUE.sky, HUE.coral][(r() * 5) | 0])
  }
  for (let i = 0; i < 9000; i++) {
    const speck = { p: inside(0.96), s: 0.018 + r() * 0.028 },
      color = [HUE.amber, HUE.blue, HUE.lilac, HUE.honey, HUE.leaf][(r() * 5) | 0]
    // a real cell is far fuller; none are drawn where they would hide the nucleus
    if (i % 2 || Math.hypot(speck.p.x - NUC.x, speck.p.y - NUC.y) < NUCLEUS.radius * 1.08) continue
    dust.push(speck)
    dustColor.push(color)
  }
  pack
    .balls('vesicles', bubbles.slice(0, 26), bubbleColor.slice(0, 26), { spec: 0.5 })
    .balls('more vesicles', bubbles.slice(26), bubbleColor.slice(26), { spec: 0.5, fine: true })
    .balls('proteins', dust, dustColor, { spec: 0.1, drift: 0.02, fine: true, crowd: true })

  const hub = V(-2.4, 1.9, 1.2),
    mt = new Tubes(),
    few = new Tubes()
  for (let i = 0; i < 46; i++) {
    const d = randomDir(r),
      e = d.clone().multiplyScalar(R(d) * 0.95),
      mid = hub.clone().lerp(e, 0.5).add(randomDir(r).multiplyScalar(0.9)),
      away = mid.clone().sub(NUC)
    if (away.length() < NR * 1.45) mid.copy(NUC).addScaledVector(away.normalize(), NR * 1.5)
    const [P] = resample([hub, mid, e], [1, 1], 16)
    ;(i % 4 ? mt : few).add(P, 0.028, 5, HUE.sea)
  }
  return {
    'cell-0': pack
      .mesh('microtubules', few.build(), { spec: 0.1 })
      .mesh('more microtubules', mt.build(), { spec: 0.1, fine: true, crowd: true }),
  }
}

export function nucleus() {
  const r = rng(9),
    shell = ball(24, nucleusR),
    chrom = new Tubes(),
    land = [HUE.berry, HUE.iris, HUE.blue, HUE.amber, HUE.mauve, HUE.sky, HUE.honey, HUE.brick]
  for (let c = 0; c < 23; c++) {
    const home = randomDir(r).multiplyScalar(NR * 0.64 * Math.cbrt(r()))
    let p = home.clone()
    const pts = [p.clone()],
      d = randomDir(r)
    for (let i = 0; i < 46; i++) {
      d.add(randomDir(r).multiplyScalar(0.9)).addScaledVector(home.clone().sub(p), 0.55).normalize()
      p = p.clone().addScaledVector(d, 0.28)
      if (p.length() > NR * 0.86) p.multiplyScalar((0.86 * NR) / p.length())
      pts.push(p)
    }
    const [P, Q] = resample(pts, [0.07, 0.07], 4)
    chrom.add(P, Q, 6, land[c % land.length])
  }
  const lump = (at: Vector3, s: number, seed: number) => {
    const g = ball(9, (d) => s * (1 + 0.24 * noise(d.x * 2 + seed, d.y * 2, d.z * 2)))
    return g.translate(at.x, at.y, at.z)
  }
  return {
    'nucleus-0': new Pack()
      .mesh('envelope back', shell, { color: HUE.iris, side: 'back', rimAmt: 0, shade: [0.74, 0.66, 0.86] })
      .mesh('chromosomes', chrom.build(), { spec: 0.15 })
      .mesh(
        'nucleolus',
        mergeGeometries([lump(V(-1.2, -0.6, 1), 0.72, 1), lump(V(1.3, -0.9, 0.6), 0.44, 7)])!,
        { color: HUE.plum },
      )
      .mesh('envelope', shell, {
        color: HUE.plum,
        skin: 'pores',
        alpha: 0.2,
        alphaRim: 0.95,
        alphaPow: 1.5,
        spec: 0.4,
        rim: HUE.lilac,
        rimAmt: 0.3,
        order: 6,
      }),
  }
}

/** Triangles share their corners, so that the light runs smoothly over them. */
const welded = (g: BufferGeometry) => {
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  return mergeVertices(g, 1e-5)
}

export function golgi() {
  const r = rng(31),
    sheets: BufferGeometry[] = [],
    v = V()
  for (let i = 0; i < 6; i++) {
    const g = welded(new THREE.IcosahedronGeometry(1, 14)),
      p = g.attributes.position,
      s = V(1.5 - Math.abs(i - 2) * 0.16, 0.082, 0.66 - Math.abs(i - 2.5) * 0.06),
      o = V((r() - 0.5) * 0.2, i * 0.27 - 0.65, (r() - 0.5) * 0.2)
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k)
      const x = v.x * (1 + 0.1 * noise(v.x * 2, i * 3, v.z * 2)),
        // the rims of a stack swell where vesicles bud
        fat = 1 + 1.1 * Math.hypot(v.x, v.z) ** 6
      p.setXYZ(k, x * s.x + o.x, v.y * s.y * fat + 0.53 * x * x + 0.1 * v.z * v.z + o.y, v.z * s.z + o.z)
    }
    g.computeVertexNormals()
    sheets.push(tint(g, [HUE.honey, HUE.honey, HUE.honey][i % 3]))
  }
  const buds: Item[] = []
  for (let i = 0; i < 60; i++) {
    const a = r() * 6.28,
      x = Math.cos(a) * (1.5 + r() * 0.35)
    buds.push({
      p: V(x, -0.75 + r() * 1.7 + 0.5 * x * x * 0.9, Math.sin(a) * (0.75 + r() * 0.3)),
      s: 0.05 + r() * 0.05,
    })
  }
  return {
    'golgi-0': new Pack()
      .mesh('cisternae', mergeGeometries(sheets)!, { spec: 0.35 })
      .balls('vesicles', buds, HUE.honey, { spec: 0.5, drift: 0.02, fine: true }),
  }
}

const sdCapsule = (x: number, y: number, z: number, half: number, r: number) =>
  Math.hypot(Math.max(0, Math.abs(x) - half), y, z) - r

/** Cut lengthwise. The folds of the inner membrane are the gaps in the orange matrix. */
export function mitochondrion() {
  const half = 0.72,
    folds = Array.from({ length: 13 }, (_, i) => ({
      x: -0.86 + i * 0.143,
      up: i % 2 ? 1 : -1,
      d: 0.1 + 0.05 * Math.sin(i * 2.3),
    }))
  const bend = (x: number, y: number) => y - 0.09 * x * x
  const slots = (x: number, y: number, z: number) => {
    let m = 9
    for (const f of folds) {
      const wob = f.x + 0.022 * Math.sin(y * 13 + f.x * 20) + 0.018 * Math.sin(z * 11),
        reach = -(f.up * y + f.d) // positive: the fold does not go this far
      m = Math.min(m, Math.max(Math.abs(x - wob) - 0.024, reach))
    }
    return m
  }
  const matrix = (x: number, y0: number, z: number) => {
      const y = bend(x, y0)
      return Math.max(-smin(-sdCapsule(x, y, z, half, 0.325), slots(x, y, z), 0.012), z - 0.02)
    },
    wall = (x: number, y0: number, z: number) => {
      const y = bend(x, y0)
      return Math.max(Math.abs(sdCapsule(x, y, z, half, 0.375)) - 0.013, z - 0.02)
    }
  const body = meshSDF(matrix, [-1.12, -0.42, -0.4], [1.12, 0.56, 0.05], 0.0115),
    hull = meshSDF(wall, [-1.16, -0.46, -0.45], [1.16, 0.6, 0.06], 0.0115),
    c = new THREE.Color()
  const color = (g: BufferGeometry, f: (x: number, y: number, z: number, nz: number) => string) => {
    const p = g.attributes.position,
      n = g.attributes.normal,
      out = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      c.set(f(p.getX(i), p.getY(i), p.getZ(i), n.getZ(i)))
      out.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(out, 3))
    return g
  }
  color(body, (_x, _y, z, nz) => (z > 0.012 && nz > 0.7 ? HUE.peach : HUE.brick))
  // engines along the folds: ATP synthase sits on the inner membrane
  const r = rng(4),
    p = body.attributes.position,
    engines: Item[] = []
  for (let k = 0; k < 90000 && engines.length < 2200; k++) {
    const i = (r() * p.count) | 0,
      n = body.attributes.normal
    if (p.getZ(i) > 0.008 || Math.abs(n.getX(i)) < 0.75) continue
    engines.push({ p: V(p.getX(i) - n.getX(i) * 0.004, p.getY(i), p.getZ(i)), s: 0.0055 })
  }
  // its own DNA: small rings, bundled
  const rings = new Tubes()
  for (const [x, y] of [
    [-0.57, 0.06],
    [-0.14, 0.13],
    [0.43, -0.13],
    [0.72, 0.13],
  ]) {
    const pts = Array.from({ length: 61 }, (_, i) => {
      const a = (i / 60) * Math.PI * 2
      return V(
        x + 0.05 * Math.cos(a * 2) * (1 + 0.3 * Math.cos(a * 5)),
        y + 0.045 * Math.sin(a * 3) + 0.09 * x * x,
        0.034 + 0.012 * Math.sin(a * 7),
      )
    })
    rings.add(pts, 0.0052, 6, STRAND[0])
  }
  return {
    'mitochondrion-0': new Pack().swarm(
      'far',
      capsule().rotateZ(Math.PI / 2),
      [{ p: V(0, 0.05, -0.02), s: 0.37 }],
      HUE.coral,
      { skin: 'mitochondrion', spec: 0.4, shade: [0.72, 0.42, 0.55] },
    ),
    'mitochondrion-1': new Pack()
      .mesh('matrix', body, { spec: 0.22, shade: [0.72, 0.46, 0.55] })
      .mesh('outer membrane', hull, { color: HUE.brick, spec: 0.35, shade: [0.72, 0.42, 0.6] })
      .balls('ATP synthase', engines, HUE.iris, { spec: 0.3, fine: true })
      .mesh('DNA', rings.build(), { spec: 0.4 }),
  }
}

/** Two mitochondria meet, become one, share their insides, and part again. */
export function mitochondria() {
  const L = 1.15,
    R0 = 0.33,
    A = 44,
    B = 34
  // waist: how open the joint is; gap: half the distance between the two
  const half = (side: 1 | -1, waist: number, gap: number) => {
    const pos: number[] = [],
      idx: number[] = []
    for (let i = 0; i <= A; i++) {
      const u = i / A,
        far = Math.min(1, ((1 - u) * L) / R0),
        near = Math.min(1, (u * L) / (R0 * (1.6 - 0.6 * (waist ? 1 : 0)))),
        w = waist * R0,
        r = Math.sqrt(1 - (1 - far) ** 2) * (w + (R0 - w) * Math.sqrt(1 - (1 - near) ** 2)),
        x = gap + u * L
      for (let j = 0; j < B; j++) {
        const a = (j / B) * Math.PI * 2,
          y = r * Math.cos(a),
          z = r * Math.sin(a)
        pos.push(side * x, y + 0.1 * x * x * (side > 0 ? 1 : 0.7), z)
      }
    }
    for (let i = 0; i < A; i++)
      for (let j = 0; j < B; j++) {
        const a = i * B + j,
          b = i * B + ((j + 1) % B),
          c = a + B,
          d = b + B
        if (side > 0) idx.push(a, b, c, b, d, c)
        else idx.push(a, c, b, b, c, d)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const steps: [waist: number, gap: number][] = [
      [0, 0.42],
      [0, 0.005],
      [0.35, 0],
      [0.98, 0],
      [0.98, 0],
      [0.3, 0],
      [0, 0.005],
      [0, 0.42],
    ],
    times = [0, 0.17, 0.27, 0.4, 0.62, 0.74, 0.8, 1],
    pack = new Pack(),
    r = rng(2)
  for (const [side, color] of [
    [1, HUE.brick],
    [-1, HUE.amber],
  ] as const) {
    const gs = steps.map(([w, g]) => half(side, w, g))
    pack
      .mesh(`membrane ${side}`, gs, {
        color,
        times,
        side: 'back',
        alpha: 0.35,
        alphaRim: 0.8,
        order: 1,
        spec: 0.2,
      })
      .mesh(`wall ${side}`, gs, {
        color,
        times,
        alpha: 0.16,
        alphaRim: 0.95,
        alphaPow: 1.7,
        order: 5,
        spec: 0.5,
      })
  }
  // what is inside: DNA rings and proteins, blue from one, violet from the other
  const n = 420,
    home = Array.from({ length: n }, (_, i) => {
      const side = i % 2 ? 1 : -1,
        d = randomDir(r).multiplyScalar(R0 * 0.78 * Math.cbrt(r()))
      return { side, t: 0.16 + 0.7 * r(), u: r(), d }
    }),
    swap = home.map((h) => (r() < 0.5 ? -h.side : h.side)),
    where = (mixed: number, gap: number) =>
      home.map((h, i): Item => {
        const s = h.side + (swap[i] - h.side) * mixed,
          x = (gap + (h.t + (0.04 + 0.86 * h.u - h.t) * mixed) * L) * s
        return { p: V(x, h.d.y + 0.08 * x * x, h.d.z), s: i < 16 ? 0.058 : 0.017 }
      }),
    spots = steps.map(([, g], k) => where(k < 3 ? 0 : k === 3 ? 0.15 : 1, g)),
    colors = home.map((h) => (h.side > 0 ? HUE.navy : HUE.leaf))
  return {
    'mitochondria-0': pack.balls('contents', spots, colors, {
      times,
      spread: 0.25,
      drift: 0.012,
      spec: 0.35,
    }),
  }
}

/** Real cells side by side, each at its own size. */
export function sizes() {
  const pack = new Pack(),
    r = rng(12)
  // the egg, with its clear coat and the crown of small cells around it
  const egg = ball(26, (d) => 60 * (1 + 0.012 * noise(d.x * 3, d.y * 3, d.z * 3))).translate(0, 0, 0)
  pack.mesh('egg', egg, { color: HUE.peach, spec: 0.3, rim: HUE.white, rimAmt: 0.6, skin: 'lumpy' }).mesh(
    'egg coat',
    ball(20, () => 72),
    { color: HUE.blue, alpha: 0.06, alphaRim: 0.55, alphaPow: 2.4, order: 4 },
  )
  // a nerve cell: its body, its branches and the first stretch of its axon
  const nerve = new Tubes(),
    body = V(-128, 8, 0),
    branch = (from: Vector3, dir: Vector3, len: number, thick: number, depth: number) => {
      const pts = [from.clone()],
        d = dir.clone().normalize()
      for (let i = 0; i < 6; i++) {
        d.addScaledVector(randomDir(r), 0.3).normalize()
        pts.push(pts[i].clone().addScaledVector(d, len / 6))
      }
      const [P, Q] = resample(
        pts,
        pts.map((_, i) => thick * (1 - 0.1 * i)),
        4,
      )
      nerve.add(P, Q, 8, HUE.iris)
      if (depth)
        for (let k = 0; k < 2; k++)
          branch(
            pts[4 + k],
            d.clone().addScaledVector(randomDir(r), 0.9),
            len * 0.62,
            thick * 0.55,
            depth - 1,
          )
    }
  for (let i = 0; i < 7; i++) {
    const a = 0.5 + (i / 7) * 4.6
    branch(
      body.clone().add(V(Math.cos(a) * 7, Math.sin(a) * 7, 0)),
      V(Math.cos(a), Math.sin(a), (r() - 0.5) * 0.8),
      34,
      1.9,
      2,
    )
  }
  const axon = [
      body.clone().add(V(5, -6, 0)),
      V(-112, -30, 4),
      V(-104, -62, 2),
      V(-70, -84, 0),
      V(-10, -92, -4),
      V(80, -90, 0),
      V(170, -96, 6),
      V(330, -88, 0),
    ],
    [AP, AR] = resample(
      axon,
      axon.map(() => 1.1),
      14,
    )
  nerve.add(AP, AR, 8, HUE.iris)
  pack.mesh(
    'nerve cell',
    mergeGeometries([
      tint(
        ball(10, (d) => 10.5 * (1 + 0.16 * noise(d.x * 2, d.y * 2, d.z * 2 + 3))).translate(
          body.x,
          body.y,
          body.z,
        ),
        HUE.iris,
      ),
      tint2(nerve.build()),
    ])!,
    { spec: 0.25 },
  )
  // red blood cells: 7.5 µm across, dented on both sides
  const disc = new THREE.IcosahedronGeometry(1, 14),
    p = disc.attributes.position
  for (let i = 0; i < p.count; i++) {
    const q = Math.min(1, Math.hypot(p.getX(i), p.getZ(i))),
      s = Math.sign(p.getY(i)),
      thick = 0.5 * Math.sqrt(1 - q * q) * (0.207 + 2.003 * q * q - 1.123 * q ** 4)
    p.setXYZ(i, p.getX(i) * 3.75, s * thick * 3.75, p.getZ(i) * 3.75)
  }
  disc.computeVertexNormals()
  const reds: Item[] = [
    [92, 6, 0],
    [99, 1, 4],
    [90, -4, 5],
    [98, 10, -6],
    [105, 7, 1],
  ].map(([x, y, z]) => ({ p: V(x, y, z), q: randomQuat(r) }))
  reds[0].q = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.1, 0, 0.3))
  pack.swarm('red blood cells', disc, reds, HUE.brick, { spec: 0.45 })
  // bacteria: rods 2 µm long and 1 µm wide
  const rod = new THREE.CapsuleGeometry(0.5, 1, 8, 16),
    germs: Item[] = Array.from({ length: 26 }, () => ({
      p: V(124 + (r() - 0.5) * 13, 3 + (r() - 0.5) * 13, (r() - 0.5) * 8),
      q: randomQuat(r),
    }))
  germs.push({ p: V(124, 3, 7), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 1.1)) })
  pack.swarm('bacteria', rod, germs, HUE.sea, { spec: 0.45 })
  return { 'sizes-0': pack }
}
const tint2 = (g: BufferGeometry) => {
  g.deleteAttribute('uv')
  return g.toNonIndexed()
}
