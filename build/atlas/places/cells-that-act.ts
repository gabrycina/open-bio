// Tissues, embryos and viruses at work, drawn by hand. Units: micrometres, unless a drawing
// says nanometres. A sequel to cells-that-divide.ts, which holds the shared tools.
import * as THREE from 'three'
import type { BufferGeometry, Quaternion, Vector3 } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Tubes, noise, randomDir, resample, rng, smax, smin, smooth } from '../../../src/engine/geometry'
import { HUE } from '../../../src/atlas/palette'
import { Pack, type Item } from '../pack'
import { V } from '../molecules'
import { body, even, gone, half, shift } from './cells-that-divide'

// ---- the lining of the gut --------------------------------------------------
/** Rounded blocks: cells of a lining. Their foot is at y = 0. */
function block(wide: number, tall: number, deep: number, sharp = 4, seg = 14) {
  const g = new THREE.SphereGeometry(1, seg, 12),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
      f = (Math.abs(x) ** sharp + Math.abs(y) ** sharp + Math.abs(z) ** sharp) ** (-1 / sharp)
    p.setXYZ(i, (x * f * wide) / 2, ((y * f + 1) * tall) / 2, (z * f * deep) / 2)
  }
  g.computeVertexNormals()
  return g
}
const GUT = { period: 132, pit: 23, finger: 27, floor: -86, tip: 172, cell: 8 }
/** The wall from the bottom of a crypt to the tip of the next villus, by distance along it. */
const wall = (() => {
  const pts: Vector3[] = [],
    { pit, finger, floor, tip, period } = GUT
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * (Math.PI / 2)
    pts.push(V(Math.sin(a) * pit, floor - Math.cos(a) * pit, 0))
  }
  for (let i = 1; i < 30; i++) pts.push(V(pit, floor + (i / 30) * (-16 - floor), 0))
  const side = period / 2 - finger
  for (let i = 0; i <= 30; i++) pts.push(V(pit + (side - pit) * smooth(0, 1, i / 30), -16 + i, 0))
  for (let i = 1; i < 60; i++) pts.push(V(side, 14 + (i / 60) * (tip - 14), 0))
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * (Math.PI / 2)
    pts.push(V(period / 2 - Math.cos(a) * finger, tip + Math.sin(a) * finger, 0))
  }
  const long = [0]
  for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + pts[i].distanceTo(pts[i - 1]))
  return { pts, long, end: long[long.length - 1] }
})()
const along = (s: number): { p: Vector3; q: Quaternion } => {
  const { pts, long } = wall
  let i = 1
  while (i < long.length - 1 && long[i] < s) i++
  const f = Math.min(1, Math.max(0, (s - long[i - 1]) / (long[i] - long[i - 1]))),
    a = pts[Math.max(0, i - 3)],
    b = pts[Math.min(pts.length - 1, i + 2)],
    d = b.clone().sub(a).normalize(),
    // the cell stands on the wall and points into the hollow
    n = V(-d.y, d.x, 0)
  return {
    p: pts[i - 1].clone().lerp(pts[i], f),
    q: new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.atan2(-n.x, n.y)),
  }
}
export function crypt() {
  const pack = new Pack(),
    W = GUT.cell,
    // the first places along the wall belong to the cells that stay
    HOLD = 5,
    LAST = Math.floor(wall.end / W),
    STEPS = 10,
    times = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS),
    perStep = (LAST - HOLD + 1) / STEPS,
    rows = [0, -W, -2 * W]
  const flip = (p: Vector3, q: Quaternion, mirror: number, axis: number) => ({
    p: V(axis + mirror * p.x, p.y, p.z),
    q: mirror > 0 ? q : new THREE.Quaternion(q.x, -q.y, -q.z, q.w),
  })
  const moving: Item[][] = times.map(() => []),
    nuclei: Item[][] = times.map(() => []),
    colors: string[] = [],
    dots: string[] = [],
    stem: Item[] = [],
    stemDots: Item[] = [],
    paneth: Item[] = [],
    panethDots: Item[] = [],
    grains: Item[] = [],
    r = rng(8)
  for (let c = 0; c < 4; c++) {
    const axis = (c - 1.5) * GUT.period
    for (const mirror of [-1, 1]) {
      const edge = (c === 0 && mirror < 0) || (c === 3 && mirror > 0),
        end = edge ? Math.floor((wall.long[69] + 8) / W) : LAST
      rows.forEach((z, row) => {
        for (let i = -Math.ceil(perStep * STEPS); i <= end - HOLD; i++) {
          const special = (i * 7 + row * 3 + c * 5 + (mirror > 0 ? 3 : 0) + 700) % 11 === 0
          times.forEach((_, k) => {
            const n = i + k * perStep, // how far it has come
              at = Math.max(0, n),
              beyond = Math.max(0, HOLD + at - end),
              { p, q } = along((HOLD + Math.min(at, end - HOLD) + 0.5) * W),
              born = smooth(-1.1, 0.8, n)
            // at the tip a cell lets go, drifts off and is gone
            if (beyond && !edge) p.add(V((p.x < GUT.period / 2 ? -1 : 1) * beyond * 1.6, beyond * 5.5, 0))
            const f = flip(p, q, mirror, axis),
              s = born * (edge ? 1 - smooth(0, 1.2, beyond) : 1 - smooth(1.2, 5, beyond))
            moving[k].push({ p: f.p.clone().add(V(0, 0, z)), q: f.q, s })
            if (!row)
              nuclei[k].push({
                p: f.p
                  .clone()
                  .add(V(0, 5.6 * Math.max(0.2, s), 0).applyQuaternion(f.q))
                  .add(V(0, 0, 3.1)),
                s: 2.3 * s,
              })
          })
          const fresh = i < 0
          colors.push(special ? (fresh ? HUE.sky : HUE.ice) : fresh ? HUE.leaf : HUE.rose)
          if (!row) dots.push(special ? HUE.blue : fresh ? HUE.navy : HUE.berry)
        }
      })
    }
    // the bottom: slim stem cells between broad Paneth cells
    rows.forEach((z, row) => {
      for (let i = -4; i <= 4; i++) {
        const { p, q } = along(Math.abs(i) * W * 1.13),
          f = flip(p, q, i < 0 ? -1 : 1, axis),
          at = f.p.clone().add(V(0, 0, z)),
          up = V(0, 1, 0).applyQuaternion(f.q),
          across = V(1, 0, 0).applyQuaternion(f.q)
        if ((i + row) % 2) {
          paneth.push({ p: at, q: f.q })
          if (row) continue
          panethDots.push({
            p: at
              .clone()
              .addScaledVector(up, 4.6)
              .add(V(0, 0, 3.6)),
            s: 2.3,
          })
          for (let g = 0; g < 9; g++)
            grains.push({
              p: at
                .clone()
                .addScaledVector(up, 9 + r() * 6)
                .addScaledVector(across, (r() - 0.5) * 4.4)
                .add(V(0, 0, 3.6)),
              s: 0.75 + r() * 0.35,
            })
        } else {
          stem.push({ p: at, q: f.q })
          if (!row)
            stemDots.push({
              p: at
                .clone()
                .addScaledVector(up, 5.2)
                .add(V(0, 0, 2.6)),
              s: 2,
            })
        }
      }
    })
  }
  const cell = block(W * 0.94, 16, W * 0.94)
  pack
    .swarm('lining', cell, moving, colors, { times, spec: 0.15 })
    .balls('nuclei', nuclei, dots, { times, spec: 0.1 })
    .swarm('stem cells', block(5.6, 14, 6.4, 3), stem, HUE.sea, { spec: 0.15 })
    .balls('stem nuclei', stemDots, HUE.navy, { spec: 0.1 })
    .swarm('Paneth cells', block(10.5, 17, 8, 3), paneth, HUE.honey, { spec: 0.15 })
    .balls('Paneth nuclei', panethDots, HUE.brick, { spec: 0.1 })
    .balls('grains', grains, HUE.coral, { spec: 0.2 })
  // what the lining stands on
  const shape = new THREE.Shape(),
    left = -1.5 * GUT.period,
    outline: [number, number][] = []
  for (let c = 0; c < 4; c++) {
    const half = wall.pts.map((p) => [p.x, p.y] as [number, number]),
      a = c === 0 ? half.slice(0, 82) : half,
      b = c === 3 ? half.slice(0, 82) : half,
      axis = left + c * GUT.period
    outline.push(...[...a].reverse().map(([x, y]) => [axis - x, y] as [number, number]))
    outline.push(...b.map(([x, y]) => [axis + x, y] as [number, number]))
  }
  const [x0, y0] = outline[0],
    [x1, y1] = outline[outline.length - 1],
    down = GUT.floor - GUT.pit - 20
  shape.moveTo(x0, y0)
  outline.slice(1).forEach(([x, y]) => shape.lineTo(x, y))
  shape.lineTo(x1 + 12, y1)
  shape.quadraticCurveTo(x1 + 18, y1, x1 + 18, y1 - 8)
  shape.lineTo(x1 + 18, down + 10)
  shape.quadraticCurveTo(x1 + 18, down, x1 + 8, down)
  shape.lineTo(x0 - 8, down)
  shape.quadraticCurveTo(x0 - 18, down, x0 - 18, down + 10)
  shape.lineTo(x0 - 18, y0 - 8)
  shape.quadraticCurveTo(x0 - 18, y0, x0 - 12, y0)
  shape.closePath()
  const core = new THREE.ExtrudeGeometry(shape, { depth: 2.4 * W, bevelEnabled: false, curveSegments: 6 })
  core.translate(0, 0, -2 * W)
  pack.mesh('tissue below', core, { color: HUE.sand, spec: 0.05 })
  return { 'crypt-0': pack }
}

// ---- the first days of an embryo --------------------------------------------
export function embryo() {
  const pack = new Pack(),
    r = rng(17),
    EGG = 55,
    N = 128,
    INNER = 46
  // the end first: a hollow ball, with a clump of cells at one side of it
  const shell = 66,
    pole = V(-0.74, 0.55, -0.1).normalize(),
    outer = Array.from({ length: N - INNER }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / (N - INNER),
        a = i * 2.399963
      return V(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)).multiplyScalar(
        shell,
      )
    }),
    clump: Vector3[] = Array.from({ length: INNER }, () =>
      pole.clone().multiplyScalar(38).add(randomDir(r).multiplyScalar(16)),
    )
  for (let t = 0; t < 400; t++)
    clump.forEach((p, i) => {
      p.addScaledVector(pole.clone().multiplyScalar(44).sub(p), 0.02)
      clump.forEach((q, j) => {
        const d = p.clone().sub(q),
          l = d.length()
        if (i !== j && l < 14.5) p.addScaledVector(d.normalize(), (14.5 - l) * 0.3)
      })
      const l = p.length()
      if (l > shell - 17) p.multiplyScalar((shell - 17) / l)
    })
  const last = [...outer, ...clump],
    isInner = (i: number) => i >= outer.length
  // the family tree: split the finished embryo in half, and in half again
  const family: number[][][] = [[last.map((_, i) => i)]]
  while (family[0][0].length > 1) {
    family.unshift(
      family[0].flatMap((g) => {
        const m = g.reduce((s, i) => s.add(last[i]), V()).divideScalar(g.length)
        let best = V(1, 0, 0),
          wide = 0
        for (let k = 0; k < 40; k++) {
          const d = randomDir(r),
            w = g.reduce((s, i) => s + last[i].clone().sub(m).dot(d) ** 2, 0)
          if (w > wide) [wide, best] = [w, d]
        }
        const line = [...g].sort((a, b) => last[a].dot(best) - last[b].dot(best))
        return [line.slice(0, g.length / 2), line.slice(g.length / 2)]
      }),
    )
  }
  family.reverse() // 1, 2, 4 ... 128 groups
  const places = family.map((groups, k) => {
    const n = groups.length,
      size = (EGG / Math.cbrt(n)) * (k ? 0.97 : 1),
      room = EGG + 1.5 - size,
      // cells that will be inside go inside as soon as there is an inside
      deep = groups.map((g) => n > 8 && g.every(isInner)),
      ps = groups.map((g) =>
        g
          .reduce((s, i) => s.add(last[i]), V())
          .divideScalar(g.length)
          .addScaledVector(randomDir(r), 0.5),
      )
    if (n > 1)
      for (let t = 0; t < 500; t++)
        ps.forEach((p, i) => {
          if (deep[i]) p.multiplyScalar(0.9)
          else if (n > 8) p.setLength(room)
          else p.multiplyScalar(0.985)
          ps.forEach((q, j) => {
            const d = p.clone().sub(q),
              l = d.length(),
              want = size * (n < 8 ? 1.75 : 1.62)
            if (i !== j && l < want && deep[i] === deep[j]) p.addScaledVector(d.normalize(), (want - l) * 0.3)
          })
          const most = deep[i] ? room * 0.5 : room
          if (p.length() > most) p.setLength(most)
        })
    else ps[0].set(0, 0, 0)
    return { ps, size }
  })
  const times = [0, 0.05, 0.17, 0.22, 0.34, 0.39, 0.5, 0.55, 0.65, 0.76, 0.9, 1],
    stage = [0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 7, 7],
    states = times.map((_, k) => {
      const at: Item[] = Array.from({ length: N }, () => ({ p: V(), s: 0 })),
        s = stage[k]
      if (s === 7) {
        last.forEach((p, i) => {
          const front = !isInner(i) && k === 11 && p.z > 14
          at[i] = { p: p.clone(), s: front ? 0 : isInner(i) ? 9.6 : 14.4 }
        })
        return at
      }
      family[s].forEach((g, j) => {
        // the one that shows; its twins wait inside it
        const lead = g.find((i) => !isInner(i)) ?? g[0]
        for (const i of g) at[i] = { p: places[s].ps[j].clone(), s: places[s].size * (i === lead ? 1 : 0.9) }
      })
      return at
    })
  pack.balls(
    'cells',
    states,
    last.map((_, i) => (isInner(i) ? HUE.brick : HUE.peach)),
    { times, spec: 0.2 },
  )
  // the clear coat of the egg
  const grown = [0, 0.76, 0.9]
  for (const [name, a, b, rim] of [
    ['coat', 74.5, 88, 0.5],
    ['inside of the coat', 58, 80.5, 0.22],
  ] as const)
    pack.mesh(
      name,
      [a, a, b].map((x) => lump(12, () => x)),
      { times: grown, color: HUE.blue, alpha: 0.03, alphaRim: rim, alphaPow: 2.2, order: 4 },
    )
  return { 'embryo-0': pack, pole: pole.clone().multiplyScalar(44) }
}

// ---- shapes turned on a wheel -----------------------------------------------
type Flat = (x: number, q: number) => number
/** Follows the wall of a shape around, from the axis on the right back to the axis. The shape
 *  is given as a distance: negative inside. x runs along the axis, q away from it. */
function outline(f: Flat, from: number, step = 0.05): [number, number][] {
  let x = from
  while (f(x, 0) > 0) x -= step / 2
  const line: [number, number][] = [[x, 0]],
    e = 1e-3
  let q = 1e-6,
    dx = 0,
    dq = 1
  for (let i = 0; i < 20000; i++) {
    x += dx * step
    q += dq * step
    for (let k = 0; k < 3; k++) {
      const gx = (f(x + e, q) - f(x - e, q)) / (2 * e),
        gq = (f(x, q + e) - f(x, q - e)) / (2 * e),
        l = Math.hypot(gx, gq) || 1,
        off = f(x, q) / l
      x -= (gx / l) * off
      q -= (gq / l) * off
      dx = -gq / l
      dq = gx / l
    }
    if (q <= 0) {
      line.push([x, 0])
      return line
    }
    line.push([x, q])
  }
  throw new Error('The outline never came back to the axis.')
}
/** Turns an outline around x, always with the same number of points, so that shapes can morph. */
function turned(line: [number, number][], A = 60, B = 32, [a0, a1] = [0, 2 * Math.PI]) {
  const long = [0]
  for (let i = 1; i < line.length; i++)
    long.push(long[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const pos: number[] = [],
    idx: number[] = []
  for (let i = 0, j = 0; i <= A; i++) {
    const s = (i / A) * long[long.length - 1]
    while (j < long.length - 2 && long[j + 1] < s) j++
    const u = (s - long[j]) / (long[j + 1] - long[j] || 1),
      x = line[j][0] + (line[j + 1][0] - line[j][0]) * u,
      q = line[j][1] + (line[j + 1][1] - line[j][1]) * u
    for (let b = 0; b <= B; b++) {
      const a = a0 + (b / B) * (a1 - a0)
      pos.push(x, q * Math.cos(a), q * Math.sin(a))
    }
  }
  for (let i = 0; i < A; i++)
    for (let b = 0; b < B; b++) {
      const p = i * (B + 1) + b
      idx.push(p, p + B + 1, p + 1, p + 1, p + B + 1, p + B + 2)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  // the seam is one line: its two copies share their light
  const n = g.attributes.normal
  if (a1 - a0 > 6.28)
    for (let i = 0; i <= A; i++) {
      const p = i * (B + 1),
        m = V(n.getX(p) + n.getX(p + B), n.getY(p) + n.getY(p + B), n.getZ(p) + n.getZ(p + B)).normalize()
      n.setXYZ(p, m.x, m.y, m.z)
      n.setXYZ(p + B, m.x, m.y, m.z)
    }
  return g
}
const lump = (detail: number, shape: (d: Vector3) => number, at = V()) => {
  const g = new THREE.IcosahedronGeometry(1, detail),
    p = g.attributes.position,
    v = V()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    v.multiplyScalar(shape(v)).add(at)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.deleteAttribute('uv')
  g.deleteAttribute('normal')
  const x = mergeVertices(g, 1e-6)
  x.computeVertexNormals()
  return x
}

// ---- a nucleus moves house --------------------------------------------------
export function transfer() {
  const pack = new Pack(),
    EGG = V(-22, 0, 0),
    DONOR = V(112, 54, 0),
    times = [0, 0.1, 0.18, 0.28, 0.38, 0.45, 0.55, 0.62, 0.7, 0.78, 0.84, 0.9, 1],
    // where the tip of the needle is
    tip = [
      [100, 0], [31, 0], [31, 0], [100, 0], [100, -52], [108, -52], [126, 54],
      [126, 54], [100, 0], [18, 0], [18, 0], [100, 0], [175, 0],
    ].map(([x, y]) => V(x, y, 0)), // prettier-ignore
    inside = V(14, 0, 0)
  const tube = (bore: number, wall: number, end: [number, number], long: number) => {
    const line: [number, number][] = [],
      grow = (x: number) =>
        (end[0] + bore) / bore + ((end[1] - end[0]) / bore) * smooth(0.25 * long, long, x) - 0
    for (let i = 0; i <= 30; i++) line.push([long * (1 - i / 30), bore * grow(long * (1 - i / 30)) + wall])
    for (let i = 0; i <= 30; i++) line.push([(long * i) / 30, bore * grow((long * i) / 30)])
    return turned(line, 90, 28)
  }
  const glass = { color: HUE.sky, alphaPow: 1.8, rimAmt: 0.1, spec: 0.5 },
    needle = tube(7.4, 1.1, [0, 7], 190),
    holder = tube(9, 9, [0, 5], 110).rotateZ(Math.PI)
  pack
    .swarm(
      'needle back',
      needle,
      tip.map((p) => [{ p }]),
      HUE.sky,
      {
        times,
        side: 'back',
        alpha: 0.12,
        alphaRim: 0.5,
        order: 6,
      },
    ) // prettier-ignore
    .swarm(
      'needle',
      needle,
      tip.map((p) => [{ p }]),
      HUE.sky,
      {
        times,
        alpha: 0.1,
        alphaRim: 0.95,
        alphaPow: 1.8,
        rimAmt: 0.1,
        spec: 0.5,
        order: 12,
      },
    ) // prettier-ignore
    .mesh('holder', shift(holder, EGG.clone().add(V(-73, 0, 0))), {
      ...glass,
      side: 'double',
      alpha: 0.14,
      alphaRim: 0.8,
      order: 3,
    })
  // the egg, which divides once at the end
  const cut: [number, number, number][] = [
    [0, 54, 0.01],
    [0, 54, 0.01],
    [20, 38, 5],
  ]
  for (const side of [-1, 1] as const)
    body(
      pack,
      `egg ${side}`,
      cut.map(([c, r, k]) => shift(half(side, c, r, k), EGG)),
      [0, 0.88, 1],
      HUE.peach,
    )
  for (const [name, a, rim] of [
    ['coat', 74, 0.55],
    ['inside of the coat', 59, 0.25],
  ] as const)
    pack.mesh(
      name,
      lump(13, () => a, EGG),
      {
        color: HUE.blue,
        alpha: 0.02,
        alphaRim: rim,
        alphaPow: 2.2,
        order: 13,
      },
    )
  // three cells of a grown animal, one of which gives its nucleus
  const others = [DONOR, DONOR.clone().add(V(-24, 15, -6)), DONOR.clone().add(V(-25, -13, 4))],
    grownup = lump(9, (d) => 13 * (1 + 0.1 * noise(d.x * 1.6, d.y * 1.6, d.z * 1.6)))
  pack.swarm(
    'adult cells back', grownup,
    times.map((_, k) => others.map((p, i) => ({ p, s: !i && k > 6 ? 0.78 : 1 }))),
    HUE.leaf, { times, side: 'back', alpha: 0.25, alphaRim: 0.6, order: 2 },
  ) // prettier-ignore
  pack.swarm(
    'adult cells', grownup,
    times.map((_, k) => others.map((p, i) => ({ p, s: !i && k > 6 ? 0.78 : 1 }))),
    HUE.leaf, { times, alpha: 0.08, alphaRim: 0.95, alphaPow: 2.2, order: 8 },
  ) // prettier-ignore
  // the nuclei
  const old = V(14, 0, 0),
    set = EGG.clone().add(V(6, 0, 0)),
    own = times.map((_, k) => (k <= 1 ? old : k <= 4 ? tip[k].clone().add(inside) : V(80, -52, 0))),
    given = times.map((_, k) =>
      k <= 6 ? DONOR : k <= 9 ? tip[k].clone().add(inside) : set.clone().add(V(k < 12 ? 0 : 14, 0, 0)),
    ),
    twin = given.map((p, k) => (k < 12 ? p : EGG.clone().add(V(-21, 0, 0))))
  pack.balls(
    'nuclei',
    times.map((_, k) => [
      { p: own[k], s: 6.4 },
      { p: given[k], s: k < 10 ? 6.2 : 8.5 },
      { p: twin[k], s: k < 10 ? 6 : k < 12 ? 8.3 : 8.5 },
      { p: others[1], s: 6.2 },
      { p: others[2], s: 6.2 },
    ]),
    [HUE.honey, HUE.plum, HUE.plum, HUE.plum, HUE.plum],
    { times, spec: 0.2 },
  )
  return { 'transfer-0': pack }
}

// ---- a neighbor clears a dead cell away -------------------------------------
export function engulf() {
  const pack = new Pack(),
    times = [0, 0.16, 0.3, 0.42, 0.52, 0.62, 0.72, 0.721, 0.86, 1],
    BIG = 10,
    E = V(6.5, 0, 0), // the neighbor
    // the dying cell: where it is and how large
    dx = [-11.6, -10.2, -9.2, -8.2, -7.4, -6.6, -6, -6, -0.6, -1.2],
    dr = [8.4, 6.6, 5.4, 5.2, 5.1, 5, 4.9, 4.9, 4.2, 1.9],
    reach = [0, 0, 0.16, 0.36, 0.56, 0.76, 0.94]
  const near: Flat = (x, q) => Math.hypot(x - E.x, q) - BIG
  /** sealed: the same outline with the hollow filled in */
  const cup = (k: number, sealed = false): Flat => {
    const r = dr[k] + 0.75,
      fat = 1.9,
      a = reach[k] * Math.PI
    return (x, q) => {
      const d = Math.hypot(x - dx[k], q),
        turn = Math.atan2(q, x - dx[k]), // 0 toward the neighbor
        // an arm that follows the round of the dead cell, with a soft end
        arm =
          turn < a
            ? Math.abs(d - r - fat / 2) - fat / 2
            : Math.hypot(x - dx[k] - Math.cos(a) * (r + fat / 2), q - Math.sin(a) * (r + fat / 2)) - fat / 2,
        full = reach[k] ? smin(near(x, q), arm, 2.2) : near(x, q)
      if (sealed) return Math.min(full, d - r - fat / 2)
      return smax(full, r - d, 0.5)
    }
  }
  const open = reach.map((_, k) => turned(outline(cup(k), 30), 72, 28)),
    shut = [
      cup(6, true),
      ((x, q) => smin(near(x, q), Math.hypot(x - dx[7], q) - dr[7] - 2.65, 2.2)) as Flat,
      ((x, q) => Math.hypot((x - 3.2) / 1.06, q) - 10.6) as Flat,
      ((x, q) => Math.hypot((x - 1.6) / 1.02, q) - 10.4) as Flat,
    ].map((f) => turned(outline(f, 30), 56, 28)),
    t = times
  const seen = (gs: BufferGeometry[], ts: number[], name: string, order: number) =>
    body(pack, name, gs, ts, HUE.sky, order)
  seen(
    [...open, gone(open[6], V(dx[6], 0, 0)), gone(open[6], V(dx[6], 0, 0))],
    [...t.slice(0, 7), 0.721, 1],
    'neighbor',
    1,
  )
  seen([gone(shut[0], E), gone(shut[0], E), ...shut], [0, 0.72, 0.721, 0.76, 0.87, 1], 'neighbor, closed', 1)
  // the bubble in which the dead cell ends up: its wall is a piece of the neighbor's
  const bubble = (r: number, x: number) => {
    const g = lump(7, () => r, V(x, 0, 0)),
      i = g.index!
    for (let k = 0; k < i.count; k += 3) {
      const m = i.getX(k)
      i.setX(k, i.getX(k + 1))
      i.setX(k + 1, m)
    }
    g.computeVertexNormals()
    return g
  }
  seen(
    [bubble(0.01, dx[7]), bubble(0.01, dx[7]), bubble(5.65, dx[7]), bubble(4.95, dx[8]), bubble(3.2, dx[9])],
    [0, 0.72, 0.721, 0.86, 1],
    'bubble',
    1,
  )
  // the dying cell: smooth, then wrinkled and covered in blisters
  const r = rng(12),
    skin = (k: number) => {
      const w = [0.02, 0.1, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.2, 0.25][k]
      return lump(9, (d) => dr[k] * (1 + w * noise(d.x * 2.6, d.y * 2.6, d.z * 2.6)), V(dx[k], 0, 0))
    }
  const skins = times.map((_, k) => skin(k))
  pack
    .mesh('dying cell back', skins, {
      times, color: HUE.coral, side: 'back', alpha: 0.5, alphaRim: 0.8, order: 3, spec: 0.1,
    }) // prettier-ignore
    .mesh('dying cell', skins, {
      times, color: HUE.coral, alpha: 0.28, alphaRim: 1, alphaPow: 1.6, order: 5, spec: 0.2,
    }) // prettier-ignore
  const spots = even(26).map((d) => d.addScaledVector(randomDir(r), 0.3).normalize()),
    blister = spots.map(() => 0.9 + r() * 1.1)
  pack.balls(
    'blisters',
    times.map((_, k) =>
      spots.map((d, i): Item => ({
        p: V(dx[k], 0, 0).addScaledVector(d, dr[k] * (k === 1 ? 0.9 : 0.94)),
        s: blister[i] * [0, 0.9, 1, 0.8, 0.7, 0.6, 0.55, 0.55, 0.45, 0.2][k],
      })),
    ),
    HUE.coral,
    { times, spec: 0.2 },
  )
  // its nucleus shrinks and falls to pieces
  const parts = 5,
    grains = Array.from({ length: 200 }, (_, i) => ({
      d: randomDir(r).multiplyScalar(Math.cbrt(r())),
      at: i % parts,
    })),
    heart = [
      V(-0.5, 0.42, 0.3),
      V(0.45, 0.5, 0.2),
      V(0.05, -0.55, 0.4),
      V(-0.55, -0.3, -0.3),
      V(0.55, -0.1, -0.35),
    ]
  pack.balls(
    'nucleus',
    times.map((_, k) =>
      grains.map(({ d, at }): Item => {
        const c = V(dx[k], 0, 0)
        if (k === 0) return { p: c.addScaledVector(d, 3.3), s: 0.75 }
        if (k === 1) return { p: c.addScaledVector(d, 1.9), s: 0.8 }
        const s = k < 8 ? 1 : k === 8 ? 0.75 : 0.3
        return { p: c.addScaledVector(heart[at], dr[k] * 0.62).addScaledVector(d, 0.75 * s), s: 0.55 * s }
      }),
    ),
    HUE.plum,
    { times, spec: 0.15 },
  )
  // the nucleus of the neighbor steps aside
  pack.balls(
    'nucleus of the neighbor',
    times.map((_, k) => [
      {
        p: V([9, 9, 9, 9.4, 9.8, 10, 10.2, 10.2, 8.4, 5.4][k], [0, 0, 0, 0, 0, 0, 0, 0, -3, -3][k], 0),
        s: 3.7,
      },
    ]),
    HUE.iris,
    { times, spec: 0.15 },
  )
  // the sign on its surface that says: eat me
  const signs = even(70)
  pack.balls(
    'eat me',
    times.map((_, k) =>
      signs.map((d): Item => ({
        p: V(dx[k], 0, 0).addScaledVector(d, dr[k] * 1.04),
        s: k === 0 ? 0 : k < 8 ? 0.3 : k === 8 ? 0.2 : 0,
      })),
    ),
    HUE.honey,
    { times, spec: 0.1 },
  )
  return { 'engulf-0': pack }
}

// ---- a virus takes a piece of the cell --------------------------------------
/** The sheet and the bud, seen in section: only the back half is drawn. Outside is up.
 *  Units: nanometres. */
export function budding() {
  const pack = new Pack(),
    R = 69, // radius of the finished virus, middle of its wall
    S0 = 2.05 * R,
    OUT = 245,
    T = 2.8,
    A = 44,
    B = 36,
    open = [0.03, 0.03, 0.8, 1.6, 2.35, 2.86, 3.04, Math.PI, Math.PI],
    fly = [0, 0, 0, 0, 0, 0, 0, 10, 66],
    times = [0, 0.16, 0.3, 0.44, 0.58, 0.68, 0.75, 0.8, 1],
    r = rng(23),
    K = times.map((_, k) => k)
  const neckOf = (k: number) => {
      const b = Math.max(R, S0 / open[k])
      return open[k] > 0.3 ? Math.min(14, b * Math.sin(open[k]) * 0.25 + 5) : 0
    },
    /** a point on the bud: s is the way from its top along the wall */
    bud = (k: number, s: number, a: number, lift = 0) => {
      const b = Math.max(R, S0 / open[k]),
        f = (s / S0) * open[k],
        n = V(Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)),
        y = neckOf(k) + b * (Math.cos(f) - Math.cos(open[k])) + fly[k]
      return { p: V(b * n.x, y, b * n.z).addScaledVector(n, lift), n }
    },
    /** a point on the sheet around it, at distance u (0 to 1) from the bud to the edge */
    sheet = (k: number, u: number, a: number, lift = 0) => {
      const b = Math.max(R, S0 / open[k]),
        rim = Math.max(b * Math.sin(open[k]), 0.01),
        healed = k >= 7,
        q = rim + u * (OUT - rim),
        up = healed
          ? k === 7
            ? neckOf(6) * 0.7 * Math.exp(-q / 9)
            : 0
          : neckOf(k) * Math.exp(-(q - rim) / 9),
        wave = 2.6 * noise(q * Math.cos(a) * 0.02, 1, q * Math.sin(a) * 0.02) * Math.min(1, u * 3)
      return V(q * Math.cos(a), up + wave + lift, q * Math.sin(a))
    }
  const wallOf = (k: number, part: 'bud' | 'sheet') => {
    const at = (i: number, a: number, off: number) =>
        part === 'bud' ? bud(k, (i / A) * S0, a, off).p : sheet(k, (i / A) ** 1.5, a, off),
      pos: number[] = [],
      col: number[] = [],
      idx: number[] = []
    const grid = (w: number, point: (i: number, j: number) => Vector3, c: string, flip: boolean) => {
      const first = pos.length / 3,
        k = new THREE.Color(c)
      for (let i = 0; i <= A; i++)
        for (let j = 0; j <= w; j++) {
          pos.push(...point(i, j).toArray())
          col.push(k.r, k.g, k.b)
        }
      for (let i = 0; i < A; i++)
        for (let j = 0; j < w; j++) {
          const a = first + i * (w + 1) + j,
            [b, c2, d] = [a + 1, a + w + 1, a + w + 2]
          if (flip) idx.push(a, c2, b, b, c2, d)
          else idx.push(a, b, c2, b, d, c2)
        }
    }
    const turn = (j: number) => Math.PI + (j / B) * Math.PI
    grid(B, (i, j) => at(i, turn(j), T), HUE.coral, true)
    grid(B, (i, j) => at(i, turn(j), -T), HUE.coral, false)
    grid(1, (i, j) => at(i, Math.PI, j ? T : -T), HUE.sand, true)
    grid(1, (i, j) => at(i, 0, j ? T : -T), HUE.sand, false)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  for (const part of ['bud', 'sheet'] as const)
    pack.mesh(
      'membrane, ' + part,
      K.map((k) => wallOf(k, part)),
      { times, side: 'double', spec: 0.2 },
    )
  // proteins of the cell that happen to sit there go along
  const spots = Array.from({ length: 24 }, () => ({
      s: (0.12 + 0.84 * Math.sqrt(r())) * S0,
      a: Math.PI + r() * Math.PI,
    })),
    far = Array.from({ length: 58 }, () => ({ u: 0.06 + r() * 0.9, a: Math.PI + r() * Math.PI }))
  pack.balls(
    'proteins of the cell',
    K.map((k) => [
      ...spots.map((x): Item => ({ p: bud(k, x.s, x.a, 3.5).p, s: 4 })),
      ...far.map((x): Item => ({ p: sheet(k, x.u, x.a, 3.5), s: 4 })),
    ]),
    HUE.iris,
    { times, spec: 0.2 },
  )
  // the building blocks of the virus: they gather under the membrane and bend it
  const seats: { s: number; a: number }[] = []
  for (let ring = 0; ring < 17; ring++) {
    const f = ((ring + 0.5) / 17) * Math.PI,
      n = Math.max(1, Math.round((Math.PI * Math.sin(f) * R) / 12.6))
    for (let j = 0; j < n; j++) seats.push({ s: (f / Math.PI) * S0, a: Math.PI + ((j + 0.5) / n) * Math.PI })
  }
  const lost = seats.map(() => V((r() - 0.5) * 330, -56 - r() * 76, -8 - r() * 90)),
    lean = seats.map(() => randomDir(r)),
    blocks = (from: number, to: number) =>
      K.map((k) =>
        seats.map(({ s, a }, i): [Vector3, Vector3] => {
          if (!k)
            return [
              lost[i].clone().addScaledVector(lean[i], -from),
              lost[i].clone().addScaledVector(lean[i], -to),
            ]
          return [bud(k, s, a, -from).p, bud(k, s, a, -to).p]
        }),
      )
  pack.sticks('blocks', blocks(5, 21), 2.6, HUE.sea, { times })
  for (const [name, d, size] of [
    ['heads', 6.5, 4],
    ['feet', 20, 3.6],
  ] as const)
    pack.balls(
      name,
      blocks(d, d).map((l) => l.map(([p]): Item => ({ p, s: size }))),
      HUE.sea,
      { times, spec: 0.2 },
    )
  // its genome, a thread that ends up inside
  const N = 260,
    thread = Array.from({ length: N }, (_, i) => {
      const u = i / (N - 1),
        a = u * 31
      return V(
        Math.sin(a) * 17 * Math.sin(u * 3.14 + 0.25),
        (u - 0.5) * 30 + Math.sin(a * 0.37) * 5,
        -10 - Math.cos(a) * 9,
      )
    })
  pack.balls(
    'genome',
    K.map((k) => {
      const c = k >= 2 ? bud(k, 0, 0).p.y - [0, 0, 42, 54, 65, 68, 69, 69, 69][k] : -76
      return thread.map((p): Item => ({
        p: V(p.x * (k < 2 ? 2.4 : k === 2 ? 1.9 : 1.5), p.y * (k < 2 ? 0.5 : k === 2 ? 0.8 : 1.35) + c, p.z),
        s: 1.9,
      }))
    }),
    HUE.berry,
    { times, spec: 0.15 },
  )
  // the few spikes of the virus
  const spikes = [0.05, 0.3, 0.33, 0.62, 0.66].map((f, i) => ({
    s: f * S0,
    a: Math.PI + [0.5, 0.12, 0.86, 0.3, 0.72][i] * Math.PI,
  }))
  pack.sticks(
    'spikes, stem',
    K.map((k) => spikes.map((x) => [bud(k, x.s, x.a, 0).p, bud(k, x.s, x.a, 10).p] as [Vector3, Vector3])),
    1.8,
    HUE.plum,
    { times },
  )
  pack.balls(
    'spikes',
    K.map((k) => spikes.map((x): Item => ({ p: bud(k, x.s, x.a, 12).p, s: 5 }))),
    HUE.plum,
    { times, spec: 0.2 },
  )
  return { 'budding-0': pack, end: bud(8, 0, 0).p }
}

// ---- two flu viruses trade pieces -------------------------------------------
/** Units: nanometres. The eight pieces keep their size; the cell is a corner of a far larger one. */
export function reassort() {
  const pack = new Pack(),
    r = rng(5),
    times = [0, 0.18, 0.32, 0.5, 0.66, 0.8, 1],
    R = 58,
    LONG = [74, 74, 71, 58, 52, 48, 36, 32],
    ring = (i: number) => (i ? V(Math.cos((i / 7) * 6.283) * 21, 0, Math.sin((i / 7) * 6.283) * 21) : V()),
    // which of the new virus's pieces come from the first and which from the second
    mix = [0, 1, 0, 0, 1, 0, 1, 1],
    home = [V(-112, 108, 0), V(112, 108, 0)],
    top = V(0, 112, 0),
    turn = (x: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, z))
  // the cell: only the top of it, and far too small beside the viruses
  const CELL = { y: -74, w: 206, h: 112 },
    ground = (x: number) => CELL.y + CELL.h * Math.sqrt(1 - (x / CELL.w) ** 2)
  body(
    pack,
    'cell',
    [lump(11, (d) => 1 / Math.hypot(d.x / CELL.w, d.y / CELL.h, d.z / 100), V(0, CELL.y, 0))],
    [0],
    HUE.peach,
  )
  // a virus coat sinks flat into the skin of the cell; the new one rises from it
  const coat = (c: Vector3, flat: number, wide = 1) => {
    const g = lump(8, () => 1),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++)
      p.setXYZ(i, c.x + p.getX(i) * R * wide, c.y + p.getY(i) * R * flat, c.z + p.getZ(i) * R * wide)
    g.computeVertexNormals()
    return g
  }
  const pins = even(64),
    spikes = (
      name: string,
      tint: string,
      at: (k: number) => { c: Vector3; flat: number; wide: number; s: number },
    ) => {
      const spot = (k: number, lift: number) =>
        pins.map((d) => {
          const { c, flat, wide } = at(k),
            n = V(d.x, d.y * Math.max(flat, 0.2), d.z).normalize()
          return V(d.x * R * wide, d.y * R * flat, d.z * R * wide)
            .add(c)
            .addScaledVector(n, lift)
        })
      pack.sticks(
        `${name}, stems`,
        times.map((_, k) => {
          const a = spot(k, 0),
            b = spot(k, 9 * at(k).s)
          return a.map((p, i) => [p, b[i]] as [Vector3, Vector3])
        }),
        1.1,
        tint,
        { times },
      )
      pack.balls(
        name,
        times.map((_, k) => spot(k, 10 * at(k).s).map((p): Item => ({ p, s: 3.1 * at(k).s }))),
        tint,
        { times, spec: 0.15 },
      )
    }
  home.forEach((h, i) => {
    const low = V(h.x, ground(h.x) + 46, 0),
      sunk = V(h.x, ground(h.x) - 9, 0),
      at = (k: number) =>
        k === 0
          ? { c: h, flat: 1, wide: 1, s: 1 }
          : k === 1
            ? { c: low, flat: 1, wide: 1, s: 1 }
            : { c: sunk, flat: 0.02, wide: k === 2 ? 0.45 : 0.001, s: 0 }
    body(
      pack,
      `coat ${i}`,
      [0, 1, 2, 3].map((k) => coat(at(k).c, at(k).flat, at(k).wide)),
      [0, 0.18, 0.32, 0.4],
      HUE.coral,
      2,
    )
    spikes(`spikes ${i}`, i ? HUE.blue : HUE.berry, at)
  })
  const rise = (k: number) =>
    k <= 3
      ? { c: V(0, ground(0) - 1, 0), flat: 0.02, wide: 0.5, s: 0 }
      : k === 4
        ? { c: V(0, ground(0) - 1, 0), flat: 0.05, wide: 0.9, s: 0.5 }
        : { c: top.clone().add(V(0, k === 5 ? -14 : 34, 0)), flat: 1, wide: 1, s: 1 }
  body(
    pack,
    'new coat',
    [3, 3, 4, 5, 6].map((k) =>
      coat(rise(k).c, k === 3 ? 0.001 : rise(k).flat, k === 3 ? 0.001 : rise(k).wide),
    ),
    [0, 0.5, 0.66, 0.8, 1],
    HUE.coral,
    2,
  )
  spikes('new spikes', HUE.berry, rise)
  // a rod made of balls: one piece of the genome
  const N = 16,
    rods: { at: Vector3; q: Quaternion; s: number }[][] = [],
    colors: string[] = [],
    long: number[] = []
  const pool = Array.from({ length: 24 }, (_, i) => {
    const c = i % 8,
      row = Math.floor(i / 8)
    return {
      at: V(
        -150 + c * 43 + (row % 2 ? 18 : 0) + (r() - 0.5) * 8,
        -28 - row * 46 + (r() - 0.5) * 8,
        (r() - 0.5) * 20,
      ),
      q: turn(0.2, 0.9 + (r() - 0.5) * 0.8 + (i % 2 ? 0 : 1.2)),
    }
  })
  const order = Array.from({ length: 24 }, (_, i) => i).sort(() => r() - 0.5)
  // sixteen pieces come in; eight copies are made, and those leave again
  for (let i = 0; i < 24; i++) {
    const made = i >= 16,
      piece = i % 8,
      from = made ? mix[piece] : Math.floor(i / 8),
      mother = from * 8 + piece,
      seat = pool[order[i]],
      parent = pool[order[mother]],
      start = { at: home[from].clone().add(ring(piece)), q: turn(0, 0), s: 1 }
    long.push(LONG[piece])
    colors.push(...Array.from({ length: N }, () => (from ? HUE.blue : HUE.berry)))
    rods.push(
      times.map((_, k) => {
        if (k <= 1)
          return {
            ...start,
            at: k ? V(start.at.x, ground(home[from].x) + 46, start.at.z) : start.at,
            s: made ? 0 : 1,
          }
        if (k === 2) return made ? { ...parent, s: 0 } : { ...seat, s: 1 }
        if (k === 3) return { ...seat, s: 1 }
        if (!made) return { ...seat, s: 1 }
        const lift = [0, 0, 0, 0, -118, -14, 34][k]
        return {
          at: top
            .clone()
            .add(ring(piece))
            .add(V(0, lift, 0)),
          q: turn(0, 0),
          s: 1,
        }
      }),
    )
  }
  pack.balls(
    'pieces of the genome',
    times.map((_, k) =>
      rods.flatMap((x, i) =>
        Array.from({ length: N }, (_, j): Item => ({
          p: V(0, (j / (N - 1) - 0.5) * (long[i] - 11) * x[k].s, 0)
            .applyQuaternion(x[k].q)
            .add(x[k].at),
          s: 5.6 * x[k].s,
        })),
      ),
    ),
    colors,
    { times, spec: 0.2 },
  )
  return { 'reassort-0': pack, r: V(R, 0, 0) }
}

// ---- a cell breaks loose ----------------------------------------------------
/** A lining of cells on its thin floor, and one cell that leaves it. */
export function loosen() {
  const pack = new Pack(),
    r = rng(14),
    times = [0, 0.18, 0.32, 0.46, 0.62, 0.8, 1],
    W = 12.2,
    TALL = 14,
    SIDE = 4,
    rows = [0, -W, -2 * W]
  // the cells that stay; those in front close the gap in the end
  const close = [0, 0, 0, 0, 0.3, 0.75, 1],
    stay: Item[][] = times.map(() => []),
    hearts: Item[][] = times.map(() => [])
  rows.forEach((z, row) => {
    for (let c = -SIDE; c <= SIDE; c++) {
      if (row ? c === SIDE : !c) continue
      times.forEach((_, k) => {
        const p = V(c * W + (row ? W / 2 : -Math.sign(c) * close[k] * (W / 2)), 0.6, z)
        stay[k].push({ p })
        if (!row) hearts[k].push({ p: p.clone().add(V(0, 6, 3.6)), s: 3.2 })
      })
    }
  })
  pack
    .swarm('lining', block(W * 0.92, TALL, W * 0.92, 5, 22), stay, HUE.sky, { times, spec: 0.15 })
    .balls('nuclei', hearts, HUE.navy, { times, spec: 0.1 })
  // the ties between neighbors
  const ties: [Vector3, Vector3][][] = times.map(() => [])
  for (let c = -SIDE; c < SIDE; c++)
    for (let j = 0; j < 4; j++)
      for (const z of [5.9, 3.2]) {
        const y = 4.4 + j * 2.7,
          mine = c === -1 || c === 0
        times.forEach((_, k) => {
          const shift = mine ? 0 : -Math.sign(c + 0.5) * close[k] * (W / 2),
            x = (c + 0.5) * W + shift,
            half = mine ? [1.9, 1.9, 0, 0, 0, 0, 1.9][k] : 1.9,
            // the ties of the one that leaves are gone; its neighbors tie to each other
            at = mine ? [x, x, x, 0, 0, 0, 0][k] : x
          ties[k].push([V(at - half, y, z), V(at + half, y, z)])
        })
      }
  pack.sticks('E-cadherin', ties, 0.5, HUE.amber, { times })
  // the floor, in tiles, some of which are cut away
  const tile = 2.3,
    tiles: Item[][] = times.map(() => []),
    n = Math.round(((2 * SIDE + 1.4) * W) / tile)
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * tile
    times.forEach((_, k) => tiles[k].push({ p: V(x, -1.6, -W), s: Math.abs(x) < 6.2 && k >= 3 ? 0 : 1 }))
  }
  pack.swarm('floor', block(tile * 1.12, 1.8, 3.1 * W, 8, 12), tiles, HUE.honey, { times, spec: 0.1 })
  // the mesh of fibers below
  const fibers = new Tubes()
  for (let i = 0; i < 30; i++) {
    const y = -6 - r() * 27,
      z = -9 - r() * 22,
      tilt = (r() - 0.5) * 0.5,
      long = 34 + r() * 46,
      x = (r() - 0.5) * (106 - long),
      [P] = resample(
        Array.from({ length: 7 }, (_, j) => {
          const u = j / 6 - 0.5
          return V(x + u * long, y + u * long * tilt * 0.5 + (r() - 0.5) * 3, z + (r() - 0.5) * 4)
        }),
        [1, 1],
        6,
      )
    fibers.add(P, 0.42, 6, HUE.stone)
  }
  pack.mesh('fibers', fibers.build(), { spec: 0.05 })
  // the one that leaves
  const place = (
    a: number,
    b: number,
    d: number,
    sharp: number,
    c: Vector3,
    turn: number,
    front: number,
    waist: number,
  ) => {
    const g = lump(
        15,
        (v) =>
          (Math.abs(v.x / a) ** sharp + Math.abs(v.y / b) ** sharp + Math.abs(v.z / d) ** sharp) **
          (-1 / sharp),
      ),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
      if (waist) x *= 1 - waist * Math.exp(-(((y + c.y) / 3.2) ** 2))
      if (front) {
        // drawn out into a tail behind and a broad, ruffled front
        const u = x / a
        y *= 1 - 0.75 * smooth(0.1, -1, u) * front - 0.3 * smooth(0.35, 1, u) * front
        y += front * (1.5 * u * u + 0.8 * Math.sin(u * 5))
        z *= 1 - 0.6 * smooth(0, -1, u) * front + 0.35 * smooth(0.3, 1, u) * front
        x += front * 1.1 * noise(y * 0.7, z * 0.7, 3) * smooth(0.6, 1, u)
      }
      const q = V(x, y, z)
        .applyAxisAngle(V(0, 0, 1), turn)
        .add(c)
      p.setXYZ(i, q.x, q.y, q.z)
    }
    g.computeVertexNormals()
    return g
  }
  const centre = [
      V(0, 7.6, 0),
      V(0, 7.6, 0),
      V(0, 7.2, 1),
      V(0, 1.5, 1.5),
      V(1, -8.5, 2),
      V(9, -15, 3),
      V(24, -19, 4),
    ],
    hero = [
      place(5.6, 7, 5.6, 5, centre[0], 0, 0, 0),
      place(5.6, 7, 5.6, 5, centre[1], 0, 0, 0),
      place(4.9, 6.8, 5, 2.6, centre[2], 0, 0, 0),
      place(4.6, 9.6, 4.6, 2.3, centre[3], 0, 0, 0.18),
      place(5.4, 7.2, 5, 2.1, centre[4], 0.15, 0, 0),
      place(10.5, 5, 4.8, 2, centre[5], -0.45, 0.7, 0),
      place(15, 4.8, 4.8, 2, centre[6], -0.12, 1, 0),
    ]
  pack.mesh('the cell that leaves', hero, { times, color: HUE.coral, spec: 0.2 })
  pack.balls(
    'its nucleus',
    times.map((_, k) => [
      {
        p: centre[k]
          .clone()
          .add(V(0, [-1, -1, -1, -0.5, 0, 0, 0.3][k], [3.6, 3.6, 3.2, 2.6, 2.8, 2.6, 2.6][k])),
        s: 3,
      },
    ]),
    HUE.brick,
    { times, spec: 0.1 },
  )
  return { 'loosen-0': pack }
}

export const drawings = { crypt, embryo, transfer, engulf, budding, reassort, loosen }
