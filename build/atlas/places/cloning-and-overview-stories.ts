// Stories about mending, copying and cloning DNA, and about the daily clock. Paths, cells and
// timing are drawn by hand; the enzyme is measured.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { HUE } from '../../../src/atlas/palette'
import { rng, smooth } from '../../../src/engine/geometry'
import { Film, type Bead } from '../film'
import { NUCLEIC, frame, moved, readEntry } from '../molecule'
import { V, centre } from '../molecules'
import type { Item } from '../pack'
import { STEP, solid, wound } from './machines-of-dna-stories'
import { of, polymer } from './proteins'

const mix = (a: number, b: number, t: number) => a + (b - a) * t,
  list = (n: number) => Array.from({ length: n }, (_, i) => i),
  turned = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))

// ---- mending a cut ------------------------------------------------------------------
/** Two copies of one stretch are cut. The ends of the upper one are joined again and lose
 * letters. The lower one is rebuilt from a donor. Units: nanometres. */
export function mending() {
  const N = 85,
    C = 42, // where the cut falls
    M = 6, // letters to be changed, on each side of the cut
    LONG = 16, // how far one strand is trimmed back
    LOST = 3,
    x = (i: number) => (i - C) * STEP,
    UP = 9.5,
    LOW = -2,
    gap = (t: number) => smooth(0.07, 0.15, t) * 2.6
  const upper = (t: number, k: 0 | 1): Bead[] =>
    list(N).map((i) => {
      const d = i - C - 0.5,
        side = Math.sign(d),
        // the two halves meet again where letters are gone
        part = gap(t) - smooth(0.4, 0.56, t) * (2.6 + LOST * STEP),
        off = Math.abs(d) < LOST && t > 0.2 + (LOST - Math.abs(d)) * 0.045
      return {
        ...wound(V(x(i) + side * part, UP, 0), i, k),
        off,
        cut: i === C && t > 0.07 && t < 0.56,
      }
    })
  const swap = (t: number) => smooth(0.42, 0.52, t) * (1 - smooth(0.64, 0.73, t)),
    donorY = (t: number) => mix(-32, -11, smooth(0.16, 0.36, t)),
    // the stretch where the loose end lies on the donor
    inside = (i: number) =>
      smooth(C - M - LONG - 5, C - M - LONG + 1, i) * (1 - smooth(C + M + 9, C + M + 15, i))
  const lower = (t: number, k: 0 | 1): (Bead & { gone: boolean })[] =>
    list(N).map((i) => {
      const d = i - C - 0.5,
        side = Math.sign(d),
        g = gap(t) * (1 - smooth(0.32, 0.41, t)),
        far = Math.abs(d),
        // each half keeps one strand long: 0 on the left, 1 on the right
        kept = d < 0 === (k === 0),
        reach = kept ? M : M + LONG,
        trimmed = far < reach && t > 0.17 + (far / (M + LONG)) * 0.14,
        // then the new letters come, strand 0 on the donor, the rest back home
        from = i - (C - M),
        to = C + M + LONG - i,
        made = k
          ? t > 0.74 + ((C + M - i) / (2 * M + LONG)) * 0.14
          : i <= C + M + 8
            ? t > 0.53 + (from / (2 * M + 8)) * 0.1
            : t > 0.74 + ((LONG - 8 - to) / (LONG - 8)) * 0.08,
        lone =
          k === 0
            ? d < 0
              ? smooth(C - M - LONG - 2, C - M - LONG + 2, i)
              : 0
            : d > 0
              ? 1 - smooth(C + M + LONG - 2, C + M + LONG + 2, i)
              : 0,
        // a strand without its partner relaxes a little
        loose = lone * smooth(0.22, 0.34, t) * (1 - smooth(0.72, 0.84, t)) * (1 - (k ? 0 : swap(t))),
        y = k === 0 ? mix(LOW, donorY(t), swap(t) * inside(i)) : LOW
      return {
        ...wound(V(x(i) + side * g, y, 0), i, k, 1 - 0.55 * loose),
        off: trimmed && !made,
        gone: trimmed,
        cut: i === C && t > 0.07 && t < 0.53,
      }
    })
  const donor = (t: number, k: 0 | 1): Bead[] =>
    list(61).map((j) => {
      const i = j + C - 30,
        away = k ? 0 : swap(t) * inside(i)
      return wound(V(x(i), donorY(t) - 4.6 * away, 0), i, k, 1 - 0.7 * away)
    })
  const near = (i: number) => Math.abs(i - C - 0.5) < M,
    old = (k: 0 | 1) => (i: number) => (near(i) ? HUE.brick : k ? HUE.sky : HUE.navy),
    given = (k: 0 | 1) => (j: number) => (near(j + C - 30) ? HUE.leaf : k ? HUE.mint : HUE.sea)
  const film = new Film(61)
  for (const k of [0, 1] as const) {
    film.rope(`joined ${k}`, 0.44, old(k), (t) => upper(t, k), { letter: old(k) })
    film.rope(`donor ${k}`, 0.44, given(k), (t) => donor(t, k), { letter: given(k) })
    // the letters in the middle are red until they are cut away; green ones take their place
    film.rope(
      `rebuilt ${k}`,
      0.44,
      old(k),
      (t) => lower(t, k).map((b, i) => (near(i) ? { ...b, off: b.gone } : b)),
      { letter: old(k) },
    )
    const lo = C - M,
      tint = (j: number) => (near(j + lo) ? HUE.leaf : old(k)(j + lo))
    film.rope(
      `new letters ${k}`,
      0.445,
      tint,
      (t) =>
        lower(t, k)
          .slice(lo, C + M + 2)
          .map((b) => ({ ...b, off: t < 0.5 || b.off, cut: false })),
      { letter: tint },
    )
  }
  return { 'mending-0': film.pack }
}

// ---- a plasmid ----------------------------------------------------------------------
/** A ring of DNA takes up a foreign piece, enters a bacterium and saves it. Micrometres. */
export function plasmid() {
  const r = rng(8),
    DS = 0.0625,
    RING = 48,
    ALL = 60,
    HOME = V(0.9, 0, 0),
    ROD = 0.5
  // The survivor grows, narrows in the middle and parts; then both halves do the same.
  const LEN = 1.1, // half the length of a newborn cell
    grown = [(t: number) => smooth(0.62, 0.72, t), (t: number) => smooth(0.81, 0.91, t)],
    parted = [(t: number) => smooth(0.68, 0.76, t), (t: number) => smooth(0.87, 0.95, t)],
    ROUND = 26,
    RINGS = 17
  /** where a point goes, given how far along the first cell's axis and off it */
  const settle = (t: number, k: number, u: number, side: number, z: number) => {
    // k: one of four quarters of the first cell; u: -1 to 1 along the quarter
    const west = k < 2 ? -1 : 1,
      turn = smooth(0.76, 0.83, t),
      closer = smooth(0.8, 0.87, t),
      p = V()
    if (t < 0.76) {
      const half = LEN * (1 + grown[0](t))
      return p.set(HOME.x + half * ((k + (u + 1) / 2) / 2 - 1), side, z)
    }
    const half = LEN * (1 + grown[1](t)),
      south = k % 2 ? 1 : -1,
      apart = smooth(0.94, 1, t)
    p.set((half * (south + u)) / 2 + apart * 0.05 * south, side, z)
    p.applyAxisAngle(V(0, 0, 1), (Math.PI / 2) * turn + apart * 0.07 * south * west)
    return p.add(V(HOME.x + west * mix(LEN, 0.57 + 0.09 * apart, closer), 0, 0))
  }
  /** how thick the cell is at a point `x` from its middle, when it is `half` long */
  const thick = (x: number, half: number, split: number) => {
    const cap = (d: number) => (d >= ROD ? ROD : Math.sqrt(Math.max(0, ROD * ROD - (ROD - d) ** 2)))
    return Math.min(cap(half - Math.abs(x)), mix(ROD, cap(Math.abs(x)), split))
  }
  const survivor = (t: number) => {
    const g = new THREE.BufferGeometry(),
      at: number[] = [],
      index: number[] = [],
      gen = t < 0.76 ? 0 : 1,
      half = LEN * (1 + grown[gen](t))
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < RINGS; j++) {
        const u = -Math.cos((j / (RINGS - 1)) * Math.PI),
          x = gen ? (half * ((k % 2 ? 1 : -1) + u)) / 2 : half * ((k + (u + 1) / 2) / 2 - 1),
          w = thick(x, half, parted[gen](t))
        for (let i = 0; i < ROUND; i++) {
          const a = (i / ROUND) * 2 * Math.PI
          at.push(...settle(t, k, u, w * Math.cos(a), w * Math.sin(a)).toArray())
          if (j < RINGS - 1) {
            const [p, q] = [(k * RINGS + j) * ROUND + i, (k * RINGS + j) * ROUND + ((i + 1) % ROUND)]
            index.push(p, p + ROUND, q, q, p + ROUND, q + ROUND)
          }
        }
      }
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(at), 3))
    g.setIndex(index)
    g.computeVertexNormals()
    return g
  }
  /** middle and angle of the ring in each of the four */
  const cells = (t: number) =>
    list(4).map((k) => {
      const share = t < 0.76 ? grown[0](t) : 1,
        u = k % 2 ? -1 : 1,
        // rings part while their cell grows
        inner = t < 0.76 ? 1 : 1 - grown[1](t),
        west = k < 2 ? -1 : 1,
        p = t < 0.76 ? V(HOME.x + west * share * LEN, 0, 0) : settle(t, k, u * inner, 0, 0),
        tilt = t < 0.76 ? 0 : (Math.PI / 2) * smooth(0.76, 0.83, t)
      return { p, angle: tilt }
    })
  const others = [
    [-1.75, 2.15, 0.5],
    [1.2, 2.4, -0.25],
    [3.9, 1.55, 1.15],
    [4.0, -1.55, -0.6],
    [1.3, -2.35, 0.2],
    [-1.6, -2.1, -0.75],
  ].map(([x, y, a]) => ({ p: V(x, y, 0), angle: a }))
  const lying = (a: number) => turned(0, 0, a + Math.PI / 2)
  /** the ring: an open curve of the vector, then the foreign piece */
  const START = V(-3.3, 0, 0)
  const ring = (t: number, n: number): Bead[] => {
    const open = smooth(0.06, 0.16, t),
      come = smooth(0.1, 0.26, t),
      R = (mix(RING, ALL, open) * DS) / (2 * Math.PI),
      go = smooth(0.3, 0.46, t),
      flat = smooth(0.36, 0.46, t),
      cell = cells(t)[n],
      mid = START.clone().lerp(cell.p, go),
      turn = cell.angle * go
    const spot = (i: number) => {
      // the gap opens on the left, where the piece comes in
      const a = Math.PI + (ALL - RING + 1) * 0.5 * (DS / R) * open + ((i + 0.5 * (1 - open)) * DS) / R,
        p = V(R * Math.cos(a), R * Math.sin(a), 0)
      p.x *= mix(1, 1.32, flat)
      p.y *= mix(1, 0.52, flat)
      return p.applyAxisAngle(V(0, 0, 1), turn).add(mid)
    }
    return list(ALL + 1).map((i) => {
      const piece = i >= RING && i < ALL,
        p = spot(i === ALL ? 0 : i)
      if (piece) p.add(V(-0.9 * (1 - come), 0.75 * (1 - come), 0))
      return { p: p.setZ(0.02), cut: t < 0.255 && (i === RING - 1 || i === ALL - 1) }
    })
  }
  const debris = others.flatMap(({ p, angle }) =>
    list(16).map(() => {
      const along = (r() - 0.5) * 2,
        side = (r() - 0.5) * 0.7,
        d = V(along, side, (r() - 0.5) * 0.5).applyAxisAngle(V(0, 0, 1), angle)
      return { from: p.clone().add(d), to: p.clone().addScaledVector(d, 1.55), s: 0.07 + 0.07 * r() }
    }),
  )
  const drug = list(150).map(() => ({
    p: V(-3 + r() * 8.6, -3.2 + r() * 6.4, 0.75 + r() * 0.5),
    wait: r() * 0.05,
    drop: 1.5 + r() * 1.5,
  }))
  const gone = (t: number, i: number) => smooth(0.56 + i * 0.008, 0.62 + i * 0.008, t),
    body = new THREE.CapsuleGeometry(ROD, 1.2, 8, 20),
    glass = { alpha: 0.3, alphaRim: 0.95, alphaPow: 1.5, order: 4, spec: 0.12 }
  const film = new Film(61)
  for (const n of list(4))
    film.rope(
      `ring ${n}`,
      0.055,
      (i) => (i >= RING && i < ALL ? HUE.leaf : HUE.navy),
      (t) => ring(t, n),
    )
  film
    .bodies(
      'bacteria without the ring',
      body,
      HUE.coral,
      (t) => others.map(({ p, angle }, i): Item => ({ p, q: lying(angle), s: 1 - gone(t, i) })),
      glass,
    )
    .balls('remains', HUE.rose, (t) =>
      debris.map(({ from, to, s }, k) => {
        const i = Math.floor(k / 16),
          g = gone(t, i)
        return {
          p: from.clone().lerp(to, smooth(0.56, 0.74, t)),
          s: s * Math.min(1, g * 1.6) * (1 - smooth(0.68, 0.8, t)),
        }
      }),
    )
    .balls('antibiotic', HUE.ink, (t) =>
      drug.map(({ p, wait, drop }) => {
        const u = smooth(0.47 + wait, 0.55 + wait, t)
        return { p: p.clone().add(V(0, drop * (1 - u), 0)), s: 0.034 * Math.min(1, u * 3) }
      }),
    )
  const when = [0.6, ...list(25).map((i) => 0.62 + (i / 24) * 0.38)]
  film.pack.mesh('bacterium with the ring', when.map(survivor), { ...glass, color: HUE.coral, times: when })
  return { 'plasmid-0': film.pack }
}

// ---- a DNA copy of a message -----------------------------------------------------------
/** Reverse transcriptase, 1RTD, runs along a message from its tail. Units: nanometres. */
export function cdna() {
  const N = 84,
    TAIL = 20,
    P = 9, // letters of the primer that are drawn
    x = (i: number) => (i - (N - 1) / 2) * STEP,
    e = readEntry('1RTD'),
    protein = polymer(of(e.atoms, 'AB')).filter((a) => !NUCLEIC.test(a.res)),
    na = of(e.atoms, 'EF').filter((a) => NUCLEIC.test(a.res)),
    line = of(na, 'F').filter((a) => a.name === "C1'"),
    out = centre(na).sub(centre(protein)),
    // the growing end leads, and it leads to the left
    ahead = line.at(-1)!.p.clone().sub(line[0].p),
    end = line.at(-1)!.p,
    m = frame(protein, { c: end, front: out, up: out.clone().cross(ahead).negate() }),
    test = moved(line, m),
    flip = test.at(-1)!.p.x > test[0].p.x ? turned(0, 0, Math.PI) : turned(),
    shape = moved(spineOf(protein), new THREE.Matrix4().makeRotationFromQuaternion(flip).multiply(m))
  const FIRST = N - 3,
    write = (t: number) =>
      mix(FIRST - P, 0, smooth(0.24, 0.72, t) * 0.35 + Math.min(1, Math.max(0, (t - 0.24) / 0.48)) * 0.65),
    prime = (t: number) => smooth(0.03, 0.14, t),
    leave = (t: number) => smooth(0.74, 0.88, t),
    /** the message is broken up from its tail on */
    broken = (t: number) => N + 1 - smooth(0.8, 0.95, t) * (N + 6),
    copied = (t: number, i: number) => i >= write(t) && i <= FIRST
  const message = (t: number): Bead[] =>
    list(N).map((i) => {
      const paired = i > FIRST - P ? prime(t) : smooth(-1.5, 1.5, i - write(t)) * (t > 0.24 ? 1 : 0),
        sway = 0.8 * Math.sin(i * 0.16) * (1 - paired)
      return {
        ...wound(V(x(i), sway, 0), i, 0, i > FIRST ? 0.2 : Math.max(0.12, paired)),
        off: i > broken(t),
      }
    })
  const copy = (t: number): Bead[] =>
    list(N).map((i) => {
      const free = 1 - smooth(0, 10, broken(t) - i),
        b = wound(V(x(i), 0, 0), i, 1, 1 - 0.75 * free),
        away = V(-2 * (1 - prime(t)), 16 * (1 - prime(t)), 0)
      return { p: b.p.add(away), tip: b.tip!.add(away), off: i > FIRST || (i < FIRST - P && !copied(t, i)) }
    })
  const rna = (i: number) => (i >= N - TAIL ? HUE.leaf : HUE.amber),
    dna = (i: number) => (i >= FIRST - P ? HUE.honey : HUE.navy)
  return {
    'cdna-0': new Film(61)
      .rope('message', 0.46, rna, message, { letter: rna })
      .rope('copy', 0.46, dna, copy, { letter: dna })
      .bodies('reverse transcriptase', solid(shape, new THREE.Matrix4(), 3, 3.1), HUE.lilac, (t) => {
        const come = smooth(0.12, 0.24, t)
        return [
          {
            p: V(x(write(t)) + 8 * leave(t), 0, 0).add(
              V(-12 * (1 - come), 36 * (1 - come) + 40 * leave(t), -4 * (1 - come)),
            ),
          },
        ]
      }).pack,
  }
}
const spineOf = (atoms: ReturnType<typeof polymer>) =>
  atoms.filter((a) => ['CA', 'C', 'N', 'CB'].includes(a.name))

// ---- the daily clock --------------------------------------------------------------------
/** One day in a clock cell of a fly, which ends as it began. Units: micrometres. */
export function clock() {
  const r = rng(21),
    R = 5,
    NUC = V(0.6, 0.2, 0),
    NR = 2.5,
    GENE = V(0.6, 0.2, 0.3),
    COPIES = 34,
    MESSAGES = 9
  const around = (lo: number, hi: number) => {
    for (;;) {
      const p = V((r() - 0.5) * 2 * R, (r() - 0.5) * 2 * R, (r() - 0.2) * 2.6)
      if (p.length() < hi && p.distanceTo(NUC) > lo) return p
    }
  }
  const spots = list(COPIES).map((i) => {
    const y = 1 - (2 * i + 1) / COPIES,
      s = Math.sqrt(1 - y * y)
    return {
      out: around(NR + 0.75, R - 0.7),
      // around the gene, in a loose cloud
      in: GENE.clone().add(V(1.45 * s * Math.cos(i * 2.4), 0.95 * y, 0.35 + 0.5 * s * Math.sin(i * 2.4))),
      born: 0.16 + 0.24 * (i / COPIES),
      enter: 0.5 + 0.09 * ((i * 0.618) % 1),
      end: 0.76 + 0.16 * ((i * 0.382) % 1),
    }
  })
  const notes = list(MESSAGES).map((i) => {
    const a = i * 2.4 + 0.4
    return {
      dir: V(Math.cos(a), Math.sin(a), 0.25).normalize(),
      far: NR + 0.95 + 0.5 * ((i * 0.7) % 1),
      born: 0.03 + 0.3 * (i / MESSAGES),
      tilt: a + 1.2,
    }
  })
  const film = new Film(61),
    shell = (n: number, k: number) => {
      const g = new THREE.IcosahedronGeometry(n, 14),
        p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const v = V().fromBufferAttribute(p, i),
          f = 1 + k * Math.sin(v.x * 0.9 + 1) * Math.cos(v.y * 0.7)
        p.setXYZ(i, v.x * f, v.y * f, v.z * f)
      }
      g.deleteAttribute('uv')
      return g
    },
    pane = { alphaPow: 1.8, spec: 0.08 }
  film.pack
    .mesh('cell', shell(R, 0.015), {
      color: HUE.sky,
      alpha: 0.12,
      alphaRim: 0.85,
      order: 3,
      side: 'front',
      ...pane,
    })
    .mesh('nucleus', shell(NR, 0.02).translate(NUC.x, NUC.y, NUC.z), {
      color: HUE.iris,
      alpha: 0.14,
      alphaRim: 0.8,
      order: 4,
      side: 'front',
      ...pane,
    })
  const gene = (k: 0 | 1) => (): Bead[] =>
    list(15).map((i) => {
      const b = wound(V(0, 0, 0), i, k),
        put = (p: Vector3) =>
          V((i - 7) * 0.2, 0, 0)
            .add(V(0, p.y * 0.3, p.z * 0.3))
            .add(GENE)
      return { p: put(b.p), tip: put(b.tip!) }
    })
  film
    .rope('gene', 0.1, () => HUE.navy, gene(0), { letter: () => HUE.navy, rung: 0.06 })
    .rope('gene, other strand', 0.1, () => HUE.blue, gene(1), { letter: () => HUE.blue, rung: 0.06 })
  for (const [i, { dir, far, born, tilt }] of notes.entries())
    film.rope(
      `message ${i}`,
      0.115,
      () => HUE.amber,
      (t) => {
        const go = smooth(born, born + 0.13, t),
          mid = GENE.clone().addScaledVector(dir, mix(0.35, far, go)),
          grown = smooth(born - 0.02, born + 0.05, t) * (1 - smooth(0.42 + i * 0.015, 0.5 + i * 0.015, t))
        return list(9).map((j) => {
          const u = (j - 4) * 0.16 * grown
          return {
            p: mid.clone().add(V(u, 0.14 * Math.sin(j * 1.1) * grown, 0.3).applyAxisAngle(V(0, 0, 1), tilt)),
            off: grown < 0.02,
          }
        })
      },
    )
  film.balls('clock protein', HUE.brick, (t) =>
    spots.map((s) => {
      const go = smooth(s.enter, s.enter + 0.1, t)
      return {
        p: s.out.clone().lerp(s.in, go),
        s: 0.24 * smooth(s.born, s.born + 0.05, t) * (1 - smooth(s.end, s.end + 0.06, t)),
      }
    }),
  )
  // the dial: a day is one round, light above and dark below
  const DIAL = 60,
    RIM = 6.1,
    face = (u: number) => V(-RIM * Math.cos(u * 2 * Math.PI), RIM * Math.sin(u * 2 * Math.PI), 0)
  film
    .rope(
      'day and night',
      0.13,
      (i) => (i < DIAL / 2 ? HUE.honey : HUE.slate),
      () => list(DIAL + 1).map((i) => ({ p: face(i / DIAL) })),
    )
    // the story starts at midday
    .balls('time of day', HUE.ink, (t) => [{ p: face(0.25 + t).setZ(0.2), s: 0.34 }])
  return { 'clock-0': film.pack }
}
