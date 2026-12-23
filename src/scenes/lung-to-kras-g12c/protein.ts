// Scale 5. Units: angstroms. KRAS G12C from PDB 6OIM.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import type { Stage } from '../../engine/zoom'
import {
  type Atom,
  type Instance,
  V,
  rng,
  instanced,
  alignY,
  molecularSurface,
  randomDir,
} from '../../engine/geometry'
import { bio, makeEnv, type BioOptions, type Env } from '../../engine/materials'
import { smoothNormals } from '../../engine/geometry'
import { KRAS_SKIN } from './membrane'
import { ribbon, bondsOf, centroid, type Fold, type PdbAtom } from '../../engine/structures'
import { DOUBLE_BONDS, type Kras } from './structure'
import { ELEMENT } from './palette'

const RADII: Record<string, number> = { C: 1.7, N: 1.55, O: 1.5, S: 1.8, P: 1.8 }
export const VDW = (a: PdbAtom) => RADII[a.el] ?? 1.6
// Switch I (30-38) and Switch II (60-76) are the parts that move when KRAS flips
export const inSwitch2 = (i: number) => i >= 60 && i <= 76
export const regionColor = (i: number) =>
  inSwitch2(i) ? '#f0604c' : i >= 30 && i <= 38 ? '#f5b03a' : '#17a673'
export const ribbonColor = (i: number, t: Fold) =>
  inSwitch2(i)
    ? '#f05a46'
    : i >= 30 && i <= 38
      ? '#f5ab2e'
      : i === 12
        ? '#f7d51d'
        : t === 'H'
          ? '#0fa06f'
          : t === 'E'
            ? '#1c9fa3'
            : '#7fcfae'

const Y = V(0, 1, 0)
// ball-and-stick with two-tone bonds; double bonds drawn as pairs
export function sticks(
  env: Env,
  atoms: PdbAtom[],
  {
    ball = 0.3,
    stick = 0.14,
    carbon,
    doubles = false,
    detail = 4,
    bonds = bondsOf(atoms),
    mat = {},
    thin = { value: 1 },
    layer = null,
  }: {
    ball?: number
    stick?: number
    carbon: string
    doubles?: boolean
    detail?: number
    bonds?: [PdbAtom, PdbAtom][]
    mat?: BioOptions
    thin?: { value: number }
    layer?: number | null
  },
) {
  const colorOf = (a: PdbAtom) => (a.el === 'C' ? carbon : ELEMENT[a.el]),
    g = new THREE.Group(),
    cyl: (Instance & { c2: string })[] = []
  const add = (a: PdbAtom, b: PdbAtom, r: number, off: Vector3) => {
    cyl.push({
      p: a.p.clone().lerp(b.p, 0.5).add(off),
      q: alignY(b.p.clone().sub(a.p)),
      s: V(r, a.p.distanceTo(b.p), r),
      c: colorOf(a),
      c2: colorOf(b),
    })
  }
  for (const [a, b] of bonds) {
    if (doubles && DOUBLE_BONDS.has(`${a.name}-${b.name}`)) {
      // offset lies in the local ring plane so aromatic pairs read correctly
      const d = b.p.clone().sub(a.p).normalize(),
        nb = atoms.find(
          (x) => x !== a && x !== b && (x.p.distanceTo(a.p) < 1.65 || x.p.distanceTo(b.p) < 1.65),
        )
      const o = nb ? nb.p.clone().sub(a.p) : Y.clone()
      o.addScaledVector(d, -o.dot(d))
        .normalize()
        .multiplyScalar(stick * 1.15)
      add(a, b, stick * 0.66, o)
      add(a, b, stick * 0.66, o.clone().negate())
    } else add(a, b, stick, V(0, 0, 0))
  }
  // `layer` draws after translucent surfaces, so a pocket wall never slices through an atom
  const base: BioOptions = {
    spec: 0.45,
    rimAmt: 0.3,
    shade: [0.62, 0.52, 0.6],
    uniforms: { uThin: thin },
    vertHead: 'uniform float uThin;',
    ...(layer === null ? {} : { transparent: true, depthWrite: true }),
    ...mat,
  }
  const m = bio(env, { ...base, vert: 'p*=uThin;' }),
    mc = bio(env, {
      ...base,
      vertHead: base.vertHead + 'attribute vec3 aEnd; varying vec3 vEnd;',
      vert: 'p.xz*=uThin; vEnd=aEnd;',
      fragHead: 'varying vec3 vEnd;' + (mat.fragHead ?? ''),
      frag: 'float fw=fwidth(vO.y); base=mix(vC,vEnd,smoothstep(-fw,fw,vO.y));' + (mat.frag ?? ''),
    })
  g.add(
    instanced(
      smoothNormals(new THREE.IcosahedronGeometry(1, detail)),
      m,
      atoms.map((a) => ({ p: a.p, s: ball * (a.el === 'S' || a.el === 'P' ? 1.2 : 1), c: colorOf(a) })),
    ),
  )
  const tube = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true),
    c = new THREE.Color()
  tube.setAttribute(
    'aEnd',
    new THREE.InstancedBufferAttribute(new Float32Array(cyl.flatMap((x) => c.set(x.c2).toArray())), 3),
  )
  g.add(instanced(tube, mc, cyl))
  if (layer !== null)
    g.children.forEach((c) => {
      c.renderOrder = layer
    })
  return g
}

export function surfaceOf(s: Kras, h = 0.62) {
  const atoms = s.protein.filter((a) => a.i > 0).map((a) => ({ p: a.p, r: VDW(a) * 1.08, i: a.i }))
  const g = molecularSurface(atoms, h, 1.9),
    p = g.attributes.position,
    near = new Float32Array(p.count * 3),
    v = V(0, 0, 0)
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    let d = 1e9
    for (const a of s.ligand) d = Math.min(d, a.p.distanceToSquared(v))
    let q = 1e9
    for (const a of s.gdp) q = Math.min(q, a.p.distanceToSquared(v))
    near[i * 3] = 1 - THREE.MathUtils.smoothstep(Math.sqrt(d), 3.2, 5.6)
    near[i * 3 + 1] = 1 - THREE.MathUtils.smoothstep(Math.sqrt(q), 2.8, 4.6)
    near[i * 3 + 2] = Math.sqrt(d)
  }
  g.setAttribute('color', new THREE.BufferAttribute(near, 3)) // r: Switch-II pocket, g: nucleotide site, b: distance to drug
  return g
}

// Region-coloured skin in angstroms. aCut orders its points from the pocket mouth to
// the far side, so the opening sweeps through as one clean edge.
export function skinOf(s: Kras, paint: (g: THREE.BufferGeometry, atoms: (Atom & { i: number })[]) => void) {
  const atoms = s.protein.filter((a) => a.i > 0).map((a) => ({ p: a.p, r: VDW(a) * 1.12, i: a.i })),
    g = molecularSurface(atoms, 0.7, 1.6)
  paint(g, atoms)
  const p = g.attributes.position,
    d = new Float32Array(p.count),
    v = V(0, 0, 0),
    eye = centroid(s.ligand).add(V(0.38, 0.14, 0.9).normalize().multiplyScalar(48))
  let lo = 1e9,
    hi = 0
  for (let i = 0; i < p.count; i++) {
    d[i] = v.fromBufferAttribute(p, i).distanceTo(eye)
    lo = Math.min(lo, d[i])
    hi = Math.max(hi, d[i])
  }
  g.setAttribute(
    'aCut',
    new THREE.BufferAttribute(
      d.map((x) => (x - lo) / (hi - lo)),
      1,
    ),
  )
  return g
}

export function buildProtein(
  s: Kras,
  surface: THREE.BufferGeometry,
  skin: THREE.BufferGeometry,
  tail: THREE.BufferGeometry,
): Stage {
  const env = makeEnv('#f2f7f4', [1.2, 2.1]),
    scene = new THREE.Scene(),
    r = rng(3)
  const lc = centroid(s.ligand),
    gc = centroid(s.gdp)
  scene.add(
    new THREE.Mesh(
      ribbon(s, ribbonColor),
      bio(env, {
        vertexColors: true,
        side: THREE.DoubleSide,
        spec: 0.35,
        shade: [0.5, 0.52, 0.62],
        rimAmt: 0.25,
      }),
    ),
  )

  // translucent surface, tinted where the drug and the nucleotide sit
  const paint =
    'vec3 k=vC; base=mix(vec3(.80,.90,.84),vec3(1.,.52,.36),k.r*.85); base=mix(base,vec3(.34,.66,.95),k.g*.8*(1.-k.r)); alphaMul=1.+k.r*.9+k.g*.7;'
  const back = new THREE.Mesh(
    surface,
    bio(env, {
      vertexColors: true,
      transparent: true,
      side: THREE.BackSide,
      frag: paint,
      alpha: 0.02,
      alphaRim: 0.12,
    }),
  )
  const front = new THREE.Mesh(
    surface,
    bio(env, {
      vertexColors: true,
      transparent: true,
      frag: paint,
      alpha: 0.045,
      alphaRim: 0.7,
      alphaPow: 2.6,
      spec: 0.3,
      shade: [0.62, 0.66, 0.74],
    }),
  )
  back.renderOrder = 1
  front.renderOrder = 5
  scene.add(back, front)

  // The skin KRAS wore at the membrane scale. It opens from the pocket mouth backward.
  const open = { value: 0 },
    thin = { value: 1 }
  const skinMesh = new THREE.Mesh(
    skin,
    bio(env, {
      ...KRAS_SKIN,
      noise: true,
      side: THREE.DoubleSide,
      uniforms: { uOpen: open },
      fragHead: 'uniform float uOpen; varying float vCut;',
      vertHead: 'attribute float aCut; varying float vCut;',
      vert: 'vCut=aCut;',
      frag: 'float q=vCut+vnoise(vO*.09)*.10-uOpen*1.14+.01; if(q<0.) discard; base=mix(vec3(1.,.93,.74),base,smoothstep(0.,.022,q)*.75+.25); if(!gl_FrontFacing) base*=.8;',
    }),
  )
  const tailMat = bio(env, {
    vertexColors: true,
    spec: 0.3,
    uniforms: { uOpen: open },
    fragHead: 'uniform float uOpen;',
    transparent: true,
    depthWrite: true,
    frag: 'alphaMul=(1.-smoothstep(.02,.45,uOpen))*smoothstep(1.9,.9,vUv2.x);',
  })
  const tailMesh = new THREE.Mesh(tail, tailMat)
  scene.add(skinMesh, tailMesh)
  const ghost = [front.material.uniforms, back.material.uniforms].map((u) => ({
    u,
    a: u.uAlpha.value as number,
    r: u.uAlphaRim.value as number,
  }))

  scene.add(sticks(env, s.ligand, { ball: 0.62, stick: 0.3, carbon: '#f8ae14', thin, detail: 6 }))
  scene.add(sticks(env, s.gdp, { ball: 0.5, stick: 0.24, carbon: '#6ab6ef', thin, detail: 6 }))
  const cys = s.protein.filter((a) => a.i === 12 && ['CA', 'CB', 'SG'].includes(a.name))
  scene.add(sticks(env, cys, { ball: 0.57, stick: 0.29, carbon: '#2fb487', thin, detail: 6 }))
  scene.add(
    instanced(
      smoothNormals(new THREE.IcosahedronGeometry(1, 5)),
      bio(env, { color: ELEMENT.MG }),
      s.mg.map((a) => ({ p: a.p, s: 0.95 })),
    ),
  )
  // solvent motes give parallax when orbiting
  const motes: Instance[] = []
  for (let i = 0; i < 150; i++)
    motes.push({
      p: randomDir(r)
        .multiply(V(1, 1, 0.45))
        .multiplyScalar(36 + r() * 40),
      s: 0.16 + r() * 0.2,
      c: ['#9fc9ea', '#f3c79a', '#a9dcc6'][(r() * 3) | 0],
    })
  scene.add(instanced(smoothNormals(new THREE.IcosahedronGeometry(1, 2)), bio(env, {}), motes))

  const at = (i: number, n = 'CA') => s.protein.find((a) => a.i === i && a.name === n)!.p
  return {
    scene,
    env,
    home: { H: 51, c: V(0, 0, 0), yaw: 0.42, pitch: 0.12 },
    meters: 1e-10,
    anchor: V(0, 0, 0),
    bg: ['#ffffff', '#e8f0ed'],
    aperture: 0.008,
    focus: 0.42,
    ao: 0.9,
    ink: 0.5,
    labels: [
      { text: 'Switch II', p: at(66), d: [-104, 56] },
      { text: 'Switch-II pocket, drug bound', p: lc.clone(), d: [150, 118] },
      { text: 'GDP, the “off” state', p: gc.clone(), d: [-150, 96] },
      { text: 'To the membrane', p: at(169), d: [80, -36] },
    ],
    update(_time, ph) {
      open.value = THREE.MathUtils.smoothstep(ph, -0.3, 0.16)
      skinMesh.visible = open.value < 0.999
      tailMesh.visible = open.value < 0.45
      thin.value = 1 - 0.43 * THREE.MathUtils.smoothstep(ph, 0.04, 0.5) // reach the pocket scale's atom size before the dissolve
      const g =
        THREE.MathUtils.smoothstep(ph, -0.2, 0.06) * (1 - 0.6 * THREE.MathUtils.smoothstep(ph, 0.1, 0.5))
      ghost.forEach(({ u, a, r }) => {
        u.uAlpha.value = a * g
        u.uAlphaRim.value = r * g
      })
    },
  }
}
