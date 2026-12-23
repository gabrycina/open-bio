// Stories about copying, mending and reading DNA. Units: nanometres. Paths and timing are
// drawn by hand; the shapes of the proteins are measured.
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { HUE } from '../../../src/atlas/palette'
import { smooth } from '../../../src/engine/geometry'
import { Film, type Bead } from '../film'
import { Bench, frame, moved, readEntry, type Residue } from '../molecule'
import { LETTER, V, align, centre, paint, skin } from '../molecules'
import { along, nucleic } from './machines-of-dna'
import { of, polymer, spine } from './proteins'

const mix = (a: number, b: number, t: number) => a + (b - a) * t,
  turned = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)),
  list = (n: number) => Array.from({ length: n }, (_, i) => i)

// ---- the double helix ---------------------------------------------------------
/** Beads per turn, and how far apart they are: 10.5 letters and 3.4 nm for a turn. */
export const PER_TURN = 7,
  STEP = 3.4 / PER_TURN,
  GROOVE = 2.5
/** Bead `i` of strand `k` of a helix along x, wound around `axis`. `open`: 1 in a helix, 0 for a
 * lone strand, which runs along the axis itself. */
export function wound(axis: Vector3, i: number, k: 0 | 1, open = 1, extra = 0): Bead {
  const a = (i / PER_TURN) * Math.PI * 2 + extra,
    b = a + k * GROOVE,
    mid = Math.cos(GROOVE / 2),
    R = 0.95,
    inward = V(
      0,
      R * (mid * Math.cos(a + GROOVE / 2) - Math.cos(b)),
      R * (mid * Math.sin(a + GROOVE / 2) - Math.sin(b)),
    ),
    p = axis.clone().add(V(0, R * open * Math.cos(b), R * open * Math.sin(b)))
  return { p, tip: p.clone().addScaledVector(inward, 0.96) }
}

// ---- measured shapes ----------------------------------------------------------
/** A smooth skin around part of an entry, centred, in nanometres. */
export function solid(atoms: Residue[], m: THREE.Matrix4, h = 3.2, r = 3.2) {
  const placed = moved(spine(atoms), m).map((a) => ({ ...a, p: a.p.multiplyScalar(0.1) }))
  return paint(
    skin(
      placed.map((a) => ({ p: a.p, r: r / 10 })),
      h / 10,
      0,
      1.5,
    ),
    placed,
    () => HUE.white,
    0.9,
  )
}

/** One fork, moving right. The upper strand is copied without a break, the lower in pieces. */
export function fork() {
  const N = 194,
    X0 = -47,
    x = (i: number) => X0 + i * STEP,
    ARM = 11,
    // where the two strands part
    at = (t: number) => mix(-19, 23, t),
    TOPO = 15,
    PIECE = 20,
    PRIMER = 4,
    starts = [-44, -24, -4, 16], // where each piece begins, next to the fork at that time
    since = (t: number, k: number) => at(t) - starts[k],
    SET = 9.5, // how far the fork is past a start when the primer is laid
    RUN = 12,
    GO = 13,
    /** how far left a piece has grown from its start, in nanometres */
    grown = (t: number, k: number) => {
      const s = since(t, k)
      return s < SET
        ? 0
        : s < RUN
          ? smooth(SET, RUN, s) * PRIMER * STEP
          : mix(PRIMER * STEP, PIECE - 0.9, Math.min(1, (s - RUN) / GO))
    },
    piece = (i: number) => starts.findIndex((s) => x(i) <= s + 1e-6 && x(i) > s - PIECE + 1e-6),
    hasLower = (t: number, i: number) => {
      const k = piece(i)
      return k >= 0 && grown(t, k) > 0 && starts[k] - x(i) <= grown(t, k)
    },
    lead = (t: number) => at(t) - 12.5,
    // the helix ahead is wound too tight until the swivel lets it turn
    tight = (t: number) => {
      const u = (t * 5) % 1
      return 3.4 * (smooth(0, 0.72, u) - smooth(0.78, 1, u))
    }
  const old = (t: number, k: 0 | 1): Bead[] =>
    list(N).map((i) => {
      const d = at(t) - x(i),
        up = k ? -1 : 1,
        away = k ? smooth(-1, 17, d) * ARM : smooth(-1, 12, d) * ARM,
        paired = k
          ? smooth(0, 1.6, grown(t, Math.max(0, piece(i))) - (starts[Math.max(0, piece(i))] - x(i))) *
            (piece(i) >= 0 ? 1 : 0)
          : smooth(-0.8, 0.8, lead(t) - x(i)),
        open = d < 0 ? 1 : Math.max(1 - smooth(0, 3, d), paired),
        ahead = d < 0 ? tight(t) * Math.max(0, 1 + d / TOPO) : 0
      return wound(V(x(i), up * away, 0), i, k, open, ahead)
    })
  const fresh = (t: number, k: 0 | 1): Bead[] =>
    list(N).map((i) => {
      const d = at(t) - x(i),
        away = k ? smooth(-1, 17, d) * ARM : smooth(-1, 12, d) * ARM,
        off = k ? !hasLower(t, i) : x(i) > lead(t),
        // a piece ends where the one before it begins
        cut = k === 1 && piece(i) !== piece(i + 1)
      return { ...wound(V(x(i), (k ? -1 : 1) * away, 0), i, k ? 0 : 1), off, cut }
    })
  const isPrimer = (i: number) => {
    const k = piece(i)
    return k >= 0 && starts[k] - x(i) < PRIMER * STEP
  }
  // ---- the machines
  const helicase = readEntry('4ESV'),
    ring = polymer(of(helicase.atoms, 'ABCDEF')),
    hole = of(helicase.atoms, 'V').filter((a) => a.name === "C1'"),
    writer = polymer(of(readEntry('2HNH').atoms, 'A')),
    primase = polymer(of(readEntry('3B39').atoms, 'A')),
    swivel = readEntry('1K4T'),
    grip = polymer(of(swivel.atoms, 'A')),
    held = nucleic(of(swivel.atoms, 'BCD')),
    lay = new THREE.Matrix4().makeRotationZ(-Math.PI / 2),
    film = new Film(56)
  const lagging = (t: number) => {
    // it finishes one piece, then swings below to the next primer
    for (let k = starts.length - 1; k >= 0; k--) {
      const s = since(t, k)
      if (s >= RUN) {
        const done = Math.min(1, (s - RUN) / GO),
          here = V(starts[k] - grown(t, k) + 0.6, -ARM, 0)
        if (done < 1 || k === starts.length - 1) return here
        const go = smooth(RUN + GO, RUN + PIECE, s),
          next = V(starts[k + 1] - PRIMER * STEP, -ARM, 0)
        return here.lerp(next, go).add(V(0, -9 * Math.sin(Math.PI * go), 6 * Math.sin(Math.PI * go)))
      }
    }
    return V()
  }
  const primaseAt = (t: number) => {
    const next = starts.findIndex((_, k) => since(t, k) < RUN + 1),
      k = next < 0 ? starts.length - 1 : next,
      s = since(t, k),
      low = smooth(SET - 5, SET - 1, s) * (1 - smooth(RUN, RUN + 1, s)),
      ride = V(at(t) - 4, -ARM - 1.5, 3),
      work = V(starts[k] - 0.8, -ARM * 0.86, 2.2)
    return ride.lerp(work, low)
  }
  const colorOf = (k: 0 | 1) => () => (k ? HUE.sky : HUE.navy)
  film
    .rope('upper old strand', 0.42, colorOf(0), (t) => old(t, 0), { letter: colorOf(0) })
    .rope('lower old strand', 0.42, colorOf(1), (t) => old(t, 1), { letter: colorOf(1) })
    .rope(
      'unbroken copy',
      0.42,
      () => HUE.coral,
      (t) => fresh(t, 0),
      { letter: () => HUE.coral },
    )
    .rope(
      'pieces',
      0.42,
      (i) => (isPrimer(i) ? HUE.honey : HUE.coral),
      (t) => fresh(t, 1),
      {
        letter: (i) => (isPrimer(i) ? HUE.honey : HUE.coral),
      },
    )
    .bodies(
      'helicase',
      solid(
        ring,
        lay.clone().multiply(frame(ring, { up: hole.at(-1)!.p.clone().sub(hole[0].p), c: centre(ring) })),
      ),
      HUE.leaf,
      (t) => [{ p: V(at(t) - 4.2, -2.6, 0), q: turned(at(t) * 0.35) }],
    )
    .bodies('polymerases', solid(writer, frame(writer)), HUE.lilac, (t) => [
      { p: V(lead(t) + 0.4, ARM, 0), q: turned(0.4, 0, 0.5) },
      { p: lagging(t), q: turned(0.4, Math.PI, 0.5) },
    ])
    .bodies('primase', solid(primase, frame(primase)), HUE.amber, (t) => [
      { p: primaseAt(t), q: turned(0, 0, 1.2) },
    ])
    .bodies(
      'topoisomerase',
      solid(
        grip,
        lay.clone().multiply(
          frame(grip, {
            c: centre(held),
            up: along(of(held, 'D'), of(held, 'BC')),
            front: centre(held).sub(centre(grip)),
          }),
        ),
      ),
      HUE.iris,
      (t) => [{ p: V(at(t) + TOPO, 0, 0) }],
    )
  return { 'fork-0': film.pack }
}

// ---- copying a chosen stretch ---------------------------------------------------
/** Three rounds of the polymerase chain reaction, each strand worked out from its template. */
export function pcr() {
  const L = 56,
    [FROM, TO] = [11, 44], // the chosen stretch
    P = 7, // beads in a primer
    ROUNDS = 3,
    TALL = 36,
    LEAD = 0.04,
    LONG = 0.31
  interface Strand {
    k: 0 | 1
    a: number
    b: number
    /** the round it is made in; -1 for the first two */
    born: number
    /** its row at the end of each round, starting with none */
    rows: number[]
  }
  const row = (round: number, j: number) => ((2 ** round - 1) / 2 - j) * (TALL / 2 ** round),
    strands: Strand[] = [0, 1].map((k) => ({ k: k as 0 | 1, a: 0, b: L - 1, born: -1, rows: [0] }))
  let pairs: [Strand, Strand][] = [[strands[0], strands[1]]]
  for (let c = 0; c < ROUNDS; c++)
    pairs = pairs.flatMap(([up, down], j) => {
      // a copy starts at its primer and runs to the end of the strand it is made on
      const [x, y] = [row(c + 1, 2 * j), row(c + 1, 2 * j + 1)],
        rows = (v: number) => [...Array(c + 1).fill(v), v],
        lower: Strand = { k: 1, a: up.a, b: TO, born: c, rows: rows(x) },
        upper: Strand = { k: 0, a: FROM, b: down.b, born: c, rows: rows(y) }
      up.rows.push(x)
      down.rows.push(y)
      strands.push(lower, upper)
      return [
        [up, lower],
        [upper, down],
      ] as [Strand, Strand][]
    })
  const beads = (t: number): Bead[] => {
    const c = Math.min(ROUNDS - 1, Math.max(0, Math.floor((t - LEAD) / LONG))),
      u = Math.min(1, Math.max(0, (t - LEAD) / LONG - c)),
      part = smooth(0, 0.14, u),
      move = smooth(0.08, 0.36, u),
      land = smooth(0.34, 0.54, u),
      write = smooth(0.54, 0.92, u) * (L + 4)
    return strands.flatMap((s) => {
      const y = mix(s.rows[c], s.rows[c + 1], move),
        side = s.k ? 1 : -1
      return list(L).map((i): Bead => {
        const there = i >= s.a && i <= s.b,
          // how far the copying has come, counted from the outer end of the primer
          run = s.k ? TO - i : i - FROM,
          fresh = s.born === c,
          off = !there || s.born > c || (fresh && u < 0.3) || (fresh && run >= Math.max(P, write)),
          axis = V((i - (L - 1) / 2) * STEP, y, 0),
          last = i === L - 1
        if (fresh) {
          const bead = wound(axis, i, s.k)
          const away = V(side * 34 * (1 - land), 0, 3 * (1 - land))
          return { p: bead.p.add(away), tip: bead.tip!.add(away), off, cut: last }
        }
        // the old strand winds up again where a new one lies on it
        const other = s.k ? i - FROM : TO - i,
          paired = other < 0 ? 0 : other < P ? land : smooth(-1, 1, write - other),
          whole = s.born >= c ? 0 : c === 0 ? 1 : wasPaired(s, i, c),
          open = Math.max((1 - part) * whole, paired)
        return { ...wound(axis, i, s.k, open), off, cut: last }
      })
    })
  }
  /** was there a partner here at the end of the round before? */
  const wasPaired = (s: Strand, i: number, c: number) => {
    const y = s.rows[c],
      mate = strands.find((q) => q.k !== s.k && q.born < c && q.rows[c] === y)!
    return i >= mate.a && i <= mate.b ? 1 : 0
  }
  const inside = (i: number) => i >= FROM && i <= TO,
    color = (n: number) => {
      const s = strands[Math.floor(n / L)],
        i = n % L
      if (s.born < 0) return inside(i) ? (s.k ? HUE.sky : HUE.navy) : HUE.stone
      if (s.k ? i > TO - P : i < FROM + P) return HUE.honey
      return inside(i) ? HUE.coral : HUE.stone
    }
  return {
    'pcr-0': new Film(61).rope('strands', 0.46, color, beads, { letter: color, rung: 0.26 }).pack,
  }
}

// ---- cutting out what is not needed ---------------------------------------------
/** A stretch of RNA whose middle closes into a loop and leaves. */
export function splicing() {
  const GAP = 0.9,
    E = 22,
    LOOP = 84,
    TAIL = 8,
    S = LOOP * GAP,
    T = TAIL * GAP,
    /** half the angle of an arc of length S whose ends are `c` apart */
    bend = (c: number) => {
      let [a, b] = [1e-3, Math.PI]
      for (let k = 0; k < 40; k++) {
        const m = (a + b) / 2
        if ((S * Math.sin(m)) / m > c) a = m
        else b = m
      }
      return (a + b) / 2
    },
    wave = (x: number) => 0.7 * Math.sin(x * 0.55)
  const scene = (t: number) => {
    const c = mix(42, 0, smooth(0.04, 0.42, t)),
      half = bend(c),
      R = S / (2 * half),
      drop = smooth(0.46, 0.54, t) * (1 - smooth(0.68, 0.76, t)),
      slide = smooth(0.52, 0.66, t),
      lift = smooth(0.66, 0.9, t),
      // everything stays centred
      joint = (c + T) / 2 - smooth(0.6, 0.95, t) * (T / 2),
      branch = V(joint - T, 12 * lift, 0),
      left = V(joint - T - c + slide * T, -3 * drop, 0),
      right = V(joint, 0, 0)
    const loop = list(LOOP + 1).map((i) => {
        const f = mix(-half, half, i / LOOP)
        return V(branch.x - c / 2 + R * Math.sin(f), branch.y + R * (Math.cos(f) - Math.cos(half)), 0)
      }),
      sag = -0.9 * lift,
      tail = list(TAIL).map((i) =>
        branch.clone().add(V(Math.cos(sag) * (i + 1) * GAP, Math.sin(sag) * (i + 1) * GAP, 0)),
      ),
      one = list(E).map((i) => left.clone().add(V((i - E + 1) * GAP - 0.5, wave(i - E + 1), 0))),
      two = list(E).map((i) => right.clone().add(V(i * GAP + 0.5, wave(i), 0)))
    return { one, two, intron: [...loop, ...tail], branch }
  }
  const letters = (line: Vector3[], side: 1 | -1): Bead[] =>
    line.map((p, i) => {
      const d = line[Math.min(line.length - 1, i + 1)]
        .clone()
        .sub(line[Math.max(0, i - 1)])
        .normalize()
      return { p, tip: p.clone().add(V(-d.y, d.x, 0).multiplyScalar(side * 2)) }
    })
  return {
    'splicing-0': new Film(48)
      .rope(
        'left piece',
        0.8,
        () => HUE.leaf,
        (t) => letters(scene(t).one, -1),
        { letter: () => HUE.leaf, rung: 0.32 },
      )
      .rope(
        'right piece',
        0.8,
        () => HUE.blue,
        (t) => letters(scene(t).two, -1),
        { letter: () => HUE.blue, rung: 0.32 },
      )
      .rope(
        'middle',
        0.55,
        () => HUE.stone,
        (t) => letters(scene(t).intron, 1),
        { letter: () => HUE.stone, rung: 0.28 },
      )
      .balls('branch point', HUE.ink, (t) => [{ p: scene(t).branch.add(V(0, 0, 0.4)), s: 1.05 }]).pack,
  }
}

// ---- one gene, two messages -------------------------------------------------------
/** The calcitonin gene in the thyroid and in nerve cells. Lengths are drawn, not to scale. The
 * two small proteins are measured: 7TYO and 6E3Y. */
export function twoMessages() {
  const EXON = [9, 9, 9, 11, 9, 11],
    TINT = [HUE.navy, HUE.blue, HUE.sky, HUE.brick, HUE.leaf, HUE.sea],
    film = new Film(2),
    still = (line: Vector3[]) => (): Bead[] => line.map((p) => ({ p })),
    row = (name: string, exons: number[], x: number, y: number, gap: number) => {
      const wide = exons.reduce((s, e) => s + EXON[e], 0) + gap * (exons.length - 1)
      let at = x - wide / 2
      if (gap)
        film.rope(
          `${name} thread`,
          0.45,
          () => HUE.stone,
          still(list(60).map((i) => V(at - 4 + (i / 59) * (wide + 8), y, 0))),
        )
      const beads: Bead[] = [],
        tints: string[] = []
      for (const e of exons) {
        const n = Math.round(EXON[e] / 1.0)
        list(n + 1).forEach((i) => {
          beads.push({ p: V(at + 1 + ((EXON[e] - 2) * i) / n, y, 0), cut: i === n && !!gap })
          tints.push(TINT[e])
        })
        at += EXON[e] + gap
      }
      film.rope(
        name,
        1.7,
        (i) => tints[i],
        () => beads,
      )
    }
  row('gene', list(6), 0, 27, 6.5)
  row('thyroid message', [0, 1, 2, 3], -27, 4, 0)
  row('nerve message', [0, 1, 2, 4, 5], 27, 4, 0)
  for (const [name, id, x, own] of [
    ['calcitonin', '7TYO', -27, HUE.brick],
    ['CGRP', '6E3Y', 27, HUE.leaf],
  ] as const) {
    const e = readEntry(id),
      atoms = polymer(of(e.atoms, 'P')),
      // its long side lies across the page
      placed = moved(atoms, frame(atoms)).map((a) => ({
        ...a,
        p: a.p.multiplyScalar(0.72).add(V(x, -20, 0)),
      }))
    film.pack.mesh(name, new Bench().sheet({ spans: e.spans }, placed, own), { spec: 0.18 })
  }
  return { 'two-messages-0': film.pack }
}

// ---- from start to stop -------------------------------------------------------------
/** A ribosome finds the start, reads three letters at a time, and lets go at the stop. */
export function reading() {
  const GAP = 0.62,
    N = 132,
    START = 30,
    CODONS = 24,
    STOP = START + CODONS * 3,
    x = (i: number) => (i - (N - 1) / 2) * GAP,
    codon = (n: number) => x(START + 1 + 3 * n),
    pts = readFileSync('build/atlas/data/4UG0.txt', 'utf8')
      .split('\n')
      .filter((l) => l && l[0] !== '#')
      .map((l) => {
        const [chain, , a, b, c] = l.split(' ')
        return { chain, p: V(+a / 10, +b / 10, +c / 10) }
      }),
    A = pts.filter((a) => a.chain[0] === 'S'),
    B = pts.filter((a) => a.chain[0] !== 'S'),
    // the large part on top, the small part below, the message between them
    atoms = align(pts, centre(pts), centre(B).sub(centre(A)), V(0.2, 0.1, 1)),
    small = atoms.filter((a) => a.chain[0] === 'S'),
    large = atoms.filter((a) => a.chain[0] !== 'S'),
    seam = Math.max(...small.map((a) => a.p.y)) * 0.5 + Math.min(...large.map((a) => a.p.y)) * 0.5,
    shape = (l: typeof atoms) =>
      paint(
        skin(
          l.map((a) => ({ p: a.p, r: 0.42 })),
          0.8,
          0,
          1.5,
        ),
        l,
        () => HUE.white,
        1.2,
      ).translate(0, -seam, 0),
    /** the codon being read, as a number that grows */
    reads = (t: number) => mix(0, CODONS, Math.min(1, Math.max(0, (t - 0.36) / 0.44))),
    here = (t: number) => (t < 0.3 ? mix(x(4), codon(0), smooth(0.1, 0.28, t)) : codon(reads(t))),
    free = (t: number) => smooth(0.84, 1, t),
    TOP = Math.max(...large.map((a) => a.p.y)) - seam
  /** where the growing chain is, this far from the hole it comes out of */
  const chain = (d: number) =>
    V(3.4 * Math.sin(d * 0.42) * Math.min(1, d / 5), TOP - 3 + d * 0.42, 1.2 * Math.cos(d * 0.42))
  return {
    'reading-0': new Film(56)
      .rope(
        'message',
        0.5,
        (i) => (i >= START && i < START + 3 ? HUE.leaf : i >= STOP && i < STOP + 3 ? HUE.brick : HUE.peach),
        () =>
          list(N).map((i) => ({
            p: V(x(i), 0.8 * Math.sin(i * 0.12), 0),
            tip: V(x(i), 0.8 * Math.sin(i * 0.12) + 1.5, 0.3),
          })),
        {
          letter: (i) =>
            i >= START && i < START + 3 ? HUE.leaf : i >= STOP && i < STOP + 3 ? HUE.brick : HUE.amber,
          rung: 0.24,
        },
      )
      .bodies('small part', shape(small), HUE.amber, (t) => [
        { p: V(here(t), -26 * (1 - smooth(0, 0.1, t)) - 14 * free(t), 0) },
      ])
      .bodies('large part', shape(large), HUE.blue, (t) => [
        { p: V(here(t) + 3 * free(t), 52 * (1 - smooth(0.24, 0.35, t)) + 7 * free(t), 0) },
      ])
      .rope(
        'protein',
        0.85,
        (i) => (i ? HUE.honey : HUE.leaf),
        (t) =>
          list(CODONS).map((i) => {
            const n = reads(t)
            return {
              p: chain(Math.max(0, (n - i) * 1.35)).add(V(here(t) - 16 * free(t), 5 * free(t), 0)),
              off: n < i + 0.5,
            }
          }),
        { link: 0.4 },
      ).pack,
  }
}

// ---- one letter changed ---------------------------------------------------------------
/** The first 23 amino acids of human beta-globin, and the letters that spell them (NM_000518). */
const GLOBIN =
  'GUG CAU CUG ACU CCU GAG GAG AAG UCU GCC GUU ACU GCC CUG UGG GGC AAG GUG AAC GUG GAU GAA GUU'.split(' ')
export function mutations() {
  const WIDE = 3.8,
    n = GLOBIN.length,
    x = (i: number) => (i - (n - 1) / 2) * WIDE,
    film = new Film(2)
  for (const [name, y, change, stop] of [
    ['usual', 20, -1, n],
    ['missense', 0, 5, n],
    ['nonsense', -20, 16, 16],
  ] as const) {
    const words = GLOBIN.map((w, i) => (i !== change ? w : name === 'missense' ? 'GUG' : 'UAG')),
      spelled = words.join('')
    film
      .rope(
        name,
        1.75,
        (i) => (i === change ? HUE.brick : HUE.sea),
        () => list(stop).map((i) => ({ p: V(x(i), y + 3.4 + 0.5 * (i % 2), 0) })),
        { link: 0.6 },
      )
      .rope(
        `${name} message`,
        0.42,
        (i) => (Math.floor(i / 3) === change ? HUE.brick : HUE.peach),
        () =>
          list(n * 3).map((i) => {
            const p = V(x(0) + ((i - 1) * WIDE) / 3, y - 6, 0)
            return { p, tip: p.clone().add(V(0, 3.4, 0)) }
          }),
        { letter: (i) => LETTER[spelled[i]], rung: 0.42 },
      )
    if (stop < n)
      film.balls('missing', HUE.stone, () =>
        list(n - stop).map((i) => ({ p: V(x(i + stop), y + 3.6, 0), s: 0.55 })),
      )
    if (change >= 0) film.balls(`${name} change`, HUE.ink, () => [{ p: V(x(change), y - 8.2, 0), s: 0.6 }])
  }
  return { 'mutations-0': film.pack }
}
