// The lymph node: capsule, vessels, B-cell follicles, T-cell zone, reticular scaffold.
// Units: micrometres, with the future point of contact at the origin.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import type { Env } from '../../engine/materials'
import type { Dendritic } from './synapse'
import {
  type Instance,
  V,
  rng,
  noise,
  smooth,
  resample,
  randomDir,
  randomQuat,
  instanced,
  growTree,
} from '../../engine/geometry'
import {
  lit,
  dots,
  halos,
  rgb,
  Cords,
  cordMat,
  fade,
  type Dot,
  type Halo,
  type LitOptions,
  type Rgb,
} from '../../engine/crowds'

export const CENTRE = V(500, -1500, -150)
const AX = V(5500, 3150, 2700),
  HIL = V(0.2, -0.88, 0.42).normalize()
// distance from the centre to the capsule along a unit direction
export function shell(d: Vector3) {
  const base = 1 / Math.hypot(d.x / AX.x, d.y / AX.y, d.z / AX.z),
    a = Math.acos(Math.min(1, Math.max(-1, d.x * HIL.x + d.y * HIL.y + d.z * HIL.z)))
  return (
    base *
    (1 - 0.5 * Math.exp(-((a / 0.52) ** 2))) *
    (1 + 0.05 * noise(d.x * 1.7, d.y * 1.7, d.z * 1.7) + 0.016 * noise(d.x * 5, d.y * 5, d.z * 5))
  )
}
const T = V(0, 0, 0)
export const under = (p: Vector3) => {
  const r = T.copy(p).sub(CENTRE).length()
  return (shell(T.divideScalar(r)) - r) * 0.88
}
const onShell = (d: Vector3, lift = 0) => {
  const u = d.clone().normalize()
  return u.multiplyScalar(shell(u) + lift).add(CENTRE)
}

/** a junction of the reticular scaffold: its grid cell and how many fibres meet there */
type Knot = Vector3 & { g: number[]; k: number }

export function buildNode(env: Env, scene: THREE.Scene, dc: Dendritic, quality: number) {
  const r = rng(71)
  const mesh = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M, order = 0) => {
    const x = new THREE.Mesh(g, m)
    x.renderOrder = order
    x.frustumCulled = false
    scene.add(x)
    return x
  }

  // ---- capsule: a thin fibrous skin that parts along its fibres as we pass through ----
  const cg = new THREE.IcosahedronGeometry(1, 110),
    cp = cg.attributes.position,
    v = V(0, 0, 0)
  for (let i = 0; i < cp.count; i++) {
    v.fromBufferAttribute(cp, i).normalize()
    v.multiplyScalar(shell(v))
    cp.setXYZ(i, v.x, v.y, v.z)
  }
  {
    // normals from the analytic surface, so facets never show
    const n = cg.attributes.normal,
      a = V(0, 0, 0),
      b = V(0, 0, 0),
      t1 = V(0, 0, 0),
      t2 = V(0, 0, 0),
      d = V(0, 0, 0)
    for (let i = 0; i < cp.count; i++) {
      d.fromBufferAttribute(cp, i).normalize()
      t1.set(d.y, -d.x, 0)
      if (t1.lengthSq() < 0.01) t1.set(0, d.z, -d.y)
      t1.normalize()
      t2.crossVectors(d, t1)
      const at = (o: Vector3, s: number, out: Vector3) => {
        out.copy(d).addScaledVector(o, s).normalize()
        return out.multiplyScalar(shell(out))
      }
      const p0 = at(t1, 0.004, a)
          .clone()
          .sub(at(t1, -0.004, b)),
        p1 = at(t2, 0.004, a)
          .clone()
          .sub(at(t2, -0.004, b))
      p0.cross(p1).normalize()
      if (p0.dot(d) < 0) p0.negate()
      n.setXYZ(i, p0.x, p0.y, p0.z)
    }
  }
  const fibre = `vec3 w=vO*.0011+.5*vec3(vnoise(vO*.0013),vnoise(vO*.0013+7.),vnoise(vO*.0013+19.));
    float f1=vnoise(vec3(w.x*2.6+w.y*1.5,(w.y-w.x*.6)*22.,w.z*22.)), f2=vnoise(vec3((w.x+w.z*.5)*20.,w.y*3.,(w.z-w.x*.5)*20.)+31.);
    float fi=smoothstep(.45,.8,f1)*.6+smoothstep(.5,.85,f2)*.5; float fine=vnoise(vO*.045);
    float kk=-vP.z/uDist; float open=smoothstep(.40,.72,kk+(fi-.45)*.16+(fine-.5)*.05);
    N=normalize(N+(f1-.5)*.10+(f2-.5)*.08);`
  const cap = { noise: true, transparent: true, fogAmt: 0 }
  const back = mesh(
    cg,
    lit(env, {
      ...cap,
      color: '#7a6ab8',
      side: THREE.BackSide,
      alpha: 0.05,
      alphaRim: 0.5,
      alphaPow: 1.8,
      rimAmt: 0.2,
      spec: 0,
      frag: fibre + 'alphaMul=.5+fi;',
    }),
    1,
  )
  const front = mesh(
    cg,
    lit(env, {
      ...cap,
      color: '#b9b4ee',
      alpha: 0.07,
      alphaRim: 0.85,
      alphaPow: 2.0,
      rimAmt: 0.5,
      spec: 0.55,
      frag:
        fibre +
        'base=mix(base,vec3(1.,.86,.70),fi*.55); alphaMul=(.36+.95*fi)*open; glow+=vec3(1.,.8,.6)*(1.-open)*open*.5;',
    }),
    12,
  )
  for (const m of [back, front]) {
    m.position.copy(CENTRE)
    m.material.depthWrite = false
    m.material.uniforms.uNear = { value: new THREE.Vector2(0.05, 0.1) }
  }

  // ---- follicles sit in a row just under the capsule ----
  const fol: { c: Vector3; R: number; up: Vector3 }[] = []
  for (let k = 0; k < 9000 && fol.length < 120; k++) {
    const d = randomDir(r)
    if (d.y < -0.5) continue
    const R = 215 + 210 * r() ** 1.6,
      c = onShell(d, -(R * 0.86 + 110))
    if (Math.hypot(c.x * 0.8, c.y - 1000, c.z) < 420 && c.z > 200) continue
    if (c.y < 640 && Math.abs(c.x) < 1300 && Math.abs(c.z) < 1100) continue
    if (fol.every((f) => f.c.distanceTo(c) > (f.R + R) * 1.12)) fol.push({ c, R, up: d.clone() })
  }
  const inFol = (p: Vector3, m = 1) => fol.some((f) => f.c.distanceToSquared(p) < (f.R * m) ** 2)
  const cells: Dot[] = [],
    light: Halo[] = []
  const mantle = ['#0d6c8f', '#1183a0', '#0b5a86', '#1a94a6'].map((h) => rgb(h)),
    germ = ['#35e6dc', '#21c9d6', '#6ff5e4', '#19b3c9'].map((h) => rgb(h))
  for (const f of fol) {
    const lat = Math.hypot(f.c.x, f.c.y - 700),
      near = lat < 2300 && f.c.z > -1500,
      n = (near ? 21000 : 5200) * quality,
      rad = near ? 4.4 : 7.5,
      g = f.R * 0.62
    light.push(
      { p: f.c.clone(), r: f.R * 1.7, c: '#8fd8e4', a: 0.2 },
      { p: f.c.clone().addScaledVector(f.up, g * 0.3), r: g * 1.15, c: '#d8fff6', a: 0.25 },
    )
    for (let i = 0; i < n; i++) {
      const d = randomDir(r),
        q = r() < 0.5 ? Math.cbrt(r()) * g : g + (f.R - g) * r() ** 0.8
      const wob = 1 + 0.07 * noise(d.x * 2 + f.R, d.y * 2, d.z * 2),
        p = d.clone().multiplyScalar(q * wob)
      if (p.z > g * (0.16 + 0.1 * noise(p.x * 0.012, p.y * 0.012, f.R))) continue // sliced open toward the viewer: bright centre, darker mantle
      p.addScaledVector(f.up, -0.2 * p.dot(f.up)).add(f.c)
      if (q > g) {
        cells.push({ p, r: rad * (0.8 + r() * 0.3), c: mantle[(r() * 4) | 0], g: 0.02 })
      } else {
        const zone = smooth(-0.35, 0.35, d.dot(f.up) * (q / g))
        cells.push({
          p,
          r: rad * (1 + 0.25 * (1 - zone)),
          c: fade(germ[(r() * 4) | 0], 0.95 - 0.35 * zone),
          g: 0.1 * zone,
        })
      }
    }
  }

  // ---- T-cell zone and medulla ----
  const blue = ['#2f6bff', '#3f86ff', '#5a5cff', '#7a55f5', '#2a57d8', '#8d66ff'].map((h) => rgb(h)),
    med = ['#7d3f7c', '#a4546c', '#c07a55', '#5d3b84'].map((h) => rgb(h)),
    pick = (a: Rgb[]) => a[(r() * a.length) | 0]
  const p = V(0, 0, 0)
  for (let i = 0; i < 560000; i += 1 / quality) {
    if (i < 330000) p.set((r() - 0.5) * 5000, -1000 + r() * 2150, -1500 + r() * 2300)
    else if (i < 400000) p.copy(randomDir(r)).multiplyScalar(150 + 560 * r() ** 0.8)
    else {
      p.copy(randomDir(r))
      const s = shell(p)
      p.multiplyScalar(s * Math.cbrt(r()) * 0.985).add(CENTRE)
      if (Math.abs(p.x) < 2500 && p.y > -1000 && Math.abs(p.z) < 1500) continue
    }
    const reach = p.length()
    if (reach < 178 || (i < 400000 && r() > 0.6 + 0.4 * smooth(190, 560, reach))) continue
    const u = under(p)
    if (u < 26) continue
    const wide = i >= 400000,
      para =
        smooth(520, 800, u) *
        smooth(-2300, -1300, p.y + 0.12 * Math.abs(p.x) + 300 * noise(p.x * 0.001, p.z * 0.001, 4))
    if (u < 620 && inFol(p, 1.05)) continue
    if (u < 560 && r() > (wide ? 0.5 : 0.42)) continue // the cortex between follicles is looser
    const cave =
      noise(p.x * 0.0052, p.y * 0.0052, p.z * 0.0052) + 0.5 * noise(p.x * 0.014, p.y * 0.014, p.z * 0.014)
    if (!wide && r() < 0.62 + 1.7 * cave) continue
    const c = r() < para ? pick(blue) : u < 560 ? fade(pick(blue), 0.6) : pick(med)
    const far = Math.hypot(p.x, p.y, p.z),
      vivid = wide
        ? 0.75
        : far < 700 && r() > smooth(190, 700, far)
          ? 0.7 + 0.35 * r()
          : (0.34 +
              0.5 * smooth(900, 2000, Math.hypot(p.x, p.y)) +
              0.85 * Math.exp(-((Math.hypot(p.x, p.y * 1.15) / 720) ** 2))) *
            (1 - 0.9 * Math.max(0, cave)) *
            (0.28 + 1.05 * r() ** 2.2)
    cells.push({
      p: p.clone(),
      r: (wide ? 8 : 4.1) * (0.8 + r() * 0.35),
      c: fade(c, Math.min(1, 0.3 + 0.7 * vivid)),
      g: 0.03,
    })
  }
  scene.add(dots(env, cells, { peel: [0.52, 0.3], wander: 2 }))
  light.push(
    { p: V(300, -500, -500), r: 2300, c: '#aab8ff', a: 0.16 },
    { p: V(-1500, -900, -300), r: 1700, c: '#c3baff', a: 0.12 },
    { p: V(2300, -900, -300), r: 1800, c: '#c3baff', a: 0.12 },
  )

  // ---- reticular scaffold, coarse here and fine around the dendritic cell ----
  const web = (
    keep: (p: Vector3) => boolean,
    gap: number,
    box: [number, number][],
    rad: number,
    seg: number,
    sub: number,
    seed: number,
    free: (way: Vector3[]) => boolean = () => true,
  ) => {
    const R = rng(seed),
      G = new Map<string, Knot>(),
      pts: Knot[] = [],
      key = (a: number, b: number, c: number) => a + ',' + b + ',' + c,
      out = new Cords(),
      n = box.map(([a, b]) => Math.ceil((b - a) / gap))
    for (let a = 0; a < n[0]; a++)
      for (let b = 0; b < n[1]; b++)
        for (let c = 0; c < n[2]; c++) {
          const q: Knot = Object.assign(
            V(
              box[0][0] + (a + 0.1 + R() * 0.8) * gap,
              box[1][0] + (b + 0.1 + R() * 0.8) * gap,
              box[2][0] + (c + 0.1 + R() * 0.8) * gap,
            ),
            { g: [a, b, c], k: 0 },
          )
          if (!keep(q)) continue
          G.set(key(a, b, c), q)
          pts.push(q)
        }
    let edges: [Knot, Knot, Vector3[]][] = []
    for (const q of pts) {
      const nb: Knot[] = []
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (let k = -1; k <= 1; k++) {
            const o = G.get(key(q.g[0] + i, q.g[1] + j, q.g[2] + k))
            if (o && o !== q && i * 9 + j * 3 + k > 0) nb.push(o)
          }
      nb.sort((a, b) => a.distanceToSquared(q) - b.distanceToSquared(q))
      for (const o of nb.slice(0, R() < 0.85 ? 2 : 1)) {
        const L = q.distanceTo(o),
          j = randomDir(R).multiplyScalar(L * 0.24),
          way = [q, q.clone().lerp(o, 0.33).add(j), q.clone().lerp(o, 0.67).addScaledVector(j, 0.6), o]
        if (free(way)) edges.push([q, o, way])
      }
    }
    for (let k = 0; k < 12; k++) {
      pts.forEach((q) => {
        q.k = 0
      })
      edges.forEach(([a, b]) => {
        a.k++
        b.k++
      })
      edges = edges.filter(([a, b]) => a.k > 1 && b.k > 1)
    }
    {
      for (const [, , way] of edges) {
        const w = rad * (0.5 + 1.0 * R() ** 2),
          [P, Q] = resample(way, [w * 1.45, w * 0.8, w * 0.7, w * 0.8, w * 1.45], sub)
        out.add(P, Q, seg, '#ffffff')
      }
    }
    return out.build()
  }
  const frc = (o: LitOptions) =>
    cordMat(env, {
      color: '#e9bd84',
      rimAmt: 0.45,
      ...o,
    })
  mesh(
    web(
      (q: Vector3) =>
        q.length() > 24 &&
        under(q) > 560 &&
        !inFol(q, 1.1) &&
        (q.x / 1850) ** 2 + ((q.y - 60) / 960) ** 2 + ((q.z + 200) / 900) ** 2 <
          1 + 0.35 * noise(q.x * 0.002, q.y * 0.002, q.z * 0.002),
      128,
      [
        [-2100, 2100],
        [-1000, 1100],
        [-1150, 700],
      ],
      1.9,
      6,
      5,
      5,
    ),
    frc({
      peel: [0.74, 0.18],
      vertHead: 'varying float vL;',
      vert: 'vL=length(p.xy)/900.; p-=normal*aRad*(1.-smoothstep(170.,520.,uDist)*(.45+.55*smoothstep(500.,1500.,uDist))); p-=normal*aRad*smoothstep(4300.,7800.,uDist);',
      fragHead: 'varying float vL;',
      frag: 'base*=.35+.8*exp(-vL*vL);',
    }),
  )
  mesh(
    web(
      (q: Vector3) =>
        q.length() < 175 &&
        Math.hypot(q.x, q.y, q.z) > 17 &&
        !(q.z > 4 && Math.hypot(q.x - q.z * 0.2, q.y + q.z * 0.3) < 14 + q.z * 0.12),
      29,
      [
        [-175, 175],
        [-175, 175],
        [-175, 120],
      ],
      0.38,
      9,
      9,
      9,
      (w) => {
        const c = new THREE.CatmullRomCurve3(w, false, 'centripetal')
        for (let i = 0; i <= 14; i++) if (dc.dist(c.getPoint(i / 14)) < 0.9) return false
        return true
      },
    ),
    frc({
      peel: [0.5, 0.3],
      vert: 'p-=normal*aRad*smoothstep(330.,900.,uDist);',
      noise: true,
      frag: 'base*=.8+.4*vnoise(vO*1.7);',
    }),
  )

  // other dendritic cells, scattered through the T-cell zone like amber stars
  const stars: Instance[] = []
  for (let k = 0; k < 6000 && stars.length < 210; k++) {
    const q = V((r() - 0.5) * 3800, -900 + r() * 1800, -1100 + r() * 1650)
    if (q.length() < 210 || under(q) < 620 || inFol(q, 1.15) || stars.some((s) => s.p.distanceTo(q) < 125))
      continue
    stars.push({ p: q, q: randomQuat(r), s: 1.15 + r() * 0.5 })
  }
  const sm = instanced(
    dc.star,
    lit(env, {
      color: '#ff9a35',
      rimAmt: 0.5,
      peel: [0.55, 0.25],
    }),
    stars,
  )
  scene.add(sm)
  light.push(
    ...stars.filter((s) => s.p.length() < 1300).map((s) => ({ p: s.p, r: 95, c: '#ffc27a', a: 0.3 })),
  )
  scene.add(halos(env, light).mesh)

  // ---- blood: one artery and vein at the hilum, a tree inside, a fine net outside ----
  const hil = onShell(HIL),
    cloud: Vector3[] = []
  while (cloud.length < 130) {
    const d = randomDir(r),
      q = d.multiplyScalar(shell(d) * Math.cbrt(r()) * 0.93).add(CENTRE)
    if (q.length() > 330 && !(q.z > -150 && Math.hypot(q.x, q.y) < 700)) cloud.push(q)
  }
  const red = new Cords()
  growTree(hil.clone().add(V(60, 60, 40)), cloud, {
    step: 0.4,
    stop: 2,
    rTip: 9,
    exp: 0.44,
    r,
  }).forEach((b) => {
    if (b.p.length > 1) {
      b.r[b.r.length - 1] = 0.5
      const [P, Q] = resample(b.p, b.r, 6)
      if (P.some((x) => x.length() < 210)) return
      red.add(P, Q, 8, '#ffffff')
    }
  })
  const blood = (o: LitOptions = {}) =>
    cordMat(env, {
      color: '#d8323f',
      rimAmt: 0.4,
      spec: 0.5,
      ...o,
    })
  mesh(red.build(), blood())
  const net = new Cords()
  for (let k = 0; k < 11; k++) {
    let d = HIL.clone().add(randomDir(r).multiplyScalar(0.3)).normalize(),
      h = V(r() - 0.5, r() * 0.4, r() - 0.5).normalize()
    const walk = (d: Vector3, h: Vector3, len: number, w: number, lvl: number) => {
      const q: Vector3[] = [],
        R: number[] = []
      for (let i = 0; i < len; i++) {
        q.push(onShell(d, w * 0.7))
        R.push(w * (1 - (0.75 * i) / len))
        h.add(randomDir(r).multiplyScalar(0.42)).addScaledVector(d, -h.dot(d)).normalize()
        if (lvl < 3 && i > 2 && r() < 0.34)
          walk(
            d.clone(),
            h.clone().applyAxisAngle(d, (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.5)),
            Math.ceil((len - i) * (0.55 + r() * 0.4)),
            R.at(-1)! * 0.68,
            lvl + 1,
          )
        d = d.clone().addScaledVector(h, 0.062).normalize()
      }
      if (q.length > 2) {
        const [P, Q] = resample(q, R, 4)
        net.add(P, Q, 6, '#ffffff')
      }
    }
    walk(d, h, 30 + ((r() * 22) | 0), 12 + r() * 11, 0)
  }
  mesh(net.build(), blood({ peel: [0.64, 0.2], color: '#c93a44' }))
  const trunk = new Cords(),
    tv = new Cords()
  {
    const a = resample(
      [
        hil.clone().add(V(40, 330, 40)),
        hil.clone().add(V(-20, -160, 260)),
        hil.clone().add(V(-320, -1300, 620)),
        hil.clone().add(V(-250, -3200, 300)),
        hil.clone().add(V(-900, -6200, 500)),
      ],
      [95, 105, 115, 125, 135],
      24,
    )
    trunk.add(a[0], a[1], 24, '#ffffff')
    const b = resample(
      [
        hil.clone().add(V(300, 330, -80)),
        hil.clone().add(V(270, -160, 230)),
        hil.clone().add(V(60, -1300, 420)),
        hil.clone().add(V(420, -3200, -200)),
        hil.clone().add(V(-100, -6200, -100)),
      ],
      [110, 128, 138, 148, 158],
      24,
    )
    tv.add(b[0], b[1], 24, '#ffffff')
  }
  mesh(trunk.build(), blood({ noise: true, frag: 'base*=.85+.3*vnoise(vO*vec3(.02,.004,.02));' }))
  mesh(tv.build(), blood({ color: '#4a49b8' }))

  // ---- lymphatics: beaded, valved, pale gold ----
  const lym = new Cords(),
    routes: { c: THREE.CatmullRomCurve3; L: number; w: number }[] = []
  const vessel = (pts: Vector3[], w: number, seed: number, flare = true) => {
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'),
      n = 220,
      P = c.getSpacedPoints(n),
      L = c.getLength(),
      R = P.map((_, i) => {
        const u = i / n,
          s = (u * L) / (w * 6.2) + seed
        return (
          w *
          (0.72 + 0.42 * Math.abs(Math.sin(Math.PI * s)) ** 0.55) *
          (1 + (flare ? 0.3 : 0) * smooth(0.95, 1, u))
        )
      })
    lym.add(P, R, 28, '#ffffff')
    routes.push({ c, L, w })
  }
  const aff = [
    [V(-0.93, 0.36, 0.12), V(-6200, 900, 300), V(-10500, 300, 900)],
    [V(-0.62, 0.77, 0.16), V(-4700, 3300, 500), V(-8600, 6200, 200)],
    [V(-0.16, 0.98, 0.1), V(-1200, 3300, 300), V(-2500, 7600, -400)],
    [V(0.36, 0.92, -0.12), V(2700, 3000, -400), V(3300, 7600, -900)],
    [V(0.72, 0.68, 0.18), V(6000, 2300, 500), V(10200, 4900, 700)],
  ]
  aff.forEach(([d, m, e], i) => {
    const a = onShell(d, 10),
      n = a.clone().sub(CENTRE).normalize()
    vessel(
      [e, m, a.clone().addScaledVector(n, 420), a.clone().addScaledVector(n, -90)],
      [150, 165, 140, 150, 160][i],
      i * 0.37,
    )
  })
  const fork = (i: number, u: number, e: Vector3, w: number) => {
    const p0 = routes[i].c.getPoint(u),
      t = routes[i].c.getTangent(u)
    vessel(
      [
        e,
        p0
          .clone()
          .lerp(e, 0.45)
          .add(V(200, 260, 150)),
        p0.clone().addScaledVector(t, -420).lerp(e, 0.06),
        p0,
      ],
      w,
      0.2 + i,
      false,
    )
  }
  fork(1, 0.55, V(-9800, 3300, -500), 105)
  fork(4, 0.5, V(8300, 6900, -500), 110)
  fork(0, 0.5, V(-9900, -2300, 200), 100)
  {
    const e = hil
    vessel(
      [
        e.clone().add(V(2600, -5600, 300)),
        e.clone().add(V(1500, -2600, 200)),
        e.clone().add(V(760, -650, 90)),
        e.clone().add(V(620, 240, 0)),
      ],
      215,
      0.1,
    )
  }
  const lg = lym.build(),
    glass = {
      noise: true,
      vertexColors: true,
      transparent: true,
      color: '#ffcf87',
      frag: 'float s=vnoise(vec3(vUv2.x*.004,vUv2.y*18.,3.)); base*=.85+.35*s;',
    }
  mesh(lg, lit(env, { ...glass, side: THREE.BackSide, alpha: 0.05, alphaRim: 0.42, rimAmt: 0.1, spec: 0 }), 2)
  mesh(lg, lit(env, { ...glass, alpha: 0.05, alphaRim: 0.95, alphaPow: 1.9, rimAmt: 0.4, spec: 0.7 }), 11)
  const drift: (Dot & { q: (typeof routes)[0]; u: number; o: Vector3; sp: number })[] = []
  routes.forEach((q, k) => {
    for (let i = 0; i < (k === 8 ? 60 : 34); i++)
      drift.push({
        q,
        u: r(),
        o: randomDir(r).multiplyScalar(q.w * 0.42 * r()),
        sp: 420 + r() * 260,
        p: V(0, 0, 0),
        r: 16 + r() * 16,
        c: r() < 0.3 ? rgb('#ffb347') : rgb('#ffe9bd'),
        g: 0.1,
      })
  })
  const motes = dots(env, drift, { peel: [0.3, 0.2] })
  scene.add(motes)

  const pos = motes.geometry.attributes.position
  const update = (time: number) => {
    drift.forEach((m, i) => {
      m.q.c.getPointAt((m.u + (time * m.sp) / m.q.L) % 1, m.p).add(m.o)
      pos.setXYZ(i, m.p.x, m.p.y, m.p.z)
    })
    pos.needsUpdate = true
  }
  update(0)
  return { update }
}
