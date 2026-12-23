// Scale 1. Units: centimetres. Right lung seen from the front.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import type { Stage } from '../../engine/zoom'
import {
  V,
  rng,
  noise,
  smax,
  clamp,
  meshSDF,
  Tubes,
  resample,
  growTree,
  randomDir,
} from '../../engine/geometry'
import { bio, makeEnv, type BioOptions } from '../../engine/materials'

export const NODULE = V(-2.0, 4.4, 3.0)

const profile = (v: number) => Math.pow(1 - Math.pow(clamp(v), 3.1), 0.62)
function lungSDF(x: number, y: number, z: number) {
  const v = (y + 12) / 24
  if (v > 1.02) return 1
  const r = Math.max(0.02, profile(v)),
    a = 6.7 * r,
    b = 7.2 * r,
    cx = 1.9 * v * v - 0.1
  let f = (Math.sqrt(((x - cx) / a) ** 2 + ((z + 0.4) / b) ** 2) - 1) * Math.min(a, b)
  f = smax(f, x - 3.7 + 0.03 * z * z * 0.3, 1.2) // flattened mediastinal face
  f = smax(f, 5.6 - Math.hypot(x - 7.6, (y + 5.2) * 0.8, z - 2.8), 1.3) // cardiac impression
  f = smax(f, 12.6 - Math.hypot(x - 1.4, y + 20.6, z), 0.6) // diaphragm dome
  f = smax(f, y - 11.6, 1)
  return f + noise(x * 0.35, y * 0.35, z * 0.35) * 0.35
}
// oblique and horizontal fissures split upper, middle and lower lobes
const oblique = (x: number, y: number, z: number) =>
  y * 0.656 + z * 0.757 + 1.3 + noise(x * 0.2, y * 0.2, z * 0.2) * 0.8
const horizontal = (x: number, y: number, z: number) =>
  y + 0.4 + x * 0.12 + noise(x * 0.25, 4, z * 0.25) * 0.8
const G = 0.05,
  K = 0.32
type Lobe = 'upper' | 'middle' | 'lower'
const LOBE_NAMES: Lobe[] = ['upper', 'middle', 'lower']
const LOBES: Record<Lobe, (x: number, y: number, z: number, f: number) => number> = {
  upper: (x: number, y: number, z: number, f: number) =>
    smax(smax(f, G - oblique(x, y, z), K), G - horizontal(x, y, z), K),
  middle: (x: number, y: number, z: number, f: number) =>
    smax(smax(f, G - oblique(x, y, z), K), G + horizontal(x, y, z), K),
  lower: (x: number, y: number, z: number, f: number) => smax(f, G + oblique(x, y, z), K),
}

export function buildLung(): Stage {
  const env = makeEnv('#fbf4f2', [1.1, 1.9]),
    scene = new THREE.Scene(),
    root = new THREE.Group(),
    r = rng(7)
  scene.add(root)
  const min = [-8.2, -13, -8.6],
    max = [5, 12.6, 8]

  // pleura: translucent, with the fine polygon pattern of secondary lobules
  const pleuraFrag = `
    vec2 w=worley(vO*1.15+vnoise(vO*2.)*.35); float e=smoothstep(.10,.0,w.y-w.x);
    base=mix(base,base*vec3(.80,.42,.45),e*.55); alphaMul=1.+e*.55; N=normalize(N+.16*(vnoise(vO*3.)-.5));`
  const colors = { upper: '#f7a08f', middle: '#f3b39a', lower: '#ec8f8c' }
  for (const name of LOBE_NAMES) {
    const geo = meshSDF((x, y, z) => LOBES[name](x, y, z, lungSDF(x, y, z)), min, max, 0.26)
    const opt: BioOptions = {
      color: colors[name],
      transparent: true,
      noise: true,
      frag: pleuraFrag,
      spec: 0.35,
      rim: '#ffe3d6',
      rimAmt: 0.25,
      shade: [0.72, 0.5, 0.58],
    }
    const back = new THREE.Mesh(geo, bio(env, { ...opt, side: THREE.BackSide, alpha: 0.2, alphaRim: 0.55 }))
    const front = new THREE.Mesh(geo, bio(env, { ...opt, alpha: 0.13, alphaRim: 0.86, alphaPow: 1.7 }))
    back.renderOrder = 1
    front.renderOrder = 5
    root.add(back, front)
  }

  // the left lung, kept as a pale ghost for context (two lobes, mirrored about the trachea)
  const left = new THREE.Group()
  left.scale.x = -1
  left.position.x = 14.1
  root.add(left)
  for (const side of [1, -1]) {
    const geo = meshSDF((x, y, z) => smax(lungSDF(x, y, z), G - side * oblique(x, y, z), K), min, max, 0.32)
    const m = new THREE.Mesh(
      geo,
      bio(env, {
        color: '#f0b8b0',
        transparent: true,
        noise: true,
        frag: pleuraFrag,
        alpha: 0.1,
        alphaRim: 0.6,
        alphaPow: 1.7,
        spec: 0.2,
        rim: '#fff0ea',
        rimAmt: 0.3,
        shade: [0.8, 0.66, 0.7],
      }),
    )
    m.renderOrder = 5
    left.add(m)
  }

  // lobe-wise point clouds feed the airway and vessel trees
  const cloud = (lobe: Lobe, n: number, margin: number) => {
    const out: Vector3[] = []
    while (out.length < n) {
      const x = min[0] + r() * 13,
        y = min[1] + r() * 25,
        z = min[2] + r() * 16.4
      if (LOBES[lobe](x, y, z, lungSDF(x, y, z)) < -margin && NODULE.distanceTo(V(x, y, z)) > 1.35)
        out.push(V(x, y, z))
    }
    return out
  }
  const air = new Tubes(),
    art = new Tubes(),
    vein = new Tubes()
  const hilum = V(3.5, 0.9, -1)
  const lobar: Record<Lobe, Vector3> = {
    upper: V(2.3, 2.5, -0.8),
    middle: V(1.9, -1.1, 0.9),
    lower: V(1.9, -2.0, -2.2),
  }
  const share = { upper: 1, middle: 0.55, lower: 1.1 }
  const grow = (
    tubes: Tubes,
    offset: Vector3,
    count: number,
    opt: { stop: number; rTip: number; exp: number },
    color: string,
    tip: string,
  ) => {
    for (const lobe of LOBE_NAMES) {
      const start = lobar[lobe].clone().add(offset)
      for (const b of growTree(start, cloud(lobe, Math.round(count * share[lobe]), 0.35), { ...opt, r })) {
        const [P, R] = resample(b.p, b.r, 3),
          c0 = new THREE.Color(color),
          c1 = new THREE.Color(tip)
        tubes.add(P, R, R[0] > 0.12 ? 12 : 6, null, (t) => c0.clone().lerp(c1, t * 0.7))
      }
    }
  }
  grow(air, V(0, 0, 0), 2300, { rTip: 0.045, stop: 3, exp: 0.33 }, '#ffe9bf', '#ffd9a0')
  grow(art, V(0.1, 0.35, 0.75), 1100, { rTip: 0.032, stop: 3, exp: 0.32 }, '#2f8fd8', '#5fb4ea')
  grow(vein, V(0.1, -0.5, 0.55), 1100, { rTip: 0.032, stop: 3, exp: 0.32 }, '#e23c3a', '#f06a5a')

  const trees = [air, art, vein].map((t) => {
    const g = Object.assign(new Tubes(), { pos: t.pos, nor: t.nor, col: t.col, uv: t.uv, idx: t.idx })
    t.pos = []
    t.nor = []
    t.col = []
    t.uv = []
    t.idx = []
    return g
  })

  // trachea, carina, main bronchi; cartilage rings come from the radius ripple
  const main = (pts: Vector3[], rad: number[], rings: number) => {
    const [P, R] = resample(pts, rad, 26)
    air.add(
      P,
      R.map((q, i) => q * (1 + (i % 6 < 3 ? 0.055 : -0.03) * rings)),
      22,
      '#ffe4b2',
    )
  }
  const carina = V(7.0, 5.4, -1.2)
  main(
    [V(7.2, 30, -1.5), V(7.1, 20, -1.3), V(7.05, 12, -1.2), V(7, 8, -1.2), carina],
    [0.92, 0.92, 0.92, 0.9, 0.84],
    1,
  )
  main(
    [carina.clone().add(V(0, 0.5, 0)), V(5.6, 3.2, -1.1), hilum, V(2.6, -0.2, -0.9)],
    [0.7, 0.66, 0.6, 0.5],
    0.8,
  )
  main(
    [carina.clone().add(V(0, 0.5, 0)), V(8.6, 3.4, -1.1), V(10.4, 1.3, -1.0), V(11.6, -0.2, -0.9)],
    [0.68, 0.6, 0.52, 0.44],
    0.8,
  )
  main([V(4.6, 2.1, -1.05), lobar.upper], [0.42, 0.4], 0.5)
  main([V(2.6, -0.2, -0.9), lobar.middle], [0.36, 0.28], 0.4)
  main([V(2.6, -0.2, -0.9), lobar.lower], [0.48, 0.42], 0.4)
  const stub = (t: Tubes, off: Vector3, col: string) => {
    for (const l of LOBE_NAMES) {
      const [P, R] = resample(
        [
          V(6.3, 2.0, 0.3).add(off),
          V(5.0, 1.2, 0.2).add(off),
          V(3.6, 0.6, -0.1).add(off),
          lobar[l].clone().add(off),
        ],
        [0.42, 0.45, 0.44, 0.3],
        10,
      )
      t.add(P, R, 18, col)
    }
  }
  const trunks = new Tubes()
  stub(trunks, V(0.1, 0.35, 0.75), '#2f8fd8')
  stub(trunks, V(0.1, -0.5, 0.55), '#e23c3a')
  const trunkMesh = new THREE.Mesh(
    trunks.build(),
    bio(env, {
      vertexColors: true,
      spec: 0.35,
      shade: [0.66, 0.5, 0.56],
      rimAmt: 0.2,
      transparent: true,
      depthWrite: true,
      frag: 'alphaMul=smoothstep(.1,2.1,vUv2.x);',
    }),
  )
  trunkMesh.renderOrder = 0
  root.add(trunkMesh)

  const tubeMat = bio(env, { vertexColors: true, spec: 0.35, shade: [0.66, 0.5, 0.56], rimAmt: 0.2 })
  // lobar trees are shared with the ghost; the central airway is drawn once
  const ghostMat = bio(env, {
    vertexColors: true,
    spec: 0.1,
    shade: [0.8, 0.7, 0.74],
    frag: 'base=mix(base,uFogColor,.5);',
  })
  for (const t of trees) {
    const g = t.build()
    root.add(new THREE.Mesh(g, tubeMat))
    left.add(new THREE.Mesh(g, ghostMat))
  }
  root.add(...[air, art, vein].map((t) => new THREE.Mesh(t.build(), tubeMat)))

  // adenocarcinoma nodule with the spiculated margin radiologists look for
  const spikes = Array.from({ length: 60 }, () => ({ d: randomDir(r), h: 0.08 + r() * 0.26 }))
  spikes.forEach((s) => {
    if (s.d.z > 0.25) s.h *= 0.25
  }) // keep the face toward the camera compact
  const noduleSDF = (x: number, y: number, z: number) => {
    const l = Math.hypot(x, y, z) || 1e-3
    let R = 1.05 + noise(x * 1.3, y * 1.3, z * 1.3) * 0.32 + noise(x * 3.4, y * 3.4, z * 3.4) * 0.12
    for (const s of spikes) {
      const c = (x * s.d.x + y * s.d.y + z * s.d.z) / l
      if (c > 0.955) R += s.h * ((c - 0.955) / 0.045) ** 2.2
    }
    return l - R
  }
  const nodule = meshSDF(noduleSDF, [-2, -2, -2], [2, 2, 2], 0.045)
  // the camera heads for a point on the nodule's skin, so its surface fills the frame before cells appear
  const aim = V(0.16, 0.1, 1).normalize()
  let depth = 2
  while (depth > 0.5 && noduleSDF(aim.x * depth, aim.y * depth, aim.z * depth) > 0) depth -= 0.01
  const skin = NODULE.clone().addScaledVector(aim, depth)
  const nodMesh = new THREE.Mesh(
    nodule,
    bio(env, {
      color: '#ffab1f',
      noise: true,
      spec: 0.1,
      shade: [0.85, 0.5, 0.42],
      rim: '#fff0b8',
      rimAmt: 0.6,
      frag: `vec2 w=worley(vO*5.5); base=mix(base*vec3(.93,.66,.5),base,smoothstep(.0,.35,w.y-w.x)); glow=base*(.10+.05*sin(uTime*1.7)); vec2 w2=worley(vO*24.); float cl=smoothstep(1.05,.35,uDist/3.); base=mix(base,base*mix(vec3(.62,.36,.42),vec3(1.12,1.04,.95),smoothstep(0.,.22,w2.y-w2.x)),.35+.65*cl); base=mix(base,vec3(.50,.20,.50),smoothstep(.30,.22,w2.x)*cl*.75);`,
    }),
  )
  const halo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.2, 12),
    bio(env, {
      color: '#ffb52e',
      transparent: true,
      side: THREE.BackSide,
      alpha: 0.55,
      alphaRim: 0,
      alphaPow: 0.8,
      spec: 0,
      rimAmt: 0,
      shade: [1, 1, 1],
    }),
  )
  halo.renderOrder = 4
  const tumor = new THREE.Group().add(nodMesh, halo)
  tumor.position.copy(NODULE)
  root.add(tumor)
  // feeding vessels bend toward the tumour
  const feed = new Tubes()
  for (let i = 0; i < 7; i++) {
    const d = randomDir(r)
    d.x += 0.5
    d.z = -Math.abs(d.z) - 0.15
    d.normalize()
    const a = NODULE.clone().addScaledVector(d, 3.2),
      b = NODULE.clone().addScaledVector(d, 1.9).add(randomDir(r).multiplyScalar(0.45))
    const [P, R] = resample([a, b, NODULE.clone().addScaledVector(d, 0.8)], [0.03, 0.055, 0.06], 10)
    feed.add(P, R, 7, i % 2 ? '#e23c3a' : '#2f8fd8')
  }
  root.add(new THREE.Mesh(feed.build(), tubeMat))

  return {
    scene,
    env,
    home: { H: 28.5, c: V(6.4, 0.1, 0), yaw: -0.16, pitch: 0.05 },
    meters: 1e-2,
    anchor: skin,
    bg: ['#ffffff', '#f8eeed'],
    aperture: 0.006,
    focus: 0.5,
    ao: 0.85,
    ink: 0.35,
    labels: [
      { text: 'Tumor nodule', p: NODULE.clone().add(V(-0.9, 0.7, 0.8)), d: [-120, -64] },
      { text: 'Trachea', p: V(7.7, 10.6, -0.6), d: [64, -30] },
      { text: 'Bronchial tree', p: V(-2.6, -6.4, 1.5), d: [-140, 40] },
    ],
    update(t, u) {
      root.scale.setScalar(1 + 0.006 * Math.sin(t * 1.1) * (1 - Math.min(1, Math.max(0, u) * 4)))
    },
  }
}
