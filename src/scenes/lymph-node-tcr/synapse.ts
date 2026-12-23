// Dendritic cell, scanning T cells, and the one T cell that stops. Micrometres.
// The contact is a flat disc of radius RC centred at SC; the origin sits just inside
// its front rim, where T-cell receptors first cluster and signal.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import type { Env } from '../../engine/materials'
import {
  type Rand,
  V,
  rng,
  noise,
  smooth,
  clamp,
  smin,
  smax,
  surfaceNets,
  resample,
  randomDir,
  instanced,
  alignY,
  smoothNormals,
} from '../../engine/geometry'
import { lit, dots, rgb, Cords, cordMat, LUMP, type LitOptions } from '../../engine/crowds'
import { LOCK } from './path'
import { receptors } from './receptors'

export const GAP = 0.0138,
  SC = V(0, 0, -2.3),
  RC = 2.58,
  TR = 3.7

// ---- dendritic cell as one signed distance field ----------------------------
const BODY = V(-13.5, 14.5, -11)
interface Arm {
  P: Vector3[]
  R: number[]
}
function arms() {
  const r = rng(12),
    out: Arm[] = []
  const arm = (pts: Vector3[], rad: number[]) => {
    const [P, R] = resample(pts, rad, 9)
    out.push({ P, R })
    return P
  }
  const twig = (P: Vector3[], u: number, d: Vector3, len: number, w: number) => {
    const i = Math.floor(u * (P.length - 1)),
      a = P[i].clone(),
      b = a
        .clone()
        .addScaledVector(d, len * 0.5)
        .add(randomDir(r).multiplyScalar(len * 0.12)),
      c = b
        .clone()
        .addScaledVector(d, len * 0.5)
        .add(randomDir(r).multiplyScalar(len * 0.22))
    return arm([a, b, c], [w, Math.max(0.55, w * 0.62), 0.46])
  }
  const focal = arm(
    [
      BODY,
      V(-8.5, 9.2, -7.5),
      V(-4.2, 4.0, -4.2),
      V(0, 2.15, -2.5),
      V(5.5, 3.0, -2.2),
      V(12.5, 6.4, -1),
      V(20, 7.6, 2.5),
      V(27, 5.2, 5),
    ],
    [3.6, 2.7, 2.0, 1.75, 1.4, 1.0, 0.75, 0.5],
  )
  twig(focal, 0.66, V(0.5, 0.85, -0.3).normalize(), 9, 0.85)
  twig(focal, 0.8, V(0.6, -0.6, 0.5).normalize(), 7, 0.62)
  twig(focal, 0.72, V(0.3, 0.4, 0.85).normalize(), 6, 0.6)
  const dirs = [
    [-0.95, 0.25, 0.3],
    [-0.75, -0.62, 0.35],
    [-0.35, 0.92, 0.3],
    [0.45, 0.85, 0.2],
    [0.85, 0.4, -0.45],
    [-0.6, 0.35, -0.8],
    [-0.25, -0.75, -0.5],
    [-0.9, 0.12, -0.45],
    [0.2, 0.95, -0.3],
  ]
  dirs.forEach(([x, y, z], k) => {
    let d = V(x, y, z).normalize()
    const L = 27 + r() * 17,
      n = 6,
      pts = [BODY.clone(), BODY.clone().addScaledVector(d, 6.5)],
      bend = randomDir(r).multiplyScalar(0.23)
    for (let i = 0; i < n; i++) {
      d = d.clone().add(bend).add(randomDir(r).multiplyScalar(0.16)).normalize()
      pts.push(
        pts
          .at(-1)!
          .clone()
          .addScaledVector(d, L / n),
      )
    }
    const P = arm(pts, [3.4, 2.5, 1.8, 1.4, 1.05, 0.85, 0.62, 0.48])
    for (let j = 0; j < 6; j++) {
      const u = 0.3 + 0.11 * j + r() * 0.08,
        i = Math.floor(u * (P.length - 1)),
        f = P[i + 1].clone().sub(P[i]).normalize(),
        s = randomDir(r).cross(f).normalize().addScaledVector(f, 0.75).normalize(),
        Q = twig(P, u, s, 7 + r() * 8 * (1 - u), 1.0 * (1.15 - u))
      if (r() < 0.7) twig(Q, 0.55, s.clone().add(randomDir(r).multiplyScalar(0.9)).normalize(), 4.5, 0.4)
    }
  })
  return out
}
const ell = (x: number, y: number, z: number, c: Vector3, a: Vector3) => {
  const X = (x - c.x) / a.x,
    Y = (y - c.y) / a.y,
    Z = (z - c.z) / a.z,
    k0 = Math.hypot(X, Y, Z),
    k1 = Math.hypot(X / a.x, Y / a.y, Z / a.z)
  return k1 < 1e-6 ? -a.y : (k0 * (k0 - 1)) / k1
}
const PADC = V(0, 1.5, -2.3),
  PADR = V(4.35, 1.9, 4.2),
  BR = V(8.6, 7.6, 7.2)

function field(list: Arm[], [nx, ny, nz]: number[], o: number[], h: number) {
  // splat every arm, then blend
  const F = new Float32Array(nx * ny * nz).fill(6),
    dims = [nx, ny, nz]
  for (const { P, R } of list) {
    const m = new Map<number, number>()
    for (let q = 0; q < P.length - 1; q++) {
      const a = P[q],
        b = P[q + 1],
        ab = b.clone().sub(a),
        L2 = ab.lengthSq(),
        ra = R[q],
        rb = R[q + 1],
        reach = Math.max(ra, rb) + 4
      const lo = (['x', 'y', 'z'] as const).map((k, i) =>
          Math.max(0, Math.ceil((Math.min(a[k], b[k]) - reach - o[i]) / h)),
        ),
        hi = (['x', 'y', 'z'] as const).map((k, i) =>
          Math.min(dims[i] - 1, Math.floor((Math.max(a[k], b[k]) + reach - o[i]) / h)),
        )
      for (let k = lo[2]; k <= hi[2]; k++)
        for (let j = lo[1]; j <= hi[1]; j++)
          for (let i = lo[0]; i <= hi[0]; i++) {
            const x = o[0] + i * h - a.x,
              y = o[1] + j * h - a.y,
              z = o[2] + k * h - a.z,
              u = clamp((x * ab.x + y * ab.y + z * ab.z) / L2)
            const d = Math.hypot(x - ab.x * u, y - ab.y * u, z - ab.z * u) - (ra + (rb - ra) * u),
              id = i + nx * (j + ny * k),
              w = m.get(id)
            if (w === undefined || d < w) m.set(id, d)
          }
    }
    m.forEach((d, id) => {
      F[id] = smin(F[id], d, 1.5)
    })
  }
  let q = 0
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++, q++) {
        const x = o[0] + i * h,
          y = o[1] + j * h,
          z = o[2] + k * h
        if (F[q] > 5.9 && Math.hypot(x - BODY.x, y - BODY.y, z - BODY.z) > 15) continue
        let f = smin(F[q], ell(x, y, z, BODY, BR), 2.6)
        const rho = Math.hypot(x - SC.x, z - SC.z),
          calm = smooth(3.2, 7, Math.hypot(rho, y))
        if (Math.abs(f) < 3)
          f += calm * (0.24 * noise(x * 0.42, y * 0.42, z * 0.42) + 0.1 * noise(x * 1.05, y * 1.05, z * 1.05))
        if (rho < 8 && y < 5) {
          f = smin(f, ell(x, y, z, PADC, PADR), 0.9)
          f = smax(f, GAP / 2 - y, 0.3)
        }
        F[q] = f
      }
  return F
}
// drop crumbs left where a tip is thinner than the grid
function whole(idx: number[], n: number) {
  const up = Int32Array.from({ length: n }, (_, i) => i),
    find = (a: number) => {
      while (up[a] !== a) a = up[a] = up[up[a]]
      return a
    },
    size = new Map<number, number>()
  for (let i = 0; i < idx.length; i += 3) {
    const a = find(idx[i])
    up[find(idx[i + 1])] = a
    up[find(idx[i + 2])] = a
  }
  for (let i = 0; i < idx.length; i += 3) {
    const a = find(idx[i])
    size.set(a, (size.get(a) ?? 0) + 1)
  }
  const out: number[] = []
  for (let i = 0; i < idx.length; i += 3)
    if (size.get(find(idx[i]))! > 900) out.push(idx[i], idx[i + 1], idx[i + 2])
  return out
}
export interface Dendritic {
  far: THREE.BufferGeometry
  near: THREE.BufferGeometry
  /** a light stand-in for the many dendritic cells seen from far away */
  star: THREE.BufferGeometry
  arms: Arm[]
  /** signed distance to the surface, in micrometres */
  dist(p: Vector3): number
}
export function dendritic(): Dendritic {
  const list = arms(),
    h = 0.6,
    o = [-60, -26, -54],
    n = [172, 150, 160],
    F = field(list, n, o, h),
    g = surfaceNets(F, n, o, h)
  const box = new THREE.Box3(V(-5.6, -0.6, -7.6), V(5.6, 2.2, 2.9)),
    hh = 0.062,
    lo = [box.min.x, -0.2, box.min.z],
    ln = [181, 40, 170],
    near = surfaceNets(field(list, ln, lo, hh), ln, lo, hh)
  const cut = box.clone().expandByScalar(-0.35)
  cut.min.y = -9
  cut.max.y = lo[1] + 39 * hh - 0.35
  const p = g.attributes.position,
    idx = g.index!.array,
    keep: number[] = [],
    c = V(0, 0, 0),
    a = V(0, 0, 0)
  for (let i = 0; i < idx.length; i += 3) {
    c.set(0, 0, 0)
    for (let k = 0; k < 3; k++) c.add(a.fromBufferAttribute(p, idx[i + k]))
    if (!cut.containsPoint(c.divideScalar(3))) keep.push(idx[i], idx[i + 1], idx[i + 2])
  }
  g.setIndex(whole(keep, p.count))
  const dist = (q: Vector3) => {
    const [i, j, k] = [0, 1, 2].map((x) => Math.round((q.getComponent(x) - o[x]) / h))
    return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] ? 9 : F[i + n[0] * (j + n[1] * k)]
  }
  const H2 = 1.5,
    n2 = [70, 62, 66],
    star = surfaceNets(field(list, n2, o, H2), n2, o, H2).translate(-BODY.x, -BODY.y, -BODY.z)
  return { far: g, near, dist, arms: list, star }
}

// ---- T cells: soft bodies with a big nucleus, traced inside the shader ----------
const tVert = (k: number) =>
  `vec3 q=p*1.25+seed*40.+vec3(0.,uTime*.35,0.); float tail=smoothstep(.1,-1.,p.y); vec3 g=lumpN(q)*1.25; n=normalize(n-${k.toFixed(3)}*(g-n*dot(g,n))); n=normalize(n+vec3(0.,.35*tail*(1.-n.y*n.y),0.)); p*=1.+lump(q)*${k.toFixed(3)}; p.xz*=1.-.30*tail*tail; p.y*=1.+.30*tail*tail;`
const tFrag = `vec3 rd=normalize(vO-vLV); vec3 nc=(vec3(fract(vSeed*7.3),fract(vSeed*13.7),fract(vSeed*23.1))-.5)*.16+vec3(0.,.12,0.); float nr=.70; vec3 oc=vO-nc; float bb=dot(oc,rd), hh=bb*bb-dot(oc,oc)+nr*nr;
  float ed=smoothstep(0.,.10,hh); vec3 hp=vO+rd*(-bb-sqrt(max(hh,0.))); float ch=vnoise(hp*7.+vSeed*20.)*.6+vnoise(hp*17.)*.4; vec3 hn=normalize(hp-nc);
  vec3 nuc=mix(base*vec3(.10,.12,.34),base*vec3(.42,.36,.72)+vec3(.05,.02,.10),ch); float mv=vnoise(vO*26.+vSeed*50.); N=normalize(N+(mv-.5)*.45);
  base=mix(base*(.85+.3*mv),nuc,ed*.72);`
const tCell = (env: Env, o: LitOptions = {}) =>
  lit(env, {
    noise: true,
    seedAttr: true,
    vertHead: 'attribute float aSeed;' + LUMP,
    vert: tVert(0.11),
    frag: tFrag,
    rimAmt: 0.6,
    spec: 0.45,
    peel: [0.5, 0.28],
    ...o,
  })
const withSeeds = (g: THREE.BufferGeometry, n: number, r: Rand) => {
  const x = g.clone()
  x.setAttribute(
    'aSeed',
    new THREE.InstancedBufferAttribute(
      Float32Array.from({ length: n }, () => r()),
      1,
    ),
  )
  return x
}
const ico = (d: number) => smoothNormals(new THREE.IcosahedronGeometry(1, d))

interface Crawler {
  c: THREE.CatmullRomCurve3
  u: number
  a: number
  w: number
  va: number
  s: number
  col: string
  p: Vector3
  /** heading */
  T: Vector3
  q: THREE.Quaternion
  ph: number
}
interface Drifter {
  p0: Vector3
  p: Vector3
  s: number
  col: string
  ph: number[]
  d: Vector3
  q: THREE.Quaternion
  sp: number
}

export function buildSynapse(env: Env, scene: THREE.Scene, dc: Dendritic, quality: number) {
  const r = rng(404),
    U = {
      uLock: { value: 0 },
      uPulse: { value: 0 },
      uGlow: { value: 0 },
      uClear: { value: 0 },
      uRec: { value: 0 },
      uDeep: { value: 0 },
    }
  const add = <T extends THREE.Object3D>(o: T, order = 0) => {
    o.renderOrder = order
    o.frustumCulled = false
    scene.add(o)
    return o
  }

  // concentric zones: receptors in the middle, a ring of adhesion molecules, an outer edge
  const zones = `uniform float uGlow,uPulse; vec3 stain(vec3 b,vec3 z){ float m=max(z.r,max(z.g,z.b)); return mix(b,z/max(m,1e-3),clamp(m,0.,.9)); } vec3 zone(vec2 p,float t){ float a=atan(p.y,p.x), q=length(p); q*=1.+.035*sin(a*5.+t*.7)+.02*sin(a*9.-t*.9);
      float c=smoothstep(1.0,.25,q), p1=exp(-pow((q-1.62)/.24,2.)), d1=exp(-pow((q-2.34)/.13,2.)); float w=.75+.25*sin(q*4.2+t*2.6);
      return uGlow*(vec3(1.,.42,.22)*c*1.15*uPulse+vec3(.20,.85,1.)*p1*1.25*w+vec3(.62,.42,1.)*d1*.75*w); }`
  // ---- dendritic cell ----
  const dcFrag = `vec3 q0=vO*.75; float a=vnoise(q0+vnoise(q0*.7)*1.5), b=vnoise(vO*3.1), c1=vnoise(vO*11.), c2=vnoise(vO*47.); float close=smoothstep(60.,12.,uDist);
     N=normalize(N+(a-.5)*.5+(b-.5)*.38*close+(c1-.5)*.30*close+(c2-.5)*.22*smoothstep(14.,4.,uDist)); base*=.62+.6*a; base=mix(base,vec3(.86,.22,.08),smoothstep(.4,.85,b)*.34); base*=1.+.35*(c1-.5)*close;
     vec3 rd=normalize(vP), oc=(viewMatrix*vec4(${BODY.x.toFixed(1)}+1.,${BODY.y.toFixed(1)},${BODY.z.toFixed(1)}+1.,1.)).xyz; float bb=dot(oc,rd), hh=${(4.7 ** 2).toFixed(2)}-(dot(oc,oc)-bb*bb); float nu=smoothstep(0.,13.,hh)*uBody; vec3 np=oc-rd*bb; float ch=vnoise(vO*.9)*.6+vnoise(vO*2.6)*.4; base=mix(base,mix(vec3(.30,.05,.13),vec3(.72,.22,.20),ch),nu*.60);
     float up=exp(-max(vO.y,0.)*.9)*step(-.3,vO.y); base=stain(base,uBody*zone(vO.xz-vec2(0.,${SC.z.toFixed(2)}),uTime)*up*.8);`
  const dcMat = (body: number) =>
    lit(env, {
      color: '#f2922e',
      noise: true,
      fragHead: zones + 'uniform float uBody;',
      frag: dcFrag,
      uniforms: { ...U, uBody: { value: body } },
      rimAmt: 0.6,
      spec: 0.5,
    })
  const m1 = dcMat(1)
  add(new THREE.Mesh(dc.far, m1))
  add(new THREE.Mesh(dc.near, m1))
  const m0 = dcMat(0)
  for (const [x, y, z, a, b] of [
    [-88, 34, -82, 2.1, 0.4],
    [96, -30, -88, 4.0, -0.5],
    [62, 74, -120, 5.4, 0.9],
  ]) {
    const m = add(new THREE.Mesh(dc.far, m0))
    m.position.set(x, y, z)
    m.rotation.set(b, a, b * 0.7)
  }

  // ---- the crowd: some T cells crawl along the arms, the rest drift between fibres ----
  const cols = ['#2f74ff', '#4a63ff', '#6d58ff', '#3a93ff', '#8a5cff', '#2b5df0'],
    crawl: Crawler[] = [],
    drift: Drifter[] = [],
    P = V(0, 0, 0)
  const samples = dc.arms.filter((a) => a.R[0] > 2).map((a) => new THREE.CatmullRomCurve3(a.P))
  for (let k = 0; k < 600 && crawl.length < 21; k++) {
    const c = samples[(r() * samples.length) | 0],
      u = 0.3 + r() * 0.55,
      a = r() * 6.28,
      it = {
        c,
        u,
        a,
        w: (0.01 + r() * 0.012) * (r() < 0.5 ? -1 : 1),
        va: (r() - 0.5) * 0.3,
        s: 3.3 + r() * 0.6,
        col: cols[(r() * 6) | 0],
        p: V(0, 0, 0),
        T: V(0, 1, 0),
        q: new THREE.Quaternion(),
        ph: r() * 6,
      }
    place(it, 0)
    if (it.p.z > BODY.z + 4 && Math.hypot(it.p.x - BODY.x, it.p.y - BODY.y) < 16) continue // keep the body in view
    if (it.p.length() < 13 || crawl.some((x) => x.p.distanceTo(it.p) < 9.5)) continue
    crawl.push(it)
  }
  function place(it: Crawler, t: number) {
    // ride the arm's surface: step outward until the field says we touch
    const u = clamp(it.u + 0.1 * Math.sin(it.w * 10 * t) + 0.02 * Math.sin(t * 0.9 + it.ph), 0.05, 0.98),
      a = it.a + 0.6 * Math.sin(it.va * 1.6 * t),
      c = it.c.getPoint(u),
      T = it.c.getTangent(u),
      N = V(0, 1, 0).cross(T).normalize(),
      B = T.clone().cross(N),
      d = N.multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a))
    let s = 1
    const gap = (x: number) => sample(it.p.copy(c).addScaledVector(d, x)) - it.s * 0.9
    while (s < 12 && gap(s) < 0) s += 0.3
    let lo = s - 0.3,
      hi = s
    for (let k = 0; k < 9; k++) {
      const m = (lo + hi) / 2
      gap(m) < 0 ? (lo = m) : (hi = m)
    }
    gap(hi)
    it.T = T.multiplyScalar(Math.sign(it.w)).addScaledVector(d, -0.25)
  }
  function sample(p: Vector3) {
    return tri(dc.dist, p)
  }
  for (let k = 0; k < 60000 && drift.length < 3900 * quality; k++) {
    P.copy(randomDir(r)).multiplyScalar(192 * Math.cbrt(r()))
    if (P.length() < 14 || dc.dist(P) < 4.6) continue
    if (Math.hypot(P.x - 1, P.y + 9) < 13 && P.z > -12) continue // the focal cell needs room to come in
    if (P.length() < 75 && r() < 0.62) continue
    if (drift.some((x) => x.p0.distanceToSquared(P) < 84) || crawl.some((x) => x.p.distanceTo(P) < 9))
      continue
    drift.push({
      p0: P.clone(),
      p: V(0, 0, 0),
      s: 3.1 + r() * 0.8,
      col: cols[(r() * 6) | 0],
      ph: [r() * 6, r() * 6, r() * 6],
      d: randomDir(r),
      q: new THREE.Quaternion(),
      sp: 0.5 + r() * 0.9,
    })
  }
  const near = drift.filter((d) => d.p0.length() < 62),
    far = drift.filter((d) => d.p0.length() >= 62),
    group = (L: (Crawler | Drifter)[], d: number) =>
      add(
        instanced(
          withSeeds(ico(d), L.length, r),
          tCell(env),
          L.map((x) => ({ p: 'p0' in x ? x.p0 : x.p, s: x.s, c: x.col })),
        ),
      )
  const sets: [(Crawler | Drifter)[], THREE.InstancedMesh][] = [
    [crawl, group(crawl, 26)],
    [near, group(near, 18)],
    [far, group(far, 7)],
  ]

  // ---- the T cell that finds its match ----
  const nT = 320,
    nP = 360,
    pos: number[] = [],
    alt: number[] = [],
    nor: number[] = [],
    nor2: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    A = 3.92,
    cy = -3.0,
    thC = Math.asin(RC / A)
  const prof = (th: number) => {
    const x = A * Math.sin(th),
      y = cy + A * Math.cos(th)
    return [x, th < 1.2 ? smin(y, -GAP / 2, 0.3) : y]
  }
  const dense = (u: number, c: number, w: number) => {
    let a = -3,
      b = 6
    const f = (x: number) => x + w * Math.tanh((x - c) / 0.03) + w * Math.tanh(c / 0.03),
      tot = f(1)
    for (let i = 0; i < 40; i++) {
      const m = (a + b) / 2
      f(m) < u * tot ? (a = m) : (b = m)
    }
    return (a + b) / 2
  }
  for (let i = 0; i <= nT; i++) {
    const th = Math.PI * clamp(dense(i / nT, (thC - 0.01) / Math.PI, 0.22)),
      [x, y] = prof(th),
      [x1, y1] = prof(th + 1e-3),
      [x0, y0] = prof(Math.max(0, th - 1e-3)),
      l = Math.hypot(x1 - x0, y1 - y0)
    for (let j = 0; j <= nP; j++) {
      const ph = 2 * Math.PI * dense(j / nP, 0.5, 0.18),
        c = -Math.sin(ph),
        s = -Math.cos(ph)
      alt.push(x * c, y, x * s)
      nor2.push((-(y1 - y0) / l) * c, (x1 - x0) / l, (-(y1 - y0) / l) * s)
      pos.push(TR * Math.sin(th) * c, -TR + TR * Math.cos(th), TR * Math.sin(th) * s)
      nor.push(Math.sin(th) * c, Math.cos(th), Math.sin(th) * s)
      uv.push(th, ph)
    }
  }
  for (let i = 0; i < nT; i++)
    for (let j = 0; j < nP; j++) {
      const a = i * (nP + 1) + j,
        b = a + nP + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const fg = new THREE.BufferGeometry(),
    at = (k: string, a: number[], n = 3) => fg.setAttribute(k, new THREE.Float32BufferAttribute(a, n))
  at('position', pos)
  at('normal', nor)
  at('aAlt', alt)
  at('aNor2', nor2)
  at('uv', uv, 2)
  fg.setIndex(idx)
  const focal = new THREE.Group()
  scene.add(focal)
  const bodyVert = `p=mix(p,aAlt,uLock); n=normalize(mix(n,aNor2,uLock)); float fr=mix(1.,smoothstep(-.7,-3.2,p.y),uLock); vec3 q=p*.34+vec3(3.,uTime*.35,1.); vec3 g=lumpN(q)*.34; p+=n*lump(q)*.42*fr; n=normalize(n-.42*fr*(g-n*dot(g,n)));`
  const surf = `float mv=vnoise(vO*7.), m2=vnoise(vO*31.), m3=vnoise(vO*140.); N=normalize(N+(mv-.5)*.40+(m2-.5)*.28*smoothstep(30.,6.,uDist)+(m3-.5)*.25*smoothstep(4.,1.,uDist)); base*=.82+.36*mv;`
  const fm: LitOptions = {
    noise: true,
    transparent: true,
    uniforms: U,
    vertHead: 'uniform float uLock; attribute vec3 aAlt,aNor2;' + LUMP,
    vert: bodyVert,
    fragHead: zones + 'uniform float uClear;',
    color: '#2f86ff',
    alpha: 0.96,
    alphaRim: 1,
    alphaPow: 1.6,
  }
  const shellIn = new THREE.Mesh(
      fg,
      lit(env, {
        ...fm,
        side: THREE.BackSide,
        color: '#1f4fd0',
        rimAmt: 0.1,
        spec: 0,
        frag: surf,
      }),
    ),
    skin = new THREE.Mesh(
      fg,
      lit(env, {
        ...fm,
        rimAmt: 0.65,
        spec: 0.55,
        frag: surf + 'base=stain(base,zone(vO.xz,uTime)*exp(min(vO.y,0.)*1.5)*.8);',
      }),
    )
  shellIn.renderOrder = 4
  skin.renderOrder = 9
  skin.material.depthWrite = true
  shellIn.material.depthWrite = false
  const nuc = new THREE.Mesh(
    ico(24),
    lit(env, {
      color: '#5b3fd6',
      noise: true,
      vert: 'p*=1.+.16*(vnoise(p*1.7+2.)-.5);',
      frag: 'float ch=vnoise(vO*5.)*.6+vnoise(vO*13.)*.4; base*=.45+1.*ch;',
      rimAmt: 0.4,
      transparent: true,
      depthWrite: true,
    }),
  )
  nuc.renderOrder = 5
  const inner = new Cords(),
    mt = V(0.35, -1.15, 0.35)
  for (let i = 0; i < 34; i++) {
    const a = r() * 6.28,
      q = 0.5 + r() * 2.0,
      e =
        i < 20
          ? V(Math.cos(a) * q, -0.16, Math.sin(a) * q)
          : V(Math.cos(a) * 3.3, -2.4 - r() * 2.6, Math.sin(a) * 3.3),
      [Q] = resample(
        [
          mt,
          mt
            .clone()
            .lerp(e, 0.5)
            .add(V(Math.cos(a) * 0.35, 0.05, Math.sin(a) * 0.35)),
          e,
        ],
        [1, 1],
        12,
      )
    inner.add(Q, 0.019, 6, '#ffffff')
  }
  const tub = new THREE.Mesh(
    inner.build(),
    cordMat(env, {
      color: '#5fd0f0',
      transparent: true,
      depthWrite: true,
      uniforms: U,
      vertHead: 'uniform float uDeep;',
      vert: 'p-=normal*aRad*(1.-uDeep);',
      fragHead: 'uniform float uDeep;',
      frag: 'alphaMul=uDeep;',
    }),
  )
  tub.renderOrder = 6
  const ves = instanced(
    ico(6),
    lit(env, {
      color: '#ffa63a',
      transparent: true,
      depthWrite: true,
      uniforms: U,
      vertHead: 'uniform float uDeep;',
      vert: 'p*=uDeep;',
      fragHead: 'uniform float uDeep;',
      frag: 'alphaMul=uDeep;',
    }),
    Array.from({ length: 46 }, () => {
      const a = r() * 6.28,
        q = r() * 1.6
      return { p: V(Math.cos(a) * q, -0.35 - r() * 1.1, Math.sin(a) * q), s: 0.05 + r() * 0.07 }
    }),
  )
  ves.renderOrder = 6
  // the luminous interface itself, lying in the cleft
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(RC + 0.1, 128).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { ...env, ...U },
      vertexShader:
        'varying vec2 q; varying float d; void main(){ q=position.xz; vec4 mv=modelViewMatrix*vec4(position,1.); d=-mv.z; gl_Position=projectionMatrix*mv; }',
      fragmentShader: `varying vec2 q; varying float d; uniform float uTime,uDist; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } ${zones}
      void main(){ vec3 c=zone(q,uTime); float r=length(q);
        for(int L=0;L<2;L++){ float s=L==0?5.:8.5; float a=atan(q.y,q.x), rr=r+uTime*(L==0?.10:.07); vec2 g=vec2(rr*s,(a/6.28318+.5)*floor(L==0?46.:88.)); vec2 id=floor(g), f=fract(g)-.5; f+=(vec2(h2(id),h2(id+7.))-.5)*.5; float on=step(.58,h2(id+3.)); float k=exp(-dot(f,f)*(L==0?26.:20.))*on; vec3 cc=r>1.25&&r<1.98?vec3(.45,.95,1.):vec3(1.,.55,.25); c+=uGlow*cc*k*1.5*smoothstep(${(RC + 0.05).toFixed(2)},${(RC - 0.25).toFixed(2)},r); }
        float n=smoothstep(.1,.4,d/uDist); float m=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c/max(m,1e-3),clamp(m,0.,1.)*n); }`,
    }),
  )
  disc.renderOrder = 7
  focal.add(shellIn, nuc, tub, ves, disc, skin)
  focal.position.copy(SC)

  // receptors around the origin, the same ones the molecular scale draws in detail
  const list = receptors().map(({ x, z, top }) => ({
    p: V(x, (top ? 3.4 : -4.2) + ((x * 7.1) % 1), z).multiplyScalar(0.001),
    r: 0.0034,
    c: top ? rgb('#ffb04a') : rgb('#4a9bff'),
    g: 0.7,
  }))
  const rec = add(
    dots(env, list, { peel: [0.3, 0.2], vertHead: 'uniform float uRec;', vert: 'r*=uRec;', uniforms: U }),
  )

  const M = new THREE.Matrix4(),
    S = V(1, 1, 1),
    from = V(7.5, -13, 6),
    D = V(0, 0, 0)
  /** t is the story clock, time the ambient one, H the height of the frame in metres */
  const update = (t: number, time: number, H: number) => {
    const um = H * 1e6,
      show = um < 700
    sets.forEach(([, m]) => {
      m.visible = show && um > 0.6
    })
    focal.visible = um < 900
    U.uLock.value = smooth(LOCK.arrive, LOCK.flat + 0.15, t)
    U.uGlow.value =
      smooth(LOCK.arrive + 0.35, LOCK.flat + 0.75, t) * (0.92 + 0.12 * Math.sin((t - LOCK.flat) * 3.4))
    U.uGlow.value *= 0.3 + 0.7 * smooth(Math.log(1.6), Math.log(6.5), Math.log(um))
    U.uDeep.value = U.uLock.value * smooth(Math.log(3.6), Math.log(6.6), Math.log(um))
    U.uPulse.value = 0.8 + 0.2 * Math.sin((t - LOCK.flat) * 3.4 + 1)
    U.uClear.value = smooth(LOCK.arrive + 0.3, LOCK.flat + 0.6, t)
    U.uRec.value = smooth(Math.log(3), Math.log(0.9), Math.log(um))
    rec.visible = U.uRec.value > 0
    const cl = U.uClear.value
    skin.material.uniforms.uAlpha.value = 0.97 - 0.72 * cl
    shellIn.material.uniforms.uAlpha.value = 0.3
    shellIn.material.uniforms.uAlphaRim.value = 0.6
    const wide = smooth(Math.log(1.2), Math.log(9), Math.log(um))
    m1.uniforms.uRimAmt.value = 0.1 + 0.5 * wide
    skin.material.uniforms.uRimAmt.value = 0.2 + 0.45 * wide
    // approach along a curve, brake, touch, settle
    const u = smooth(4.4, LOCK.arrive + 0.1, t) ** 0.8,
      k = 1 - u
    focal.position
      .copy(SC)
      .addScaledVector(from, k)
      .add(D.set(-3.5 * Math.sin(k * 3), 0, 2 * Math.sin(k * 5) * k))
    nuc.position.set(0, -3.7 - 0.45 * U.uLock.value, -0.35 * U.uLock.value)
    nuc.scale.setScalar(2.55 - 0.1 * U.uLock.value)
    if (!show) return
    for (const it of crawl) {
      place(it, time)
      it.q.copy(alignY(it.T))
    }
    for (const it of drift) {
      const w = it.sp
      it.p.copy(it.p0)
      D.set(
        Math.cos(time * w * 0.6 + it.ph[0]),
        Math.cos(time * w * 0.5 + it.ph[1]),
        Math.cos(time * w * 0.45 + it.ph[2]),
      )
      it.p.x += 1.7 * Math.sin(time * w * 0.6 + it.ph[0])
      it.p.y += 1.7 * Math.sin(time * w * 0.5 + it.ph[1])
      it.p.z += 1.7 * Math.sin(time * w * 0.45 + it.ph[2])
      it.q.copy(alignY(D.multiplyScalar(0.35).add(it.d)))
    }
    sets.forEach(([L, m]) => {
      L.forEach((it, i) => m.setMatrixAt(i, M.compose(it.p, it.q, S.setScalar(it.s))))
      m.instanceMatrix.needsUpdate = true
    })
  }
  return { update }
}
function tri(d: Dendritic['dist'], p: Vector3) {
  // trilinear read of the coarse field, so riders glide instead of stepping
  const h = 0.6,
    o = [-60, -26, -54],
    q = V(0, 0, 0),
    a = [p.x, p.y, p.z].map((x, i) => (x - o[i]) / h),
    b = a.map(Math.floor),
    f = a.map((x, i) => x - b[i])
  let s = 0
  for (let n = 0; n < 8; n++) {
    const c = [n & 1, (n >> 1) & 1, n >> 2]
    q.fromArray(b.map((x, i) => o[i] + (x + c[i]) * h))
    s += d(q) * c.reduce((w, x, i) => w * (x ? f[i] : 1 - f[i]), 1)
  }
  return s
}
