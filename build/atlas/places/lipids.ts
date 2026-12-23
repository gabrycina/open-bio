// Fats and membranes. Units: nanometres, except single molecules, which are in ångströms.
import { HUE } from '../../../src/atlas/palette'
import type { Look } from '../../../src/atlas/types'
import * as THREE from 'three'
import type { Quaternion, Vector3 } from 'three'
import { Tubes, noise, randomDir, randomQuat, resample, rng } from '../../../src/engine/geometry'
import { Pack, type Item } from '../pack'
import { ELEMENT, V, centre, pose, radius, readSDF } from '../molecules'

export const HEAD = HUE.blue,
  TAIL = HUE.honey,
  UP = V(0, 1, 0)
export const AREA = 0.64 // nm² of membrane per lipid, doi:10.1016/j.bbamem.2011.07.022

/** The tails of one lipid, hanging 1.9 nm down from the origin, where its head is. */
function tail({ tails = 2, thick = 0.115 } = {}) {
  const t = new Tubes()
  for (let k = 0; k < tails; k++) {
    const x = tails > 1 ? (k - 0.5) * 0.4 : 0,
      kink = k === 1 ? 0.16 : 0.03,
      [P, R] = resample(
        [V(x * 0.4, -0.2, 0), V(x, -0.6, 0.02), V(x + kink, -1.2, 0.03), V(x + kink * 0.4, -1.95, -0.03)],
        [thick, thick, thick, thick * 0.8],
        2,
      )
    t.add(P, R, 5, TAIL)
  }
  const g = t.build()
  g.deleteAttribute('uv')
  return g
}
/** Many lipids. The heads are true spheres of two triangles each, which is five times less to
 *  draw than modelled ones, and rounder. */
function crowd(
  pack: Pack,
  name: string,
  states: Item[] | Item[][],
  { shape, head = 0.36, shades, ...look }: Crowd = {},
) {
  const S = (Array.isArray(states[0]) ? states : [states]) as Item[][],
    dye = new THREE.Color(HEAD)
  return pack.swarm(name, tail(shape), S, shades ?? HUE.white, look).balls(
    name + ', heads',
    S.map((s) => s.map((x) => ({ p: x.p, s: head * (x.s ?? 1) }))),
    shades ? shades.map((k) => new THREE.Color(k).multiply(dye)) : HEAD,
    look,
  )
}
type Crowd = Look & {
  shape?: { tails?: number; thick?: number }
  head?: number
  /** how light each one is */
  shades?: string[]
  times?: number[]
}
const stand = (dir: Vector3, spin: number): Quaternion =>
  new THREE.Quaternion()
    .setFromUnitVectors(UP, dir.clone().normalize())
    .multiply(new THREE.Quaternion().setFromAxisAngle(UP, spin))
/** n points spread evenly over a disc, then nudged: no rows to be seen. */
function disc(n: number, r: number, rand: () => number, jitter = 0.12) {
  return Array.from({ length: n }, (_, i) => {
    const q = r * Math.sqrt((i + 0.5) / n),
      a = i * 2.39996323
    return V(q * Math.cos(a) + (rand() - 0.5) * jitter * 4, 0, q * Math.sin(a) + (rand() - 0.5) * jitter * 4)
  })
}

/** A round patch of bilayer. */
export function membrane() {
  const r = rng(3),
    R = 23,
    n = Math.round((Math.PI * R * R) / AREA),
    items: Item[] = [],
    colors: string[] = []
  for (const side of [1, -1])
    for (const p of disc(n, R, r)) {
      const wave = 0.5 * noise(p.x * 0.07, 3, p.z * 0.07),
        tilt = V((r() - 0.5) * 0.35, side, (r() - 0.5) * 0.35)
      items.push({
        p: V(p.x, side * (1.95 + (r() - 0.5) * 0.25) + wave, p.z),
        q: stand(tilt, r() * 6.28),
        s: 0.96,
      })
      const k = 0.88 + r() * 0.12
      colors.push(`rgb(${[255, 255, 255].map((x) => Math.round(x * k)).join()})`)
    }
  const water: Item[] = [],
    wr = rng(8)
  while (water.length < 5200) {
    const p = V((wr() - 0.5) * 46, (wr() - 0.5) * 17, (wr() - 0.5) * 46)
    if (Math.abs(p.y) > 2.6 && Math.hypot(p.x, p.z) < 23) water.push({ p, s: 0.14 })
  }
  return {
    'membrane-0': crowd(new Pack(), 'lipids', items, { shades: colors, drift: 0.05, spec: 0.3 }).balls(
      'water',
      water,
      HUE.sky,
      { drift: 0.25, spec: 0.5, fine: true },
    ),
  }
}

/** Lipids in water finding each other: loose, clumped, a sheet, a bowl, a closed bubble. */
export function assembly() {
  const r = rng(11),
    out = 11.6,
    inn = 7.7,
    area = 0.92, // drawn a little sparser than life, so the tails can be seen
    nOut = Math.round((4 * Math.PI * out * out) / area),
    nIn = Math.round((4 * Math.PI * inn * inn) / area),
    mid = (out + inn) / 2,
    rim = 2 * mid // a flat disc with the area of the bubble
  // Each lipid has one address on the sheet: distance from the centre and angle.
  const lay = (n: number, side: 1 | -1) =>
      Array.from({ length: n }, (_, i) => ({
        s: Math.sqrt((i + 0.5) / n),
        a: i * 2.39996323,
        side,
        spin: r() * 6.28,
        j: V(r() - 0.5, r() - 0.5, r() - 0.5),
      })),
    all = [...lay(nOut, 1), ...lay(nIn, -1)]
  /** The sheet bent into part of a ball. close = 0 is flat, 1 is a full ball. */
  const bent = (close: number) =>
    all.map(({ s, a, side, spin, j }): Item => {
      if (close < 0.01) {
        const q = s * rim
        return {
          p: V(q * Math.cos(a), -side * 1.95, q * Math.sin(a)).addScaledVector(j, 0.3),
          q: stand(V(j.x * 0.4, -side, j.z * 0.4), spin),
        }
      }
      const R = mid / Math.sqrt(close),
        th = 2 * Math.asin(Math.min(1, s * Math.sqrt(close) * (close > 0.98 ? 1 : 0.995))),
        dir = V(Math.sin(th) * Math.cos(a), -Math.cos(th), Math.sin(th) * Math.sin(a)),
        // the bottom of the bowl sinks as it closes, so the bubble stays in the middle
        c = V(0, R - (mid * close + 0) - (1 - close) * 0, 0)
      return {
        p: c.addScaledVector(dir, R + side * 1.95).addScaledVector(j, 0.25),
        q: stand(dir.multiplyScalar(side).add(j.clone().multiplyScalar(0.3)), spin),
      }
    })
  const flat = bent(0),
    loose = all.map((): Item => ({
      p: V((r() - 0.5) * 58, (r() - 0.5) * 36, (r() - 0.5) * 40),
      q: randomQuat(r),
    }))
  // clumps: every lipid joins the one nearest to its place on the sheet, tails inward
  const hubs = Array.from({ length: 34 }, () => V((r() - 0.5) * 50, (r() - 0.5) * 26, (r() - 0.5) * 34)),
    clump = flat.map((f, i): Item => {
      const goal = V(f.p.x * 1.25, 0, f.p.z * 0.9)
      let h = hubs[0]
      for (const x of hubs) if (V(x.x, 0, x.z).distanceTo(goal) < V(h.x, 0, h.z).distanceTo(goal)) h = x
      const d = randomDir(r)
      return { p: h.clone().add(d.clone().multiply(V(4.4, 2.2, 4.4))), q: stand(d, all[i].spin) }
    })
  const states = [loose, clump, flat, bent(0.3), bent(0.68), bent(1)],
    water = Array.from({ length: 3600 }, (): Item => ({
      p: V((r() - 0.5) * 66, (r() - 0.5) * 44, (r() - 0.5) * 46),
      s: 0.17,
    }))
  return {
    'assembly-0': crowd(new Pack(), 'lipids', states, {
      shape: { thick: 0.14 },
      times: [0, 0.27, 0.56, 0.72, 0.86, 1],
      spread: 0.5,
      drift: 0.09,
      spec: 0.3,
    }).balls('water', water, HUE.ice, { drift: 0.5, spec: 0.5 }),
  }
}

/** Oily tails gather and hide from water: a small drop with heads outside. */
export function micelle() {
  const r = rng(21),
    n = 84,
    R = 2.25,
    dirs = Array.from({ length: n }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / n,
        a = i * 2.39996323,
        q = Math.sqrt(1 - y * y)
      return V(q * Math.cos(a), y, q * Math.sin(a))
    }),
    end = dirs.map((d): Item => ({
      p: d.clone().multiplyScalar(R + (r() - 0.5) * 0.25),
      q: stand(d.clone().add(randomDir(r).multiplyScalar(0.12)), r() * 6),
    })),
    loose = dirs.map((d): Item => ({
      p: d
        .clone()
        .multiply(V(9, 5.2, 5))
        .multiplyScalar(0.55 + 0.5 * r()),
      q: randomQuat(r),
    })),
    near = dirs.map((d, i): Item => ({
      p: loose[i].p.clone().multiplyScalar(0.55).add(randomDir(r).multiplyScalar(0.4)),
      q: end[i].q!.clone().slerp(randomQuat(r), 0.35),
    })),
    water: Item[][] = [[], [], []]
  void near
  while (water[0].length < 2600) {
    const p = V((r() - 0.5) * 22, (r() - 0.5) * 13, (r() - 0.5) * 12)
    water[0].push({ p, s: 0.15 })
    water[1].push({ p: p.clone().add(randomDir(r).multiplyScalar(0.5)), s: 0.15 })
    // water is pushed out of the space the drop takes
    const q = p.clone().add(randomDir(r).multiplyScalar(0.5)),
      l = q.length()
    if (l < 2.75) q.multiplyScalar((2.75 + r()) / Math.max(l, 0.1))
    water[2].push({ p: q, s: 0.15 })
  }
  const times = [0, 0.5, 1]
  return {
    'micelle-0': crowd(new Pack(), 'fats', [loose, near, end], {
      shape: { tails: 1, thick: 0.17 },
      head: 0.3,
      times,
      spread: 0.6,
      drift: 0.07,
      spec: 0.3,
    }).balls('water', water, HUE.sky, { times, drift: 0.2, spec: 0.6 }),
  }
}

/** One real phospholipid (POPC, from the PDB dictionary), standing with its head up. */
export function phospholipid() {
  const raw = readSDF('POV'),
    nitrogen = raw.atoms.findIndex((a) => a.el === 'N'),
    links = raw.atoms.map((_, i) =>
      raw.bonds.filter((x) => x[0] === i || x[1] === i).map((x) => (x[0] === i ? x[1] : x[0])),
    ),
    // the two tail ends: carbons with one heavy neighbour, away from the head
    ends = raw.atoms
      .map((_, i) => i)
      .filter(
        (i) =>
          raw.atoms[i].el === 'C' &&
          links[i].filter((k) => raw.atoms[k].el !== 'H').length === 1 &&
          !links[i].includes(nitrogen),
      ),
    // head up, both tails down and side by side, as in a membrane
    { atoms, bonds } = pose(raw, (p) => {
      const [e, f] = ends.map((i) => p[i])
      return p[nitrogen].distanceTo(e) + p[nitrogen].distanceTo(f) - 1.4 * Math.abs(e.distanceTo(f) - 5.5)
    }),
    n = atoms[nitrogen].p,
    low = ends.reduce((v, i) => v.add(atoms[i].p), V()).multiplyScalar(0.5),
    axis = n.clone().sub(low),
    c = centre(atoms),
    q = new THREE.Quaternion().setFromUnitVectors(axis.clone().normalize(), UP),
    side = atoms[ends[0]].p.clone().sub(atoms[ends[1]].p).applyQuaternion(q),
    face = new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(side.z, side.x)),
    A = atoms.map((a) => ({ ...a, p: a.p.clone().sub(c).applyQuaternion(q).applyQuaternion(face) })),
    color = (a: (typeof A)[number]) => (a.el === 'C' ? HUE.honey : ELEMENT[a.el])
  return {
    'phospholipid-0': new Pack()
      .balls(
        'atoms',
        A.map((a) => ({ p: a.p, s: radius(a.el) * (a.el === 'H' ? 0.2 : 0.32) })),
        A.map(color),
        { spec: 0.35 },
      )
      .sticks(
        'bonds',
        bonds.map(([i, j]) => [A[i].p, A[j].p]),
        0.18,
        bonds.map(([i, j]) => [color(A[i]), color(A[j])]),
      ),
  }
}

/** Stearic, elaidic and oleic acid: straight, straight, bent. A dozen of each, packed. */
export function fattyAcids() {
  const pack = new Pack(),
    r = rng(5),
    spans: Record<string, number> = {}
  for (const [id, x, hue, gap, mess] of [
    ['STE', -19, HUE.honey, 4.7, 0.03],
    ['ELA', 0, HUE.amber, 4.9, 0.05],
    ['OLA', 21, HUE.berry, 6.6, 0.16],
  ] as const) {
    const flat = readSDF(id),
      acidAt = flat.atoms.findIndex((a) => a.el === 'O'),
      tipAt = flat.atoms.reduce((m, a, i) => {
        const tip =
          a.el === 'C' &&
          flat.bonds.filter(([x, y]) => (x === i || y === i) && flat.atoms[x === i ? y : x].el !== 'H')
            .length === 1
        return tip ? i : m
      }, 0),
      // as stretched as its bonds allow: only a cis bond still leaves a bend
      { atoms, bonds } = pose(flat, (p) => p[acidAt].distanceTo(p[tipAt]), 4),
      acid = centre(atoms.filter((a) => a.el === 'O')),
      heavy = atoms.filter((a) => a.el === 'C'),
      end = heavy.reduce((m, a) => (a.p.distanceTo(acid) > m.p.distanceTo(acid) ? a : m)).p,
      c = centre(atoms),
      twice = bonds.find(([i, j, o]) => o === 2 && atoms[i].el === 'C' && atoms[j].el === 'C'),
      q = new THREE.Quaternion().setFromUnitVectors(acid.clone().sub(end).normalize(), UP),
      A = atoms.map((a) => ({ ...a, p: a.p.clone().sub(c).applyQuaternion(q) }))
    // turn the bend to face sideways, where it can be seen
    const bend = heavy
        .map((a) => A[atoms.indexOf(a)].p)
        .reduce((m, p) => (Math.hypot(p.x, p.z) > Math.hypot(m.x, m.z) ? p : m)),
      turn = new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(bend.z, bend.x))
    A.forEach((a) => a.p.applyQuaternion(turn))
    spans[id] = acid.distanceTo(end)
    const balls: Item[] = [],
      paints: string[] = [],
      rods: [Vector3, Vector3][] = [],
      rodPaint: [string, string][] = []
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++) {
        const lean = new THREE.Quaternion().setFromEuler(
            new THREE.Euler((r() - 0.5) * mess * 3, (r() - 0.5) * mess * 6, (r() - 0.5) * mess * 3),
          ),
          o = V(
            x + (i - 1.5) * gap + (k % 2) * gap * 0.5 - gap * 0.25,
            (r() - 0.5) * mess * 14,
            (1 - k) * gap * 0.9,
          ),
          put = A.map((a) => a.p.clone().applyQuaternion(lean).add(o)),
          front = k === 0 && i === 1,
          color = (n: number) =>
            twice && (n === twice[0] || n === twice[1])
              ? HUE.navy
              : A[n].el === 'O'
                ? ELEMENT.O
                : A[n].el === 'H'
                  ? HUE.white
                  : front
                    ? hue
                    : HUE.stone
        A.forEach((a, n) => {
          if (a.el === 'H' && !front) return
          balls.push({ p: put[n], s: a.el === 'H' ? 0.32 : front ? 0.62 : 0.5 })
          paints.push(color(n))
        })
        for (const [a, b] of bonds) {
          if ((A[a].el === 'H' || A[b].el === 'H') && !front) continue
          rods.push([put[a], put[b]])
          rodPaint.push([color(a), color(b)])
        }
      }
    pack.balls(id, balls, paints, { spec: 0.35 }).sticks(id + ' bonds', rods, 0.26, rodPaint)
  }
  return { 'fatty-acids-0': pack, spans }
}

/** A low-density lipoprotein, cut open. Drawn from its measured size and make-up. */
export function ldl(full = false) {
  const r = rng(17),
    R = 11,
    core: Item[] = [],
    skinItems: Item[] = []
  const open = (p: Vector3) => !full && p.z > 0 && p.x > -1.5 && p.y > -2.5
  while (core.length < 900) {
    const p = randomDir(r).multiplyScalar((R - 2.6) * Math.cbrt(r()))
    if (!open(p)) core.push({ p, s: 0.85 })
  }
  for (let i = 0; i < 1500; i++) {
    const y = 1 - (2 * (i + 0.5)) / 1500,
      a = i * 2.39996323,
      q = Math.sqrt(1 - y * y),
      d = V(q * Math.cos(a), y, q * Math.sin(a))
    if (!open(d.clone().multiplyScalar(R)))
      skinItems.push({ p: d.clone().multiplyScalar(R), q: stand(d, r() * 6), s: 1 })
  }
  // one very long protein winds around the outside
  const path = Array.from({ length: 150 }, (_, i) => {
      const t = i / 149,
        lat = 1.25 - 2.5 * t + 0.16 * Math.sin(i * 0.9),
        a = t * 21 + 0.25 * Math.sin(i * 0.5)
      return V(Math.cos(lat) * Math.cos(a), Math.sin(lat), Math.cos(lat) * Math.sin(a)).multiplyScalar(
        R + 0.55 + 0.3 * Math.sin(i * 1.7),
      )
    }),
    belt = new Tubes()
  let run: Vector3[] = []
  const flush = () => {
    if (run.length > 3) {
      const [P, Q] = resample(
        run,
        run.map(() => 0.62),
        4,
      )
      belt.add(P, Q, 8, HUE.sea)
    }
    run = []
  }
  for (const p of path) open(p) ? flush() : run.push(p)
  flush()
  const pack = new Pack().balls(
    'core',
    core,
    core.map((_, i) => (i % 5 ? HUE.honey : HUE.amber)),
    { spec: 0.35 },
  )
  return crowd(pack, 'surface', skinItems, { head: 0.42, spec: 0.3 }).mesh('apoB', belt.build(), {
    spec: 0.3,
  })
}
