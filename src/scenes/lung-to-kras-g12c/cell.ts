// Scale 3. Units: micrometres. One lung adenocarcinoma cell.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import type { Stage } from '../../engine/zoom'
import {
  type Instance,
  V,
  rng,
  noise,
  Tubes,
  resample,
  instanced,
  randomQuat,
  randomDir,
  smooth,
} from '../../engine/geometry'
import { bio, makeEnv } from '../../engine/materials'
import { cellMaterial, type CellOptions, type Tissue } from './tissue'
import { smoothNormals } from '../../engine/geometry'

const R0 = 7.7
const cellR = (d: Vector3) =>
  R0 *
  (1 +
    noise(d.x * 1.1, d.y * 1.1, d.z * 1.1) * 0.13 * (1 - Math.max(0, d.y) ** 6) +
    noise(d.x * 3.2, d.y * 3.2, d.z * 3.2) * 0.035 * (1 - Math.max(0, d.y) ** 12))
const NUC = V(0.9, -1.1, -0.2),
  NR = 3.15

export function buildCell(neighbours: Tissue['neighbours']): Stage {
  const env = makeEnv('#f3f7f9', [1.16, 1.95]),
    scene = new THREE.Scene(),
    r = rng(5)
  const top = V(0, cellR(V(0, 1, 0)), 0)

  // plasma membrane: two leaflets, visible as a double line at the silhouette
  const shell = (scale: number) => {
    const g = new THREE.IcosahedronGeometry(1, 40),
      p = g.attributes.position,
      v = V(0, 0, 0)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize()
      v.multiplyScalar(cellR(v) * scale)
      p.setXYZ(i, v.x, v.y, v.z)
    }
    smoothNormals(g)
    return g
  }
  const outer = shell(1),
    inner = shell(0.972)
  const ripple =
    'n=normalize(n+.10*(vec3(vnoise(p*2.+uTime*.15),vnoise(p*2.+7.),vnoise(p*2.+13.-uTime*.1))-.5));'
  const memb = (g: THREE.BufferGeometry, o: CellOptions, order: number) => {
    const m = new THREE.Mesh(
      g,
      bio(env, { transparent: true, noise: true, vert: ripple, spec: 0.5, shade: [0.8, 0.62, 0.72], ...o }),
    )
    m.renderOrder = order
    scene.add(m)
  }
  memb(
    outer,
    { color: '#f7a35c', side: THREE.BackSide, alpha: 0.1, alphaRim: 0.6, alphaPow: 1.6, rimAmt: 0.1 },
    1,
  )
  memb(inner, { color: '#ffc77a', alpha: 0.0, alphaRim: 0.75, alphaPow: 3.4, rimAmt: 0.2 }, 8)
  memb(
    outer,
    {
      color: '#ee6f4e',
      alpha: 0.05,
      alphaRim: 1.0,
      alphaPow: 2.6,
      rimAmt: 0.25,
      frag: 'vec2 w=worley(vO*2.2); alphaMul=1.+.5*smoothstep(.12,0.,w.y-w.x);',
    },
    9,
  )

  // surface: receptors, glycoproteins, short filopodia
  const skin: Instance[] = []
  for (let i = 0; i < 1500; i++) {
    const d = randomDir(r)
    if (d.z > 0.62 || (Math.abs(d.x) < 0.1 && d.y > 0.9)) continue
    skin.push({
      p: d.clone().multiplyScalar(cellR(d) * 1.008),
      s: 0.05 + r() * 0.05,
      c: ['#1f9e9a', '#6d5fc0', '#f3c14b', '#3c98db'][(r() * 4) | 0],
    })
  }
  const ft = new Tubes()
  for (let i = 0; i < 210; i++) {
    const d = randomDir(r)
    if (Math.abs(d.z) > 0.6 || d.y > 0.86) continue
    const l = 0.35 + r() * 0.75,
      b = d.clone().multiplyScalar(cellR(d) * 0.99),
      j = randomDir(r).multiplyScalar(0.25)
    const [P, Q] = resample(
      [
        b,
        b
          .clone()
          .addScaledVector(d, l * 0.5)
          .add(j),
        b.clone().addScaledVector(d, l),
      ],
      [0.075, 0.055, 0.03],
      5,
    )
    ft.add(P, Q, 7, '#f08a5c')
  }
  const ico2 = smoothNormals(new THREE.IcosahedronGeometry(1, 2)),
    ico1 = smoothNormals(new THREE.IcosahedronGeometry(1, 1)),
    ico4 = smoothNormals(new THREE.IcosahedronGeometry(1, 5))
  scene.add(
    instanced(ico1, bio(env, { spec: 0.2 }), skin),
    new THREE.Mesh(ft.build(), bio(env, { vertexColors: true })),
  )

  // nucleus: envelope with pores, chromosome territories, nucleolus
  const nucleus = new THREE.Group()
  nucleus.position.copy(NUC)
  scene.add(nucleus)
  const ng = new THREE.IcosahedronGeometry(1, 24)
  {
    const p = ng.attributes.position,
      v = V(0, 0, 0)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize()
      v.multiplyScalar(NR * (1 + noise(v.x * 1.4 + 5, v.y * 1.4, v.z * 1.4) * 0.12))
      p.setXYZ(i, v.x, v.y, v.z)
    }
    smoothNormals(ng)
  }
  const pores =
    'vec2 w=worley(vO*2.6); float po=smoothstep(.17,.10,w.x); base=mix(base,vec3(.98,.80,.52),po*.9); alphaMul=1.+po*2.6;'
  const env1 = new THREE.Mesh(
    ng,
    bio(env, {
      color: '#8a4aa8',
      transparent: true,
      noise: true,
      frag: pores,
      alpha: 0.24,
      alphaRim: 0.95,
      alphaPow: 1.5,
      spec: 0.4,
      rim: '#e9c7ff',
      rimAmt: 0.3,
    }),
  )
  env1.renderOrder = 6
  const env0 = new THREE.Mesh(
    ng,
    bio(env, { color: '#6a3590', side: THREE.BackSide, rimAmt: 0, shade: [0.7, 0.55, 0.8] }),
  )
  nucleus.add(env0, env1)
  const chrom = new Tubes(),
    terr = ['#e0559a', '#8c5be0', '#4f86e8', '#f0803c', '#c446b0', '#5cb8d8', '#f2b63c', '#e8505c']
  for (let c = 0; c < 16; c++) {
    const home = randomDir(r).multiplyScalar(NR * 0.62 * Math.cbrt(r()))
    let p = home.clone()
    const pts = [p.clone()],
      d = randomDir(r)
    for (let i = 0; i < 46; i++) {
      d.add(randomDir(r).multiplyScalar(0.9)).addScaledVector(home.clone().sub(p), 0.55).normalize()
      p = p.clone().addScaledVector(d, 0.3)
      if (p.length() > NR * 0.86) p.multiplyScalar((0.86 * NR) / p.length())
      pts.push(p)
    }
    const [P, Q] = resample(pts, [0.075, 0.075], 4)
    chrom.add(P, Q, 6, terr[c % terr.length])
  }
  nucleus.add(new THREE.Mesh(chrom.build(), bio(env, { vertexColors: true, spec: 0.15 })))
  nucleus.add(
    instanced(ico4, bio(env, { color: '#57206b', noise: true, vert: 'p*=1.+.22*(vnoise(p*3.)-.5);' }), [
      { p: V(-0.9, 0.7, 1.1), s: 0.72 },
      { p: V(1.2, -0.8, 0.7), s: 0.46 },
    ]),
  )

  // rough ER: perforated sheets wrapped around the nucleus
  for (const [k, s] of [
    [0, 1.13],
    [1, 1.24],
    [2, 1.35],
    [3, 1.47],
  ]) {
    const m = new THREE.Mesh(
      ng,
      bio(env, {
        color: k % 2 ? '#3aa0dd' : '#2787cb',
        noise: true,
        side: THREE.DoubleSide,
        spec: 0.3,
        rim: '#d4f0ff',
        shade: [0.55, 0.62, 0.78],
        frag: `float q=vnoise(vO*.85+${(k * 3.7).toFixed(1)})*.65+vnoise(vO*2.3+${(k * 1.3).toFixed(1)})*.35; float lim=${(0.49 + k * 0.018).toFixed(3)}+.22*smoothstep(-.2,.9,normalize(vO).z)+.35*smoothstep(.35,.9,normalize(vO).y); if(q<lim) discard; base=mix(base,vec3(.75,.93,1.),smoothstep(lim+.05,lim,q)*.8); vec2 w=worley(vO*9.); base=mix(base,vec3(.98,.62,.36),smoothstep(.2,.12,w.x)*.8);`,
      }),
    )
    m.position.copy(NUC)
    m.scale.setScalar(s)
    scene.add(m)
  }

  // Golgi: a stack of curved cisternae
  const golgi = new THREE.Group()
  golgi.position.set(-3.6, 1.0, 2.2)
  golgi.rotation.set(0.35, 0.3, 1.0)
  scene.add(golgi)
  for (let i = 0; i < 6; i++)
    golgi.add(
      instanced(
        smoothNormals(new THREE.IcosahedronGeometry(1, 12)),
        bio(env, {
          color: ['#f3b52f', '#f6c04c', '#f0a72a'][i % 3],
          vert: 'p.y+=6.5*p.x*p.x+1.2*p.z*p.z; n=normalize(n-vec3(1.1*p.x*n.y,0.,0.));',
          spec: 0.35,
        }),
        [
          {
            p: V((r() - 0.5) * 0.2, i * 0.27 - 0.65, (r() - 0.5) * 0.2),
            s: V(1.5 - Math.abs(i - 2) * 0.16, 0.085, 0.62 - Math.abs(i - 2.5) * 0.06),
          },
        ],
      ),
    )

  // mitochondria with cristae
  const inside = (margin: number) => {
    for (;;) {
      const d = randomDir(r),
        p = d.clone().multiplyScalar(cellR(d) * margin * Math.cbrt(0.12 + 0.88 * r()))
      if (p.distanceTo(NUC) > NR * 1.32 && p.distanceTo(golgi.position) > 1.8) return p
    }
  }
  const mito: (Instance & { s: Vector3 })[] = []
  while (mito.length < 34) {
    const p = inside(0.86)
    if (mito.every((m) => m.p.distanceTo(p) > 1.7) && Math.hypot(p.x, p.y - 5.2) > 1.9)
      mito.push({
        p,
        q: randomQuat(r),
        s: V(1, 1 + r() * 0.5, 1).multiplyScalar(0.36 + r() * 0.09),
        c: ['#ee5a48', '#f0705a', '#e64a55'][(r() * 3) | 0],
      })
  }
  scene.add(
    instanced(
      new THREE.CapsuleGeometry(1, 2.6, 10, 18),
      bio(env, {
        noise: true,
        vert: 'p.x+=.22*p.y*p.y*(seed-.3);',
        frag: 'float s=sin(vO.y*8.5+sin(vO.x*3.+vSeed*20.)*1.1); base=mix(base,vec3(1.,.80,.56),smoothstep(.15,.75,s)*smoothstep(.98,.75,abs(vO.x))*.42);',
        spec: 0.4,
        shade: [0.72, 0.42, 0.55],
      }),
      mito,
    ),
  )

  // vesicles, ribosomes and free protein
  const ves = [],
    dust = []
  for (let i = 0; i < 170; i++)
    ves.push({
      p: inside(0.92),
      s: 0.1 + r() * r() * 0.34,
      c: ['#35b98a', '#f6c04c', '#8f78d6', '#69b7ea', '#f28b82'][(r() * 5) | 0],
    })
  for (let i = 0; i < 3200; i++)
    dust.push({
      p: inside(0.95),
      s: 0.03 + r() * 0.035,
      c: ['#e98f5e', '#5a9bd0', '#c8a2dc', '#e8bd63', '#65bb9c'][(r() * 5) | 0],
    })
  scene.add(
    instanced(ico4, bio(env, { spec: 0.5, rimAmt: 0.6 }), ves),
    instanced(ico1, bio(env, { spec: 0.1 }), dust),
  )

  // microtubules fan out from the centrosome
  const mt = new Tubes(),
    cs = V(-2.4, 1.9, 1.2)
  for (let i = 0; i < 46; i++) {
    const d = randomDir(r),
      e = d.clone().multiplyScalar(cellR(d) * 0.95),
      mid = cs.clone().lerp(e, 0.5).add(randomDir(r).multiplyScalar(0.9))
    const away = mid.clone().sub(NUC)
    if (away.length() < NR * 1.45) mid.copy(NUC).addScaledVector(away.normalize(), NR * 1.5)
    const [P] = resample([cs, mid, e], [1, 1], 16)
    mt.add(P, 0.03, 5, '#7cc7b4')
  }
  scene.add(new THREE.Mesh(mt.build(), bio(env, { vertexColors: true, spec: 0.1 })))

  // signalling: KRAS at the membrane, then RAF, MEK, ERK, then the nucleus
  const nodes = [
    top.clone().add(V(0, -0.32, 0.1)),
    V(-0.95, 5.55, 1.7),
    V(0.35, 4.3, 2.6),
    V(-0.35, 3.05, 3.0),
    NUC.clone().add(V(-0.5, 2.0, 2.35)),
  ]
  const relayColor = ['#0c9f70', '#5b6fe0', '#a24fd0', '#e0489a', '#f5a524']
  const path = new THREE.CatmullRomCurve3(nodes, false, 'centripetal')
  const pathT = new Tubes().add(path.getPoints(90), 0.085, 8, null, (t) => {
    const x = t * 4,
      i = Math.min(3, x | 0)
    return new THREE.Color(relayColor[i]).lerp(new THREE.Color(relayColor[i + 1]), x - i)
  })
  const pulse =
    'float w=fract(vUv2.x*.42-uTime*.55); float pu=smoothstep(.0,.5,w)*smoothstep(1.,.85,w); glow=base*pu*.35;'
  const core = new THREE.Mesh(pathT.build(), bio(env, { vertexColors: true, frag: pulse, spec: 0.2 }))
  const halo = new THREE.Mesh(
    new Tubes()
      .add(path.getPoints(90), 0.26, 12, null, (t) => {
        const x = t * 4,
          i = Math.min(3, x | 0)
        return new THREE.Color(relayColor[i]).lerp(new THREE.Color(relayColor[i + 1]), x - i)
      })
      .build(),
    bio(env, {
      vertexColors: true,
      transparent: true,
      frag: pulse + 'alphaMul=.35+1.3*pu;',
      alpha: 0.42,
      alphaRim: 0,
      alphaPow: 0.7,
      spec: 0,
      rimAmt: 0,
      shade: [1, 1, 1],
    }),
  )
  halo.renderOrder = 7
  scene.add(core, halo)
  const relay = instanced(
    ico4,
    bio(env, { noise: true, vert: 'p*=1.+.35*(vnoise(p*2.2+seed*30.)-.5);', spec: 0.35, rimAmt: 0.5 }),
    nodes.slice(0, 4).map((p, i) => ({ p, s: [0.26, 0.4, 0.38, 0.38][i], c: relayColor[i] })),
  )
  scene.add(relay)
  // side cascades from other KRAS clusters around the membrane
  const beads: { c: THREE.CatmullRomCurve3; u: number; p: Vector3; s: number }[] = []
  for (let k = 0; k < 7; k++) {
    const an = -0.9 + (k / 6) * 1.8,
      d = V(Math.sin(an * 1.25), Math.cos(an * 1.25), 0.42).normalize(),
      e = NUC.clone().addScaledVector(
        d
          .clone()
          .add(V(0, 0.1, 0.35))
          .normalize(),
        NR * 1.03,
      )
    const s = d.clone().multiplyScalar(cellR(d) * 0.965),
      c = new THREE.CatmullRomCurve3([
        s,
        s.clone().lerp(e, 0.35).add(randomDir(r).multiplyScalar(0.55)),
        s.clone().lerp(e, 0.7).add(randomDir(r).multiplyScalar(0.5)),
        e,
      ])
    for (let i = 0; i < 11; i++) beads.push({ c, u: i / 11, p: V(0, 0, 0), s: 0.075 })
  }
  const beadMesh = instanced(
    ico2,
    bio(env, { spec: 0.3, rimAmt: 0.6 }),
    beads.map(({ p, s }) => ({ p, s, c: '#0c9f70' })),
  )
  scene.add(beadMesh)

  // Neighbours are the very same cells as in the tissue scale, so the hand-over is
  // invisible. They pale only once the camera has arrived.
  const pale = { value: 0 },
    paleHead = 'uniform float uPale;'
  const near = smoothNormals(new THREE.IcosahedronGeometry(1, 9))
  const nbMat = (o: CellOptions) => {
    const x = cellMaterial(env, { uniforms: { uPale: pale }, fragHead: paleHead, ...o })
    x.fragmentShader = x.fragmentShader.replace(
      'float near=',
      'col=mix(col,mix(uFogColor,base,.32),uPale);\n  float near=',
    )
    return x
  }
  scene.add(
    instanced(near, nbMat({}), neighbours.cancer),
    instanced(near, nbMat({ nucleus: 0.55, lumpy: 0.2 }), neighbours.immune),
  )

  const m = new THREE.Matrix4(),
    q0 = new THREE.Quaternion(),
    sv = V(1, 1, 1),
    c0 = new THREE.Color(),
    c1 = new THREE.Color()
  const flow = (t: number) => {
    beads.forEach((b, i) => {
      const u = (b.u + t * 0.07) % 1
      b.c.getPoint(u, b.p)
      sv.setScalar(b.s * Math.min(1, u * 8, (1 - u) * 8))
      beadMesh.setMatrixAt(i, m.compose(b.p, q0, sv))
      beadMesh.setColorAt(i, c0.set('#0c9f70').lerp(c1.set('#f5a524'), u))
    })
    beadMesh.instanceMatrix.needsUpdate = true
    beadMesh.instanceColor!.needsUpdate = true
  }
  flow(0)
  return {
    scene,
    env,
    home: { H: 20.5, c: V(0.2, 0, 0), yaw: -0.22, pitch: 0.12 },
    meters: 1e-6,
    anchor: top.clone().add(V(0, -0.05, 0)),
    bg: ['#ffffff', '#e8eff4'],
    aperture: 0.014,
    focus: 0.24,
    ao: 0.85,
    ink: 0.42,
    labels: [
      { text: 'KRAS signals here', p: nodes[0], d: [96, -40] },
      { text: 'RAF, MEK, ERK relay', p: nodes[2], d: [190, -46] },
      { text: 'Nucleus', p: NUC.clone().add(V(1.6, -1.4, 2.2)), d: [200, 74] },
      {
        text: 'Mitochondrion',
        p: mito.filter((x) => x.p.x < -2.5 && x.p.z > 0).sort((a, b) => b.p.z - a.p.z)[0].p,
        d: [-170, 60],
      },
    ],
    update(t: number, ph: number) {
      pale.value = 0.62 * smooth(-0.3, 0.02, ph)
      flow(t)
    },
  }
}
