// Molecular machines and moving parts. Units: nanometres; the ribosome is in ångströms.
import { HUE } from '../../../src/atlas/palette'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { readFileSync } from 'node:fs'
import { Tubes, noise, randomDir, randomQuat, rng } from '../../../src/engine/geometry'
import { Pack, type Item } from '../pack'
import { placeById } from '../../../src/atlas/places'
import { V, align, centre, paint, readPDB, skin } from '../molecules'
import { ldl } from './lipids'
import { STRAND, nucleosome } from './nucleic'

const nm = <T extends { p: Vector3 }>(a: T[]) => a.map((x) => ({ ...x, p: x.p.clone().multiplyScalar(0.1) }))

export function ribosome() {
  const pts = readFileSync('build/atlas/data/4UG0.txt', 'utf8')
      .split('\n')
      .filter((l) => l && l[0] !== '#')
      .map((l) => {
        const [chain, name, x, y, z] = l.split(' ')
        return { chain, name, p: V(+x, +y, +z) }
      }),
    small = (c: string) => c[0] === 'S',
    rna = (a: { name: string }) => a.name !== 'CA',
    A = pts.filter((a) => small(a.chain)),
    B = pts.filter((a) => !small(a.chain)),
    ca = centre(A),
    cb = centre(B),
    atoms = align(pts, centre(pts), ca.clone().sub(cb), V(0.2, 0.1, 1))
  const color = (a: (typeof atoms)[number]) =>
    small(a.chain) ? (rna(a) ? HUE.amber : HUE.brick) : rna(a) ? HUE.blue : HUE.navy
  const build = (h: number, grow: number) => {
    const pack = new Pack()
    for (const [name, mine] of [
      ['small subunit', atoms.filter((a) => small(a.chain))],
      ['large subunit', atoms.filter((a) => !small(a.chain))],
    ] as const)
      pack.mesh(
        name,
        paint(
          skin(
            mine.map((a) => ({ p: a.p, r: grow })),
            h,
            0,
            1.5,
          ),
          mine,
          color,
          Math.max(9, h * 2),
        ),
        { spec: 0.16 },
      )
    return pack
  }
  return { 'ribosome-0': build(11, 6.5), 'ribosome-1': process.env.HD ? build(1.7, 3.5) : build(3.4, 3.9) }
}

/** 1JFF: one tubulin pair, upright, its outer face towards +x. */
export function tubulin(h = 0.8) {
  const raw = nm(readPDB('1JFF')),
    protein = raw.filter((a) => a.chain === 'A' || a.chain === 'B'),
    drug = raw.filter((a) => a.res === 'TA1'),
    a = centre(protein.filter((x) => x.chain === 'A' && x.name === 'CA')),
    b = centre(protein.filter((x) => x.chain === 'B' && x.name === 'CA')),
    axis = b.clone().sub(a),
    // the drug taxol sits on the inner wall, so away from it is out
    out = b.clone().sub(centre(drug))
  const y = axis.clone().normalize(),
    x = out.addScaledVector(y, -out.dot(y)).normalize(),
    z = x.clone().cross(y),
    m = new THREE.Matrix4().makeBasis(x, y, z).transpose(),
    mid = a.clone().add(b).multiplyScalar(0.5),
    atoms = protein
      .filter((t) => ['CA', 'CB', 'C', 'O', 'N'].includes(t.name))
      .map((t) => ({ ...t, p: t.p.clone().sub(mid).applyMatrix4(m) }))
  return paint(
    skin(
      atoms.map((t) => ({ p: t.p, r: 0.24 })),
      h,
      0,
      1.7,
    ),
    atoms,
    (t) => (t.chain === 'A' ? HUE.sea : HUE.mint),
    0.9,
  )
}
const PF = 13,
  RISE = 8.0,
  TUBE = 11.2
const lattice = (layer: number, k: number): Item => {
  const a = (k / PF) * Math.PI * 2
  return {
    p: V(TUBE * Math.cos(a), (layer + (k * 1.5) / PF) * RISE, -TUBE * Math.sin(a)),
    q: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a),
  }
}

export function microtubule() {
  const layers = 25,
    seed = 7,
    r = rng(6),
    each = Array.from({ length: layers * PF }, (_, i) => [Math.floor(i / PF), i % PF]),
    H = layers * RISE,
    down = (s: Item): Item => ({ ...s, p: s.p.clone().add(V(0, -H / 2, 0)) }),
    fixed = each.map(([l, k]) => down(lattice(l, k))),
    free = (far: number) => (): Item => {
      const d = randomDir(r)
      return {
        p: V(d.x * far, (r() - 0.35) * H * 0.9, d.z * far * 0.7).add(V(Math.sign(d.x) * 22, 0, 0)),
        q: randomQuat(r),
      }
    },
    start = each.map(([l], i) => (l < seed ? fixed[i] : free(75)())),
    // shrinking: strands curl outwards from the end and break off
    curl = each.map(([l, k], i): Item => {
      if (l < seed) return fixed[i]
      const a = (k / PF) * Math.PI * 2,
        out = V(Math.cos(a), 0, -Math.sin(a)),
        roll = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0).cross(out).normalize(), 1.9),
        drop = 26 + r() * 40
      return {
        p: fixed[i].p
          .clone()
          .addScaledVector(out, drop)
          .add(V((r() - 0.5) * 26, -14 - r() * 26, (r() - 0.5) * 26)),
        q: roll.multiply(fixed[i].q!),
      }
    }),
    grow = each.map(([l], i) =>
      l < seed ? 0 : ((l - seed) / (layers - seed)) * 0.94 + 0.06 * ((i * 0.618) % 1),
    ),
    shrink = grow.map((d) => 1 - d)
  return {
    'microtubule-0': new Pack().swarm('tubulin', tubulin(), [start, fixed, fixed, curl], HUE.white, {
      times: [0, 0.54, 0.62, 1],
      delays: [grow, grow, shrink],
      spread: 5,
      spec: 0.18,
      drift: 0.25,
    }),
  }
}

/** Kinesin walks: one head stays put while the other swings 16 nm ahead. */
export function motor() {
  const r = rng(23),
    layers = 26,
    H = layers * RISE,
    track: Item[] = []
  for (let l = 0; l < layers; l++) for (let k = 0; k < PF; k++) track.push(lattice(l, k))
  // lay the tube along x; one strand of it faces up
  const lie = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)),
    flat = track.map((t): Item => ({
      p: t.p
        .clone()
        .add(V(0, -H / 2, 0))
        .applyQuaternion(lie),
      q: lie.clone().multiply(t.q!),
    }))
  const raw = nm(readPDB('3KIN')).filter(
      (a) => a.chain === 'A' && a.i < 326 && ['CA', 'C', 'N', 'O', 'CB'].includes(a.name),
    ),
    head = align(raw, centre(raw), V(0.2, 1, 0.1), V(0, 0.2, 1)),
    shape = paint(
      skin(
        head.map((a) => ({ p: a.p, r: 0.24 })),
        0.45,
        0,
        1.7,
      ),
      head,
      () => HUE.white,
      0.9,
    )
  // Every step is drawn as a swing up, over and down, so it needs a state in the middle.
  const steps = 14,
    top = TUBE + 4.6,
    studs = Array.from({ length: 90 }, () => randomDir(r)),
    heads: Item[][] = [],
    cargo: Item[][] = [],
    rods: [Vector3, Vector3][][] = [],
    at = [-64, -56]
  const save = (lift: number, moving: number, x: number) => {
    const p = at.map((v, i) => V(i === moving ? x : v, top + (i === moving ? lift : 0), i ? 1.1 : -1.1)),
      mid = p[0].clone().add(p[1]).multiplyScalar(0.5),
      neck = mid.clone().add(V(0, 5.6, 0)),
      load = mid.clone().add(V(-8, 41, 0))
    heads.push(
      p.map((q, i) => ({
        p: q,
        q: new THREE.Quaternion().setFromEuler(
          new THREE.Euler(0, i ? 0.4 : -0.3, i === moving ? lift * -0.07 : 0),
        ),
      })),
    )
    cargo.push([
      { p: load, s: 19 },
      ...studs.map((d) => ({ p: load.clone().addScaledVector(d, 19), s: 1.7 })),
    ])
    rods.push([
      [p[0].clone().add(V(0, 2, 0)), neck],
      [p[1].clone().add(V(0, 2, 0)), neck],
      [neck, load.clone().add(V(3, -18, 0))],
    ])
  }
  save(0, -1, 0)
  for (let k = 0; k < steps; k++) {
    const m = k % 2,
      goal = at[1 - m] + RISE
    save(4.2, m, (at[m] + goal) / 2)
    at[m] = goal
    save(0, -1, 0)
  }
  const n = heads.length,
    times = Array.from({ length: n }, (_, i) => i / (n - 1))
  return {
    'motor-0': new Pack()
      .swarm('microtubule', tubulin(), flat, HUE.white, { spec: 0.16 })
      .swarm('kinesin', shape, heads, [HUE.berry, HUE.amber], { times, spec: 0.25 })
      .sticks('stalk', rods, 0.75, HUE.plum, { times })
      .balls('vesicle', cargo, [HUE.honey, ...studs.map((_, i) => [HUE.sea, HUE.berry, HUE.blue][i % 3])], {
        times,
        spec: 0.4,
      }),
  }
}

/** Beads on a string: nucleosomes joined by bare DNA. The middle one is a place itself. */
export function chromatin(beadPacks: ReturnType<typeof nucleosome>) {
  const r = rng(14),
    R = 72,
    hero = placeById.get('dna')!,
    bare = V(...hero.at),
    axis = V(0, 1, 0).applyEuler(new THREE.Euler(...hero.turn!)),
    walk: Vector3[] = [V()]
  const grow = (dir: 1 | -1, put: (p: Vector3) => void) => {
    let p = V(),
      d = V(dir * 0.75, 0.62, -0.1).normalize()
    for (let i = 0; i < 38; i++)
      for (let tries = 0; tries < 80; tries++) {
        const e = d
            .clone()
            .add(randomDir(r).multiplyScalar(tries ? 1 : 0.2))
            .normalize(),
          q = p.clone().addScaledVector(e, 19 + r() * 6),
          t = q.clone().sub(bare),
          aside = t.addScaledVector(axis, -t.dot(axis)).length()
        // keep clear of the edge, of other beads, and of the view of both places inside
        if (
          q.length() > R ||
          walk.some((b) => b.distanceTo(q) < 15) ||
          (q.z > -6 && Math.hypot(q.x, q.y) < 17) ||
          (aside < 15 && q.z > -10)
        )
          continue
        d = e
        p = q
        walk.push(q)
        put(q)
        break
      }
  }
  const right: Vector3[] = [],
    left: Vector3[] = []
  grow(1, (p) => right.push(p))
  grow(-1, (p) => left.push(p))
  const line = [...left.reverse(), V(), ...right],
    ends = beadPacks.ends.map((e) => e.clone().multiplyScalar(0.1)),
    beads = line.map((p, i) => {
      if (!p.lengthSq()) return { p, q: new THREE.Quaternion() }
      const mid = (line[i - 1] ?? p)
        .clone()
        .add(line[i + 1] ?? p)
        .multiplyScalar(0.5)
        .sub(p)
      if (mid.lengthSq() < 1) mid.set(0.2, 1, 0.1)
      return {
        p,
        q: new THREE.Quaternion()
          .setFromUnitVectors(V(0, 1, 0), mid.normalize())
          .multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6.28)),
      }
    }),
    thread = new Tubes()
  /** Two strands wound around a path: 3.4 nm for a turn, like the real thing. */
  const wind = (points: Vector3[], phase = 0, taper = false) => {
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal'),
      length = curve.getLength(),
      n = Math.max(8, Math.round(length / 0.42)),
      frames = curve.computeFrenetFrames(n),
      strands: Vector3[][] = [[], []]
    for (let i = 0; i <= n; i++) {
      const c = curve.getPointAt(i / n),
        a = phase + ((i / n) * length * 2 * Math.PI) / 3.4
      for (const k of [0, 1]) {
        const b = a + (k ? 2.5 : 0)
        strands[k].push(
          c
            .clone()
            .addScaledVector(frames.normals[i], 0.86 * Math.cos(b))
            .addScaledVector(frames.binormals[i], 0.86 * Math.sin(b)),
        )
      }
    }
    strands.forEach((s, k) =>
      thread.add(
        s,
        s.map((_, i) => 0.42 * (taper ? Math.min(1, 0.12 + i / 9) : 1)),
        taper ? 10 : 6,
        STRAND[k],
      ),
    )
  }
  for (let i = 0; i < beads.length - 1; i++) {
    const [a, b] = [beads[i], beads[i + 1]],
      out = ends[1].clone().applyQuaternion(a.q),
      into = ends[0].clone().applyQuaternion(b.q),
      p = a.p.clone().add(out),
      q = b.p.clone().add(into),
      s = p.distanceTo(q) * 0.3
    wind(
      [p, p.clone().addScaledVector(out.normalize(), s), q.clone().addScaledVector(into.normalize(), s), q],
      i,
    )
  }
  // a bare stretch passes in front, with a gap where the measured DNA sits
  for (const s of [1, -1]) {
    const from = bare.clone().addScaledVector(axis, 2.5 * s)
    wind(
      [
        from,
        from.clone().addScaledVector(axis, 8 * s),
        from
          .clone()
          .addScaledVector(axis, 18 * s)
          .add(V(4, 0, -5)),
        from
          .clone()
          .addScaledVector(axis, 30 * s)
          .add(V(16, 0, -26)),
      ],
      s,
      true,
    )
  }
  return { thread: thread.build(), beads: beads.filter((b) => b.p.lengthSq() > 0) }
}

/** The membrane folds inwards around its cargo, closes, and lets go. Outside is up. */
export function endocytosis() {
  const R = 46, // radius of the finished bubble, middle of its wall
    S0 = 2.05 * R, // the pit starts as a flat disc of this radius
    OUT = 170,
    A = 60,
    r = rng(19)
  // open angle of the cap, sink of the cap centre, width of the ring where cap meets sheet
  const steps = [0.02, 0.8, 1.6, 2.35, 2.86, 3.02, 3.14159, 3.14159],
    times = [0, 0.16, 0.34, 0.52, 0.66, 0.74, 0.8, 1],
    sunk = [0, 0, 0, 0, 0, 0, 10, 62]
  const ring = (k: number) => {
    const open = steps[k],
      ball = Math.max(R, S0 / open)
    return { ball, open, r: ball * Math.sin(open) }
  }
  /** Point on the sheet at distance s from the centre, in step k. */
  const cap = (k: number, s: number, a: number, lift = 0) => {
    const { ball, open } = ring(k),
      f = (s / S0) * open,
      neck = -Math.min(14, ball * Math.sin(open) * 0.25 + 5) * (open > 0.3 ? 1 : 0),
      // the rim of the cap stays near the sheet; the rest hangs below it
      y0 = neck - ball * (Math.cos(f) - Math.cos(open)) - sunk[k],
      n = V(Math.sin(f) * Math.cos(a), -Math.cos(f), Math.sin(f) * Math.sin(a)),
      p = V(ball * n.x, y0, ball * n.z)
    return { p: p.addScaledVector(n, -lift), n }
  }
  /** The back half of the membrane, cut open so the inside shows. T: half its thickness. */
  const T = 2.6,
    B = 40,
    outside = new THREE.Color(HUE.coral),
    within = new THREE.Color(HUE.coral),
    cut = new THREE.Color(HUE.sand)
  const wall = (k: number, part: 'cap' | 'sheet') => {
    const { r: rr, open, ball } = ring(k),
      neck = -Math.min(14, ball * Math.sin(open) * 0.25 + 5) * (open > 0.3 ? 1 : 0),
      healed = k >= 6,
      at = (i: number, a: number, off: number) => {
        if (part === 'cap') return cap(k, (i / A) * S0, a, off).p
        const u = (i / A) ** 1.5,
          q = Math.max(rr, 0.01) + u * (OUT - Math.max(rr, 0.01)),
          dip = healed ? (k === 6 ? neck * 0.6 : 0) * Math.exp(-q / 9) : neck * Math.exp(-(q - rr) / 8),
          wave = 2.4 * noise(q * Math.cos(a) * 0.02, 1, q * Math.sin(a) * 0.02) * Math.min(1, u * 3)
        return V(q * Math.cos(a), dip + off + wave, q * Math.sin(a))
      }
    const pos: number[] = [],
      col: number[] = [],
      idx: number[] = []
    const grid = (w: number, point: (i: number, j: number) => Vector3, c: THREE.Color, flip: boolean) => {
      const first = pos.length / 3
      for (let i = 0; i <= A; i++)
        for (let j = 0; j <= w; j++) {
          pos.push(...point(i, j).toArray())
          col.push(c.r, c.g, c.b)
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
    grid(B, (i, j) => at(i, turn(j), T), outside, true)
    grid(B, (i, j) => at(i, turn(j), -T), within, false)
    grid(1, (i, j) => at(i, Math.PI, j ? T : -T), cut, true)
    grid(1, (i, j) => at(i, 0, j ? T : -T), cut, false)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const pack = new Pack(),
    K = steps.map((_, k) => k)
  for (const part of ['cap', 'sheet'] as const)
    pack.mesh(
      'membrane ' + part,
      K.map((k) => wall(k, part)),
      { times, side: 'double', spec: 0.25 },
    )
  // cargo: LDL particles, each held by a receptor
  const seats = [
      [0, 0],
      ...[0, 0.5, 1].map((f) => [0.36, f]),
      ...[0, 1 / 3, 2 / 3, 1].map((f) => [0.68, f]),
    ].map(([s, f]) => ({ s: s * S0, a: -f * Math.PI })),
    cargo = K.map((k) =>
      seats.map(({ s, a }, i): Item => {
        const { p, n } = cap(k, s, a),
          off = 17 + (k === 0 ? 34 + 9 * (i % 3) : 0)
        return {
          p: p.addScaledVector(n, -off).add(k ? V() : V((r() - 0.5) * 30, 0, (r() - 0.5) * 30)),
          s: 10.5,
        }
      }),
    )
  pack.balls('LDL', cargo, HUE.honey, { times, spec: 0.35, drift: 0.8 })
  pack.sticks(
    'receptors',
    K.map((k) =>
      seats.map(({ s, a }) => {
        const { p, n } = cap(k, s, a)
        return [p.clone().addScaledVector(n, 7), p.clone().addScaledVector(n, -9)] as [Vector3, Vector3]
      }),
    ),
    1.5,
    HUE.navy,
    { times },
  )
  // clathrin: a cage of six- and five-sided rings on the inner face
  const phi = (1 + Math.sqrt(5)) / 2,
    corners: Vector3[] = []
  for (const [a, b, c] of [
    [0, 1, 3 * phi],
    [1, 2 + phi, 2 * phi],
    [phi, 2, 2 * phi + 1],
  ])
    for (const sa of a ? [1, -1] : [1])
      for (const sb of [1, -1])
        for (const sc of [1, -1])
          for (const m of [0, 1, 2]) {
            const v = [a * sa, b * sb, c * sc]
            corners.push(V(v[m], v[(m + 1) % 3], v[(m + 2) % 3]).normalize())
          }
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.31, 0.2, 0.17))
  corners.forEach((v) => v.applyQuaternion(tilt))
  const step = Math.min(...corners.slice(1).map((v) => v.distanceTo(corners[0]))) * 1.05,
    edges: [Vector3, Vector3][] = []
  corners.forEach((a, i) =>
    corners
      .slice(i + 1)
      .forEach((b) => a.distanceTo(b) < step && Math.max(a.z, b.z) < 0.12 && edges.push([a, b])),
  )
  const seat = (v: Vector3) => ({ s: (Math.acos(-v.y) / Math.PI) * S0, a: Math.atan2(v.z, v.x) }),
    cage = K.map((k) =>
      edges.map(([a, b], i) => {
        const [p, q] = [a, b].map((v) => {
          const { s, a: an } = seat(v)
          return cap(k, s, an, -9).p
        })
        if (k < 7) return [p, q] as [Vector3, Vector3]
        const fly = a.clone().multiplyScalar(26 + ((i * 7) % 30))
        return [p.clone().add(fly), q.clone().add(fly).lerp(p.clone().add(fly), 0.3)] as [Vector3, Vector3]
      }),
    )
  pack.sticks('clathrin', cage, 1.7, HUE.sea, { times })
  return { 'endocytosis-0': pack }
}
export { ldl }
