// The last three ideas on the list: yeast cells that stop when it is warm, a cell that waits until
// its DNA is mended, and T cells that are tested before they may leave. Drawn by hand.
// Units: micrometres, or close to them.
import * as THREE from 'three'
import type { BufferGeometry, Vector3 } from 'three'
import { meshSDF, rng, randomDir, smin, smooth } from '../../../src/engine/geometry'
import { HUE } from '../../../src/atlas/palette'
import { Pack, type Item } from '../pack'
import { V } from '../molecules'
import {
  beads,
  body,
  even,
  FATHER,
  half,
  loose,
  mergeHalves,
  MOTHER,
  rod,
  shift,
  type Strand,
} from './cells-that-divide'

const Z = V(0, 0, 1),
  Y = V(0, 1, 0),
  turned = (a: number) => new THREE.Quaternion().setFromAxisAngle(Z, a)

// ---- yeast, cool and warm ---------------------------------------------------
/** Radius of a ball of 42 cubic micrometres. */
const YEAST = 2.16
/** How far the middle of a bud of this radius is from the middle of its mother. */
const reach = (bud: number) => YEAST + bud * 0.72
/** A yeast cell with a bud on its right; 0 means no bud. */
function yeast(bud: number, A = 40, B = 22) {
  const c = reach(bud),
    from = -YEAST,
    to = bud ? c + bud : YEAST,
    line: THREE.Vector2[] = []
  for (let i = 0; i <= A; i++) {
    const x = from + (to - from) * (0.5 - 0.5 * Math.cos((i / A) * Math.PI)),
      f = (q: number) => {
        const mother = Math.hypot(x, q) - YEAST
        return bud ? smin(mother, Math.hypot(x - c, q) - bud, 0.3) : mother
      }
    let lo = 0,
      hi = YEAST * 1.3
    if (f(0) < 0)
      for (let k = 0; k < 26; k++) {
        const m = (lo + hi) / 2
        if (f(m) < 0) lo = m
        else hi = m
      }
    line.push(new THREE.Vector2(i === 0 || i === A ? 0 : lo, x))
  }
  // a lathe turns around y; lay it down along x
  return new THREE.LatheGeometry(line, B).rotateZ(-Math.PI / 2)
}
/** Rows of cells: size of the bud, and which way it points. */
const ROWS: [name: string, y: number, cells: [bud: number, angle: number][]][] = [
  [
    'cool',
    12.4,
    [
      [0, 0],
      [0.75, 0.9],
      [1.25, 0.35],
      [1.75, -0.1],
      [0, 0],
    ],
  ],
  [
    'warm, first gene',
    -0.6,
    [
      [0.55, 0.9],
      [0.55, 2.3],
      [0.55, 0.2],
      [0.55, 1.4],
      [0.55, 2.8],
    ],
  ],
  [
    'warm, second gene',
    -13.6,
    [
      [1.7, 0.16],
      [1.7, -0.14],
      [1.7, 0.1],
      [1.7, -0.18],
      [1.7, 0.12],
    ],
  ],
]
export function warm() {
  const pack = new Pack(),
    nuclei: { p: Vector3; q: THREE.Quaternion; s: Vector3 }[] = []
  for (const [name, y, cells] of ROWS) {
    const shapes = cells.map(([bud, angle], i) => {
      const q = turned(angle),
        long = bud ? reach(bud) + bud - YEAST : 0,
        at = V((i - 2) * 8.7, y, 0).sub(V(long / 2, 0, 0).applyQuaternion(q)),
        put = (x: number, s: Vector3) => nuclei.push({ p: V(x, 0, 0).applyQuaternion(q).add(at), q, s })
      if (bud === 1.7)
        put(reach(bud) * 0.6, V(1.25, 0.62, 0.62)) // stuck halfway into the bud
      else if (bud > 1.7) {
        put(-0.5, V(0.75, 0.75, 0.75))
        put(reach(bud) + 0.2, V(0.75, 0.75, 0.75))
      } else put(bud ? 0.35 : 0, V(0.9, 0.9, 0.9))
      return shift(yeast(bud), at, q)
    })
    body(pack, name, [mergeHalves(...shapes)], [0], HUE.honey)
  }
  const ball = new THREE.SphereGeometry(1, 20, 14)
  pack.mesh(
    'nuclei',
    mergeHalves(...nuclei.map(({ p, q, s }) => shift(ball.clone().scale(s.x, s.y, s.z), p, q))),
    { color: HUE.iris, spec: 0.2 },
  )
  return { 'warm-0': pack }
}

// ---- a cell that waits ------------------------------------------------------
/** Same hours and colors as the clock of the cell cycle. */
const ARCS: [name: string, hours: number, color: string, from: number, to: number][] = [
  ['G1', 6.7, HUE.sky, -1, 0],
  ['S', 8.8, HUE.honey, -1, 0],
  ['G2', 3.2, HUE.leaf, 0, 0.17],
  ['M', 0.8, HUE.brick, 0.68, 0.96],
]
export function waiting() {
  const pack = new Pack(),
    RING = 13.1,
    on = (hour: number, r = RING) => {
      const a = (hour / 19.5) * 2 * Math.PI
      return V(Math.sin(a) * r, Math.cos(a) * r, 0)
    }
  let hour = 0
  for (const [name, hours, color, from, to] of ARCS) {
    const a = hour + 0.22,
      b = hour + hours - 0.22,
      n = Math.max(4, Math.round((b - a) * 30)),
      spots = Array.from({ length: n }, (_, i) => on(a + ((b - a) * i) / (n - 1)))
    hour += hours
    pack.balls(
      `track ${name}`,
      spots.map((p) => ({ p, s: 0.34 })),
      HUE.stone,
      { spec: 0.1 },
    )
    if (to === 0) {
      pack.balls(
        name,
        spots.map((p) => ({ p, s: 0.85 })),
        color,
        { spec: 0.2 },
      )
      continue
    }
    const times = [0, from, to, 1].filter((t, i, l) => !i || t > l[i - 1]),
      states = times.map((t) => spots.map((p): Item => ({ p, s: t >= to ? 0.85 : 0 })))
    pack.balls(name, states, color, {
      times,
      spread: 24,
      delays: states.slice(1).map(() => spots.map((_, i) => i / n)),
      spec: 0.2,
    })
  }
  // the gate before M: it shuts when the DNA breaks and opens when it is whole
  const shut = [0, 0, 1, 1, 0, 0],
    at = 18.7
  pack.sticks(
    'gate',
    shut.map((k): [Vector3, Vector3][] => [[on(at, RING - 1.9 * k), on(at, RING + 1.9 * k)]]),
    0.36,
    HUE.ink,
    { times: [0, 0.12, 0.19, 0.6, 0.67, 1] },
  )

  const times = [0, 0.08, 0.14, 0.4, 0.54, 0.68, 0.75, 0.81, 0.91, 1],
    REST = 5, // up to this moment the nucleus is at rest
    r0 = 5.7,
    R = r0 / 0.794,
    ce = r0 + 0.3,
    last = times.length - 1,
    cut = times.map((_, k): [number, number, number] =>
      k === last ? [ce, r0, 0.01] : k === last - 1 ? [3.6, r0 * 1.1, 1.4] : [0, R, 0.01],
    )
  for (const side of [-1, 1] as const)
    body(
      pack,
      `cell ${side}`,
      cut.map(([c, r, k]) => half(side, c, r, k)),
      times,
      HUE.peach,
    )
  const N = 70,
    T = 0.42,
    IN = 5,
    two = [
      { long: 3.4, y: 2.2, color: MOTHER },
      { long: 2.6, y: -2.1, color: FATHER },
    ],
    // the broken thread runs across the front, where nothing hides it
    BREAK = 35,
    cross = (side: number): Strand => {
      const p = Array.from({ length: N }, (_, i) => {
        const u = (i - BREAK) / BREAK
        return V(
          3.9 * Math.sin(u * 1.75) + 0.3 * Math.sin(u * 8),
          1.5 + 0.8 * Math.sin(u * 4.6) + side * 0.4 - 1.3 * u * u,
          2.3 * Math.cos(u * 2.6) + 0.3 * side,
        )
      })
      return { p, r: p.map(() => 0.3) }
    },
    gap = [0, 0, 1, 1, 0, 0]
  const strands = times.map((_, k) =>
    two.flatMap((c, i) =>
      ([-1, 1] as const).map((side): Strand => {
        if (k <= REST) {
          if (i) {
            const s = loose(N, V(0, -2.2, -0.4), V(0, -0.9, -0.4), 3.3, 0.37, 0.27, rng(33))
            s.p.forEach((p) => p.add(V(side * 0.22, side * 0.12, side * 0.16)))
            return s
          }
          const s = cross(side)
          if (side > 0)
            s.p.forEach((p, j) => {
              const d = j - BREAK + 0.5,
                w = gap[k] * Math.exp(-Math.abs(d) / 7)
              p.add(V(Math.sign(d) * 1.1 * w, 1.1 * w, 0.5 * w))
            })
          return s
        }
        if (k === last) {
          const home = V(side * ce, 0, 0)
          return loose(N, home.clone().add(V(0, c.y * 0.45, 0)), home, 2.7, 0.33, 0.22, rng(31 + i))
        }
        if (k < last - 1)
          return rod(N, c.long, T, V(side * T * 0.85, c.y, 0), Y, V(side, 0, 0), { splay: 0.3 })
        return rod(N, c.long * 0.95, T, V(side * 5.6, c.y * 0.7, 0), Y, V(-side, 0, 0), { fold: 0.6 })
      }),
    ),
  )
  pack.balls(
    'chromosomes',
    strands.map(beads),
    two.flatMap((c) => Array.from({ length: N * 2 }, () => c.color)),
    { times, spec: 0.2 },
  )
  // the two raw ends, and the proteins that hold and mend them
  const ends = strands.map((s) => [s[1].p[BREAK - 1], s[1].p[BREAK]])
  pack.balls(
    'broken ends',
    times.map((_, k) => ends[k].map((p): Item => ({ p, s: k === 2 || k === 3 ? 0.5 : 0 }))),
    HUE.brick,
    { times, spec: 0.2 },
  )
  const crew = even(9),
    r = rng(5),
    away = crew.map((d) =>
      d
        .clone()
        .multiplyScalar(2.6)
        .add(V(0, 0.4, 0.6))
        .add(randomDir(r).multiplyScalar(0.4)),
    ),
    came = [0, 0.14, 0.24, 0.34, 0.54, 0.6, 0.67, 1],
    mid = ends[3][0].clone().lerp(ends[3][1], 0.5),
    whole = ends[4][0].clone().lerp(ends[4][1], 0.5)
  pack.balls(
    'mending proteins',
    came.map((_, k) =>
      crew.map((d, i): Item => {
        const near = k >= 3 && k <= 5,
          c = k >= 4 ? whole : mid
        return near
          ? // around the ends, but not in front of them
            { p: c.clone().add(V(d.x * 1.25, d.y * 0.8, d.z * 0.45 - 0.35)), s: 0.42 }
          : { p: away[i].clone(), s: k === 2 ? 0.42 : 0 }
      }),
    ),
    HUE.sea,
    { times: came, spread: 0.6, spec: 0.2 },
  )

  // open in front, so that nothing lies over the DNA
  const dots = even(620).filter((d) => d.z < 0.3),
    few = even(420).filter((d) => d.z < 0.3)
  pack.balls(
    'nuclear envelope',
    times.map((_, k) => dots.map((d): Item => ({ p: d.clone().multiplyScalar(IN), s: k <= REST ? 0.1 : 0 }))),
    HUE.iris,
    { times, spread: 1.2, spec: 0.1 },
  )
  for (const side of [-1, 1])
    pack.balls(
      `new envelope ${side}`,
      times.map((_, k) =>
        few.map((d): Item => ({ p: V(side * ce, 0, 0).addScaledVector(d, 3.4), s: k === last ? 0.1 : 0 })),
      ),
      HUE.iris,
      { times, spread: 0.6, spec: 0.1 },
    )
  const rays = times.map((_, k) =>
    ([-1, 1] as const).flatMap((side, e) => {
      const from = V(side * (k < last - 1 ? 5.2 : 7.4), 0, 0),
        up = k > REST && k < last ? 1 : 0
      return [
        ...two.flatMap((_c, i) =>
          [-0.13, 0, 0.13].map((o): [Vector3, Vector3] => [
            from,
            up ? strands[k][i * 2 + e].p[Math.round(0.42 * (N - 1))].clone().add(V(0, o, 0)) : from,
          ]),
        ),
        ...Array.from({ length: 7 }, (_, j): [Vector3, Vector3] => {
          const a = (j / 7) * 6.283
          return [from, from.clone().add(V(side * 0.4, Math.cos(a), Math.sin(a)).multiplyScalar(up))]
        }),
      ]
    }),
  )
  pack.sticks('spindle', rays, 0.055, HUE.sea, { times })
  return { 'waiting-0': pack, ends: ends[3], gate: on(at) }
}

// ---- a test for young T cells -----------------------------------------------
const TOP = -6, // the skin of the cell that shows pieces of the body
  SHOWN = TOP + 2.1, // the height of the pieces
  R = 2.8,
  ARM = 0.85
interface Young {
  /** where it waits, where it lands, where it goes */
  from: [number, number]
  x: number
  to?: [number, number]
  /** when it sets off, lands and lifts */
  when: [number, number, number]
  color: string
  tip: BufferGeometry
}
const YOUNG: Young[] = [
  {
    from: [-17.6, 8.4],
    x: -17,
    to: [1.2, 11.6],
    when: [0.04, 0.24, 0.64],
    color: HUE.leaf,
    tip: new THREE.BoxGeometry(0.76, 0.76, 0.76),
  },
  {
    from: [-10.2, 12],
    x: -8.5,
    when: [0.07, 0.28, 2],
    color: HUE.amber,
    tip: new THREE.SphereGeometry(0.48, 14, 10),
  },
  {
    from: [-3.4, 8.2],
    x: 0,
    to: [9.2, 8.2],
    when: [0.1, 0.3, 0.58],
    color: HUE.berry,
    tip: new THREE.ConeGeometry(0.52, 0.9, 14),
  },
  {
    from: [4, 12],
    x: 8.5,
    when: [0.15, 0.35, 2],
    color: HUE.navy,
    tip: new THREE.OctahedronGeometry(0.6),
  },
  {
    from: [12, 8.2],
    x: 17,
    to: [17.2, 11.8],
    when: [0.1, 0.3, 0.35],
    color: HUE.plum,
    tip: new THREE.CylinderGeometry(0.45, 0.45, 0.66, 14),
  },
]
/** The pieces shown at each spot, left and right of its middle. */
const SHOW = [-1.95, -0.65, 0.65, 1.95]
export function thymus() {
  const pack = new Pack(),
    n = 49,
    times = Array.from({ length: n }, (_, k) => k / (n - 1)),
    even12 = { times, spread: -1 },
    mix = (a: number, b: number, t: number) => a + (b - a) * t,
    // 0 to 1 while a cell clings too tightly, and while it dies
    cling = (y: Young, t: number) => (y.to ? 0 : smooth(y.when[1], y.when[1] + 0.14, t)),
    dies = (y: Young, t: number) => (y.to ? 0 : smooth(y.when[1] + 0.28, y.when[1] + 0.42, t)),
    high = SHOWN + 0.75 + ARM + R,
    centre = (y: Young, t: number) => {
      const down = smooth(y.when[0], y.when[1], t),
        p = V(mix(y.from[0], y.x, down), mix(y.from[1], high, down), 0)
      if (y.to) {
        // first straight up, then away
        const up = smooth(y.when[2], y.when[2] + 0.2, t),
          off = smooth(y.when[2] + 0.06, y.when[2] + 0.32, t)
        p.set(mix(p.x, y.to[0], off), mix(p.y, y.to[1], up), 0)
      }
      p.y -= 0.55 * cling(y, t)
      return p
    },
    size = (y: Young, t: number) => 1 - dies(y, t)

  // the cell that shows pieces of the body
  const mound = meshSDF(
    (x, y, z) => {
      const q = [Math.abs(x) - 17.6, Math.abs(y - TOP + 3.9) - 0.1, Math.abs(z) - 1.4],
        out = Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0))
      return (
        out + Math.min(Math.max(q[0], q[1], q[2]), 0) - 3.8 + 0.18 * Math.sin(x * 0.7) * Math.cos(z * 0.6)
      )
    },
    [-24, TOP - 10, -7],
    [24, TOP + 1.5, 7],
    0.75,
  )
  body(pack, 'showing cell', [mound], [0], HUE.lilac)
  pack.mesh('its nucleus', new THREE.SphereGeometry(1, 30, 20).scale(5, 1.9, 2).translate(11, TOP - 4.2, 0), {
    color: HUE.iris,
    spec: 0.1,
  })
  const stands = YOUNG.flatMap((y) => SHOW.map((d) => V(y.x + d, SHOWN, 0)))
  pack
    .sticks(
      'stands',
      stands.map((p): [Vector3, Vector3] => [V(p.x, TOP - 0.4, 0), V(p.x, SHOWN - 0.4, 0)]),
      0.17,
      HUE.blue,
    )
    .balls(
      'holders',
      stands.flatMap((p) => [-0.3, 0.3].map((o) => ({ p: V(p.x + o, SHOWN - 0.42, 0), s: 0.42 }))),
      HUE.blue,
      { spec: 0.2 },
    )
    .balls(
      'pieces of the body',
      stands.map((p) => ({ p: p.clone().add(V(0, 0.08, 0.1)), s: 0.36 })),
      HUE.ink,
      { spec: 0.2 },
    )

  // the young T cells
  const ball = new THREE.SphereGeometry(R, 32, 22),
    bodies = times.map((t) => YOUNG.map((y): Item => ({ p: centre(y, t), s: size(y, t) })))
  pack
    .swarm('T cells back', ball, bodies, HUE.sky, {
      ...even12,
      side: 'back',
      alpha: 0.35,
      alphaRim: 0.7,
      alphaPow: 1.4,
      rimAmt: 0.1,
      order: 3,
      spec: 0.2,
    })
    .swarm('T cells', ball, bodies, HUE.sky, {
      ...even12,
      alpha: 0.06,
      alphaRim: 0.95,
      alphaPow: 2.4,
      rimAmt: 0.15,
      order: 12,
      spec: 0.4,
    })
    .swarm('nuclei', new THREE.SphereGeometry(1.75, 24, 16), bodies, HUE.iris, { ...even12, spec: 0.1 })

  const dirs = even(17).map((d) => d.applyAxisAngle(V(1, 0, 0), 0.35))
  YOUNG.forEach((y, i) => {
    // the receptors that take hold are those that already point down
    const low = dirs
        .map((d, j) => [d.y - Math.abs(d.z) * 0.2, j])
        .sort((a, b) => a[0] - b[0])
        .slice(0, y.to ? 1 : 4)
        .map(([, j]) => j)
        .sort((a, b) => dirs[a].x - dirs[b].x),
      tips = (t: number) => {
        const c = centre(y, t),
          s = size(y, t),
          touch = smooth(y.when[1] - 0.07, y.when[1], t) * (1 - smooth(y.when[2], y.when[2] + 0.05, t)),
          tight = cling(y, t)
        return dirs.map((d, j) => {
          const free = c.clone().addScaledVector(d, (R + ARM) * s),
            k = low.indexOf(j)
          if (k < 0) return free
          const goal = V(y.x + SHOW[y.to ? 2 : k], SHOWN + 0.75, 0)
          // the first one holds at once, the others follow
          return free.lerp(goal, (y.to || k === 2 ? touch : tight) * smooth(0.8, 1, s))
        })
      },
      root = (p: Vector3, c: Vector3, s: number) =>
        c.clone().add(
          p
            .clone()
            .sub(c)
            .setLength(R * 0.96 * s),
        )
    pack
      .sticks(
        `receptors ${i}`,
        times.map((t) => {
          const c = centre(y, t),
            s = size(y, t)
          return tips(t).map((p): [Vector3, Vector3] => (s < 0.02 ? [c, c] : [root(p, c, s), p]))
        }),
        0.15,
        y.color,
        even12,
      )
      .swarm(
        `receptor tips ${i}`,
        y.tip,
        times.map((t) => {
          const c = centre(y, t),
            s = size(y, t)
          return tips(t).map((p): Item => ({
            p,
            s,
            q: new THREE.Quaternion().setFromUnitVectors(Y, p.clone().sub(c).normalize()),
          }))
        }),
        y.color,
        { ...even12, spec: 0.2 },
      )
    if (y.to) return
    // it falls apart into small closed bags
    const r = rng(70 + i),
      bits = even(20).map((d) => ({ d, far: 2.1 + r() * 1.5, s: 0.62 + r() * 0.5 }))
    pack.balls(
      `remains ${i}`,
      times.map((t) => {
        const c = centre(y, t),
          k = dies(y, t),
          fall = smooth(y.when[1] + 0.4, y.when[1] + 0.62, t)
        return bits.map(({ d, far, s }): Item => {
          const p = c.clone().addScaledVector(d, mix(1.1, far, k))
          // and settles in a low heap
          p.y = mix(p.y, SHOWN + 1.1 + (p.y - c.y + far) * 0.3, fall)
          return { p, s: s * smooth(0, 0.6, k) * mix(1, 0.66, fall) }
        })
      }),
      bits.map((_, j) => (j % 4 === 1 ? HUE.iris : HUE.sky)),
      { ...even12, spec: 0.2 },
    )
  })
  return { 'thymus-0': pack }
}

export const drawings = { warm, waiting, thymus }
