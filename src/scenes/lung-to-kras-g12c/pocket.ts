// Scale 6. Same coordinates as scale 5, seen from inside the pocket mouth.
import * as THREE from 'three'
import type { Stage, StageLabel } from '../../engine/zoom'
import { V, Tubes, instanced } from '../../engine/geometry'
import { bio, makeEnv } from '../../engine/materials'
import { smoothNormals } from '../../engine/geometry'
import { ribbon, centroid } from '../../engine/structures'
import { contacts, type Contact, type Kras } from './structure'
import { sticks, ribbonColor } from './protein'

const ROLL = 1.35 // lays the drug's long axis across a landscape frame
const RESIDUES = [16, 34, 61, 62, 63, 64, 68, 72, 95, 96, 99, 103]
const BACKBONE = new Set(['N', 'C', 'O'])

export function buildPocket(s: Kras, surface: THREE.BufferGeometry): Stage {
  const env = makeEnv('#eff5f2', [1.16, 1.85]),
    scene = new THREE.Scene()
  const lc = centroid(s.ligand),
    k = contacts(s)

  const arrive = { value: 0 }
  // context: ribbon and pocket wall, both pushed behind the drug
  const rg = ribbon(s, ribbonColor, { sub: 14, seg: 22 })
  const rOpt = {
    vertexColors: true,
    side: THREE.DoubleSide,
    spec: 0.2,
    shade: [0.66, 0.68, 0.74] as [number, number, number],
    transparent: true,
    depthWrite: true,
    uniforms: { uIn: arrive },
    fragHead: 'uniform float uIn;',
    frag: 'alphaMul=mix(1.,smoothstep(.88,.95,depth),uIn); if(alphaMul<CUT) discard; base=mix(base,mix(uFogColor,vec3(.52,.80,.70),.35),.52*uIn);',
  }
  // depth first, colour second: the faded ribbon stays a single clean layer
  // (only its solid part claims depth, so a faded stretch never hides an atom)
  const rLayer = (cut: string, depthWrite: boolean) =>
    new THREE.Mesh(rg, bio(env, { ...rOpt, depthWrite, frag: rOpt.frag.replace('CUT', cut) }))
  const rDepth = rLayer('.7', true),
    rColor = rLayer('.02', false)
  rDepth.material.colorWrite = false
  rDepth.renderOrder = 0
  rColor.renderOrder = 1
  scene.add(rDepth, rColor)
  const wall = new THREE.Mesh(
    surface,
    bio(env, {
      vertexColors: true,
      transparent: true,
      spec: 0.3,
      shade: [0.66, 0.6, 0.72],
      alpha: 0.34,
      alphaRim: 0.62,
      alphaPow: 1.6,
      frag: 'float dl=vC.b; base=mix(vec3(.72,.87,.80),vec3(1.,.70,.55),vC.r*.75); alphaMul=smoothstep(.97,1.06,depth)*smoothstep(13.,6.,dl);',
    }),
  )
  wall.renderOrder = 2
  scene.add(wall)

  const near = s.protein.filter(
    (a) => RESIDUES.includes(a.i) && (!BACKBONE.has(a.name) || (a.i === 63 && a.name !== 'N')),
  ) // side chains grow out of the ribbon; Glu63 keeps the carbonyl that binds the drug
  scene.add(
    sticks(env, near, {
      ball: 0.25,
      stick: 0.135,
      carbon: '#cfe0d2',
      layer: 3,
      detail: 6,
      mat: { frag: 'base=mix(base,uFogColor,.12*smoothstep(1.,1.15,depth));' },
    }),
  )
  scene.add(
    sticks(
      env,
      s.protein.filter((a) => a.i === 12 && !BACKBONE.has(a.name)),
      { ball: 0.33, stick: 0.17, carbon: '#2fb487', layer: 3, detail: 6 },
    ),
  )
  scene.add(sticks(env, s.gdp, { ball: 0.28, stick: 0.137, carbon: '#6ab6ef', layer: 3, detail: 6 }))
  scene.add(
    sticks(env, s.ligand, {
      ball: 0.36,
      stick: 0.17,
      carbon: '#f8ae14',
      doubles: true,
      detail: 9,
      layer: 3,
      mat: { spec: 0.6, rim: '#fff3c4' },
    }),
  )
  const mg = instanced(
    smoothNormals(new THREE.IcosahedronGeometry(1, 9)),
    bio(env, { color: '#57c75a', transparent: true, depthWrite: true }),
    s.mg.map((a) => ({ p: a.p, s: 0.55 })),
  )
  mg.renderOrder = 3
  scene.add(mg)

  // the covalent bond, 1.81 A in the deposited structure
  const bond = new Tubes()
    .add(
      [k.covalent.a.p, k.covalent.a.p.clone().lerp(k.covalent.b.p, 0.5), k.covalent.b.p],
      0.2,
      18,
      '#ff5a3c',
    )
    .build()
  const bondMesh = new THREE.Mesh(
    bond,
    bio(env, {
      vertexColors: true,
      spec: 0.5,
      transparent: true,
      depthWrite: true,
      frag: 'glow=base*(.18+.12*sin(uTime*2.4));',
    }),
  )
  bondMesh.renderOrder = 3
  scene.add(bondMesh)
  const mid = k.covalent.a.p.clone().lerp(k.covalent.b.p, 0.5)
  const halo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, 10),
    bio(env, {
      color: '#ff7a4a',
      transparent: true,
      alpha: 0.4,
      alphaRim: 0,
      alphaPow: 0.75,
      spec: 0,
      rimAmt: 0,
      shade: [1, 1, 1],
      frag: 'alphaMul=.8+.25*sin(uTime*2.4);',
    }),
  )
  halo.position.copy(mid)
  halo.renderOrder = 6
  scene.add(halo)

  // contact dashes: crisp core inside a soft tinted glow
  const dashes = (list: Contact[], color: string, r: number, freq: string) => {
    const core = new Tubes(),
      glow = new Tubes()
    list.forEach((c) => {
      const P = Array.from({ length: 14 }, (_, i) => c.a.p.clone().lerp(c.b.p, 0.09 + (0.82 * i) / 13))
      core.add(P, r, 10, color)
      glow.add(P, r * 4.2, 14, color)
    })
    const dash = new THREE.Mesh(
      core.build(),
      bio(env, {
        vertexColors: true,
        spec: 0.1,
        rimAmt: 0,
        transparent: true,
        depthWrite: true,
        frag: `float f=fract(vUv2.x*${freq}-uTime*.22); if(f>.58) discard; glow=base*.18;`,
      }),
    )
    dash.renderOrder = 4
    scene.add(dash)
    const g = new THREE.Mesh(
      glow.build(),
      bio(env, {
        vertexColors: true,
        transparent: true,
        alpha: 0.34,
        alphaRim: 0,
        alphaPow: 0.7,
        spec: 0,
        rimAmt: 0,
        shade: [1, 1, 1],
        frag: 'alphaMul=.8+.2*sin(uTime*1.6+vUv2.x*2.);',
      }),
    )
    g.renderOrder = 6
    scene.add(g)
  }
  dashes(k.hbonds, '#1478d4', 0.062, '2.6')
  dashes(k.hydrophobic, '#8a55c4', 0.045, '3.2')

  const A = (d: number) => `${d.toFixed(1)} Å`,
    m = (c: Contact, t = 0.5) => c.a.p.clone().lerp(c.b.p, t)
  return {
    scene,
    env,
    home: {
      H: 16.6,
      c: lc
        .clone()
        .lerp(k.covalent.a.p, 0.3)
        .add(V(Math.cos(ROLL), Math.sin(ROLL), 0).multiplyScalar(0.5))
        .add(V(-Math.sin(ROLL), Math.cos(ROLL), 0).multiplyScalar(0.9)),
      yaw: 0,
      pitch: 0,
      roll: ROLL,
    },
    meters: 1e-10,
    origin: lc,
    bg: ['#ffffff', '#e6efea'],
    aperture: 0.009,
    focus: 0.17,
    ao: 0.9,
    ink: 0.5,
    labels: [
      { text: 'Cys12', sub: `covalent bond, ${A(k.covalent.d)}`, p: mid, d: [-60, 96], tone: '#c9341c' },
      ...k.hbonds.slice(0, 2).map((c, i): StageLabel => ({
        text: c.label,
        sub: `hydrogen bond, ${A(c.d)}`,
        p: m(c, 0.4),
        d: (
          [
            [26, 104],
            [96, 40],
          ] as [number, number][]
        )[i],
        tone: '#0f5fae',
      })),
      ...k.hydrophobic.slice(0, 3).map((c, i): StageLabel => ({
        text: c.label,
        sub: `hydrophobic, ${A(c.d)}`,
        p: m(c, [0.62, 0.3, 0.2][i]),
        d: (
          [
            [-96, -26],
            [-110, 20],
            [96, -34],
          ] as [number, number][]
        )[i],
        tone: '#6a3aa0',
      })),
      { text: 'Sotorasib', p: s.ligand.find((a) => a.name === 'C17')!.p, d: [-46, -110] },
      { text: 'GDP', p: s.gdp.find((a) => a.name === "C1'")!.p, d: [40, 120] },
    ],
    update(_time, ph) {
      arrive.value = THREE.MathUtils.smoothstep(ph, -0.7, -0.08)
    },
  }
}
