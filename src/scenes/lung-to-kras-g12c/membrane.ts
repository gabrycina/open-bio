// Scale 4. Units: nanometres. Looking up at the inner leaflet from the cytosol.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import type { Stage } from '../../engine/zoom'
import type { Kras } from './structure'
import {
  type Atom,
  type Instance,
  V,
  rng,
  Tubes,
  resample,
  instanced,
  randomQuat,
  molecularSurface,
  blobProtein,
} from '../../engine/geometry'
import { bio, makeEnv, type BioOptions } from '../../engine/materials'
import { smoothNormals } from '../../engine/geometry'
import { VDW, regionColor } from './protein'

export const KRAS_Y = -5.9 // centre of the focal KRAS below the bilayer midplane

const waveGLSL = `float wv(vec2 q){ float k=smoothstep(5.,24.,length(q)); return k*(1.1*sin(q.x*.11+uTime*.5)*cos(q.y*.09-uTime*.35)+.35*sin(q.x*.27-uTime*.7+q.y*.2)); }`
const wave = (x: number, z: number, t: number) => {
  const k = THREE.MathUtils.smoothstep(Math.hypot(x, z), 5, 24)
  return (
    k *
    (1.1 * Math.sin(x * 0.11 + t * 0.5) * Math.cos(z * 0.09 - t * 0.35) +
      0.35 * Math.sin(x * 0.27 - t * 0.7 + z * 0.2))
  )
}

export function buildMembrane(s: Kras): Stage {
  const env = makeEnv('#eff6f6', [1.12, 1.95]),
    scene = new THREE.Scene(),
    r = rng(33)

  // lipids
  const heads: Record<'near' | 'far', Instance[]> = { near: [], far: [] },
    tails: Instance[] = []
  const outerC = ['#3f9fdc', '#5cb3e6', '#2f8bcf', '#7ac4ec', '#46a9c9'],
    innerC = ['#f4785f', '#f28b6b', '#ee6550', '#f6a25f', '#f4785f', '#b36bd0']
  const step = 0.98,
    embedded = [
      [-17, -7, 3.1],
      [21, -13, 3.3],
    ]
  for (let j = 0, z = 4.6; z > -36; z -= step * 0.866, j++)
    for (let x = -78; x <= 78; x += step) {
      const X = x + (j % 2) * step * 0.5
      if (Math.hypot(X / 78, (z + 5) / 34) > 1) continue
      if (embedded.some(([a, b, q]) => Math.hypot(X - a, z - b) < q * 0.78)) continue
      for (const side of [1, -1]) {
        const p = V(X + (r() - 0.5) * 0.3, side * (2.02 + (r() - 0.5) * 0.24), z + (r() - 0.5) * 0.3)
        const pal = side > 0 ? outerC : innerC
        ;(z > -13 && Math.abs(X) < 36 ? heads.near : heads.far).push({
          p,
          s: 0.5 + r() * 0.05,
          c: pal[(r() * pal.length) | 0],
        })
        if (z > 0.6 || embedded.some(([a, b, q]) => Math.hypot(X - a, z - b) < q * 0.78 + 1))
          tails.push({
            p: V(p.x, side * 1.7, p.z),
            q: new THREE.Quaternion().setFromEuler(new THREE.Euler(side > 0 ? 0 : Math.PI, r() * 6.28, 0)),
            s: 1,
          })
      }
    }
  const tail = new Tubes()
  for (const sx of [-1, 1]) {
    const pts = [V(sx * 0.05, 0.05, 0)]
    for (let k = 1; k <= 7; k++)
      pts.push(
        V(
          sx * (0.16 + 0.03 * k * (sx > 0 && k > 3 ? 1 : 0.25)) + (k % 2 ? 0.045 : -0.045),
          -k * 0.235,
          (k % 2 ? 1 : -1) * 0.03,
        ),
      )
    const [P, R] = resample(pts, [0.12, 0.115, 0.1], 2)
    tail.add(P, R, 6, '#ffffff')
  }
  const wv = { vertHead: waveGLSL, vertWorld: 'w.y+=wv(w.xz);' }
  const headMat = bio(env, { ...wv, spec: 0.3, rimAmt: 0.4, shade: [0.66, 0.55, 0.68] })
  scene.add(
    instanced(smoothNormals(new THREE.IcosahedronGeometry(1, 2)), headMat, heads.near),
    instanced(smoothNormals(new THREE.IcosahedronGeometry(1, 1)), headMat, heads.far),
  )
  scene.add(
    instanced(
      tail.build(),
      bio(env, { ...wv, color: '#fbe3a4', spec: 0.15, shade: [0.8, 0.62, 0.55] }),
      tails,
    ),
  )

  // KRAS copies carry the real molecular surface from 6OIM, coarsened
  const atoms = s.protein
    .filter((a) => a.i > 0)
    .map((a) => ({ p: a.p.clone().multiplyScalar(0.1), r: VDW(a) * 0.1 * 1.12, i: a.i }))
  const kg = molecularSurface(atoms, 0.105, 1.6)
  paint(kg, atoms)
  const krasMat = bio(env, KRAS_SKIN)
  const cterm = s.protein
    .find((a) => a.i === 169 && a.name === 'CA')!
    .p.clone()
    .multiplyScalar(0.1)
  const anchorMat = bio(env, { vertexColors: true, spec: 0.3 })
  const spots = [
    [0, 0, 0],
    [-10.5, -4.5, 1.1],
    [10.8, -5.5, -0.9],
    [-24.5, 0.2, 2.2],
    [25, -2.5, 0.6],
    [4.5, -14, 2.7],
    [-7.5, -17, -2.1],
    [36, -13, 1.5],
    [-36, -11, 0.3],
    [15.5, -22, 2],
  ]
  const kras = spots.map(([x, z, yaw], n) => {
    const g = new THREE.Group(),
      body = new THREE.Mesh(kg, krasMat)
    body.position.y = KRAS_Y
    body.rotation.y = yaw
    const top = cterm
      .clone()
      .applyAxisAngle(V(0, 1, 0), yaw)
      .add(V(0, KRAS_Y, 0))
    const hv = tether(top)
    g.add(body, new THREE.Mesh(hv.build(), anchorMat))
    g.position.set(x, 0, z)
    scene.add(g)
    return { g, x, z, ph: n * 1.7, body, yaw }
  })

  // two receptor tyrosine kinases crossing the bilayer
  const rtk = blobProtein(4, 4, 2.3, 0.2),
    stalk = blobProtein(9, 2, 1.9, 0.2)
  const rm = bio(env, { color: '#9a80d6', spec: 0.25, rim: '#efe6ff', rimAmt: 0.45 })
  const rtks = embedded.map(([x, z], i) => {
    const g = new THREE.Group()
    for (const dx of [-1.35, 1.35]) {
      const e = new THREE.Mesh(rtk, rm)
      e.position.set(dx * 2.1, 8.2, 0)
      e.rotation.set(0.3, dx + i, dx * 0.35)
      const k = new THREE.Mesh(stalk, rm)
      k.position.set(dx * 1.7, -6.2, 0)
      k.rotation.set(1, dx * 2, 0.4)
      const tm = new Tubes().add(
        resample(
          [V(dx * 1.4, 6, 0), V(dx * 0.6, 2.4, 0), V(dx * 0.55, -2.4, 0), V(dx * 1.3, -5, 0)],
          [1, 1],
          14,
        )[0],
        0.55,
        12,
        '#ffffff',
      )
      g.add(e, k, new THREE.Mesh(tm.build(), rm))
    }
    g.position.set(x, 0, z)
    scene.add(g)
    return { g, x, z }
  })

  // crowded cytosol and the outside world
  const tint = ['#b9cbe6', '#e6cfa6', '#c9b8e2', '#f0b9a6', '#a9d3cf', '#e8dcb8', '#b5d3ad']
  for (let v = 0; v < 5; v++) {
    const items = []
    while (items.length < 38) {
      const x = (r() - 0.5) * 165,
        y = r() < 0.8 ? -9 - r() * 34 : 10 + r() * 20,
        z = -9 - r() * 34
      const rad = 1.2 + r() * 1.4
      if (y > -13 && z > -14 && Math.abs(x) < 16) continue
      items.push({ p: V(x, y, z), q: randomQuat(r), s: rad * 0.8, c: tint[(r() * tint.length) | 0] })
    }
    scene.add(
      instanced(blobProtein(40 + v, 1 + (v % 3), 1.3, 0.2), bio(env, { spec: 0.12, rimAmt: 0.4 }), items),
    )
  }
  // cortical actin: double-stranded helix of monomers
  const actin = []
  for (const [y, z, a, x0] of [
    [-17, -15, 0.09, -82],
    [-25, -24, -0.12, -82],
    [-13.5, -28, 0.05, -82],
  ])
    for (let i = 0; i < 64; i++)
      for (const ph of [0, Math.PI]) {
        const x = x0 + i * 2.6
        actin.push({
          p: V(x, y + x * a + Math.cos(i * 0.5 + ph) * 1.5, z + Math.sin(i * 0.5 + ph) * 1.5),
          s: V(1.6, 1.45, 1.45),
          c: ph ? '#e9a6b4' : '#f2bcc3',
        })
      }
  scene.add(
    instanced(
      smoothNormals(new THREE.IcosahedronGeometry(1, 6)),
      bio(env, { noise: true, vert: 'p*=1.+.3*(vnoise(p*2.4+seed*9.)-.5);' }),
      actin,
    ),
  )
  // ions and small molecules
  const ions = []
  for (let i = 0; i < 420; i++) {
    const p = V((r() - 0.5) * 80, -4 - r() * 26, 8 - r() * 34)
    if (Math.hypot(p.x, p.y + 6) > 4)
      ions.push({ p, s: 0.13 + r() * 0.14, c: ['#7cc7b4', '#f2b25a', '#8fb8ea', '#e88f9a'][(r() * 4) | 0] })
  }
  scene.add(instanced(smoothNormals(new THREE.IcosahedronGeometry(1, 1)), bio(env, {}), ions))

  return {
    scene,
    env,
    home: { H: 31, c: V(0.5, -3.0, 0), yaw: 0.26, pitch: -0.2 },
    meters: 1e-9,
    anchor: V(0, KRAS_Y, 0),
    bg: ['#ffffff', '#e4f0f1'],
    aperture: 0.01,
    focus: 0.14,
    ao: 0.9,
    ink: 0.5,
    labels: [
      { text: 'KRAS G12C', p: V(1.6, KRAS_Y - 0.8, 1.2), d: [84, 58] },
      { text: 'Lipid bilayer', p: V(9, 0.4, 5), d: [100, -120] },
      { text: 'Farnesyl anchor', p: V(cterm.x * 0.5 + 0.2, -2.3, cterm.z * 0.5 + 0.9), d: [150, -110] },
      { text: 'Growth factor receptor', p: V(-16, 8, -5), d: [-70, -60] },
    ],
    update(t: number) {
      kras.forEach((k, i) => {
        if (!i) return
        const x = k.x + Math.sin(t * 0.16 + k.ph) * 0.9,
          z = k.z + Math.cos(t * 0.13 + k.ph) * 0.7
        k.g.position.set(x, wave(x, z, t), z)
        k.body.rotation.y = k.yaw + 0.25 * Math.sin(t * 0.3 + k.ph)
      })
      rtks.forEach((k) => {
        k.g.position.y = wave(k.x, k.z, t)
      })
    },
  }
}

// hypervariable region (not in the crystal) and the farnesyl chain that plugs into the bilayer
export function tether(top: Vector3, chain = true) {
  const hv = new Tubes(),
    end = V(top.x * 0.5 + 0.2, -2.2, top.z * 0.5 + 0.3)
  const [P] = resample(
    [
      top.clone().add(V(0, -0.3, 0)),
      top
        .clone()
        .lerp(end, 0.35)
        .add(V(0.55, 0.1, 0.35)),
      top
        .clone()
        .lerp(end, 0.75)
        .add(V(-0.5, 0, 0.3)),
      end,
    ],
    [1, 1],
    10,
  )
  hv.add(P, 0.17, 12, '#35b98a')
  if (!chain) return hv
  const zig = [end.clone()]
  for (let k = 1; k <= 9; k++)
    zig.push(end.clone().add(V(k % 2 ? 0.14 : -0.1, k * 0.2, ((k % 3) - 1) * 0.06)))
  return hv.add(resample(zig, [1, 1], 4)[0], 0.13, 8, '#f6b21b')
}

export const KRAS_SKIN: BioOptions = {
  vertexColors: true,
  spec: 0.3,
  rimAmt: 0.45,
  rim: '#e4fff1',
  shade: [0.5, 0.62, 0.62],
}
export function paint(g: THREE.BufferGeometry, atoms: (Atom & { i: number })[]) {
  const p = g.attributes.position,
    col = new Float32Array(p.count * 3),
    v = V(0, 0, 0),
    c = new THREE.Color()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    let best = 1e9,
      id = 0
    for (const a of atoms) {
      const d = a.p.distanceToSquared(v)
      if (d < best) {
        best = d
        id = a.i
      }
    }
    c.set(regionColor(id))
    col.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
}
