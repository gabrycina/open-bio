// Proteins and the machines they form, from entries of the Protein Data Bank. Units: ångströms.
// `points` are spots worth a note: `npm run bake -- <name>` prints where they ended up.
import { HUE } from '../../../src/atlas/palette'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { V, centre, readSDF, ELEMENT } from '../molecules'
import { Bench, NUCLEIC, frame, moved, readEntry, type Residue } from '../molecule'
import { Pack } from '../pack'

type Points = Record<string, Vector3>
const of = (atoms: Residue[], chains: string) => atoms.filter((a) => chains.includes(a.chain)),
  polymer = (atoms: Residue[]) =>
    atoms.filter((a) => !a.het || ['HYP', 'MSE', 'PCA', 'TPO', 'SEP'].includes(a.res)),
  named = (atoms: Residue[], ...res: string[]) => atoms.filter((a) => res.includes(a.res)),
  at = (atoms: Residue[], chain: string, i: number, name = 'CA') =>
    atoms.find((a) => a.chain === chain && a.i === i && a.name === name)!.p,
  shift = (x: number, y = 0, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z)
/** A pale, see-through skin that shows the outline and leaves the ribbon in view. */
const GLASS = { alpha: 0.1, alphaRim: 0.5, alphaPow: 1.6, order: 4, spec: 0.1 }

/** 1UBQ with its backbone bonds: rows of dashes along the helix and between the strands. */
export function ubiquitin() {
  const e = readEntry('1UBQ'),
    all = polymer(e.atoms).filter((a) => a.i < 73),
    sheet = all.filter((a) => a.name === 'CA' && (a.i < 18 || (a.i > 39 && a.i < 46) || a.i > 64)),
    helix = all.filter((a) => a.name === 'CA' && a.i > 22 && a.i < 35),
    front = at(all, 'A', 34)
      .clone()
      .sub(at(all, 'A', 23)),
    out = centre(helix).sub(centre(sheet)),
    side = out.clone().cross(front),
    atoms = moved(all, frame(all, { front: side, up: front })),
    main = atoms.filter((a) => ['N', 'CA', 'C', 'O'].includes(a.name)),
    N = main.filter((a) => a.name === 'N'),
    O = main.filter((a) => a.name === 'O'),
    holds: [Vector3, Vector3][] = []
  for (const n of N)
    for (const o of O) {
      const c = main.find((a) => a.i === o.i && a.name === 'C')!
      if (Math.abs(n.i - o.i) < 3 || n.res === 'PRO' || n.p.distanceTo(o.p) > 3.3) continue
      if (o.p.clone().sub(c.p).angleTo(n.p.clone().sub(o.p)) < 1.1) holds.push([n.p, o.p])
    }
  const kind = (a: Residue) =>
    e.spans.find((s) => a.i >= s.a && a.i <= s.b)?.type === 'H'
      ? HUE.coral
      : e.spans.some((s) => s.type === 'E' && a.i >= s.a && a.i <= s.b)
        ? HUE.blue
        : HUE.stone
  return {
    'ubiquitin-0': new Bench()
      .ribbons('chain', e, atoms, kind, { fine: 8 })
      .sticks('backbone', main, HUE.slate, { ball: 0.24, rod: 0.12 })
      .dashes('hydrogen bonds', holds, HUE.ink, 0.11, 0.55)
      .done(),
    points: {
      helix: at(atoms, 'A', 28),
      strand1: at(atoms, 'A', 4),
      strand3: at(atoms, 'A', 43),
      strand5: at(atoms, 'A', 69),
      holds: V(holds.length),
    } as Points,
  }
}

/** One globin four ways: a string, a helix, a folded chain, four chains together. In this
 * entry the second chain is numbered from 144, so 201 to 219 is helix E, residues 58 to 76. */
export function levels() {
  const e = readEntry('1GZX'),
    raw = e.atoms,
    protein = polymer(raw),
    whole = frame(protein, { turn: [0, 0, 0] }),
    tint: Record<string, string> = { A: HUE.coral, C: HUE.peach, B: HUE.blue, D: HUE.sky },
    b = new Bench(),
    four = moved(protein, shift(66).multiply(whole)),
    hemes = moved(named(raw, 'HEM'), shift(66).multiply(whole)),
    one = polymer(of(raw, 'B')),
    fit = frame(one, { turn: [0, 0, 0.5] }),
    single = moved(one, shift(-5).multiply(fit)),
    helix = one.filter((a) => a.i >= 201 && a.i <= 219),
    axis = at(helix, 'B', 217)
      .clone()
      .sub(at(helix, 'B', 203)),
    up = moved(helix, shift(-52).multiply(frame(helix, { up: axis }))),
    beads = one.filter((a) => a.i >= 201 && a.i <= 219 && a.name === 'CA'),
    string = beads.map((a, i): Residue => ({ ...a, p: V(-84 + (i % 2 ? 1.1 : -1.1), (i - 9) * 3.45, 0) }))
  const charge = (a: Residue) =>
    ['LYS', 'ARG', 'HIS'].includes(a.res)
      ? HUE.navy
      : ['ASP', 'GLU'].includes(a.res)
        ? HUE.brick
        : ['SER', 'THR', 'ASN', 'GLN', 'TYR'].includes(a.res)
          ? HUE.mint
          : HUE.honey
  b.sticks('string', string, charge, { ball: 0.01, rod: 0.01 })
  const pack = b
    .balls('beads', string, charge, 1.95)
    .ribbons('helix', e, up, HUE.blue, { fine: 8 })
    .ribbons('chain', e, single, HUE.blue)
    .sticks('heme one', moved(named(of(raw, 'B'), 'HEM'), shift(-5).multiply(fit)), HUE.brick)
    .ribbons('tetramer', e, four, (a) => tint[a.chain])
    .sticks('hemes', hemes, HUE.brick)
    .done()
  return {
    'levels-0': pack,
    points: { string: V(-84, 31, 0), helix: V(-52, 16, 0), chain: V(-5, 22, 0), four: V(66, 28, 0) },
  }
}

const STRANDS3 = [HUE.coral, HUE.blue, HUE.honey]
const triple = (e: ReturnType<typeof readEntry>, m?: THREE.Matrix4) => {
  const raw = polymer(e.atoms),
    up = centre(raw.filter((a) => a.i % 30 > 20 || a.i % 30 === 0)).sub(
      centre(raw.filter((a) => a.i % 30 < 10)),
    )
  const f = frame(raw)
  return moved(raw, m ? m.multiply(f) : f).map((a) => ({ ...a, up }))
}
/** 1K6F: three chains wound around each other, glycine on the inside. */
export function collagen() {
  const e = readEntry('1K6F'),
    atoms = triple(e),
    color = (a: Residue) => STRANDS3['ABC'.indexOf(a.chain)],
    gly = atoms.filter((a) => a.res === 'GLY' && a.name === 'CA'),
    b = new Bench()
  return {
    'collagen-0': b
      .skin(
        'chains',
        atoms.filter((a) => a.res !== 'GLY' || a.name !== 'CA'),
        color,
        { h: 0.42, r: 1.05, reach: 2.2 },
      )
      .balls('glycine', gly, HUE.ink, 1.25)
      .done(),
    points: { gly: gly[14].p, mid: V(), end: atoms[0].p, count: V(gly.length) } as Points,
  }
}
/** 1K6F next to 1CAG, where one glycine of every chain is an alanine. */
export function collagenChanged() {
  const b = new Bench(),
    points: Points = {}
  for (const [id, y] of [
    ['1K6F', 11],
    ['1CAG', -11],
  ] as const) {
    const e = readEntry(id),
      atoms = triple(e, shift(0, y)).filter((a) => Math.abs(a.p.x) < 24),
      color = (a: Residue) => STRANDS3['ABC'.indexOf(a.chain)],
      odd = atoms.filter((a) => a.res === 'ALA' && ['CA', 'CB'].includes(a.name))
    b.skin(
      id,
      atoms.filter((a) => a.res !== 'GLY' || a.name !== 'CA'),
      color,
      { h: 0.4, r: 1.05, reach: 2.2 },
    ).balls(
      id + ' glycine',
      atoms.filter((a) => a.res === 'GLY' && a.name === 'CA'),
      HUE.ink,
      1.2,
    )
    if (odd.length) {
      b.balls('alanine', odd, HUE.brick, 1.5)
      points.alanine = centre(odd)
    } else points.normal = V(0, y, 0)
  }
  return { 'collagen-changed-0': b.done(), points }
}

/** 1HEW: a sugar chain lying in the groove of lysozyme. */
export function lysozyme() {
  const e = readEntry('1HEW'),
    sugar = named(e.atoms, 'NAG'),
    protein = polymer(e.atoms),
    out = centre(sugar).sub(centre(protein)),
    m = frame([...protein, ...sugar], { front: out, up: sugar[0].p.clone().sub(sugar.at(-1)!.p) }),
    atoms = moved(protein, m),
    lig = moved(sugar, m),
    near = new Set(atoms.filter((a) => lig.some((s) => s.p.distanceTo(a.p) < 4.2)).map((a) => a.i)),
    holds: [Vector3, Vector3][] = []
  for (const s of lig)
    if ('NO'.includes(s.el))
      for (const a of atoms) if ('NO'.includes(a.el) && a.p.distanceTo(s.p) < 3.25) holds.push([s.p, a.p])
  return {
    'lysozyme-0': new Bench()
      .cast(lig)
      .skin('enzyme', atoms, (a) => (near.has(a.i) ? HUE.lilac : HUE.iris), { h: 0.75, r: 1.75, reach: 3.4 })
      .sticks('sugar', lig, HUE.honey, { ball: 0.62, rod: 0.36 })
      .done(),
    points: {
      sugar: centre(lig),
      top: lig[0].p,
      low: lig.at(-1)!.p,
      e35: at(atoms, 'A', 35, 'CD'),
      d52: at(atoms, 'A', 52, 'CG'),
      holds: V(holds.length),
    } as Points,
  }
}

/** 1GZX: four chains, four hemes, four oxygens. */
export function hemoglobin() {
  const e = readEntry('1GZX'),
    m = frame(polymer(e.atoms)),
    atoms = moved(e.atoms, m),
    tint: Record<string, string> = { A: HUE.coral, C: HUE.peach, B: HUE.blue, D: HUE.sky },
    heme = named(atoms, 'HEM'),
    oxy = named(atoms, 'OXY')
  return {
    'hemoglobin-0': new Bench()
      .ribbons('chains', e, polymer(atoms), (a) => tint[a.chain])
      .skin('outline', polymer(atoms), (a) => tint[a.chain], { h: 1.7, r: 2.3, look: GLASS })
      .sticks('heme', heme, HUE.brick, { ball: 0.5, rod: 0.3 })
      .balls('oxygen', oxy, HUE.berry, 1.35)
      .done(),
    points: Object.fromEntries(
      'ABCD'.split('').flatMap((c) => [
        ['heme' + c, centre(heme.filter((a) => a.chain === c))],
        ['chain' + c, centre(polymer(atoms).filter((a) => a.chain === c))],
      ]),
    ) as Points,
  }
}

/** 2HBS: two deoxygenated molecules held together by valine 6. */
export function sickle() {
  const e = readEntry('2HBS'),
    all = polymer(e.atoms),
    V6 = all.filter((a) => a.i === 6 && 'BDFH'.includes(a.chain) && a.res === 'VAL')
  // the valine that sits in a pocket of the other molecule
  const first = 'ABCD',
    touch = V6.map((v) => ({
      v,
      d: Math.min(
        ...all
          .filter((a) => first.includes(a.chain) !== first.includes(v.chain))
          .map((a) => a.p.distanceTo(v.p)),
      ),
    })).sort((a, b) => a.d - b.d)[0].v,
    donor = first.includes(touch.chain) ? 'ABCD' : 'EFGH',
    A = of(all, donor),
    B = all.filter((a) => !donor.includes(a.chain)),
    between = centre(B).sub(centre(A)),
    m = frame(all, {
      up: V(...between.toArray()).cross(V(0.3, 0.8, 0.2)),
      front: between.clone().cross(between.clone().cross(V(0.3, 0.8, 0.2))),
    }),
    atoms = moved(all, m),
    patch = atoms.filter((a) => a.chain === touch.chain && a.i === 6),
    pocket = new Set(
      atoms
        .filter((a) => !donor.includes(a.chain) && patch.some((v) => v.p.distanceTo(a.p) < 5.5))
        .map((a) => a.chain + a.i),
    ),
    beta = (a: Residue) => 'BDFH'.includes(a.chain)
  return {
    'sickle-0': new Bench()
      .ribbons(
        'chains',
        e,
        atoms,
        (a) => (donor.includes(a.chain) ? (beta(a) ? HUE.blue : HUE.sky) : beta(a) ? HUE.coral : HUE.peach),
        { fine: 4 },
      )
      .skin('outline', atoms, (a) => (donor.includes(a.chain) ? HUE.sky : HUE.peach), {
        h: 2,
        r: 2.4,
        look: GLASS,
      })
      .balls(
        'valine',
        patch.filter((a) => !['N', 'C', 'O'].includes(a.name)),
        HUE.ink,
        1.8,
      )
      .balls(
        'pocket',
        atoms.filter((a) => pocket.has(a.chain + a.i) && !['N', 'C', 'O', 'CA'].includes(a.name)),
        HUE.brick,
        1.5,
      )
      .done(),
    points: {
      valine: centre(patch),
      pocket: centre(atoms.filter((a) => pocket.has(a.chain + a.i))),
      A: centre(moved(A, m)),
      B: centre(moved(B, m)),
      names: V(pocket.size),
    } as Points,
    info: [...pocket].join(' ') + ' donor ' + touch.chain,
  }
}

/** 1EMA: a barrel of eleven strands around three amino acids that glow. */
export function gfp() {
  const e = readEntry('1EMA'),
    protein = polymer(e.atoms),
    dye = named(e.atoms, 'CRO'),
    strands = e.spans.filter((s) => s.type === 'E'),
    first = strands[0],
    up = at(protein, 'A', first.b)
      .clone()
      .sub(at(protein, 'A', first.a)),
    flat = centre(dye.filter((a) => ['OH', 'CZ'].includes(a.name))).sub(
      centre(dye.filter((a) => a.name === 'C2')),
    ),
    m = frame(protein, { front: flat.clone().cross(up), up }),
    atoms = moved(protein, m),
    glow = moved(dye, m)
  return {
    'gfp-0': new Bench()
      .ribbons(
        'barrel',
        e,
        atoms.filter((a) => a.p.z < 4 || Math.abs(a.p.x) > 7 || Math.abs(a.p.y) > 19),
        HUE.leaf,
        { fine: 7 },
      )
      .ribbons(
        'front',
        e,
        atoms.filter((a) => !(a.p.z < 4 || Math.abs(a.p.x) > 7 || Math.abs(a.p.y) > 19)),
        HUE.mint,
        { fine: 7 },
      )
      .sticks('center', glow, HUE.honey, { ball: 0.75, rod: 0.45 })
      .done(),
    points: { glow: centre(glow), strand: at(atoms, 'A', 15), low: V(0, -20, 0) } as Points,
  }
}

/** 1IGT: a whole antibody. */
export function antibody() {
  const e = readEntry('1IGT'),
    protein = polymer(e.atoms),
    fc = protein.filter((a) => 'BD'.includes(a.chain) && a.i > 246),
    up = centre(protein).sub(centre(fc)),
    arms = centre(of(protein, 'A')).sub(centre(of(protein, 'C'))),
    m = frame(protein, { front: arms.clone().cross(up), up }),
    atoms = moved(protein, m),
    sugar = moved(
      e.atoms.filter((a) => a.het && !['HYP'].includes(a.res)),
      m,
    ),
    tint = (a: Residue) =>
      'AC'.includes(a.chain) ? (a.i < 108 ? HUE.brick : HUE.coral) : a.i < 114 ? HUE.navy : HUE.sky
  const tips = (c: string) => centre(atoms.filter((a) => a.chain === c && a.i < 108))
  return {
    'antibody-0': new Bench()
      .ribbons('chains', e, atoms, tint)
      .skin('outline', atoms, tint, { h: 2, r: 2.5, look: GLASS })
      .sticks('sugar', sugar, HUE.honey, { ball: 0.5, rod: 0.3 })
      .done(),
    points: {
      A: tips('A'),
      B: tips('B'),
      C: tips('C'),
      D: tips('D'),
      fc: centre(moved(fc, m)),
      lightC: centre(atoms.filter((a) => a.chain === 'A' && a.i > 112)),
      heavyC: centre(atoms.filter((a) => a.chain === 'B' && a.i > 120 && a.i < 220)),
    } as Points,
  }
}

/** 1HHK: a viral peptide in the groove of an MHC molecule, seen from the T cell's side. */
export function mhc() {
  const e = readEntry('1HHK'),
    all = polymer(e.atoms),
    pep = of(all, 'C'),
    groove = all.filter((a) => a.chain === 'A' && a.i < 181),
    rest = all.filter((a) => (a.chain === 'A' && a.i > 184) || a.chain === 'B'),
    up = centre(groove).sub(centre(rest)),
    along = at(pep, 'C', 9)
      .clone()
      .sub(at(pep, 'C', 1)),
    front = along.clone().cross(up).normalize(),
    m = new THREE.Matrix4().makeRotationX(0.62).multiply(frame(all, { front, up })),
    atoms = moved(all, m),
    tint = (a: Residue) => (a.chain === 'B' ? HUE.lilac : a.i < 181 ? HUE.blue : HUE.sky)
  return {
    'mhc-0': new Bench()
      .ribbons(
        'MHC',
        e,
        atoms.filter((a) => a.chain !== 'C'),
        tint,
        { fine: 6 },
      )
      .skin(
        'outline',
        atoms.filter((a) => a.chain !== 'C'),
        tint,
        { h: 1.6, r: 2.2, look: GLASS },
      )
      .sticks('peptide', of(atoms, 'C'), HUE.coral, { ball: 0.6, rod: 0.36 })
      .done(),
    points: {
      peptide: centre(of(atoms, 'C')),
      wall1: centre(atoms.filter((a) => a.chain === 'A' && a.i > 57 && a.i < 85)),
      wall2: centre(atoms.filter((a) => a.chain === 'A' && a.i > 138 && a.i < 176)),
      stem: centre(atoms.filter((a) => a.chain === 'A' && a.i > 184)),
      b2m: centre(of(atoms, 'B')),
    } as Points,
  }
}

/** 1FIN: the kinase CDK2 with cyclin A at its side and ATP between its lobes. */
export function cyclin() {
  const e = readEntry('1FIN'),
    all = polymer(e.atoms),
    atp = named(of(e.atoms, 'A'), 'ATP'),
    cdk = of(all, 'A'),
    side = centre(of(all, 'B')).sub(centre(cdk)),
    lobes = centre(cdk.filter((a) => a.i < 82)).sub(centre(cdk.filter((a) => a.i > 90))),
    m = frame(all, { front: side.clone().cross(lobes), up: lobes }),
    atoms = moved(all, m),
    lig = moved(atp, m),
    tint = (a: Residue) =>
      a.chain === 'B'
        ? HUE.sea
        : a.i >= 45 && a.i <= 56
          ? HUE.brick
          : a.i >= 145 && a.i <= 172
            ? HUE.plum
            : HUE.amber
  return {
    'cyclin-0': new Bench()
      .ribbons('pair', e, atoms, tint, { fine: 6 })
      .skin('outline', atoms, (a) => (a.chain === 'B' ? HUE.sea : HUE.amber), { h: 1.8, r: 2.3, look: GLASS })
      .sticks('ATP', lig, HUE.ink, { ball: 0.7, rod: 0.42 })
      .done(),
    points: {
      atp: centre(lig),
      cyclin: centre(of(atoms, 'B')),
      cdk: centre(of(atoms, 'A')),
      pstaire: at(atoms, 'A', 50),
      loop: at(atoms, 'A', 160),
    } as Points,
  }
}

/** 2HYY: the kinase ABL with imatinib deep inside. */
export function abl() {
  const e = readEntry('2HYY'),
    protein = polymer(e.atoms),
    drug = named(e.atoms, 'STI'),
    lobes = centre(protein.filter((a) => a.i < 315)).sub(centre(protein.filter((a) => a.i > 325))),
    ends = drug.map((a) => a.p).sort((a, b) => b.distanceTo(centre(drug)) - a.distanceTo(centre(drug)))[0],
    m = frame(protein, { front: ends.clone().sub(centre(drug)).cross(lobes), up: lobes }),
    atoms = moved(protein, m),
    lig = moved(drug, m)
  return {
    'abl-0': new Bench()
      .ribbons(
        'kinase',
        e,
        atoms,
        (a) => (a.i >= 381 && a.i <= 402 ? HUE.plum : a.i < 315 ? HUE.sky : HUE.blue),
        { fine: 7 },
      )
      .skin('outline', atoms, HUE.blue, { h: 1.5, r: 2.2, look: GLASS })
      .sticks('imatinib', lig, HUE.coral, { ball: 0.72, rod: 0.44 })
      .done(),
    points: {
      drug: centre(lig),
      top: centre(atoms.filter((a) => a.i < 315)),
      low: centre(atoms.filter((a) => a.i > 402)),
      dfg: at(atoms, 'A', 382),
      gate: at(atoms, 'A', 315),
    } as Points,
  }
}

/** 1N8Z: the outer part of HER2 with the grip of trastuzumab. */
export function her2() {
  const e = readEntry('1N8Z'),
    all = polymer(e.atoms),
    top = centre(all.filter((a) => a.chain === 'C' && a.i < 190)),
    foot = centre(all.filter((a) => a.chain === 'C' && a.i > 560)),
    fab = centre(of(all, 'AB')),
    m = frame(all, { front: fab.clone().sub(foot).cross(top.clone().sub(foot)), up: top.clone().sub(foot) }),
    atoms = moved(all, m),
    tint = (a: Residue) =>
      a.chain === 'C' ? (a.i > 488 ? HUE.berry : HUE.rose) : a.chain === 'A' ? HUE.mint : HUE.sea
  return {
    'her2-0': new Bench()
      .ribbons('pair', e, atoms, tint)
      .skin('outline', atoms, tint, { h: 2.1, r: 2.5, look: GLASS })
      .done(),
    points: {
      her2: centre(moved(of(all, 'C'), m)),
      foot: centre(atoms.filter((a) => a.chain === 'C' && a.i > 560)),
      fab: centre(of(atoms, 'AB')),
      end: at(atoms, 'C', 600),
      top: moved([{ p: top }], m)[0].p,
    } as Points,
  }
}

/** 1HSG: HIV protease closed around indinavir. */
export function protease() {
  const e = readEntry('1HSG'),
    protein = polymer(e.atoms),
    drug = named(e.atoms, 'MK1'),
    flaps = centre(protein.filter((a) => a.i > 46 && a.i < 55)),
    up = flaps.clone().sub(centre(protein)),
    m = frame(protein, {
      front: at(protein, 'A', 60)
        .clone()
        .sub(at(protein, 'B', 60))
        .cross(up),
      up,
    }),
    atoms = moved(protein, m),
    lig = moved(drug, m),
    tint = (a: Residue) => (a.i > 45 && a.i < 56 ? HUE.amber : a.chain === 'A' ? HUE.iris : HUE.lilac)
  return {
    'protease-0': new Bench()
      .ribbons('protease', e, atoms, tint, { fine: 8 })
      .skin('outline', atoms, HUE.iris, { h: 1.4, r: 2.1, look: GLASS })
      .sticks('indinavir', lig, HUE.leaf, { ball: 0.7, rod: 0.42 })
      .sticks(
        'aspartates',
        atoms.filter((a) => a.i === 25 && !['N', 'C', 'O'].includes(a.name)),
        HUE.brick,
        { ball: 0.55, rod: 0.34, whole: true },
      )
      .done(),
    points: {
      drug: centre(lig),
      flap: at(atoms, 'A', 50),
      aspA: at(atoms, 'A', 25, 'CG'),
      aspB: at(atoms, 'B', 25, 'CG'),
      left: at(atoms, 'A', 60),
      right: at(atoms, 'B', 60),
    } as Points,
  }
}

/** 4RHV: one corner of a common cold virus, sixty times. */
export function virus() {
  const e = readEntry('4RHV'),
    all = polymer(e.atoms).filter((a) => a.chain !== '4'),
    tint: Record<string, string> = { '1': HUE.blue, '2': HUE.sea, '3': HUE.brick },
    // a 5-fold corner faces the viewer, a little to the side
    view = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.12, -0.3, 0)),
    atoms = all.filter((a) => ['CA', 'C', 'N'].includes(a.name)),
    one = new Bench().skin('unit', atoms, (a) => tint[a.chain], { h: 3.1, r: 3.6, reach: 7, shade: 0 }),
    far = Math.max(...atoms.map((a) => a.p.length()))
  void one
  const whole = new Bench(),
    turned = e.copies.flatMap((c, k) => {
      const m = view.clone().multiply(c)
      return moved(atoms, m).map((a) => ({ ...a, copy: k }))
    })
  whole.skin(
    'shell',
    turned.filter((a) => a.name === 'CA' && a.p.z > -20),
    (a) => tint[a.chain],
    { h: 3.4, r: 4.3, reach: 7, shade: 1.1 },
  )
  const near = (c: string) => turned.filter((a) => a.chain === c && a.p.z > 0.8 * far * 0.9)
  return {
    'virus-0': whole.done(),
    points: {
      far: V(far),
      vp1: centre(near('1')),
      vp2: near('2')[0].p,
      vp3: near('3')[0].p,
      copies: V(e.copies.length),
    } as Points,
  }
}

/** 5F9R: Cas9 holding its guide and the DNA it matched. */
export function cas9() {
  const e = readEntry('5F9R'),
    protein = polymer(of(e.atoms, 'B')),
    nucleic = e.atoms.filter((a) => 'ACD'.includes(a.chain) && NUCLEIC.test(a.res)),
    m = frame([...protein, ...nucleic]),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    tint = (a: Residue) => (a.chain === 'A' ? HUE.coral : a.chain === 'C' ? HUE.navy : HUE.sky)
  return {
    'cas9-0': new Bench()
      .strands('guide and DNA', na, tint, { r: 1.7, rung: 1, letters: false })
      .skin('Cas9', atoms, (a) => (a.i > 774 && a.i < 909 ? HUE.honey : HUE.sand), {
        h: 2,
        r: 2.5,
        look: { alpha: 0.22, alphaRim: 0.75, alphaPow: 1.6, order: 4 },
      })
      .ribbons('Cas9 chain', e, atoms, (a) => (a.i > 774 && a.i < 909 ? HUE.honey : HUE.stone), { fine: 4 })
      .done(),
    points: {
      guide: centre(na.filter((a) => a.chain === 'A' && a.i > 0 && a.i < 21)),
      dna: centre(of(na, 'CD')),
      other: centre(of(na, 'D')),
      hnh: centre(atoms.filter((a) => a.i > 774 && a.i < 909)),
      tail: centre(na.filter((a) => a.chain === 'A' && a.i > 60)),
      ends: V(...[Math.min(...of(na, 'C').map((a) => a.i)), Math.max(...of(na, 'C').map((a) => a.i))]),
    } as Points,
  }
}

/** 2E2I: RNA polymerase II, cut open so the DNA and the new RNA show. */
export function polymerase() {
  const e = readEntry('2E2I'),
    protein = polymer(e.atoms).filter((a) => !'RTN'.includes(a.chain)),
    nucleic = e.atoms.filter((a) => 'RTN'.includes(a.chain) && NUCLEIC.test(a.res)),
    hybrid = centre(of(nucleic, 'R')),
    dna = of(nucleic, 'T').filter((a) => a.name === "C1'"),
    along = dna.at(-1)!.p.clone().sub(dna[0].p),
    out = hybrid.clone().sub(centre(protein)),
    m = frame([...protein, ...nucleic], { front: out, up: along.clone().cross(out) }),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    mid = centre(of(na, 'R')),
    keep = atoms.filter((a) => a.p.z < mid.z - 4 || Math.hypot(a.p.x - mid.x, a.p.y - mid.y) > 46),
    tint = (a: Residue) => (a.chain === 'R' ? HUE.coral : a.chain === 'T' ? HUE.navy : HUE.sky)
  return {
    'polymerase-0': new Bench()
      .strands('strands', na, tint, { r: 1.9, rung: 1.1, letters: false })
      .skin(
        'enzyme',
        keep.filter((a) => ['CA', 'C', 'N', 'CB'].includes(a.name)),
        (a) => (a.chain === 'A' ? HUE.lilac : a.chain === 'B' ? HUE.stone : HUE.mint),
        { h: 2.4, r: 2.9 },
      )
      .done(),
    points: {
      rna: mid,
      template: centre(of(na, 'T')),
      other: centre(of(na, 'N')),
      enzyme: V(),
      tip: at(na, 'R', Math.max(...of(na, 'R').map((a) => a.i)), "C1'"),
      start: at(na, 'R', Math.min(...of(na, 'R').map((a) => a.i)), "C1'"),
    } as Points,
  }
}

/** 1RTD: reverse transcriptase with a primer, a template and the next building block. */
export function transcriptase() {
  const e = readEntry('1RTD'),
    protein = polymer(of(e.atoms, 'AB')).filter((a) => !NUCLEIC.test(a.res)),
    next = named(e.atoms, 'TTP').filter((a) => a.chain === 'A'),
    chainsNA = 'EF',
    nucleic = of(e.atoms, chainsNA).filter((a) => NUCLEIC.test(a.res)),
    line = nucleic.filter((a) => a.name === "C1'"),
    out = centre(nucleic).sub(centre(protein)),
    along = line.at(-1)!.p.clone().sub(line[0].p),
    m = frame([...protein, ...nucleic], {
      front: out.clone().addScaledVector(along.clone().normalize(), -out.dot(along.clone().normalize())),
      up: along.clone().cross(out),
    }),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    lig = moved(next, m)
  return {
    'transcriptase-0': new Bench()
      .ribbons('enzyme', e, atoms, (a) => (a.chain === 'A' ? HUE.sea : HUE.stone), { fine: 4 })
      .skin('outline', atoms, (a) => (a.chain === 'A' ? HUE.mint : HUE.stone), { h: 2, r: 2.4, look: GLASS })
      .strands('strands', na, (a) => (a.chain === 'E' ? HUE.coral : HUE.navy), {
        r: 1.6,
        rung: 0.95,
        letters: false,
      })
      .balls('next piece', lig, HUE.honey, 1.5)
      .done(),
    points: {
      next: lig.length ? centre(lig) : V(),
      template: centre(of(na, 'E')),
      primer: centre(of(na, 'F')),
      enzyme: centre(of(atoms, 'A')),
      partner: centre(of(atoms, 'B')),
    } as Points,
  }
}

/** 1GC1: gp120 of HIV holding on to CD4. */
export function gp120() {
  const e = readEntry('1GC1'),
    all = polymer(e.atoms),
    a1 = centre(of(all, 'G')),
    b1 = centre(of(all, 'C')),
    m = frame(all),
    atoms = moved(all, m),
    sugar = moved(
      named(e.atoms, 'NAG', 'FUC').filter((a) => a.chain !== 'C'),
      m,
    ),
    tint = (a: Residue) => (a.chain === 'G' ? HUE.coral : HUE.blue)
  void a1
  void b1
  return {
    'gp120-0': new Bench()
      .ribbons('pair', e, atoms, tint, { fine: 6 })
      .skin('outline', atoms, tint, { h: 1.6, r: 2.2, look: GLASS })
      .sticks('sugar', sugar, HUE.honey, { ball: 0.45, rod: 0.28 })
      .balls(
        'phenylalanine 43',
        atoms.filter((a) => a.chain === 'C' && a.i === 43 && !['N', 'C', 'O'].includes(a.name)),
        HUE.ink,
        1.4,
      )
      .done(),
    points: {
      gp: centre(of(atoms, 'G')),
      cd4: centre(of(atoms, 'C')),
      phe: at(atoms, 'C', 43, 'CZ'),
      sugar: centre(sugar),
    } as Points,
  }
}

/** 4ZQK: PD-L1 on a tumor cell pressing the brake PD-1 on a T cell. */
export function checkpoint() {
  const e = readEntry('4ZQK'),
    all = polymer(e.atoms),
    up = centre(of(all, 'B')).sub(centre(of(all, 'A'))),
    m = frame(all, { up }),
    atoms = moved(all, m),
    tint = (a: Residue) => (a.chain === 'A' ? HUE.berry : HUE.sea)
  return {
    'checkpoint-0': new Bench()
      .ribbons('pair', e, atoms, tint, { fine: 7 })
      .skin('outline', atoms, tint, { h: 1.5, r: 2.2, look: GLASS })
      .done(),
    points: {
      pdl1: centre(of(atoms, 'A')),
      pd1: centre(of(atoms, 'B')),
      n: V(of(all, 'A').length, of(all, 'B').length),
    } as Points,
  }
}
/** 5GGR: the antibody nivolumab sitting where PD-L1 would. */
export function nivolumab() {
  const e = readEntry('5GGR'),
    all = polymer(e.atoms),
    pd = of(all, 'Z'),
    touch = (c: string) => {
      const mine = of(all, c)
      return pd.filter((p) => mine.some((a) => a.p.distanceTo(p.p) < 4.5)).length
    },
    heavy = ['A', 'H'].sort((a, b) => touch(b) - touch(a))[0],
    hc = of(all, heavy),
    near = (c: string) =>
      of(all, c).filter((a) => a.name === 'CA' && hc.some((h) => h.p.distanceTo(a.p) < 7)).length,
    light = ['B', 'L'].sort((a, b) => near(b) - near(a))[0],
    set = of(all, heavy + light + 'Z'),
    up = centre(pd).sub(centre(of(all, heavy + light))),
    m = frame(set, { up }),
    atoms = moved(set, m),
    tint = (a: Residue) => (a.chain === 'Z' ? HUE.sea : a.chain === heavy ? HUE.navy : HUE.sky)
  return {
    'nivolumab-0': new Bench()
      .ribbons('pair', e, atoms, tint, { fine: 5 })
      .skin('outline', atoms, tint, { h: 1.8, r: 2.3, look: GLASS })
      .done(),
    points: {
      pd1: centre(of(atoms, 'Z')),
      heavy: centre(of(atoms, heavy)),
      light: centre(of(atoms, light)),
    } as Points,
    info: heavy + light,
  }
}

/** 1ERI: the scissors EcoRI around its six letters. The crystal holds half; symmetry gives the rest. */
export function ecori() {
  const e = readEntry('1ERI'),
    both = e.copies.flatMap((c, k) =>
      moved(e.atoms, c).map((a) => ({ ...a, chain: k ? a.chain.toLowerCase() : a.chain })),
    ),
    spans = [...e.spans, ...e.spans.map((s) => ({ ...s, chain: s.chain.toLowerCase() }))],
    protein = polymer(both).filter((a) => 'Aa'.includes(a.chain)),
    nucleic = both.filter((a) => 'Bb'.includes(a.chain) && NUCLEIC.test(a.res)),
    line = nucleic.filter((a) => a.chain === 'B' && a.name === "C1'"),
    along = line.at(-1)!.p.clone().sub(line[0].p),
    out = centre(nucleic).sub(centre(protein)),
    m = frame([...protein, ...nucleic], { front: along.clone().cross(out), up: out.clone().negate() }),
    atoms = moved(protein, m),
    na = moved(nucleic, m)
  return {
    'ecori-0': new Bench()
      .ribbons('enzyme', { spans }, atoms, (a) => (a.chain === 'A' ? HUE.iris : HUE.lilac), { fine: 5 })
      .skin('outline', atoms, (a) => (a.chain === 'A' ? HUE.iris : HUE.lilac), {
        h: 1.8,
        r: 2.3,
        look: GLASS,
      })
      .strands('DNA', na, (a) => (a.chain === 'B' ? HUE.navy : HUE.amber), { r: 1.4, rung: 1 })
      .done(),
    points: {
      ...Object.fromEntries(
        ['B', 'b'].flatMap((c) =>
          of(na, c)
            .filter((a) => a.name === "C1'")
            .map((a) => [c + a.i + a.res, a.p]),
        ),
      ),
      left: centre(of(atoms, 'A')),
      right: centre(of(atoms, 'a')),
    } as Points,
  }
}

/** 1X9N: DNA ligase wrapped all the way around a nick. */
export function ligase() {
  const e = readEntry('1X9N'),
    protein = polymer(of(e.atoms, 'A')),
    nucleic = of(e.atoms, 'BCD').filter((a) => NUCLEIC.test(a.res)),
    line = of(nucleic, 'D').filter((a) => a.name === "C1'"),
    axis = line.at(-1)!.p.clone().sub(line[0].p),
    m = frame([...protein, ...nucleic], { front: axis.clone().addScaledVector(V(0.3, 0.5, 0.8), 10) }),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    part = (a: Residue) => (a.i < 535 ? HUE.sea : a.i < 748 ? HUE.amber : HUE.iris),
    amp = moved(named(e.atoms, 'AMP'), m)
  return {
    'ligase-0': new Bench()
      .skin('ligase', atoms, part, { h: 1.7, r: 2.1 })
      .strands('DNA', na, (a) => (a.chain === 'D' ? HUE.navy : a.chain === 'C' ? HUE.coral : HUE.brick), {
        r: 1.6,
        rung: 1,
        letters: false,
      })
      .balls('AMP', amp, HUE.honey, 1.4)
      .done(),
    points: {
      amp: amp.length ? centre(amp) : V(),
      dbd: centre(atoms.filter((a) => a.i < 535)),
      cat: centre(atoms.filter((a) => a.i >= 535 && a.i < 748)),
      ob: centre(atoms.filter((a) => a.i >= 748)),
      dna: centre(na),
    } as Points,
  }
}

/** 3SN6: a receptor in the membrane passes the signal to its G protein. */
export function receptor() {
  const e = readEntry('3SN6'),
    all = polymer(e.atoms).filter((a) => a.chain !== 'N' && !(a.chain === 'R' && a.i > 1000)),
    r = of(all, 'R'),
    up = centre(r).sub(centre(of(all, 'ABG'))),
    m = frame(all, { up, front: V(...up.toArray()).cross(centre(of(all, 'B')).sub(centre(of(all, 'A')))) }),
    atoms = moved(all, m),
    drug = moved(named(e.atoms, 'P0G'), m),
    tint: Record<string, string> = { R: HUE.blue, A: HUE.amber, B: HUE.sea, G: HUE.brick },
    c = centre(of(atoms, 'R'))
  return {
    'receptor-0': new Bench()
      .ribbons('complex', e, atoms, (a) => tint[a.chain], { fine: 5 })
      .skin('outline', atoms, (a) => tint[a.chain], { h: 1.9, r: 2.3, look: GLASS })
      .balls('signal', drug, HUE.ink, 1.5)
      .done(),
    points: {
      r: c,
      a: centre(of(atoms, 'A')),
      b: centre(of(atoms, 'B')),
      g: centre(of(atoms, 'G')),
      signal: centre(drug),
    } as Points,
  }
}

/** 5I6X: the pump that clears serotonin, jammed by paroxetine. */
export function transporter() {
  const e = readEntry('5I6X'),
    protein = polymer(e.atoms),
    drug = named(e.atoms, '8PR').filter((a) => a.i === named(e.atoms, '8PR')[0].i),
    // helices that cross the membrane set the upright direction
    up = V()
  for (const s of e.spans.filter((s) => s.type === 'H' && s.b - s.a > 18)) {
    const [a, b] = [s.a, s.b].map((i) => protein.find((x) => x.i === i && x.name === 'CA')?.p)
    if (!a || !b) continue
    const d = b.clone().sub(a)
    up.addScaledVector(d, up.dot(d) < 0 ? -1 : 1)
  }
  // the large outer loop marks the outside
  const loop = centre(protein.filter((a) => a.i > 190 && a.i < 225))
  if (loop.sub(centre(protein)).dot(up) < 0) up.negate()
  const m = frame(protein, { up }),
    atoms = moved(protein, m),
    lig = moved(drug, m),
    c = centre(lig)
  return {
    'transporter-0': new Bench()
      .ribbons('back', e, atoms, (a) => (a.p.z > c.z + 6 ? HUE.mint : HUE.sea), { fine: 6 })
      .skin('outline', atoms, HUE.sea, { h: 1.7, r: 2.2, look: GLASS })
      .sticks('paroxetine', lig, HUE.coral, { ball: 0.95, rod: 0.6 })
      .balls('sodium', moved(named(e.atoms, 'NA'), m), HUE.iris, 1.4)
      .done(),
    points: { drug: c, na: centre(moved(named(e.atoms, 'NA'), m)), out: V(0, 38, 0) } as Points,
  }
}

/** 1AON: a barrel with a lid, cut open to show the room inside. */
export function chaperone() {
  const e = readEntry('1AON'),
    all = polymer(e.atoms).filter((a) => ['CA', 'C', 'N', 'CB'].includes(a.name)),
    lid = centre(of(all, 'OPQRSTU')),
    c = centre(all),
    m = frame(all, { up: lid.clone().sub(c), c }),
    atoms = moved(all, m),
    axis = centre(of(atoms, 'OPQRSTU')),
    // the front third of every ring is left out
    keep = atoms.filter((a) => {
      const x = a.p.x - axis.x * (a.p.y / (axis.y || 1)),
        z = a.p.z - axis.z * (a.p.y / (axis.y || 1))
      return !(z > 0 && Math.abs(Math.atan2(x, z)) < 0.95)
    }),
    ring = (a: Residue) =>
      'OPQRSTU'.includes(a.chain) ? HUE.amber : 'ABCDEFG'.includes(a.chain) ? HUE.sea : HUE.iris
  return {
    'chaperone-0': new Bench().skin('rings', keep, ring, { h: 2.6, r: 3, shade: 1.1 }).done(),
    points: { lid: axis, top: centre(of(atoms, 'ABCDEFG')), low: centre(of(atoms, 'HIJKLMN')) } as Points,
  }
}

/** 1CDW: the TATA-binding protein sits on DNA like a saddle and bends it. */
export function tata() {
  const e = readEntry('1CDW'),
    protein = polymer(of(e.atoms, 'A')),
    nucleic = of(e.atoms, 'BC').filter((a) => NUCLEIC.test(a.res)),
    up = centre(protein).sub(centre(nucleic)),
    line = of(nucleic, 'B').filter((a) => a.name === "C1'"),
    along = line.at(-1)!.p.clone().sub(line[0].p),
    m = frame([...protein, ...nucleic], { front: along.clone().cross(up), up }),
    atoms = moved(protein, m),
    na = moved(nucleic, m)
  return {
    'tata-0': new Bench()
      .ribbons('protein', e, atoms, HUE.sea, { fine: 8 })
      .skin('outline', atoms, HUE.sea, { h: 1.5, r: 2.2, look: GLASS })
      .strands('DNA', na, (a) => (a.chain === 'B' ? HUE.navy : HUE.amber), { r: 1.3, rung: 0.95 })
      .done(),
    points: {
      protein: centre(atoms),
      dna: centre(na),
      left: na[0].p,
      right: na.at(-1)!.p,
      ...Object.fromEntries(
        of(na, 'B')
          .filter((a) => a.name === "C1'")
          .map((a) => ['B' + a.i + a.res, a.p]),
      ),
    } as Points,
  }
}

/** 1N4M: the retinoblastoma protein covers the business end of E2F. */
export function retinoblastoma() {
  const e = readEntry('1N4M'),
    all = polymer(e.atoms),
    pep = of(all, 'C'),
    rb = of(all, 'A'),
    m = frame(all, { front: centre(pep).sub(centre(rb)), up: V(0.3, 1, 0.1) }),
    atoms = moved(all, m),
    fix = frame(of(atoms, 'A').map((a) => ({ p: V(a.p.x, a.p.y, 0) }))),
    flat = moved(atoms, fix)
  return {
    'retinoblastoma-0': new Bench()
      .cast(of(flat, 'C').filter((a) => a.name === 'CA'))
      .skin('Rb', of(flat, 'A'), (a) => (a.i < 640 ? HUE.sky : HUE.blue), { h: 1.1, r: 1.95 })
      .sticks('E2F', of(flat, 'C'), HUE.coral, { ball: 0.75, rod: 0.46 })
      .done(),
    points: {
      pep: centre(of(flat, 'C')),
      a: centre(flat.filter((a) => a.chain === 'A' && a.i < 640)),
      b: centre(flat.filter((a) => a.chain === 'A' && a.i >= 640)),
      n: of(flat, 'C')[0].p,
      c: of(flat, 'C').at(-1)!.p,
    } as Points,
  }
}

/** 4Q21 turns into 5P21: Ras with GDP, then with a stand-in for GTP. */
export function ras() {
  const off = readEntry('4Q21'),
    on = readEntry('5P21'),
    back = (atoms: Residue[]) => polymer(atoms).filter((a) => a.i <= 166),
    A = back(off.atoms),
    B = back(on.atoms),
    still = (i: number) => (i > 1 && i < 25) || (i > 40 && i < 57) || (i > 76 && i < 165),
    pick = (l: Residue[]) => l.filter((a) => a.name === 'CA' && still(a.i)),
    m = fit(pick(A), pick(B)),
    lig = named(on.atoms, 'GNP'),
    front = centre(lig).sub(centre(B)),
    f = frame(B, {
      front: front.clone().add(
        centre(B.filter((a) => a.i > 59 && a.i < 77))
          .sub(centre(B))
          .multiplyScalar(0.9),
      ),
      up: V(0.2, 1, 0),
    }),
    on2 = moved(B, f),
    off2 = moved(A, f.clone().multiply(m)),
    tint = (a: Residue) =>
      a.i >= 30 && a.i <= 38 ? HUE.amber : a.i >= 60 && a.i <= 76 ? HUE.coral : HUE.sea,
    // the same residues, folds and points in both, so one can turn into the other
    shape = (atoms: Residue[]) => new Bench().sheet(on, atoms, tint)
  const gdp = moved(named(off.atoms, 'GDP'), f.clone().multiply(m)),
    gtp = moved(lig, f),
    pack = new Pack(),
    third = gtp.filter((a) => ['PG', 'O1G', 'O2G', 'O3G', 'N3B'].includes(a.name)),
    away = V(...centre(third).sub(centre(gdp)).normalize().toArray()).multiplyScalar(26),
    core = gdp.map((a) => ({ a, b: gtp.find((x) => x.name === a.name) ?? a }))
  pack.mesh('ras', [shape(off2), shape(off2), shape(on2), shape(on2)], {
    times: [0, 0.3, 0.7, 1],
    spec: 0.18,
  })
  const color = (a: Residue) => (a.el === 'C' ? HUE.navy : (ELEMENT[a.el] ?? HUE.sea))
  const S = [0, 0, 1, 1].map((k) => core.map(({ a, b }) => ({ p: k ? b.p : a.p, s: 0.62 })))
  pack.balls(
    'nucleotide',
    S,
    core.map(({ a }) => color(a)),
    { times: [0, 0.3, 0.7, 1] },
  )
  const bonds = core.flatMap(({ a }, i) =>
    core
      .slice(i + 1)
      .flatMap(({ a: b }, j) =>
        a.p.distanceTo(b.p) < 1.95 && (a.el === 'P' || b.el === 'P' || a.p.distanceTo(b.p) < 1.68)
          ? [[i, i + 1 + j]]
          : [],
      ),
  )
  pack.sticks(
    'nucleotide bonds',
    S.map((s) => bonds.map(([i, j]) => [s[i].p, s[j].p] as [Vector3, Vector3])),
    0.34,
    bonds.map(([i, j]) => [color(core[i].a), color(core[j].a)] as [string, string]),
    { times: [0, 0.3, 0.7, 1] },
  )
  pack.balls(
    'third phosphate',
    [
      third.map((a) => ({ p: a.p.clone().add(away), s: 0.9 })),
      third.map((a) => ({ p: a.p, s: 0.9 })),
      third.map((a) => ({ p: a.p, s: 0.9 })),
    ],
    third.map((a) => (a.el === 'P' ? HUE.amber : HUE.brick)),
    { times: [0, 0.4, 1] },
  )
  const far = (n: number) => at(off2, 'A', n).distanceTo(at(on2, 'A', n))
  return {
    'ras-0': pack,
    points: {
      third: centre(third),
      s1off: at(off2, 'A', 35),
      s1on: at(on2, 'A', 35),
      s2off: at(off2, 'A', 63),
      s2on: at(on2, 'A', 63),
      base: centre(gtp.filter((a) => !a.name.includes("'") && !a.name.includes('P') && a.name.length < 3)),
      moved: V(far(32), far(35), far(63)),
      moved2: V(far(60), far(61), far(68)),
    } as Points,
  }
}
/** The turn and shift that lays `from` on `to`, by small steps downhill. */
function fit(from: Residue[], to: Residue[]) {
  const pairs = from.flatMap((a) => {
      const b = to.find((x) => x.i === a.i)
      return b ? [[a.p, b.p] as const] : []
    }),
    ca = centre(pairs.map(([p]) => ({ p }))),
    cb = centre(pairs.map(([, p]) => ({ p }))),
    q = new THREE.Quaternion()
  for (let k = 0; k < 400; k++) {
    const turn = V()
    for (const [a, b] of pairs) turn.add(a.clone().sub(ca).applyQuaternion(q).cross(b.clone().sub(cb)))
    const size = turn.length() / pairs.reduce((s, [a]) => s + a.distanceToSquared(ca), 0)
    if (size < 1e-7) break
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(turn.normalize(), Math.min(0.5, size)))
  }
  return new THREE.Matrix4()
    .makeTranslation(cb.x, cb.y, cb.z)
    .multiply(new THREE.Matrix4().makeRotationFromQuaternion(q))
    .multiply(new THREE.Matrix4().makeTranslation(-ca.x, -ca.y, -ca.z))
}

export const TWENTY = [
  ['ALA', 'VAL', 'LEU', 'ILE', 'PRO'],
  ['MET', 'PHE', 'TRP', 'GLY', 'CYS'],
  ['SER', 'THR', 'ASN', 'GLN', 'TYR'],
  ['LYS', 'ARG', 'HIS', 'ASP', 'GLU'],
]
/** All twenty, standing on the same backbone. */
export function aminoAcids() {
  const b = new Bench(),
    points: Points = {}
  TWENTY.forEach((row, r) =>
    row.forEach((id, k) => {
      const all = readSDF('aa/' + id),
        keep = all.atoms.map((a, i) => ({ ...a, i })).filter((a) => a.el !== 'H'),
        // written by the dictionary in this order: N, CA, C, O, side chain, last oxygen
        [n, ca, c] = keep,
        rest = keep.slice(4).filter((a) => a !== keep.at(-1)),
        up = rest.length ? centre(rest).sub(ca.p) : ca.p.clone().multiplyScalar(2).sub(n.p).sub(c.p),
        m = frame(keep, { c: ca.p, up, front: c.p.clone().sub(n.p).cross(up).negate() }),
        tone = r < 2 ? HUE.honey : r === 2 ? HUE.leaf : k < 3 ? HUE.navy : HUE.brick,
        spot = shift((k - 2) * 13, (1.5 - r) * 12.4 - 3.4),
        atoms: Residue[] = keep.map((a, j) => ({
          name: j < 4 || a === keep.at(-1) ? 'main' : 'side',
          res: id,
          chain: id,
          i: 1,
          el: a.el,
          het: false,
          p: a.p.clone().applyMatrix4(m).applyMatrix4(spot),
        }))
      b.sticks(id, atoms, (a) => (a.name === 'main' ? HUE.stone : tone), { ball: 0.62, rod: 0.34 })
      points[id] = V(0, -2.6, 0).applyMatrix4(spot)
    }),
  )
  return { 'amino-acids-0': b.done(), points }
}
