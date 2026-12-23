// Machines that copy, mend and read DNA, from entries of the Protein Data Bank. Units: ångströms.
// The stories that go with them are in machines-of-dna-stories.ts.
import type { Vector3 } from 'three'
import * as THREE from 'three'
import { HUE } from '../../../src/atlas/palette'
import { Bench, NUCLEIC, frame, moved, readEntry, type Residue } from '../molecule'
import { V, centre, readPDB } from '../molecules'
import { at, facing, named, of, opened, polymer, seen, spine } from './proteins'

export const nucleic = (atoms: Residue[]) => atoms.filter((a) => NUCLEIC.test(a.res)),
  between = (atoms: Residue[], a: number, b: number) => atoms.filter((x) => x.i >= a && x.i <= b),
  isBase = (a: Residue) => !a.name.includes("'") && !/P/.test(a.name),
  /** the way a double helix runs: from the middle of its first pairs to that of its last */
  along = (one: Residue[], two: Residue[], n = 3) => {
    const c = (l: Residue[]) => l.filter((a) => a.name === "C1'").map((a) => ({ p: a.p })),
      [x, y] = [c(one), c(two)]
    return centre([...x.slice(-n), ...y.slice(0, n)]).sub(centre([...x.slice(0, n), ...y.slice(-n)]))
  },
  by = (x: number, y = 0, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z)

/** Two short helices: 1BNA as it should be, and 1N4E with two neighboring thymines fused. */
export function dimer() {
  const good = readPDB('1BNA')
      .filter((a) => 'AB'.includes(a.chain) && NUCLEIC.test(a.res))
      .map((a) => ({ ...a, het: false })),
    bad = nucleic(of(readEntry('1N4E').atoms, 'AB')),
    b = new Bench(),
    points: Record<string, Vector3> = {}
  // letter i pairs with letter `sum` - i of the other strand
  const place = (name: string, atoms: Residue[], chain: string, i: number, sum: number, x: number) => {
    const near = atoms.filter((a) => {
        const k = a.chain === chain ? a.i : sum - a.i
        return k >= i - 2 && k <= i + 3
      }),
      own = of(near, chain),
      other = near.filter((a) => a.chain !== chain),
      pair = own.filter((a) => (a.i === i || a.i === i + 1) && isBase(a)),
      all = moved(
        near,
        by(x).multiply(
          frame(near, {
            c: centre(near),
            up: along(own, other, 2),
            front: centre(pair).sub(centre(near.filter((a) => a.name === "C1'"))),
          }),
        ),
      ),
      two = all.filter((a) => a.chain === chain && (a.i === i || a.i === i + 1) && isBase(a)),
      rest = all.filter((a) => !two.includes(a))
    b.strands(`${name} strand`, of(rest, chain), HUE.navy, { r: 1.1, rung: 0.6, letters: false })
      .strands(
        `${name} other strand`,
        rest.filter((a) => a.chain !== chain),
        HUE.sky,
        {
          r: 1.1,
          rung: 0.6,
          letters: false,
        },
      )
      .sticks(`${name} thymines`, two, HUE.brick, { ball: 0.6, rod: 0.4, whole: true })
    const [c5, d5, c6, d6] = [
      at(two, chain, i, 'C5'),
      at(two, chain, i + 1, 'C5'),
      at(two, chain, i, 'C6'),
      at(two, chain, i + 1, 'C6'),
    ]
    points[name] = centre(two)
    points[`${name} gap`] = V(c5.distanceTo(d5), c6.distanceTo(d6))
    return [
      [c5, d5],
      [c6, d6],
    ] as [Vector3, Vector3][]
  }
  const apart = place('good', good, 'B', 19, 25, -13),
    fused = place('bad', bad, 'B', 15, 21, 13)
  b.dashes('apart', apart, HUE.slate, 0.13, 0.7)
  const pack = b.done()
  pack.sticks('new bonds', fused, 0.5, HUE.ink)
  return { 'dimer-0': pack, points }
}

/** 1EBM: a repair enzyme with a damaged letter swung out of the helix and into its pocket. */
export function repair() {
  const e = readEntry('1EBM'),
    protein = polymer(of(e.atoms, 'A')),
    dna = of(e.atoms, 'CD').filter((a) => NUCLEIC.test(a.res) || a.res === '8OG'),
    bad = dna.filter((a) => a.res === '8OG' && isBase(a)),
    axis = along(of(dna, 'C'), of(dna, 'D')),
    m = seen(0, 0, -Math.PI / 2).multiply(
      frame([...protein, ...dna], {
        // the strands count as being in the way too
        front: facing(
          [...protein, ...dna.filter((a) => /^(P|C1'|C4')$/.test(a.name)).map((a) => ({ ...a, name: 'CA' }))],
          bad,
          axis,
        ),
        up: axis,
      }),
    ),
    atoms = moved(protein, m),
    na = moved(dna, m),
    lig = moved(bad, m),
    line = na.map((a) => (a.res === '8OG' ? { ...a, res: 'DG' } : a)),
    window = [
      ...line.filter((a) => a.chain === 'C' && a.i > 21 && a.i < 28),
      ...lig.map((a) => ({ ...a, name: 'P' })),
    ]
  return {
    'repair-0': new Bench()
      .strands(
        'damaged strand',
        of(line, 'C').filter((a) => !(a.i === 25 && isBase(a))),
        HUE.navy,
        {
          r: 1.6,
          rung: 0.95,
          letters: false,
        },
      )
      .strands('good strand', of(line, 'D'), HUE.sky, { r: 1.6, rung: 0.95, letters: false })
      .skin('enzyme', opened(spine(atoms), window, 99, 7, 1), HUE.leaf, { h: 1.6, r: 2.4 })
      .balls('damaged letter', lig, HUE.brick, 1.5)
      .done(),
    points: {
      bad: centre(lig),
      hole: centre(line.filter((a) => a.chain === 'D' && a.i === 9 && isBase(a))),
      enzyme: centre(atoms),
      left: at(line, 'C', 18, "C1'"),
      right: at(line, 'C', 32, "C1'"),
    },
  }
}

/** 1KLN: a DNA polymerase caught while its new strand is in the correcting site. */
export function proofreading() {
  const e = readEntry('1KLN'),
    protein = polymer(of(e.atoms, 'A')),
    dna = nucleic(of(e.atoms, 'BC')),
    ca = (l: number[]) => centre(protein.filter((a) => a.name === 'CA' && l.includes(a.i))),
    write = ca([705, 882]),
    erase = ca([355, 357, 424, 501]),
    m = frame([], {
      c: centre([...protein, ...dna]),
      up: write.clone().sub(erase),
      front: facing(protein, dna, write.clone().sub(erase)),
    }),
    atoms = moved(protein, m),
    na = moved(dna, m),
    spot = (p: Vector3) => ({ ...na[0], p: p.clone().applyMatrix4(m) }),
    marks = [spot(write)]
  return {
    'proofreading-0': new Bench()
      .strands('new strand', of(na, 'B'), HUE.coral, { r: 1.9, rung: 1.1, letters: false })
      .strands('old strand', of(na, 'C'), HUE.navy, { r: 1.9, rung: 1.1, letters: false })
      .skin(
        'enzyme',
        opened(spine(atoms), [...na, ...marks.map((a) => ({ ...a, name: 'P' }))], 99, 7, 2),
        (a) => (a.i < 518 ? HUE.honey : HUE.lilac),
        { h: 1.9, r: 2.6 },
      )
      .balls('writing site', marks, HUE.ink, 2.2)
      .done(),
    points: {
      write: marks[0].p,
      erase: spot(erase).p,
      tip: at(na, 'B', 14, "C1'"),
      new: at(na, 'B', 5, "C1'"),
      old: at(na, 'C', 26, "C1'"),
      far: V(write.distanceTo(erase)),
    },
  }
}

/** 3KYL: the ring of telomerase around its template and the end of a chromosome. */
export function telomerase() {
  const e = readEntry('3KYL'),
    protein = polymer(of(e.atoms, 'A')).filter((a) => a.res !== 'MG'),
    all = of(e.atoms, 'E').filter((a) => NUCLEIC.test(a.res)),
    tip = between(all, 1, 4).concat(between(all, 21, 24)),
    m = frame([], {
      c: centre(protein),
      front: facing(
        [
          ...protein,
          ...between(all, 7, 18)
            .filter((a) => /^(P|C1'|C4')$/.test(a.name))
            .map((a) => ({ ...a, name: 'CA' })),
        ],
        tip,
      ),
      up: V(0.3, 1, 0.1),
    }),
    atoms = moved(protein, m),
    na = moved(all, m),
    rna = between(na, 1, 10),
    dna = between(na, 11, 24)
  return {
    'telomerase-0': new Bench()
      .strands('template', rna, HUE.amber, { r: 1.8, rung: 1.05, letters: false })
      .strands('chromosome end', dna, HUE.navy, { r: 1.8, rung: 1.05, letters: false })
      .skin('enzyme', spine(atoms), HUE.lilac, { h: 1.9, r: 2.6 })
      .done(),
    points: {
      rna: centre(rna),
      dna: centre(dna),
      tip: at(na, 'E', 24, "C1'"),
      free: at(na, 'E', 2, "C1'"),
      enzyme: centre(atoms),
    },
  }
}

/** 1L8B and 1CVJ at one scale: the proteins that hold the two ends of a message. The thread
 * between them is drawn by hand. */
export function capAndTail() {
  const cap = readEntry('1L8B'),
    tail = readEntry('1CVJ'),
    P = polymer(of(cap.atoms, 'A')),
    lig = named(of(cap.atoms, 'A'), 'MGP'),
    Q = polymer(of(tail.atoms, 'A')),
    rna = nucleic(of(tail.atoms, 'M')),
    ends = [at(rna, 'M', 1, "C1'"), at(rna, 'M', 9, "C1'")],
    m = by(-48, 0).multiply(frame(P, { front: facing(P, lig), up: V(0.2, 1, 0.1) })),
    across = ends[1].clone().sub(ends[0]),
    front = facing(Q, rna, across),
    n = by(36, 0).multiply(seen(0, 0, -Math.PI / 2).multiply(frame([...Q, ...rna], { front, up: across }))),
    p = moved(P, m),
    l = moved(lig, m),
    q = moved(Q, n),
    r = moved(rna, n),
    from = l.find((a) => a.name === 'PG')?.p ?? centre(l),
    into = at(r, 'M', 1, "C5'")
  return {
    'cap-and-tail-0': new Bench()
      .skin('cap holder', p, HUE.sea, { h: 1.4, r: 2 })
      .balls('cap', l, HUE.brick, 1.5)
      .skin('tail holder', q, HUE.iris, { h: 1.4, r: 2 })
      .strands('tail', r, HUE.amber, { r: 1.5, rung: 1, letters: false })
      .cord(
        'message',
        Array.from({ length: 25 }, (_, i) => {
          const t = i / 24
          return from
            .clone()
            .lerp(into, t)
            .add(V(0, 11 * Math.sin(t * Math.PI * 2), 13 * Math.sin(t * Math.PI)))
        }),
        HUE.peach,
        1.5,
      )
      .done(),
    points: {
      cap: centre(l),
      from,
      into,
      tail: centre(r),
      end: at(r, 'M', 9, "C1'"),
      p: centre(p),
      q: centre(q),
    },
  }
}

/** 1FFY: the enzyme that loads isoleucine, with its transfer RNA reaching into the site that
 * checks. A drug marks the site that loads. */
export function synthetase() {
  const e = readEntry('1FFY'),
    protein = polymer(of(e.atoms, 'A')),
    rna = nucleic(of(e.atoms, 'T')),
    drug = named(e.atoms, 'MRC'),
    tip = rna.filter((a) => a.i > 72),
    m = frame([], {
      c: centre([...protein, ...rna]),
      front: facing(protein, [...drug, ...rna, ...tip, ...tip]),
      up: at(rna, 'T', 73, "C1'")
        .clone()
        .sub(at(rna, 'T', 35, "C1'")),
    }),
    atoms = moved(protein, m),
    na = moved(rna, m),
    lig = moved(drug, m),
    end = at(na, 'T', 74, "C1'"),
    near = atoms.filter((a) => a.name === 'CA' && a.p.distanceTo(end) < 13).map((a) => a.i)
  return {
    'synthetase-0': new Bench()
      .strands('transfer RNA', na, HUE.mauve, { r: 1.9, rung: 1.1, letters: false })
      .skin(
        'enzyme',
        opened(spine(atoms), [...na, ...lig.map((a) => ({ ...a, name: 'P' }))], 99, 7, 2),
        (a) => (a.i >= 200 && a.i <= 390 ? HUE.honey : HUE.sea),
        { h: 2.1, r: 2.8 },
      )
      .balls('drug', lig, HUE.ink, 1.6)
      .done(),
    points: {
      load: centre(lig),
      check: end,
      anticodon: at(na, 'T', 35, "C1'"),
      barrel: centre(between(atoms, 200, 390)),
      enzyme: centre(atoms),
      far: V(centre(lig).distanceTo(end), Math.min(...near), Math.max(...near)),
    },
  }
}

/** 5U1C: integrase holding two ends of viral DNA, already joined to a stretch of host DNA. */
export function integrase() {
  const e = readEntry('5U1C'),
    protein = polymer(of(e.atoms, 'ABCD')).filter((a) => !NUCLEIC.test(a.res)),
    dna = nucleic(of(e.atoms, 'EFGHIJ')),
    // in the joined chains the letters up to the A of CA come from the virus
    viral = (a: Residue) => 'EI'.includes(a.chain) || ('FJ'.includes(a.chain) && a.i <= 21),
    joint = (c: string) => at(dna, c, 22, 'P'),
    host = dna.filter((a) => !viral(a)),
    out = centre(host).sub(centre(dna.filter(viral))),
    m = frame([], {
      c: centre([...protein, ...dna]),
      up: out,
      front: joint('F').clone().sub(joint('J')).cross(out),
    }),
    atoms = moved(protein, m),
    na = moved(dna, m),
    dots = ['F', 'J'].map((c) => ({ ...na[0], p: at(na, c, 22, 'P') })),
    b = new Bench()
  for (const c of 'EFGHIJ') {
    const mine = of(na, c)
    for (const [who, part] of [
      ['virus', mine.filter(viral)],
      ['host', mine.filter((a) => !viral(a))],
    ] as const)
      if (part.length)
        b.strands(
          `${who} ${c}`,
          // the two parts of a joined strand share one phosphate, so the tube has no gap
          who === 'virus' && 'FJ'.includes(c)
            ? [...part, ...mine.filter((a) => a.i === 22 && a.name === 'P')]
            : part,
          who === 'virus' ? HUE.coral : 'GH'.includes(c) ? HUE.sky : HUE.navy,
          { r: 1.8, rung: 1.05, letters: false },
        )
  }
  return {
    'integrase-0': b
      .skin('integrase', opened(spine(atoms), na, 99, 8, 3), HUE.stone, { h: 2, r: 2.7 })
      .balls('joints', dots, HUE.ink, 2.2)
      .done(),
    points: {
      j1: dots[0].p,
      j2: dots[1].p,
      host: centre(na.filter((a) => !viral(a))),
      v1: at(na, 'F', 12, "C1'"),
      v2: at(na, 'J', 12, "C1'"),
      enzyme: centre(atoms),
    },
  }
}
