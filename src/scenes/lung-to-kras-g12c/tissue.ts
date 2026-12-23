// Scale 2. Units: micrometres. A cut face through the tumour.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import type { Stage } from '../../engine/zoom'
import {
  type Instance,
  smoothNormals,
  V,
  rng,
  noise,
  Tubes,
  resample,
  instanced,
  randomQuat,
  randomDir,
  alignY,
  surfaceNets,
  smin,
} from '../../engine/geometry'
import { bio, makeEnv, type BioOptions, type Env } from '../../engine/materials'

// The nucleus is ray-traced inside each cell's shader, so thousands of cells
// look translucent while still drawing as cheap opaque instances.
export interface CellOptions extends BioOptions {
  /** how uneven the outline is */
  lumpy?: number
  /** how strongly the nucleus shows through */
  nucleus?: number
}
export const cellMaterial = (env: Env, o: CellOptions = {}) =>
  bio(env, {
    noise: true,
    spec: 0.22,
    shade: [0.74, 0.5, 0.56],
    rim: '#fff1d8',
    rimAmt: 0.55,
    vert: `vec3 q=p*1.7+seed*40.; float a=vnoise(q)-.5, b=vnoise(q*2.3)-.5; p*=1.+a*${(o.lumpy ?? 0.42).toFixed(2)}+b*.13; n=normalize(n-(vec3(vnoise(q+vec3(.3,0,0)),vnoise(q+vec3(0,.3,0)),vnoise(q+vec3(0,0,.3)))-vnoise(q))*1.1);`,
    frag: `vec3 rd=normalize(vO-vLV); vec3 nc=(vec3(fract(vSeed*7.3),fract(vSeed*13.7),fract(vSeed*23.1))-.5)*.34;
    float nr=.46+.12*fract(vSeed*31.); vec3 oc=vO-nc; float bb=dot(oc,rd), hh=bb*bb-dot(oc,oc)+nr*nr;
    float edge=smoothstep(0.,.075,hh); vec3 hp=vO+rd*(-bb-sqrt(max(hh,0.))); float ch=vnoise(hp*9.+vSeed*20.);
    vec3 nuc=mix(vec3(.24,.07,.33),vec3(.52,.20,.55),ch); float nl=smoothstep(.16,.10,length(hp-nc-vec3(.1,.12,.2)*nr*2.));
    nuc=mix(nuc,vec3(.16,.02,.2),nl*.6);
    float cyt=vnoise(vO*7.+vSeed*9.); base*=.9+.2*cyt; base=mix(base,nuc,edge*${(o.nucleus ?? 0.8).toFixed(2)});`,
    ...o,
  })

export const FOCUS_R = 9
type Cell = Instance & { s: Vector3 }
export interface Tissue extends Stage {
  /** cells next to the focal one, drawn again at the next scale */
  neighbours: { cancer: Cell[]; immune: Cell[] }
}
interface Vessel {
  curve: THREE.CatmullRomCurve3
  rad: number
  n: number
}
interface RedCell extends Instance {
  v: Vessel
  L: number
  u: number
  an: number
  q0: number
  sp: number
  rot: THREE.Quaternion
}

export function buildTissue(): Tissue {
  const env = makeEnv('#f7e2d3', [1.12, 1.75]),
    scene = new THREE.Scene(),
    r = rng(21)
  // tortuous tumour vessels
  const vessels: Vessel[] = []
  const vessel = (pts: Vector3[], rad: number, wob = 14) => {
    const fine: Vector3[] = []
    const base = new THREE.CatmullRomCurve3(pts)
    const n = Math.ceil(base.getLength() / 34)
    for (let i = 0; i <= n; i++) {
      const p = base.getPoint(i / n)
      fine.push(
        p.add(
          V(
            noise(p.x * 0.02, p.y * 0.02, 3) * wob * 2,
            noise(p.x * 0.02, p.y * 0.02, 9) * wob * 2,
            noise(p.x * 0.02, 5, p.y * 0.02) * wob,
          ),
        ),
      )
    }
    vessels.push({ curve: new THREE.CatmullRomCurve3(fine), rad, n })
    return vessels.at(-1)!.curve
  }
  const a = vessel(
    [
      V(-700, 190, -14),
      V(-430, 150, -10),
      V(-220, 88, 6),
      V(-90, 92, 4),
      V(60, 66, 0),
      V(190, 104, 4),
      V(430, 190, -20),
      V(700, 150, -20),
    ],
    23,
  )
  const b = vessel(
    [
      V(-700, -120, -20),
      V(-420, -170, -20),
      V(-190, -92, 0),
      V(-20, -104, 4),
      V(130, -62, 2),
      V(260, -110, -4),
      V(430, -90, -20),
      V(700, -160, -20),
    ],
    17,
  )
  vessel([a.getPoint(0.53), V(110, 20, 8), V(150, -20, 6), b.getPoint(0.62)], 9, 8)
  vessel([a.getPoint(0.4), V(-120, 30, 8), V(-150, -40, 6), b.getPoint(0.3)], 8, 10)
  vessel([a.getPoint(0.64), V(230, 40, 0), V(300, -20, -8), V(430, -10, -20), V(700, 40, -20)], 10, 10)
  vessel([a.getPoint(0.34), V(-230, 20, 2), V(-320, -20, -5), V(-430, 10, -10), V(-700, -10, -20)], 9, 10)
  vessel([a.getPoint(0.47), V(-30, 150, -2), V(20, 230, -10), V(10, 420, -20)], 10, 10)
  vessel([b.getPoint(0.45), V(10, -170, 0), V(-30, -240, -10), V(-20, -420, -20)], 9, 10)
  const samples = vessels.flatMap((v) => v.curve.getPoints(160).map((p) => ({ p, r: v.rad })))
  const { geometry: wg, distance } = vesselNetwork(vessels)
  const endo = `vec2 w=worley(vO*vec3(.055,.085,.085)+vnoise(vO*.05)); float e=smoothstep(.09,.0,w.y-w.x); base=mix(base,vec3(.62,.07,.12),e*.6); base=mix(base,vec3(.45,.1,.3),smoothstep(.2,.12,w.x)*.55);`
  scene.add(
    new THREE.Mesh(
      wg,
      bio(env, { color: '#d93a3f', side: THREE.BackSide, rimAmt: 0, shade: [0.7, 0.4, 0.5] }),
    ),
  )
  const front = new THREE.Mesh(
    wg,
    bio(env, {
      color: '#fa7466',
      noise: true,
      frag: endo + 'alphaMul=1.+e*.8;',
      transparent: true,
      alpha: 0.26,
      alphaRim: 0.95,
      alphaPow: 1.5,
      spec: 0.6,
      rim: '#ffdccb',
      rimAmt: 0.5,
    }),
  )
  front.renderOrder = 3
  scene.add(front)

  // red cells, animated along the vessels
  const rbcPts = []
  for (let i = 0; i <= 12; i++) {
    const x = i / 12
    rbcPts.push(new THREE.Vector2(x * 3.7, (0.42 + 1.15 * x * x) * Math.sqrt(Math.max(0, 1 - x * x)) * 1.25))
  }
  const prof = [...rbcPts.map((p) => new THREE.Vector2(p.x, -p.y)), ...rbcPts.slice(0, -1).reverse()]
  const rbcGeo = new THREE.LatheGeometry(prof, 18)
  const rbc: RedCell[] = []
  vessels.forEach((v) => {
    const L = v.curve.getLength(),
      n = Math.floor((L / 34) * (v.rad / 8) ** 1.7)
    v.curve.arcLengthDivisions = 120
    for (let i = 0; i < n; i++) {
      const an = r() * 6.28,
        q = Math.sqrt(r()) * Math.max(0, v.rad * 0.8 - 4)
      rbc.push({
        v,
        L,
        u: r(),
        an,
        q0: q,
        sp: 10 + 14 * (1 - q / v.rad),
        rot: randomQuat(r),
        s: 1,
        c: r() < 0.5 ? '#e2302f' : '#ec4a3d',
        p: V(0, 0, 0),
      })
    }
  })
  const rbcMesh = instanced(
    rbcGeo,
    bio(env, { spec: 0.4, side: THREE.DoubleSide, shade: [0.7, 0.4, 0.45], rimAmt: 0.2, rim: '#ffb9a0' }),
    rbc,
  )
  scene.add(rbcMesh)

  // cells fill everything else
  const near: Cell[] = [],
    far: Cell[] = [],
    outer: Cell[] = [],
    immune: Cell[] = [],
    stroma: Cell[] = []
  const step = 15.5,
    warm = ['#f6a04a', '#f3903f', '#f8b45c', '#f58d55', '#f7c06f', '#f2a35f'],
    cool = ['#4fa7e2', '#3b94d8', '#6ab9ea'],
    P = V(0, 0, 0)
  for (let k = 0; k < 6; k++)
    for (let y = -390; y <= 390; y += step * 0.87)
      for (let x = -680; x <= 680; x += step) {
        const row = Math.round((y + 390) / (step * 0.87))
        P.set(x + (row % 2) * step * 0.5 + (k % 2) * step * 0.5 + (r() - 0.5) * 6, y + (r() - 0.5) * 6, 0)
        const e = (P.x / 400) ** 2 + (P.y / 262) ** 2,
          edge = Math.abs(P.x) > 330 || Math.abs(P.y) > 200
        if (edge && k > 2) continue
        const relief = noise(P.x * 0.011, P.y * 0.011, 7) * 46 - 10 + 30 * Math.min(1, e)
        P.z = relief - k * step * 0.86 + (r() - 0.5) * 5
        // shallow clearing so nothing blocks the focal cell when the camera arrives
        const df = Math.hypot(P.x, P.y)
        if (df < 90) P.z = Math.min(P.z, -k * 13 - 3 + Math.max(0, df - 18) * 0.22)
        if (Math.hypot(P.x, P.y, P.z * 0.8) < FOCUS_R * 1.8) continue
        let hit = false
        for (const s of samples) {
          const dx = P.x - s.p.x,
            dy = P.y - s.p.y,
            dz = P.z - s.p.z,
            R = s.r * 1.22 + 7.5
          if (dx * dx + dy * dy + (dz > 0 ? dz * dz * 0.3 : dz * dz) < R * R) {
            hit = true
            break
          }
        }
        if (hit || distance(P) < 11.5) continue
        const q = r()
        const it = {
          p: P.clone(),
          q: randomQuat(r),
          s: V(1, 0.86 + r() * 0.3, 1).multiplyScalar(8.3 + r() * 2.2),
          c: warm[(r() * warm.length) | 0],
        }
        if (q < 0.06) {
          it.c = cool[(r() * 3) | 0]
          it.s.multiplyScalar(0.66)
          immune.push(it)
        } else if (q < 0.085 && df > 60 && distance(P) > 19.9)
          stroma.push({
            ...it,
            c: r() < 0.5 ? '#4fb795' : '#74c9ab',
            s: V(4.6, 19 + r() * 8, 3.6),
            q: alignY(V(r() - 0.3, r() - 0.5, (r() - 0.5) * 0.3)),
          })
        else (edge ? outer : k < 2 ? near : far).push(it)
      }
  const hi = new THREE.IcosahedronGeometry(1, 3),
    lo = new THREE.IcosahedronGeometry(1, 2)
  smoothNormals(hi)
  smoothNormals(lo)
  const mat = cellMaterial(env)
  const core = (c: Cell) => Math.hypot(c.p.x, c.p.y) < 125,
    fine = smoothNormals(new THREE.IcosahedronGeometry(1, 8)),
    mid = smoothNormals(new THREE.IcosahedronGeometry(1, 5))
  scene.add(
    instanced(fine, mat, near.filter(core)),
    instanced(
      mid,
      mat,
      near.filter((c) => !core(c)),
    ),
    instanced(mid, mat, far.filter(core)),
    instanced(
      hi,
      mat,
      far.filter((c) => !core(c)),
    ),
    instanced(smoothNormals(new THREE.IcosahedronGeometry(1, 2)), mat, outer),
    instanced(mid, cellMaterial(env, { nucleus: 0.55, lumpy: 0.2 }), immune),
    instanced(
      smoothNormals(new THREE.IcosahedronGeometry(1, 8)),
      cellMaterial(env, { nucleus: 0.6, lumpy: 0.12 }),
      stroma,
    ),
  )
  // deep tissue behind the cells, so gaps read as shadow and never as empty paper
  const deep = new THREE.Mesh(
    new THREE.PlaneGeometry(2200, 1300),
    bio(env, {
      color: '#b9503c',
      noise: true,
      frag: 'base*=.8+.4*vnoise(vO*.07);',
      spec: 0,
      rimAmt: 0,
      fogAmt: 0.35,
    }),
  )
  deep.position.z = -58
  scene.add(deep)
  // the cell the camera falls into
  const focus = instanced(
    new THREE.IcosahedronGeometry(1, 10),
    cellMaterial(env, { color: '#ffb52e', lumpy: 0.12 }),
    [{ p: V(0, 0, 0), s: FOCUS_R * 0.86 }],
  )
  scene.add(focus)

  // collagen
  const ecm = new Tubes()
  for (let i = 0; i < 120; i++) {
    let p = V((r() - 0.5) * 760, (r() - 0.5) * 480, 8 + r() * 14),
      d = V(r() - 0.5, (r() - 0.5) * 0.7, 0).normalize()
    if (Math.hypot(p.x, p.y) < 130) continue
    const pts = [p]
    for (let k = 0; k < 6; k++) {
      d.add(randomDir(r).multiplyScalar(0.35)).normalize()
      p = p.clone().addScaledVector(d, 17)
      p.z = noise(p.x * 0.011, p.y * 0.011, 7) * 46 + 6 + r() * 3
      pts.push(p)
    }
    if (pts.some((x) => Math.hypot(x.x, x.y) < 48)) continue
    const [Q, R] = resample(pts, [0.35, 0.8, 0.8, 0.35], 5)
    ecm.add(Q, R, 5, '#fff1d6')
  }
  scene.add(new THREE.Mesh(ecm.build(), bio(env, { vertexColors: true, shade: [0.8, 0.66, 0.7] })))

  const m = new THREE.Matrix4(),
    one = V(1, 1, 1),
    T = V(0, 0, 0),
    up = V(0, 0, 1),
    B = V(0, 0, 0),
    N = V(0, 0, 0)
  const flow = (t: number) => {
    rbc.forEach((c, i) => {
      const u = (c.u + (t * c.sp) / c.L) % 1
      c.v.curve.getPoint(u, c.p)
      c.v.curve.getTangent(u, T)
      N.crossVectors(T, up).normalize()
      B.crossVectors(T, N)
      c.p.addScaledVector(N, Math.cos(c.an) * c.q0).addScaledVector(B, Math.sin(c.an) * c.q0)
      rbcMesh.setMatrixAt(i, m.compose(c.p, c.rot, one))
    })
    rbcMesh.instanceMatrix.needsUpdate = true
  }
  flow(0)
  const by = (c: Cell) => Math.hypot(c.p.x, c.p.y) < 62 && c.p.z > -58
  return {
    neighbours: { cancer: [...near, ...far].filter(by), immune: immune.filter(by) },
    scene,
    env,
    home: { H: 300, c: V(14, 6, 0), yaw: 0.2, pitch: 0.1 },
    meters: 1e-6,
    anchor: V(0, 0, 0),
    bg: ['#ffffff', '#fbeadf'],
    aperture: 0.009,
    focus: 0.07,
    ao: 0.95,
    ink: 0.4,
    labels: [
      { text: 'Tumor blood vessel', p: a.getPoint(0.4).add(V(0, -6, 18)), d: [-90, 80] },
      { text: 'Cancer cells', p: V(52, 28, 20), d: [110, -50] },
      {
        text: 'Immune cell',
        p: immune
          .filter((c) => c.p.x > 25 && c.p.x < 125 && Math.abs(c.p.y) < 55)
          .sort((p, q) => q.p.z - p.p.z)[0].p,
        d: [96, 60],
      },
    ],
    update: flow,
  }
}

// Union of all vessels as one smooth skin, so branches open into each other
function vesselNetwork(vessels: Vessel[]) {
  const h = 3.3,
    o = [-715, -430, -66],
    n = [434, 262, 40]
  const total = new Float32Array(n[0] * n[1] * n[2]).fill(20)
  vessels.forEach((v) => {
    const f = new Map<number, number>(),
      P = v.curve.getPoints(v.n * 7)
    P.forEach((p, q) => {
      const rad = v.rad * (1 + noise(q * 0.13, v.rad, 0) * 0.35),
        R = rad + 15
      const lo = [p.x, p.y, p.z].map((x, a) => Math.max(0, Math.ceil((x - R - o[a]) / h))),
        hi = [p.x, p.y, p.z].map((x, a) => Math.min(n[a] - 1, Math.floor((x + R - o[a]) / h)))
      for (let k = lo[2]; k <= hi[2]; k++)
        for (let j = lo[1]; j <= hi[1]; j++)
          for (let i = lo[0]; i <= hi[0]; i++) {
            const d = Math.hypot(o[0] + i * h - p.x, o[1] + j * h - p.y, o[2] + k * h - p.z) - rad,
              id = i + n[0] * (j + n[1] * k),
              w = f.get(id)
            if (w === undefined || d < w) f.set(id, d)
          }
    })
    f.forEach((d, id) => {
      total[id] = smin(total[id], d, 9)
    })
  })
  const distance = (p: Vector3) => {
    const [i, j, k] = [p.x, p.y, p.z].map((x, a) => Math.round((x - o[a]) / h))
    return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2]
      ? 20
      : total[i + n[0] * (j + n[1] * k)]
  }
  return { geometry: surfaceNets(total, n, o, h), distance }
}
