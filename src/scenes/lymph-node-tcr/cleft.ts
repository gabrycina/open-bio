// The molecular handshake. Units: nanometres, y up into the dendritic cell.
// Coordinates: TCR, peptide, MHC class II and CD4 from PDB 3T0E; the CD3 chains and
// the membrane-spanning helices from PDB 7PHR, superposed on the shared TCR constant
// domains (1.0 A over 173 residues). The MHC and CD4 stems through the bilayers and
// the loose tails inside the T cell are drawn, since no structure resolves them.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { makeEnv } from '../../engine/materials'
import {
  type Instance,
  smoothNormals,
  V,
  rng,
  smooth,
  clamp,
  resample,
  randomDir,
  randomQuat,
  instanced,
  alignY,
  molecularSurface,
  blobProtein,
} from '../../engine/geometry'
import { ribbon, type Fold, type Strand } from '../../engine/structures'
import { lit, dots, halos, rgb, Cords, type Dot, type LitOptions, type Rgb } from '../../engine/crowds'
import { receptors, type Neighbour } from './receptors'
import { LOCK } from './path'
import data from './complex.json'

type ChainName = keyof typeof data.chains
interface Residue {
  t: Fold
  ca: Vector3
  o: Vector3
  a: { p: Vector3; r: number }[]
}
const LOOK: Record<ChainName, string> = {
  mhcA: '#ffb545',
  mhcB: '#f58a35',
  pep: '#ff2f3c',
  tcrA: '#3f8bff',
  tcrB: '#8259ff',
  cd4: '#22d3b4',
  cd3g: '#35b4f0',
  cd3d: '#4fd0e8',
  cd3e: '#5a78ff',
  cd3f: '#6f8cff',
  zeta: '#a56bff',
  zetb: '#b98aff',
}
const TM = data.Tmid,
  DM = data.DCmid,
  HALF = 2.0
const point = ([x, y, z]: number[]) => V(x, y, z)
const CHAINS = Object.keys(data.chains) as ChainName[]
const chains = Object.fromEntries(
  Object.entries(data.chains).map(([k, rs]) => [
    k,
    rs.map((q) => ({
      t: q.t,
      ca: point(q.ca),
      o: point(q.o),
      a: q.a.map(([x, y, z, r]) => ({ p: V(x, y, z), r })),
    })),
  ]),
) as Record<ChainName, Residue[]>
const atoms = (k: ChainName) => chains[k].flatMap((q) => q.a)

function chainRibbon(rs: Residue[], hex: string) {
  const ss: Strand[] = []
  rs.forEach((q, i) => {
    if (q.t === 'C') return
    const l = ss.at(-1)
    if (l && l.type === q.t && l.b === i - 1) l.b = i
    else ss.push({ type: q.t, a: i, b: i })
  })
  const s = {
    ss: ss.filter((x) => x.b - x.a > 1),
    protein: rs.flatMap((q, i) => [
      { name: 'CA', i, p: q.ca.clone().multiplyScalar(10) },
      { name: 'O', i, p: q.o.clone().multiplyScalar(10) },
    ]),
  }
  const c = new THREE.Color(hex),
    pale = c.clone().lerp(new THREE.Color('#ffffff'), 0.1)
  return ribbon(s, (i, t) => (t === 'C' ? pale : c), { sub: 8, seg: 14 }).scale(0.1, 0.1, 0.1)
}

/** a gold signal particle: where it starts and ends, when it leaves, how long it travels */
interface Courier {
  s: Vector3
  e: Vector3
  t0: number
  d: number
  sz: number
  j: Vector3
  ph: number
}
interface Leaflets {
  mid: number
  palette: Rgb[]
  group: THREE.Group
  /** the direction, up or down, in which the cleft lies */
  side: number
  tint: string
}

export function buildCleft(quality: number) {
  const env = makeEnv('#eef3f9', [90, 99]),
    scene = new THREE.Scene(),
    r = rng(909)
  const U = { uWave: { value: -1 }, uBind: { value: 0 }, uQuiet: { value: 0 } },
    top = new THREE.Group(),
    base = new THREE.Group()
  scene.add(top, base)
  const put = <T extends THREE.Object3D>(x: T, order = 0) => {
    x.renderOrder = order
    x.frustumCulled = false
    return x
  }
  const solid = (g: THREE.BufferGeometry, m: THREE.Material, order = 0) => put(new THREE.Mesh(g, m), order)
  // a front of gold light runs down the receptor after the peptide seats
  const wave: LitOptions = {
    uniforms: U,
    fragHead: 'uniform float uWave,uBind;',
    frag: 'float wy=2.-uWave*17.; float wv=exp(-pow((vO.y-wy)/1.5,2.))*step(0.,uWave)*step(uWave,1.3); float aft=smoothstep(wy+.5,wy+4.,vO.y)*step(0.,uWave); base=mix(base,vec3(1.,.62,.14),wv*.7); glow+=vec3(1.,.50,.09)*wv*.2;',
  }

  const groups: Partial<Record<ChainName, THREE.Group>> = { mhcA: top, mhcB: top, pep: top }
  for (const k of CHAINS) {
    const g = groups[k] ?? base,
      W = g === base ? wave : {}
    if (k !== 'pep')
      g.add(
        solid(
          chainRibbon(chains[k], LOOK[k]),
          lit(env, {
            vertexColors: true,
            side: THREE.DoubleSide,
            spec: 0.45,
            rimAmt: 0.35,
            ...W,
          }),
        ),
      )
    if (k === 'pep') continue
    const skin = molecularSurface(
        atoms(k).map((a) => ({ p: a.p, r: a.r * 1.12 })),
        0.075,
        1.5,
      ),
      col = LOOK[k]
    g.add(
      solid(
        skin,
        lit(env, {
          color: col,
          transparent: true,
          alpha: 0.0,
          alphaRim: 0.13,
          alphaPow: 1.6,
          side: THREE.BackSide,
          spec: 0,
          rimAmt: 0.1,
        }),
        3,
      ),
    )
    g.add(
      solid(
        skin,
        lit(env, {
          color: col,
          transparent: true,
          alpha: 0.34,
          alphaRim: 0.92,
          alphaPow: 1.5,
          spec: 0.55,
          rimAmt: 0.28,
          depthWrite: true,
          ...W,
        }),
        6,
      ),
    )
  }
  // the peptide: solid, bright, and seen through everything in front of it
  const hot = { uniforms: U, fragHead: 'uniform float uBind;', frag: 'glow+=base*(.12+.4*uBind);' }
  const ps = molecularSurface(
    atoms('pep').map((a) => ({ p: a.p, r: a.r * 1.0 })),
    0.035,
    2.2,
  )
  top.add(
    solid(
      ps,
      lit(env, {
        color: LOOK.pep,
        spec: 0.6,
        rimAmt: 0.4,
        ...hot,
      }),
      0,
    ),
  )
  const ghost = lit(env, {
    color: LOOK.pep,
    transparent: true,
    alpha: 0.34,
    alphaRim: 0.6,
    spec: 0.3,
    ...hot,
  })
  ghost.depthTest = false
  ghost.depthWrite = false
  top.add(solid(ps, ghost, 8))
  const pc = atoms('pep')
    .reduce((s, a) => s.add(a.p), V(0, 0, 0))
    .divideScalar(atoms('pep').length)
  const aura = halos(env, [{ p: pc, r: 3.4, c: '#ff8a7a', a: 0.45 }])
  top.add(aura.mesh)
  const flash = halos(env, [{ p: pc.clone().add(V(0, -0.9, 0)), r: 7.5, c: '#ffc65c', a: 0.9 }])
  base.add(flash.mesh)

  // ---- two bilayers ----
  const keep = 0.3 + 0.35 * quality
  const stems = Object.values(chains).flatMap((c) => c.map((q) => q.ca)),
    hole = (y0: number) => {
      const s = stems.filter((p) => Math.abs(p.y - y0) < 2.6)
      return (x: number, z: number, q = 0.62) => s.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < q * q)
    }
  const gold = ['#f2a65a', '#f7b56b', '#e9935a', '#f4c481', '#ea8f63'].map((c) => rgb(c)),
    azure = ['#5c93ea', '#6ea6f3', '#4f7fdc', '#7d8cf0', '#62b0ea'].map((c) => rgb(c))
  const tail = new Cords()
  for (const sx of [-1, 1]) {
    const q = []
    for (let k = 0; k <= 7; k++)
      q.push(V(sx * (0.06 + 0.022 * k) + (k % 2 ? 0.05 : -0.05), -k * 0.235, (k % 2 ? 1 : -1) * 0.035))
    const [P, R] = resample(q, [0.11, 0.105, 0.08], 2)
    tail.add(P, R, 6, '#ffffff')
  }
  const tg = tail.build(),
    ico = (d: number) => smoothNormals(new THREE.IcosahedronGeometry(1, d)),
    pairs = receptors()
  const swell =
    'float sw(vec2 q){ float k=smoothstep(9.,60.,length(q)); return k*(.9*sin(q.x*.05+uTime*.6)*cos(q.y*.045-uTime*.4)+.3*sin(q.x*.13-uTime*.8)); }'
  const swellJS = (x: number, z: number, t: number) =>
    smooth(9, 60, Math.hypot(x, z)) *
    (0.9 * Math.sin(x * 0.05 + t * 0.6) * Math.cos(z * 0.045 - t * 0.4) + 0.3 * Math.sin(x * 0.13 - t * 0.8))
  const bilayers: Leaflets[] = [
    { mid: DM, palette: gold, group: top, side: -1, tint: '#f6dcb4' },
    { mid: TM, palette: azure, group: base, side: 1, tint: '#cfdcf6' },
  ]
  for (const { mid, palette: pal, group: grp, side, tint } of bilayers) {
    const blocked = hole(mid),
      fine: Instance[] = [],
      rough: Dot[] = [],
      tails: Instance[] = [],
      st = 0.84
    for (let j = 0, z = 0.5; z > -260; z -= st * 0.866, j++)
      for (let x = -440; x <= 440; x += st) {
        const X = x + (j % 2) * st * 0.5 + (r() - 0.5) * 0.26,
          Z = z + (r() - 0.5) * 0.26,
          close = Math.abs(X) < 42 && z > -16
        if (close && blocked(X, Z)) continue
        for (const s of [side, -side]) {
          // s = side: the leaflet that faces the cleft
          if (s !== side && z < -190) continue
          const y = mid + s * (HALF - 0.12 + (r() - 0.5) * 0.2),
            c = pal[(r() * pal.length) | 0]
          if (close) {
            fine.push({ p: V(X, y, Z), s: 0.43 + r() * 0.05, c: new THREE.Color(...c) })
            if (z > -8)
              tails.push({
                p: V(X, y - s * 0.22, Z),
                q: new THREE.Quaternion().setFromEuler(new THREE.Euler(s > 0 ? 0 : Math.PI, r() * 6.28, 0)),
                s: 1,
              })
          } else {
            // far from the focal pair, fewer and slightly larger lipids look the same
            const wide = Math.abs(X) > 90 || z < -40
            if (wide && r() > keep) continue
            rough.push({ p: V(X, y, Z), r: wide ? 0.46 / Math.sqrt(keep) : 0.46, c })
            if (z > -3.4)
              tails.push({
                p: V(X, y - s * 0.22, Z),
                q: new THREE.Quaternion().setFromEuler(new THREE.Euler(s > 0 ? 0 : Math.PI, r() * 6.28, 0)),
                s: 1,
              })
          }
        }
      }
    const sv = { vertHead: swell, vertWorld: 'w.y+=sw(w.xz);' }
    grp.add(
      put(
        instanced(
          ico(5),
          lit(env, {
            ...sv,
            spec: 0.35,
            rimAmt: 0.35,
          }),
          fine,
        ),
      ),
    )
    grp.add(put(instanced(tg, lit(env, { ...sv, color: tint, spec: 0.12, rimAmt: 0.15 }), tails)))
    grp.add(
      put(
        dots(env, rough, {
          peel: [0.12, 0.2],
          vertHead: swell,
          vert: 'p.y+=sw(p.xz);',
        }),
      ),
    )
  }

  // ---- neighbours: the same structures, coarser ----
  const coarse = (ks: ChainName[], h = 0.3) => {
    const g = molecularSurface(
      ks.flatMap((k) => atoms(k).filter((_, i) => i % 3 === 0)).map((a) => ({ p: a.p, r: a.r * 1.9 })),
      h,
      1.4,
    )
    const p = g.attributes.position,
      c = new Float32Array(p.count * 3),
      v = V(0, 0, 0),
      A = ks.flatMap((k) => {
        const q = new THREE.Color(LOOK[k])
        return chains[k].filter((_, i) => i % 4 === 0).map((x) => ({ p: x.ca, q }))
      })
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      let b = 1e9,
        q = A[0].q
      for (const a of A) {
        const d = a.p.distanceToSquared(v)
        if (d < b) {
          b = d
          q = a.q
        }
      }
      c.set([q.r * 0.8, q.g * 0.8, q.b * 0.8], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3))
    return g
  }
  const others: { L: (Neighbour & { ph: number })[]; m: THREE.InstancedMesh; c: Vector3 }[] = [],
    ax = (ks: ChainName[]) => {
      const c = V(0, 0, 0)
      let n = 0
      ks.forEach((k) =>
        chains[k].forEach((q) => {
          c.add(q.ca)
          n++
        }),
      )
      return c.divideScalar(n)
    }
  const kinds: [ChainName[], boolean][] = [
    [['mhcA', 'mhcB', 'pep'], true],
    [['tcrA', 'tcrB', 'cd3g', 'cd3d', 'cd3e', 'cd3f', 'zeta', 'zetb'], false],
  ]
  for (const [ks, isTop] of kinds) {
    const L = pairs.filter((q) => q.top === isTop).map((q) => ({ ...q, ph: r() * 6 })),
      m = instanced(
        coarse(ks),
        lit(env, { vertexColors: true, spec: 0.3, rimAmt: 0.4 }),
        L.map((q) => ({ p: V(q.x, 0, q.z) })),
      )
    others.push({ L, m, c: ax(isTop ? ks : ['tcrA', 'tcrB']) })
    ;(isTop ? top : base).add(m)
  }

  // ---- inside the T cell: loose tails that carry the signal, then the cascade ----
  const loops: ChainName[] = ['cd3g', 'cd3d', 'cd3e', 'cd3f', 'zeta', 'zetb', 'cd4'],
    ends = loops.map((k): [ChainName, Vector3] => [k, chains[k].at(-1)!.ca]),
    loose = new Cords(),
    itam: Vector3[] = [],
    floor = TM - HALF
  for (const [k, e] of ends) {
    const len = k.startsWith('zet') ? 12 : k === 'cd4' ? 5 : 7,
      q = [e.clone()],
      d = V((e.x - 1) * 0.12, -1, (r() - 0.5) * 0.4).normalize()
    for (let i = 1; i <= len; i++) {
      d.add(randomDir(r).multiplyScalar(0.75))
        .add(V((e.x - 1) * 0.05, -0.18, 0.05))
        .normalize()
      const p = q.at(-1)!.clone().addScaledVector(d, 0.72)
      p.y = Math.min(p.y, floor - 0.35)
      q.push(p)
    }
    const [P, R] = resample(q, [0.15, 0.13, 0.12, 0.09], 7)
    loose.add(P, R, 9, LOOK[k])
    if (k !== 'cd4') for (let i = 3; i < len; i += 3) itam.push(q[i].clone())
  }
  const act: LitOptions = {
    uniforms: U,
    fragHead: 'uniform float uWave;',
    frag: 'float on=smoothstep(.78,1.05,uWave); base=mix(base,vec3(1.,.72,.25),on*.75); glow+=vec3(1.,.6,.18)*on*.12;',
  }
  base.add(solid(loose.build(), lit(env, { vertexColors: true, rimAmt: 0.4, ...act })))
  base.add(
    put(
      instanced(
        ico(8),
        lit(env, {
          color: '#8fb4ff',
          rimAmt: 0.45,
          ...act,
          frag: act.frag + 'glow+=vec3(1.,.55,.15)*on*.15;',
        }),
        itam.map((p) => ({ p, s: 0.33 })),
      ),
    ),
  )
  const itamLight = halos(
    env,
    itam.map((p) => ({ p, r: 1.9, c: '#ffbe55', a: 0.4 })),
  )
  base.add(itamLight.mesh)

  // gold couriers: released at the tails, fall fast, slow, then hang in the cytosol
  const N = 1500,
    runs: Courier[] = [],
    src = [...itam, ...ends.slice(0, 6).map(([, e]) => e.clone().add(V(0, -0.4, 0)))]
  for (let i = 0; i < N; i++) {
    const s = src[(r() * src.length) | 0].clone().add(randomDir(r).multiplyScalar(0.3)),
      depth = 0.4 + 7.5 * r() ** 0.9,
      spread = 0.9 + depth * 0.95,
      a = r() * 6.283,
      q = Math.sqrt(r()) * spread
    runs.push({
      s,
      e: V(s.x + Math.cos(a) * q * 1.5, floor - 0.9 - depth, clamp(s.z + Math.sin(a) * q * 0.8, -9, 6)),
      t0: 0.24 * r() ** 1.2,
      d: 0.34 + 0.24 * r() + depth * 0.012,
      sz: 0.05 + 0.1 * r() ** 2,
      j: randomDir(r).multiplyScalar(0.5 + r()),
      ph: r() * 6,
    })
  }
  const gm = lit(env, {
      color: '#ffa928',
      spec: 0.8,
      rimAmt: 0.5,
      frag: 'glow+=vec3(1.,.46,.08)*.08;',
    }),
    swarm = instanced(
      ico(4),
      gm,
      runs.map((q) => ({ p: q.s, s: 0 })),
    )
  base.add(swarm)

  // quiet cytosol on both sides, well out of focus
  const cytosol: [THREE.Group, number, number, string[]][] = [
    [top, DM + HALF, 1, ['#f3d3b0', '#f7dfbf', '#efc7a6']],
    [base, TM - HALF, -1, ['#c6d6f5', '#d3d0f4', '#bfe0f0', '#d8cdf2']],
  ]
  for (const [grp, y0, dir, cs] of cytosol)
    for (let v = 0; v < 3; v++) {
      const L: Instance[] = []
      for (let i = 0; i < 26; i++) {
        const z = -16 - r() * 60,
          w = 0.9 + r() * 1.1
        L.push({
          p: V((r() - 0.5) * (60 - z * 1.6), y0 + dir * (2.4 + r() * 34), z),
          q: randomQuat(r),
          s: w,
          c: cs[(r() * cs.length) | 0],
        })
      }
      grp.add(
        put(
          instanced(
            blobProtein(140 + v + (dir > 0 ? 9 : 0), 2 + v, 1.1, 0.2),
            lit(env, {
              spec: 0.15,
              rimAmt: 0.25,
              uniforms: U,
              vertHead: 'uniform float uQuiet;',
              vert: 'p*=uQuiet;',
            }),
            L,
          ),
        ),
      )
    }
  // water and small molecules in the cleft give the last metres of the dive some speed
  const dust: Dot[] = []
  for (let i = 0; i < 260; i++)
    dust.push({
      p: V((r() - 0.5) * 90, TM + 2.6 + r() * 12.6, 8 - r() * 18),
      r: 0.04 + r() * 0.05,
      c: r() < 0.5 ? rgb('#9cc4f0') : rgb('#f0cf9c'),
      g: 0.2,
    })
  scene.add(dots(env, dust, { peel: [0.3, 0.3], wander: 0.4 }))

  const M = new THREE.Matrix4(),
    S = V(1, 1, 1),
    P = V(0, 0, 0),
    A = V(0, 0, 0),
    Q = new THREE.Quaternion(),
    I = new THREE.Quaternion(),
    D = V(0, 0, 0)
  /** t is the story clock, time the ambient one, H the height of the frame in metres */
  const update = (t: number, time: number, H: number) => {
    const b = smooth(LOCK.bind - 0.75, LOCK.bind, t),
      w = t - LOCK.bind // the two cells draw together, then the peptide seats
    top.position.y = 2.7 * (1 - b) ** 1.3 + 0.02 * Math.sin(time * 2.1)
    top.rotation.z = 0.02 * (1 - b)
    base.position.y = 0.05 * Math.sin(time * 1.7 + 1) * (1 - b)
    U.uQuiet.value = smooth(Math.log(75e-9), Math.log(38e-9), Math.log(H))
    U.uWave.value = w < 0 ? -1 : w / 0.44
    U.uBind.value = smooth(-0.12, 0.05, w) * (0.35 + 0.65 * Math.exp(-Math.max(0, w) * 3.2))
    aura.gain.value = 0.55 + 0.6 * U.uBind.value
    flash.gain.value = smooth(-0.05, 0.06, w) * Math.exp(-Math.max(0, w) * 4.5) * 0.8
    itamLight.gain.value = smooth(0.32, 0.5, w) * (0.45 + 0.55 * Math.exp(-Math.max(0, w - 0.5) * 3))
    for (const { L, m, c } of others) {
      L.forEach((q, i) => {
        Q.setFromAxisAngle(V(0, 1, 0), q.yaw + 0.15 * Math.sin(time * 0.7 + q.ph))
        A.copy(c).setY(0).applyQuaternion(Q)
        m.setMatrixAt(i, M.compose(P.set(q.x - A.x, swellJS(q.x, q.z, time), q.z - A.z), Q, S.setScalar(1)))
      })
      m.instanceMatrix.needsUpdate = true
    }
    runs.forEach((q, i) => {
      const u = clamp((w - 0.33 - q.t0) / q.d),
        e = 1 - (1 - u) ** 3
      P.copy(q.s)
        .lerp(q.e, e)
        .addScaledVector(q.j, Math.sin(e * 3.14) * 0.6)
      const calm = smooth(0.7, 1, u)
      P.x += calm * 0.16 * Math.sin(time * 1.1 + q.ph)
      P.y += calm * 0.16 * Math.sin(time * 0.9 + q.ph * 2) - calm * 0.1 * Math.max(0, w - 1)
      const v = u > 0 && u < 1 ? (1 - u) ** 2 : 0,
        k = q.sz * smooth(0, 0.06, u)
      D.copy(q.e).sub(q.s).normalize()
      S.set(k * (1 - 0.35 * v), k * (1 + 3.2 * v), k * (1 - 0.35 * v))
      swarm.setMatrixAt(i, M.compose(P, v ? alignY(D) : I, S))
    })
    swarm.instanceMatrix.needsUpdate = true
  }
  return { scene, env, update }
}
