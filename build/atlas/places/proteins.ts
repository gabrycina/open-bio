// Proteins and the machines they form, from entries of the Protein Data Bank. Units: ångströms.
// `points` are spots worth a note: `npm run bake -- <name>` prints where they ended up.
import { HUE } from '../../../src/atlas/palette'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { V, centre, radius, readPDB, readSDF } from '../molecules'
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

/** The direction from which `target` is hidden least by the chain around it. With `around`,
 * only directions square to that axis count, so an upright thing stays upright. */
export function facing(atoms: Residue[], target: { p: Vector3 }[], around?: Vector3) {
  const ca = atoms.filter((a) => a.name === 'CA').map((a) => a.p),
    axis = around?.clone().normalize(),
    side = axis && V(0.31, 0.57, 0.76).cross(axis).normalize(),
    N = axis ? 90 : 500
  let best = V(0, 0, 1),
    least = Infinity
  for (let k = 0; k < N; k++) {
    const y = 1 - (2 * k + 1) / N,
      r = Math.sqrt(1 - y * y),
      d = side
        ? side.clone().applyAxisAngle(axis!, (k / N) * Math.PI * 2)
        : V(r * Math.cos(k * 2.39996), y, r * Math.sin(k * 2.39996))
    let hidden = 0
    for (const { p } of target)
      for (const q of ca) {
        const far = (q.x - p.x) * d.x + (q.y - p.y) * d.y + (q.z - p.z) * d.z
        if (far < 1) continue
        const off = q.distanceToSquared(p) - far * far
        if (off < 36) hidden += Math.exp(-off / 9)
      }
    if (hidden < least) [best, least] = [d, hidden]
  }
  return best
}
const SPINE = ['CA', 'C', 'N', 'CB'],
  /** only what a coarse skin needs, which draws faster */
  spine = (atoms: Residue[]) => atoms.filter((a) => SPINE.includes(a.name)),
  /** cuts away whatever stands in front of a strand, or nearer than z */
  opened = (atoms: Residue[], strands: Residue[], z: number, wide = 10, deep = 7) => {
    const line = strands.filter((a) => a.name === "C1'" || a.name === 'P')
    const left = atoms.filter(
      ({ p }) =>
        p.z < z && !line.some((q) => Math.hypot(p.x - q.p.x, p.y - q.p.y) < wide && p.z > q.p.z - deep),
    )
    // crumbs that the cut leaves floating go too
    return left.filter((a) => left.filter((b) => a.p.distanceToSquared(b.p) < 81).length > 24)
  },
  /** turns a drawing as the camera would by this much, so a good view becomes the front */
  seen = (yaw: number, pitch: number, roll = 0) =>
    new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(-pitch, yaw, 0, 'YXZ'))
      .transpose()
      .premultiply(new THREE.Matrix4().makeRotationZ(roll))

/** Two pieces of ubiquitin, 1UBQ, laid side by side: its long helix and its sheet, each
 * turned to face the viewer. The dashes are the bonds between N and O of the backbone. */
export function ubiquitin() {
  const e = readEntry('1UBQ'),
    main = polymer(e.atoms).filter((a) => ['N', 'CA', 'C', 'O'].includes(a.name)),
    ca = (a: number, b: number) => main.filter((x) => x.name === 'CA' && x.i >= a && x.i <= b),
    along = (a: number, b: number) =>
      at(main, 'A', b)
        .clone()
        .sub(at(main, 'A', a)),
    coil = main.filter((a) => a.i > 22 && a.i < 36),
    strands = [
      [1, 7],
      [11, 17],
      [40, 45],
      [66, 71],
    ],
    inSheet = (a: Residue) => strands.some(([x, y]) => a.i >= x && a.i <= y),
    flat = strands.flatMap(([x, y]) => ca(x, y)),
    up = along(1, 7).sub(along(11, 17)).add(along(66, 71)).sub(along(40, 45)),
    // across the sheet, from its first edge strand to the last
    wide = centre(ca(40, 45)).sub(centre(ca(11, 17))),
    left = moved(coil, shift(-13.5, 0).multiply(frame(coil, { up: along(23, 34), front: V(1, 0.4, 0.2) }))),
    right = moved(
      main.filter(inSheet),
      shift(8.5, 0).multiply(frame(flat, { front: wide.clone().cross(up), up })),
    ),
    holds = (atoms: Residue[]) => {
      const out: [Vector3, Vector3][] = []
      for (const n of atoms.filter((a) => a.name === 'N'))
        for (const o of atoms.filter((a) => a.name === 'O')) {
          const c = atoms.find((a) => a.i === o.i && a.name === 'C')!
          if (Math.abs(n.i - o.i) < 3 || n.p.distanceTo(o.p) > 3.35) continue
          if (o.p.clone().sub(c.p).angleTo(n.p.clone().sub(o.p)) < 1.15) out.push([n.p, o.p])
        }
      return out
    },
    [inHelix, between] = [holds(left), holds(right)],
    GHOST = { alpha: 0.32, alphaRim: 0.6, alphaPow: 1.4, order: 4, spec: 0.1 }
  return {
    'ubiquitin-0': new Bench()
      .sticks('helix', left, HUE.coral, { ball: 0.42, rod: 0.24 })
      .sticks('sheet', right, HUE.sky, { ball: 0.42, rod: 0.24 })
      .dashes('hydrogen bonds', [...inHelix, ...between], HUE.ink, 0.17, 0.62)
      .ribbons('helix ribbon', e, left, HUE.coral, { fine: 7, look: GHOST })
      .ribbons('sheet ribbon', e, right, HUE.sky, { fine: 7, look: GHOST })
      .done(),
    points: {
      helix: centre(left),
      bond: centre(inHelix[4].map((p) => ({ p }))),
      sheet: centre(right),
      hold: centre(between[4].map((p) => ({ p }))),
      s1: at(right, 'A', 4),
      s2: at(right, 'A', 13),
      s3: at(right, 'A', 43),
      s5: at(right, 'A', 68),
      count: V(inHelix.length, between.length),
    } as Points,
  }
}

/** One globin four ways. The helix is the same stretch everywhere, and so is the chain. In this
 * entry the second chain is numbered from 144, so 201 to 219 is helix E, residues 58 to 76. */
export function levels() {
  const e = readEntry('1GZX'),
    protein = polymer(e.atoms),
    one = of(protein, 'B'),
    inE = (a: Residue) => a.chain === 'B' && a.i >= 201 && a.i <= 219,
    helix = one.filter(inE),
    turn = (a: number, b: number) => centre(helix.filter((x) => x.name === 'CA' && x.i >= a && x.i <= b)),
    axis = turn(215, 218).sub(turn(202, 205)),
    coil = moved(
      helix,
      // drawn 1.7 times larger than the rest
      shift(36 / 1.7, 33 / 1.7)
        .multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2))
        .multiply(frame(helix, { up: axis })),
    ),
    string = helix
      .filter((a) => a.name === 'CA')
      .map((a, i): Residue => ({ ...a, p: V(-34 + (i - 9) * 3.5, 33 + (i % 2 ? 1.5 : -1.5), 0) })),
    front = facing(one, helix),
    chain = moved(one, shift(-34, -16).multiply(frame(one, { front, up: axis }))),
    team = facing(protein, helix),
    four = moved(protein, shift(35, -16).multiply(frame(protein, { front: team, up: axis }))),
    pale: Record<string, string> = { A: HUE.sand, C: HUE.stone, D: HUE.ice, B: HUE.blue }
  return {
    'levels-0': new Bench()
      .balls('string', string, HUE.coral, 2.3)
      .ribbons('helix', e, coil, HUE.coral, { fine: 7, grow: 1.7 })
      .ribbons('chain', e, chain, (a) => (inE(a) ? HUE.coral : HUE.blue), { fine: 5 })
      .ribbons('team', e, four, (a) => (inE(a) ? HUE.coral : pale[a.chain]), { fine: 4 })
      .done(),
    points: {
      string: string[9].p,
      helix: centre(coil).multiplyScalar(1.7),
      chain: centre(chain),
      inChain: centre(chain.filter(inE)),
      four: centre(four),
      inFour: centre(four.filter(inE)),
    } as Points,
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
/** Atoms at their full size, so it shows how little room there is. */
const filled = (b: Bench, name: string, atoms: Residue[], tint: (a: Residue) => string, grow: number) => {
  for (const el of new Set(atoms.map((a) => a.el)))
    b.balls(
      `${name} ${el}`,
      atoms.filter((a) => a.el === el),
      tint,
      // carbon a little larger, because its hydrogens are not drawn
      (el === 'C' ? 1.9 : radius(el)) * grow,
    )
  return b
}
/** 1K6F: three chains wound around each other, glycine on the inside. */
export function collagen() {
  const e = readEntry('1K6F'),
    all = triple(e),
    side = moved(
      all.filter((a) => Math.abs(a.p.x) < 31),
      shift(0, 13),
    ),
    end = slice(all, 15, shift(0, -9), 1.75),
    tint = (a: Residue) => (a.res === 'GLY' ? HUE.ink : STRANDS3['ABC'.indexOf(a.chain)]),
    b = rope(new Bench(), 'rope', side)
  return {
    'collagen-0': filled(b, 'slice', end, tint, 1.75).done(),
    points: {
      gly: side.filter((a) => a.res === 'GLY' && a.name === 'CA' && a.p.x > 0)[2].p,
      end: centre(end),
      ring: end.filter((a) => a.name === 'CG' && a.chain === 'B')[0].p,
      wide: V(Math.max(...end.map((a) => a.p.x)), Math.max(...end.map((a) => a.p.y))),
    } as Points,
  }
}
/** 1K6F above 1CAG, where one glycine of every chain is an alanine: rope and slice of each. */
export function collagenChanged() {
  const b = new Bench(),
    points: Points = {}
  for (const [id, y] of [
    ['1K6F', 12],
    ['1CAG', -12],
  ] as const) {
    const all = triple(readEntry(id)),
      ala = (a: Residue) => a.res === 'ALA',
      mid = centre(all.filter((a) => ((a.i - 1) % 30) + 1 === 15)).x,
      side = moved(all, shift(-13 - mid, y)).filter((a) => Math.abs(a.p.x + 13) < 21),
      end = slice(all, 15, shift(24, y), 1.3),
      tint = (a: Residue) =>
        ((a.i - 1) % 30) + 1 !== 15 ? STRANDS3['ABC'.indexOf(a.chain)] : a.name === 'CB' ? HUE.brick : HUE.ink
    rope(b, id, side, side.filter(ala)).balls(
      id + ' alanine',
      side.filter((a) => ala(a) && a.name === 'CA'),
      HUE.brick,
      1.9,
    )
    filled(b, id + ' slice', end, tint, 1.3)
    // how far apart the three chains are where the change sits
    const [p, q, r] = 'ABC'
      .split('')
      .map((c) => all.find((a) => a.chain === c && a.name === 'CA' && ((a.i - 1) % 30) + 1 === 15)!.p)
    points[id + ' gaps'] = V(p.distanceTo(q), q.distanceTo(r), p.distanceTo(r))
    points[id + ' rope'] = V(-13, y)
    points[id + ' slice'] = centre(end)
    if (id === '1CAG') points.extra = end.find((a) => ala(a) && a.name === 'CB' && a.chain === 'A')!.p
  }
  return { 'collagen-changed-0': b.done(), points }
}

/** 1HEW: a sugar chain lying in the groove of lysozyme. */
export function lysozyme() {
  const e = readEntry('1HEW'),
    sugar = named(e.atoms, 'NAG'),
    protein = polymer(e.atoms),
    out = facing(protein, sugar),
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
      .skin('enzyme', atoms, (a) => (near.has(a.i) ? HUE.lilac : HUE.iris), { h: 0.8, r: 1.75, reach: 3.2 })
      .sticks('sugar', lig, HUE.honey, { ball: 0.72, rod: 0.42 })
      .done(),
    points: {
      sugar: centre(lig),
      top: lig[0].p,
      low: lig.at(-1)!.p,
      holds: V(holds.length, new Set(holds.map((h) => atoms.find((a) => a.p === h[1])!.i)).size, near.size),
    } as Points,
  }
}

/** 1GZX: four chains, four hemes, four oxygens, seen from where the hemes are least hidden. */
export function hemoglobin() {
  const e = readEntry('1GZX'),
    protein = polymer(e.atoms),
    m = frame(protein, { front: facing(protein, named(e.atoms, 'HEM')), up: V(0.2, 1, 0.1) }),
    atoms = moved(e.atoms, m),
    tint: Record<string, string> = { A: HUE.peach, C: HUE.sand, B: HUE.sky, D: HUE.ice },
    heme = named(atoms, 'HEM'),
    oxy = named(atoms, 'OXY')
  return {
    'hemoglobin-0': new Bench()
      .cast(heme)
      .ribbons('chains', e, polymer(atoms), (a) => tint[a.chain], { fine: 5 })
      .sticks('heme', heme, HUE.brick, { ball: 0.85, rod: 0.5, whole: true })
      .balls(
        'iron',
        heme.filter((a) => a.el === 'FE'),
        HUE.amber,
        1.7,
      )
      .balls('oxygen', oxy, HUE.ink, 1.2)
      .done(),
    points: Object.fromEntries(
      'ABCD'.split('').flatMap((c) => [
        ['heme' + c, centre(heme.filter((a) => a.chain === c))],
        ['oxy' + c, centre(oxy.filter((a) => a.chain === c))],
        ['chain' + c, centre(polymer(atoms).filter((a) => a.chain === c))],
      ]),
    ) as Points,
  }
}

/** 2HBS: two deoxygenated molecules held together by valine 6, seen from the side of the contact. */
export function sickle() {
  const e = readEntry('2HBS'),
    all = polymer(e.atoms),
    left = (a: Residue) => 'ABCD'.includes(a.chain),
    // the valine that sits in a pocket of the other molecule
    touch = all
      .filter((a) => a.i === 6 && a.res === 'VAL' && a.name === 'CB')
      .map((v) => ({
        v,
        d: Math.min(...all.filter((a) => left(a) !== left(v)).map((a) => a.p.distanceTo(v.p))),
      }))
      .sort((a, b) => a.d - b.d)[0].v,
    giver = (a: Residue) => left(a) === left(touch),
    val = all.filter((a) => a.chain === touch.chain && a.i === 6),
    between = centre(all.filter((a) => !giver(a))).sub(centre(all.filter(giver))),
    front = facing(all, val, between),
    atoms = moved(all, frame(all, { front, up: front.clone().cross(between) })),
    patch = atoms.filter((a) => a.chain === touch.chain && a.i === 6),
    pocket = new Set(
      atoms
        .filter((a) => !giver(a) && patch.some((v) => v.p.distanceTo(a.p) < 5.5))
        .map((a) => a.chain + a.i),
    ),
    beta = (a: Residue) => 'BDFH'.includes(a.chain),
    side = (a: Residue) => !['N', 'C', 'O'].includes(a.name),
    hold = atoms.filter((a) => pocket.has(a.chain + a.i) && side(a))
  return {
    'sickle-0': new Bench()
      .ribbons(
        'chains',
        e,
        atoms,
        (a) => (giver(a) ? (beta(a) ? HUE.sky : HUE.ice) : beta(a) ? HUE.peach : HUE.sand),
        { fine: 4 },
      )
      .balls('valine', patch.filter(side), HUE.ink, 2.1)
      .balls('pocket', hold, HUE.brick, 1.7)
      .done(),
    points: {
      valine: centre(patch.filter(side)),
      pocket: centre(hold),
      A: centre(atoms.filter(giver)),
      B: centre(atoms.filter((a) => !giver(a))),
      near: V(Math.min(...hold.flatMap((a) => patch.map((v) => v.p.distanceTo(a.p)))), pocket.size),
    } as Points,
    info: [...pocket].join(' ') + ' giver ' + touch.chain,
  }
}

/** 1EMA: a barrel of eleven strands around three amino acids that glow. The strands in front
 * are drawn like glass. */
export function gfp() {
  const e = readEntry('1EMA'),
    protein = polymer(e.atoms),
    dye = named(e.atoms, 'CRO'),
    strands = e.spans.filter((s) => s.type === 'E'),
    wall = protein
      .filter((a) => a.name === 'CA' && strands.some((s) => a.i >= s.a && a.i <= s.b))
      .map((a) => a.p),
    mid = centre(wall.map((p) => ({ p }))),
    // the axis of a barrel is the line from which its wall is equally far everywhere
    uneven = (d: Vector3) => {
      const far = wall.map((p) => p.clone().sub(mid).cross(d).length()),
        mean = far.reduce((x, y) => x + y) / far.length
      return far.reduce((x, y) => x + (y - mean) ** 2, 0)
    },
    up = Array.from({ length: 1500 }, (_, k) => {
      const y = 1 - (k + 0.5) / 1500,
        r = Math.sqrt(1 - y * y)
      return V(r * Math.cos(k * 2.39996), y, r * Math.sin(k * 2.39996))
    }).reduce((x, y) => (uneven(y) < uneven(x) ? y : x)),
    flat = centre(dye.filter((a) => ['OH', 'CZ'].includes(a.name))).sub(
      centre(dye.filter((a) => a.name === 'CA3')),
    ),
    m = frame(protein, { front: flat.clone().cross(up), up }),
    atoms = moved(protein, m),
    glow = moved(dye, m),
    ca = atoms.filter((a) => a.name === 'CA'),
    // whole strands, so that none ends in mid air
    clear = strands.filter((s) => {
      const c = centre(ca.filter((a) => a.i >= s.a && a.i <= s.b))
      return c.z > 5 && Math.abs(c.x) < 9
    }),
    glass = (a: Residue) =>
      clear.some((s) => a.i >= s.a && a.i <= s.b) ||
      // the loop that joins two clear strands goes with them
      clear.some((s) => clear.some((t) => t.a > s.b && t.a - s.b < 12 && a.i > s.b && a.i < t.a)),
    // which of the three amino acids an atom came from
    from = (a: Residue) =>
      ['N1', 'CA1', 'CB1', 'CG1', 'OG1', 'C1'].includes(a.name)
        ? HUE.coral
        : ['N3', 'CA3', 'C3', 'O3'].includes(a.name)
          ? HUE.brick
          : HUE.honey,
    part = (tint: string) => centre(glow.filter((a) => from(a) === tint))
  return {
    'gfp-0': new Bench()
      .ribbons(
        'barrel',
        e,
        atoms.filter((a) => !glass(a)),
        HUE.leaf,
        { fine: 6 },
      )
      .ribbons('front', e, atoms.filter(glass), HUE.leaf, {
        fine: 6,
        look: { alpha: 0.24, alphaRim: 0.6, alphaPow: 1.2, order: 4, spec: 0.1 },
      })
      .sticks('center', glow, from, { ball: 0.95, rod: 0.6, whole: true })
      .done(),
    points: {
      glow: centre(glow),
      first: part(HUE.coral),
      second: part(HUE.honey),
      third: part(HUE.brick),
      strands: V(strands.length, clear.length),
      box: V(
        Math.max(...atoms.map((a) => Math.abs(a.p.x))),
        Math.max(...atoms.map((a) => a.p.y)),
        Math.min(...atoms.map((a) => a.p.y)),
      ),
    } as Points,
  }
}

/** 1IGT: a whole antibody. Dark tips are the variable parts. */
export function antibody() {
  const e = readEntry('1IGT'),
    protein = polymer(e.atoms),
    fc = protein.filter((a) => 'BD'.includes(a.chain) && a.i > 246),
    up = centre(protein).sub(centre(fc)),
    arms = centre(of(protein, 'A')).sub(centre(of(protein, 'C'))),
    m = frame(protein, { front: arms.clone().cross(up), up }),
    atoms = moved(protein, m),
    tint = (a: Residue) =>
      'AC'.includes(a.chain) ? (a.i < 108 ? HUE.brick : HUE.peach) : a.i < 114 ? HUE.navy : HUE.sky,
    tips = (c: string) => centre(atoms.filter((a) => a.chain === c && a.i < 108))
  return {
    'antibody-0': new Bench().skin('antibody', spine(atoms), tint, { h: 1.6, r: 2.4 }).done(),
    points: {
      A: tips('A'),
      B: tips('B'),
      C: tips('C'),
      D: tips('D'),
      fc: centre(moved(fc, m)),
      lightC: centre(atoms.filter((a) => a.chain === 'A' && a.i > 112)),
      heavyC: centre(atoms.filter((a) => a.chain === 'B' && a.i > 120 && a.i < 220)),
      lightC2: centre(atoms.filter((a) => a.chain === 'C' && a.i > 112)),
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
    m = seen(0, 1.15).multiply(frame(all, { front, up })),
    atoms = moved(all, m),
    peptide = of(atoms, 'C'),
    tint = (a: Residue) => (a.chain === 'B' ? HUE.lilac : a.i < 181 ? HUE.blue : HUE.sky)
  return {
    'mhc-0': new Bench()
      .cast(peptide)
      .skin(
        'MHC',
        atoms.filter((a) => a.chain !== 'C'),
        tint,
        { h: 1.05, r: 1.8, reach: 4 },
      )
      .sticks('peptide', peptide, HUE.coral, { ball: 1.05, rod: 0.75, whole: true })
      .done(),
    points: {
      peptide: centre(peptide),
      first: at(peptide, 'C', 1),
      last: at(peptide, 'C', 9),
      wall1: centre(atoms.filter((a) => a.chain === 'A' && a.i > 57 && a.i < 85)),
      wall2: centre(atoms.filter((a) => a.chain === 'A' && a.i > 138 && a.i < 176)),
      stem: centre(atoms.filter((a) => a.chain === 'A' && a.i > 184)),
      b2m: centre(of(atoms, 'B')),
    } as Points,
  }
}

/** 1FIN: the kinase CDK2 as a ribbon, with cyclin A at its side and ATP between its lobes. */
export function cyclin() {
  const e = readEntry('1FIN'),
    all = polymer(e.atoms).filter((a) => 'AB'.includes(a.chain)),
    atp = named(of(e.atoms, 'A'), 'ATP'),
    cdk = of(all, 'A'),
    side = centre(of(all, 'B')).sub(centre(cdk)),
    lobes = centre(cdk.filter((a) => a.i < 82)).sub(centre(cdk.filter((a) => a.i > 90))),
    m = frame(all, { front: side.clone().cross(lobes), up: lobes, turn: [0.05, 0.12, 0] }),
    atoms = moved(all, m),
    lig = moved(atp, m),
    tint = (a: Residue) =>
      a.i >= 45 && a.i <= 56 ? HUE.brick : a.i >= 145 && a.i <= 172 ? HUE.plum : HUE.peach
  return {
    'cyclin-0': new Bench()
      .cast(lig)
      .ribbons('CDK2', e, of(atoms, 'A'), tint, { fine: 6 })
      .skin('cyclin', of(atoms, 'B'), HUE.sea, { h: 1.35, r: 1.95 })
      .sticks('ATP', lig, HUE.navy, { ball: 1.15, rod: 0.7, whole: true })
      .done(),
    points: {
      atp: centre(lig),
      cyclin: centre(of(atoms, 'B')),
      cdk: centre(of(atoms, 'A')),
      pstaire: at(atoms, 'A', 50),
      loop: at(atoms, 'A', 160),
      touch: V(
        of(atoms, 'A')
          .filter((a) => a.i >= 45 && a.i <= 56)
          .flatMap((a) => of(atoms, 'B').map((b) => a.p.distanceTo(b.p)))
          .reduce((x, y) => Math.min(x, y)),
      ),
    } as Points,
  }
}

/** 2HYY: the kinase ABL with imatinib deep inside. */
export function abl() {
  const e = readEntry('2HYY'),
    protein = polymer(e.atoms).filter((a) => a.chain === 'A'),
    drug = named(of(e.atoms, 'A'), 'STI'),
    lobes = centre(protein.filter((a) => a.i < 315)).sub(centre(protein.filter((a) => a.i > 325))),
    m = frame(protein, { front: facing(protein, drug, lobes), up: lobes }),
    atoms = moved(protein, m),
    lig = moved(drug, m)
  return {
    'abl-0': new Bench()
      .cast(lig)
      .ribbons(
        'kinase',
        e,
        atoms,
        (a) => (a.i >= 381 && a.i <= 402 ? HUE.plum : a.i < 315 ? HUE.ice : HUE.sky),
        { fine: 6 },
      )
      .sticks('imatinib', lig, HUE.coral, { ball: 1.2, rod: 0.75, whole: true })
      .done(),
    points: {
      drug: centre(lig),
      top: centre(atoms.filter((a) => a.i < 315)),
      low: centre(atoms.filter((a) => a.i > 402)),
      dfg: at(atoms, 'A', 382),
      loop: at(atoms, 'A', 393),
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
      .skin('HER2', spine(of(atoms, 'C')), tint, { h: 1.6, r: 2.4 })
      .skin('trastuzumab', spine(of(atoms, 'AB')), tint, { h: 1.6, r: 2.4 })
      .done(),
    points: {
      her2: centre(moved(of(all, 'C'), m)),
      foot: centre(atoms.filter((a) => a.chain === 'C' && a.i > 560)),
      fab: centre(of(atoms, 'AB')),
      end: atoms.filter((a) => a.chain === 'C' && a.name === 'CA').at(-1)!.p,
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
      .ribbons('protease', e, atoms, tint, { fine: 6 })
      .skin('outline', atoms, HUE.iris, { h: 1.4, r: 2.1, look: GLASS })
      .sticks('indinavir', lig, HUE.leaf, { ball: 1.05, rod: 0.65, whole: true })
      .sticks(
        'aspartates',
        atoms.filter((a) => a.i === 25 && !['N', 'C', 'O'].includes(a.name)),
        HUE.brick,
        { ball: 0.75, rod: 0.45, whole: true },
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

/** 4RHV: one block of a common cold virus, sixty times, in twelve groups of five. */
export function virus() {
  const e = readEntry('4RHV'),
    atoms = polymer(e.atoms).filter((a) => a.name === 'CA' && a.chain !== '4'),
    big = centre(of(atoms, '1')),
    // the axis of a fifth of a turn that passes closest to the first block
    corner = e.copies
      .map((c) => new THREE.Quaternion().setFromRotationMatrix(c))
      .filter((q) => Math.abs(2 * Math.acos(Math.min(1, Math.abs(q.w))) - (2 * Math.PI) / 5) < 0.01)
      .map((q) => V(q.x, q.y, q.z).normalize())
      .map((v) => (v.dot(big) < 0 ? v.negate() : v))
      .sort((a, b) => b.dot(big) - a.dot(big))[0],
    view = seen(0.2, 0.22).multiply(frame([], { c: V(), front: corner })),
    corners: Vector3[] = [],
    group = e.copies.map((c) => {
      const v = corner.clone().transformDirection(c),
        k = corners.findIndex((x) => x.distanceTo(v) < 0.1)
      return k < 0 ? corners.push(v) - 1 : k
    }),
    // neighbors never share a tone
    tones: number[] = []
  corners.forEach((v, k) => {
    const taken = tones.filter((_, j) => corners[j].dot(v) > 0.4)
    tones[k] = [0, 1, 2, 3].find((t) => !taken.includes(t)) ?? 3
  })
  const PALE = [HUE.stone, HUE.ice, HUE.sky, HUE.lilac],
    FIVE = [HUE.coral, HUE.honey, HUE.leaf, HUE.blue, HUE.plum],
    front = group.flatMap((g, k) => (g === group[0] ? [k] : [])),
    whole = e.copies.flatMap((c, copy) =>
      moved(atoms, view.clone().multiply(c)).map((a) => ({
        ...a,
        copy,
        tint: front.includes(copy) ? FIVE[front.indexOf(copy)] : PALE[tones[group[copy]]],
      })),
    )
  return {
    'virus-0': new Bench()
      .skin(
        'shell',
        whole.filter((a) => a.p.z > -20),
        (a) => (a as (typeof whole)[number]).tint,
        { h: 4, r: 4.6, reach: 8, shade: 1.1 },
      )
      .done(),
    points: {
      far: V(Math.max(...atoms.map((a) => a.p.length()))),
      copies: V(e.copies.length, corners.length, front.length),
      corner: corner.clone().multiplyScalar(158).applyMatrix4(view),
      ...Object.fromEntries(front.map((k) => ['block' + k, centre(whole.filter((a) => a.copy === k))])),
    } as Points,
  }
}

/** 5F9R: Cas9 holding its guide and the DNA it matched. */
export function cas9() {
  const e = readEntry('5F9R'),
    protein = polymer(of(e.atoms, 'B')),
    nucleic = e.atoms.filter((a) => 'ACD'.includes(a.chain) && NUCLEIC.test(a.res)),
    m = seen(0, -1.5).multiply(frame([...protein, ...nucleic])),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    // the two cutting domains, by their borders in UniProt Q99ZW2
    hnh = atoms.filter((a) => a.i >= 770 && a.i <= 924),
    ruvc = atoms.filter((a) => a.i <= 62 || (a.i >= 718 && a.i <= 765) || (a.i >= 925 && a.i <= 1102)),
    rest = atoms.filter((a) => !hnh.includes(a) && !ruvc.includes(a)),
    guide = na.filter((a) => a.chain === 'A' && a.i < 22),
    // where the matched strand gets cut: a mark, a little in front of the strand
    cut = moved(
      na.filter((a) => a.name === 'P' && a.chain === 'C' && a.i === 14),
      shift(0, 0, 7),
    )
  return {
    'cas9-0': new Bench()
      .strands('guide', guide, HUE.coral, { r: 2.3, rung: 1.2, letters: false })
      .strands(
        'guide handle',
        na.filter((a) => a.chain === 'A' && a.i > 20),
        HUE.peach,
        { r: 1.7, rung: 1, letters: false },
      )
      .strands('matched strand', of(na, 'C'), HUE.navy, { r: 2.3, rung: 1.2, letters: false })
      .strands('other strand', of(na, 'D'), HUE.sky, { r: 2.3, rung: 1.2, letters: false })
      .skin('HNH', spine(hnh), HUE.honey, { h: 1.7, r: 2.4 })
      .skin('RuvC', spine(ruvc), HUE.leaf, { h: 1.7, r: 2.4 })
      .skin(
        'Cas9',
        opened(
          spine(rest),
          na.filter((a) => a.chain !== 'A' || a.i < 22),
          22,
          9,
          4,
        ),
        HUE.sand,
        { h: 2.4, r: 2.9 },
      )
      .balls('cut', cut, HUE.ink, 2.6)
      .done(),
    points: {
      guide: centre(guide),
      dna: centre(of(na, 'CD')),
      hnh: centre(hnh),
      ruvc: centre(ruvc),
      tail: centre(na.filter((a) => a.chain === 'A' && a.i > 60)),
      cut: cut[0].p,
      other: at(na, 'D', 17, 'P'),
    } as Points,
  }
}

/** 2E2I: RNA polymerase II, cut open so the DNA and the new RNA are seen from the side. */
export function polymerase() {
  const e = readEntry('2E2I'),
    protein = spine(polymer(e.atoms).filter((a) => !'RTN'.includes(a.chain))),
    nucleic = e.atoms.filter((a) => 'RTN'.includes(a.chain) && NUCLEIC.test(a.res)),
    // the middle of a stretch of paired letters, given by the one strand of each pair
    mid = (c: string, a: number, b: number) =>
      centre(nucleic.filter((x) => x.chain === c && x.i >= a && x.i <= b)),
    hybrid = mid('R', 1, 3).sub(mid('R', 8, 10)),
    ahead = mid('N', 1, 4).sub(mid('N', 7, 10)),
    flat = hybrid.clone().cross(ahead),
    c = centre(of(nucleic, 'R')),
    m = frame([], { c, front: flat, up: hybrid }),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    keep = opened(atoms, na, 4)
  return {
    'polymerase-0': new Bench()
      .strands('RNA', of(na, 'R'), HUE.coral, { r: 1.9, rung: 1.1, letters: false })
      .strands('template', of(na, 'T'), HUE.navy, { r: 1.9, rung: 1.1, letters: false })
      .strands('other strand', of(na, 'N'), HUE.sky, { r: 1.9, rung: 1.1, letters: false })
      .skin('enzyme', keep, HUE.lilac, { h: 2.4, r: 2.9 })
      .done(),
    points: {
      rna: centre(of(na, 'R')),
      template: centre(of(na, 'T')),
      ahead: centre(of(na, 'N')),
      enzyme: centre(atoms),
      tip: at(na, 'R', 10, "C1'"),
      start: at(na, 'R', 1, "C1'"),
    } as Points,
  }
}

/** 1RTD: reverse transcriptase with a template, a new strand and the next building block. */
export function transcriptase() {
  const e = readEntry('1RTD'),
    protein = spine(polymer(of(e.atoms, 'AB')).filter((a) => !NUCLEIC.test(a.res))),
    next = named(e.atoms, 'TTP').filter((a) => a.chain === 'A'),
    nucleic = of(e.atoms, 'EF').filter((a) => NUCLEIC.test(a.res)),
    line = nucleic.filter((a) => a.name === "C1'"),
    out = centre(nucleic).sub(centre(protein)),
    along = line.at(-1)!.p.clone().sub(line[0].p),
    m = frame([...protein, ...nucleic], { front: out, up: along.clone().cross(out) }),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    lig = moved(next, m)
  return {
    'transcriptase-0': new Bench()
      .skin('enzyme', atoms, (a) => (a.chain === 'A' ? HUE.lilac : HUE.stone), { h: 1.9, r: 2.5 })
      .strands('template', of(na, 'E'), HUE.amber, { r: 1.8, rung: 1, letters: false })
      .strands('new strand', of(na, 'F'), HUE.navy, { r: 1.8, rung: 1, letters: false })
      .balls('next piece', lig, HUE.brick, 2.1)
      .done(),
    points: {
      next: centre(lig),
      template: centre(of(na, 'E')),
      primer: centre(of(na, 'F')),
      end: at(na, 'F', 22, "C1'"),
      enzyme: centre(of(atoms, 'A')),
      partner: centre(of(atoms, 'B')),
    } as Points,
  }
}

/** 1GC1: gp120 of HIV holding on to CD4. */
export function gp120() {
  const e = readEntry('1GC1'),
    all = polymer(e.atoms),
    m = frame(all),
    atoms = moved(all, m),
    phe = atoms.filter((a) => a.chain === 'C' && a.i === 43 && !['N', 'C', 'O'].includes(a.name))
  return {
    'gp120-0': new Bench()
      .skin(
        'CD4',
        of(atoms, 'C').filter((a) => !phe.includes(a)),
        HUE.blue,
        { h: 1.2, r: 1.9 },
      )
      .skin('gp120', spine(of(atoms, 'G')), HUE.coral, {
        h: 2,
        r: 3,
        look: { side: 'front', alpha: 0.4, alphaRim: 0.85, alphaPow: 1.6, order: 4, spec: 0.1 },
      })
      .balls('phenylalanine 43', phe, HUE.ink, 2)
      .done(),
    points: {
      gp: centre(of(atoms, 'G')),
      cd4: centre(of(atoms, 'C')),
      phe: centre(phe),
      end: at(atoms, 'C', 181),
    } as Points,
  }
}

/** 4ZQK: PD-L1 on a tumor cell pressing the brake PD-1 on a T cell. */
export function checkpoint() {
  const e = readEntry('4ZQK'),
    all = polymer(e.atoms),
    up = centre(of(all, 'B')).sub(centre(of(all, 'A'))),
    m = frame(all, { up }),
    atoms = moved(all, m)
  return {
    'checkpoint-0': new Bench()
      .skin('PD-1', of(atoms, 'B'), HUE.sea, { h: 1, r: 1.8 })
      .skin('PD-L1', of(atoms, 'A'), HUE.berry, { h: 1, r: 1.8 })
      .done(),
    points: {
      pdl1: centre(of(atoms, 'A')),
      pd1: centre(of(atoms, 'B')),
      n: V(of(all, 'A').length, of(all, 'B').length),
    } as Points,
  }
}
/** 5GGR: the antibody nivolumab on PD-1, with a ghost of PD-L1 where it would sit (4ZQK). */
export function nivolumab() {
  const e = readEntry('5GGR'),
    pair = readEntry('4ZQK'),
    all = polymer(e.atoms).filter((a) => 'HLZ'.includes(a.chain)),
    other = polymer(pair.atoms),
    // the steady core of PD-1 in both entries
    core = (atoms: Residue[], c: string) =>
      atoms.filter(
        (a) =>
          a.chain === c &&
          a.name === 'CA' &&
          ((a.i > 34 && a.i < 57) ||
            (a.i > 63 && a.i < 71) ||
            (a.i > 77 && a.i < 84) ||
            (a.i > 93 && a.i < 126)),
      ),
    lay = fit(core(other, 'B'), core(all, 'Z')),
    ghost = moved(of(other, 'A'), lay),
    up = centre(of(all, 'Z')).sub(centre(of(all, 'HL'))),
    aside = centre(ghost).sub(centre(of(all, 'HL'))),
    m = frame(all, { up, front: aside.clone().cross(up) }),
    atoms = moved(all, m),
    gone = moved(ghost, m),
    clash = gone.filter((g) => atoms.some((a) => a.chain !== 'Z' && a.p.distanceTo(g.p) < 3))
  return {
    'nivolumab-0': new Bench()
      .skin('PD-1', spine(of(atoms, 'Z')), HUE.sea, { h: 1.4, r: 2.3 })
      .skin('nivolumab', spine(of(atoms, 'HL')), (a) => (a.chain === 'H' ? HUE.blue : HUE.peach), {
        h: 1.4,
        r: 2.3,
      })
      .skin('ghost', spine(gone), HUE.berry, {
        h: 1.6,
        r: 2.3,
        look: { ...GLASS, alpha: 0.45, alphaRim: 0.85 },
      })
      .done(),
    points: {
      pd1: centre(of(atoms, 'Z')),
      heavy: centre(of(atoms, 'H')),
      light: centre(of(atoms, 'L')),
      ghost: centre(gone),
      clash: V(clash.length, new Set(clash.map((a) => a.i)).size, gone.length),
      off: V(
        Math.sqrt(
          core(moved(of(other, 'B'), lay), 'B').reduce(
            (s, a) => s + a.p.distanceToSquared(at(all, 'Z', a.i)),
            0,
          ) / core(other, 'B').length,
        ),
        core(other, 'B').length,
      ),
    } as Points,
  }
}

/** 1ERI: the scissors EcoRI around its six letters. The crystal holds half; symmetry gives the rest. */
export function ecori() {
  const e = readEntry('1ERI'),
    both = e.copies.flatMap((c, k) =>
      moved(e.atoms, c).map((a) => ({ ...a, chain: k ? a.chain.toLowerCase() : a.chain })),
    ),
    protein = polymer(both).filter((a) => 'Aa'.includes(a.chain)),
    nucleic = both.filter((a) => 'Bb'.includes(a.chain) && NUCLEIC.test(a.res)),
    line = nucleic.filter((a) => a.chain === 'B' && a.name === "C1'"),
    along = line.at(-1)!.p.clone().sub(line[0].p),
    out = centre(nucleic).sub(centre(protein)),
    m = seen(0, -1.57).multiply(
      frame([...protein, ...nucleic], { front: along.clone().cross(out), up: out.clone().negate() }),
    ),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    // the link between G and A, in both strands
    cuts = moved(
      na.filter((a) => a.i === 6 && a.name === 'P'),
      shift(0, 0, 3),
    )
  return {
    'ecori-0': new Bench()
      .skin(
        'enzyme',
        opened(
          atoms,
          na.filter((a) => a.i > 4 && a.i < 8),
          99,
          7,
          3,
        ),
        (a) => (a.chain === 'A' ? HUE.iris : HUE.lilac),
        { h: 1.5, r: 2 },
      )
      .strands('one strand', of(na, 'B'), HUE.navy, { r: 1.4, rung: 1 })
      .strands('other strand', of(na, 'b'), HUE.sky, { r: 1.4, rung: 1 })
      .balls('cuts', cuts, HUE.ink, 2.5)
      .done(),
    points: {
      ...Object.fromEntries(
        ['B', 'b'].flatMap((c) =>
          of(na, c)
            .filter((a) => a.name === "C1'")
            .map((a) => [c + a.i + a.res, a.p]),
        ),
      ),
      cut1: cuts[0].p,
      cut2: cuts[1].p,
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
    m = seen(-0.85, 0).multiply(frame([...protein, ...nucleic], { front: axis })),
    atoms = moved(protein, m),
    na = moved(nucleic, m),
    part = (a: Residue) => (a.i < 535 ? HUE.sea : a.i < 748 ? HUE.amber : HUE.iris),
    // the letters around the nick, which the enzyme would hide
    window = na.filter(
      (a) =>
        (a.chain === 'B' && a.i > 10) ||
        (a.chain === 'C' && a.i < 4) ||
        (a.chain === 'D' && a.i > 13 && a.i < 18),
    ),
    gap = [at(na, 'B', 13, "C3'"), at(na, 'C', 1, 'P')]
  return {
    'ligase-0': new Bench()
      .skin('back', spine(atoms.filter((a) => a.i < 535)), HUE.sea, { h: 1.7, r: 2.4 })
      .skin('front', opened(spine(atoms.filter((a) => a.i >= 535)), window, 99, 7.5, 2), part, {
        h: 1.7,
        r: 2.4,
      })
      .strands('whole strand', of(na, 'D'), HUE.navy, { r: 1.7, rung: 1, letters: false })
      .strands('fragment 1', of(na, 'B'), HUE.coral, { r: 1.7, rung: 1, letters: false })
      .strands('fragment 2', of(na, 'C'), HUE.rose, { r: 1.7, rung: 1, letters: false })
      .balls('nick', [{ ...na[0], p: gap[0].clone().lerp(gap[1], 0.5) }], HUE.ink, 2.6)
      .done(),
    points: {
      nick: gap[0].clone().lerp(gap[1], 0.5),
      gap: V(gap[0].distanceTo(gap[1])),
      dbd: centre(atoms.filter((a) => a.i < 535)),
      cat: centre(atoms.filter((a) => a.i >= 535 && a.i < 748)),
      ob: centre(atoms.filter((a) => a.i >= 748)),
      dna: centre(na),
      f1: centre(of(na, 'B')),
      f2: centre(of(na, 'C')),
    } as Points,
  }
}

/** 3SN6: a receptor with seven helices, active, holding the three parts of its G protein. The
 * two gray lines stand for the faces of the membrane; they are drawn, not measured. */
export function receptor() {
  const e = readEntry('3SN6'),
    all = polymer(e.atoms).filter((a) => a.chain !== 'N' && !(a.chain === 'R' && a.i > 1000)),
    r = of(all, 'R'),
    // the helices themselves say which way is up
    up = V(),
    down = centre(of(all, 'ABG')).sub(centre(r))
  for (const s of e.spans.filter((s) => s.chain === 'R' && s.type === 'H' && s.b - s.a > 18)) {
    const [a, b] = [s.a, s.b].map((i) => r.find((x) => x.i === i && x.name === 'CA')?.p)
    if (!a || !b) continue
    const d = b.clone().sub(a).normalize()
    up.addScaledVector(d, d.dot(down) > 0 ? -1 : 1)
  }
  const m = frame(all, {
      up,
      front: V(...up.toArray()).cross(centre(of(all, 'B')).sub(centre(of(all, 'A')))),
    }),
    atoms = moved(all, m),
    drug = moved(named(e.atoms, 'P0G'), m),
    tint: Record<string, string> = { A: HUE.amber, B: HUE.sea, G: HUE.brick },
    c = centre(of(atoms, 'R')),
    b = new Bench()
  for (const y of [-15, 15])
    b.cord(
      `membrane ${y}`,
      [V(c.x - 38, c.y + y, c.z - 22), V(c.x, c.y + y, c.z - 22), V(c.x + 38, c.y + y, c.z - 22)],
      HUE.stone,
      0.5,
    )
  return {
    'receptor-0': b
      .cast(drug)
      .ribbons('receptor', e, of(atoms, 'R'), HUE.blue, { fine: 5 })
      .skin('G protein', of(atoms, 'ABG'), (a) => tint[a.chain], { h: 1.75, r: 2 })
      .sticks('signal', drug, HUE.honey, { ball: 1.5, rod: 1, whole: true })
      .done(),
    points: {
      r: c,
      a: centre(of(atoms, 'A')),
      b: centre(of(atoms, 'B')),
      g: centre(of(atoms, 'G')),
      signal: centre(drug),
      box: V(Math.max(...atoms.map((a) => a.p.y)), Math.min(...atoms.map((a) => a.p.y))),
    } as Points,
  }
}

/** The largest piece that hangs together, without the crumbs a cut leaves behind. */
function largest(atoms: Residue[]) {
  let best: Residue[] = []
  const left = new Set(atoms)
  while (left.size > best.length) {
    const [first] = left,
      piece = [first]
    left.delete(first)
    for (const a of piece)
      for (const b of left) if (a.p.distanceToSquared(b.p) < 18) (left.delete(b), piece.push(b))
    if (piece.length > best.length) best = piece
  }
  return best
}
/** 5I6X, cut open: a funnel from the outside of the cell with paroxetine stuck at its bottom. */
export function transporter() {
  const e = readEntry('5I6X'),
    protein = polymer(e.atoms).filter((a) => a.chain === 'A'),
    drug = named(e.atoms, '8PR'),
    up = V()
  // helices that cross the membrane set the upright direction
  for (const s of e.spans.filter((s) => s.type === 'H' && s.b - s.a > 18)) {
    const [a, b] = [s.a, s.b].map((i) => protein.find((x) => x.i === i && x.name === 'CA')?.p)
    if (!a || !b) continue
    const d = b.clone().sub(a)
    up.addScaledVector(d, up.dot(d) < 0 ? -1 : 1)
  }
  // the large outer loop marks the outside
  const loop = centre(protein.filter((a) => a.i > 190 && a.i < 225))
  if (loop.sub(centre(protein)).dot(up) < 0) up.negate()
  const m = frame(protein, { up, front: facing(protein, drug, up) }),
    atoms = moved(protein, m),
    lig = moved(drug, m),
    c = centre(lig),
    b = new Bench(),
    back = Math.min(...atoms.map((a) => a.p.z)),
    // the free space that leads from the drug to the outside, found by filling it step by step
    free = (p: Vector3) => atoms.every((a) => a.p.distanceToSquared(p) > 10.5),
    seen = new Set<string>(),
    room: Vector3[] = [],
    todo = lig.map((a) => V(...a.p.toArray().map((x) => Math.round(x / 1.5) * 1.5)))
  for (let p; (p = todo.pop());) {
    const k = p.toArray().join()
    if (seen.has(k) || p.y < c.y - 4 || p.y > c.y + 24 || Math.hypot(p.x - c.x, p.z - c.z) > 13) continue
    seen.add(k)
    if (!free(p)) continue
    room.push(p)
    for (const [x, y, z] of [
      [1.5, 0, 0],
      [-1.5, 0, 0],
      [0, 1.5, 0],
      [0, -1.5, 0],
      [0, 0, 1.5],
      [0, 0, -1.5],
    ])
      todo.push(p.clone().add(V(x, y, z)))
  }
  const lines = new Set(atoms.filter((a) => room.some((p) => p.distanceToSquared(a.p) < 22)))
  for (const y of [-15, 15])
    b.cord(
      `membrane ${y}`,
      [V(-42, c.y + y, back), V(0, c.y + y, back), V(42, c.y + y, back)],
      HUE.stone,
      0.5,
    )
  return {
    'transporter-0': b
      .cast(lig)
      .skin(
        'back half',
        largest(atoms.filter((a) => a.p.z < c.z + 0.5)),
        (a) => (lines.has(a) ? HUE.mint : HUE.sea),
        { h: 1.1, r: 1.85, shade: 1.2, reach: 3 },
      )
      .sticks('paroxetine', lig, HUE.coral, { ball: 1.25, rod: 0.8, whole: true })
      .balls('sodium', moved(named(e.atoms, 'NA'), m), HUE.iris, 1.5)
      .done(),
    points: {
      drug: c,
      room: centre(room.filter((p) => p.y > c.y + 6).map((p) => ({ p }))),
      size: V(room.length, Math.max(...room.map((p) => p.y))),
      na: centre(moved(named(e.atoms, 'NA'), m)),
      box: V(
        Math.max(...atoms.map((a) => a.p.y)),
        Math.min(...atoms.map((a) => a.p.y)),
        Math.max(...atoms.map((a) => Math.abs(a.p.x))),
      ),
    } as Points,
  }
}

/** 1AON cut down the middle: a lid on a ring, a room below the lid, and a second ring. */
export function chaperone() {
  const e = readEntry('1AON'),
    all = polymer(e.atoms).filter((a) => ['CA', 'C', 'N', 'CB'].includes(a.name)),
    lid = centre(of(all, 'OPQRSTU')),
    c = centre(all),
    atoms = moved(all, frame(all, { up: lid.clone().sub(c), c })),
    ring = (a: Residue) =>
      'OPQRSTU'.includes(a.chain) ? HUE.amber : 'ABCDEFG'.includes(a.chain) ? HUE.sea : HUE.iris,
    y = (chains: string) => centre(of(atoms, chains)).y,
    // the wall of the rooms inside is lighter: what lies closest to the axis at each height and side
    cell = (a: Residue) => `${Math.round(a.p.y / 7)},${Math.round(Math.atan2(a.p.x, a.p.z) * 4)}`,
    inner = new Map<string, number>(),
    PALE: Record<string, string> = { [HUE.amber]: HUE.peach, [HUE.sea]: HUE.mint, [HUE.iris]: HUE.lilac },
    // free height and width of the room under the lid, on the axis
    wall = Math.min(
      ...of(atoms, 'ABCDEFG')
        .filter((a) => Math.abs(a.p.y - 40) < 12)
        .map((a) => Math.hypot(a.p.x, a.p.z)),
    ),
    core = atoms.filter((a) => Math.hypot(a.p.x, a.p.z) < 12).map((a) => a.p.y)
  for (const a of atoms) inner.set(cell(a), Math.min(inner.get(cell(a)) ?? 99, Math.hypot(a.p.x, a.p.z)))
  return {
    'chaperone-0': new Bench()
      .skin(
        'rings',
        atoms.filter((a) => a.p.z < 1),
        (a) => (Math.hypot(a.p.x, a.p.z) < inner.get(cell(a))! + 7 ? PALE[ring(a)] : ring(a)),
        { h: 3, r: 3.2, shade: 1.25, reach: 5 },
      )
      .done(),
    points: {
      lid: V(0, y('OPQRSTU')),
      top: V(0, y('ABCDEFG')),
      low: V(0, y('HIJKLMN')),
      box: V(
        Math.max(...atoms.map((a) => a.p.y)),
        Math.min(...atoms.map((a) => a.p.y)),
        Math.max(...atoms.map((a) => a.p.x)),
      ),
      room: V(wall * 2, Math.max(...core), Math.min(...core)),
    } as Points,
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
      .skin('protein', atoms, HUE.sea, {
        h: 1.3,
        r: 2,
        look: { side: 'front', alpha: 0.42, alphaRim: 0.75, alphaPow: 1.6, order: 4, spec: 0.1 },
      })
      .strands('one strand', of(na, 'B'), HUE.navy, { r: 1.4, rung: 1 })
      .strands('other strand', of(na, 'C'), HUE.sky, { r: 1.4, rung: 1 })
      .done(),
    points: {
      protein: centre(atoms),
      dna: centre(na),
      ...Object.fromEntries(na.filter((a) => a.name === "C1'").map((a) => [a.chain + a.i + a.res, a.p])),
    } as Points,
  }
}

/** 1N4M: a piece of E2F lying in the groove of the retinoblastoma protein. */
export function retinoblastoma() {
  const e = readEntry('1N4M'),
    all = polymer(e.atoms),
    pep = of(all, 'C'),
    rb = of(all, 'A'),
    turned = moved(all, frame(all, { front: facing(rb, pep), up: V(0.3, 1, 0.1) })),
    // long side level
    flat = moved(turned, frame(of(turned, 'A').map((a) => ({ p: V(a.p.x, a.p.y, 0) })))),
    ends = [410, 427].map((i) => at(flat, 'C', i))
  return {
    'retinoblastoma-0': new Bench()
      .cast(of(flat, 'C').filter((a) => a.name === 'CA'))
      .skin('Rb', of(flat, 'A'), (a) => (a.i < 640 ? HUE.ice : HUE.sky), { h: 1.25, r: 1.95 })
      .sticks('E2F', of(flat, 'C'), HUE.brick, { ball: 1.15, rod: 0.75, whole: true })
      .done(),
    points: {
      pep: centre(of(flat, 'C')),
      a: centre(flat.filter((a) => a.chain === 'A' && a.i < 640)),
      b: centre(flat.filter((a) => a.chain === 'A' && a.i >= 640)),
      n: ends[0],
      c: ends[1],
      count: V(
        new Set(pep.map((a) => a.i)).size,
        new Set(rb.filter((a) => pep.some((q) => q.p.distanceTo(a.p) < 4)).map((a) => a.i)).size,
      ),
    } as Points,
  }
}

/** 4Q21 with GDP turns into 5P21 with a stand-in for GTP. The old molecule leaves first, then
 * the new one comes, and only then do the two loops move. */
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
    f = frame(B, { front: facing(B, lig), up: V(0.2, 1, 0) }),
    on2 = moved(B, f),
    off2 = moved(A, f.clone().multiply(m)),
    tint = (a: Residue) => ((a.i >= 30 && a.i <= 38) || (a.i >= 60 && a.i <= 76) ? HUE.plum : HUE.mint),
    // the same residues, folds and points in both, so one can turn into the other
    shape = (atoms: Residue[]) => new Bench().sheet(on, atoms, tint),
    gdp = moved(named(off.atoms, 'GDP'), f.clone().multiply(m)),
    gtp = moved(lig, f),
    third = (a: Residue) => ['PG', 'O1G', 'O2G', 'O3G', 'N3B'].includes(a.name),
    color = (a: Residue) =>
      third(a) ? HUE.brick : a.name.includes('P') || /^O\d[AB]$|^O3A$/.test(a.name) ? HUE.honey : HUE.navy,
    // in from one side and out to the other, in the plane of the page
    out = V(46, 30, 4),
    inn = V(-14, 44, 4),
    go = (atoms: Residue[], by?: Vector3) =>
      atoms.map((a) => ({ p: by ? a.p.clone().add(by) : a.p, s: third(a) ? 1.5 : 1.25 })),
    pack = new Pack()
  pack.mesh('ras', [shape(off2), shape(off2), shape(on2), shape(on2)], {
    times: [0, 0.62, 0.9, 1],
    spec: 0.18,
  })
  pack.balls('GDP', [go(gdp), go(gdp), go(gdp, out), go(gdp, out)], gdp.map(color), {
    times: [0, 0.06, 0.32, 1],
  })
  pack.balls('GTP', [go(gtp, inn), go(gtp, inn), go(gtp), go(gtp)], gtp.map(color), {
    times: [0, 0.26, 0.56, 1],
  })
  const far = (n: number) => at(off2, 'A', n).distanceTo(at(on2, 'A', n)),
    still2 = pick(off2).map((a) => far(a.i))
  return {
    'ras-0': pack,
    points: {
      third: centre(gtp.filter(third)),
      gdp: centre(gdp),
      base: centre(gtp.filter((a) => color(a) === HUE.navy)),
      s1off: at(off2, 'A', 35),
      s1on: at(on2, 'A', 35),
      s2off: at(off2, 'A', 65),
      s2on: at(on2, 'A', 65),
      moved: V(far(32), far(35), far(63)),
      moved2: V(far(60), far(61), far(68)),
      rest: V(still2.reduce((s, x) => s + x, 0) / still2.length),
      far: V(
        Math.max(...Array.from({ length: 9 }, (_, i) => far(30 + i))),
        Math.max(...Array.from({ length: 17 }, (_, i) => far(60 + i))),
      ),
    } as Points,
  }
}
/** The turn and shift that lays `from` on `to`, by small steps downhill. */
export function fit(from: Residue[], to: Residue[]) {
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

/** Grouped by what the side chain does: avoids water, mixes with it, carries plus or minus. */
export const TWENTY = [
  ['GLY', 'ALA', 'VAL', 'LEU', 'ILE', 'PRO', 'MET'],
  ['PHE', 'TRP', 'CYS', 'SER', 'THR', 'ASN', 'GLN'],
  ['TYR', 'HIS', 'LYS', 'ARG', 'ASP', 'GLU'],
]
const GROUP: Record<string, string> = Object.fromEntries(
  [
    [HUE.honey, 'GLY ALA VAL LEU ILE PRO MET PHE TRP'],
    [HUE.leaf, 'CYS SER THR ASN GLN TYR'],
    [HUE.navy, 'HIS LYS ARG'],
    [HUE.brick, 'ASP GLU'],
  ].flatMap(([tint, ids]) => ids.split(' ').map((id) => [id, tint])),
)
/** All twenty, standing on the same gray backbone. The side chain has the color of its group. */
export function aminoAcids() {
  const b = new Bench(),
    points: Points = {}
  TWENTY.forEach((row, r) =>
    row.forEach((id, k) => {
      const keep = readSDF('aa/' + id).atoms.filter((a) => a.el !== 'H'),
        // written by the dictionary in this order: N, CA, C, O, side chain, last oxygen
        [n, ca, c] = keep,
        rest = keep.slice(4).filter((a) => a !== keep.at(-1)),
        up = rest.length ? centre(rest).sub(ca.p) : ca.p.clone().multiplyScalar(2).sub(n.p).sub(c.p),
        m = frame(keep, { c: ca.p, up, front: c.p.clone().sub(n.p).cross(up).negate() }),
        spot = shift((k - (row.length - 1) / 2) * 7.6, (1 - r) * 11.6 - 3),
        atoms: Residue[] = keep.map((a, j) => ({
          name: j < 4 || a === keep.at(-1) ? 'main' : 'side',
          res: id,
          chain: id,
          i: 1,
          el: a.el,
          het: false,
          p: a.p.clone().applyMatrix4(m).applyMatrix4(spot),
        }))
      b.sticks(id, atoms, (a) => (a.name === 'main' ? HUE.stone : GROUP[id]), {
        ball: 0.78,
        rod: 0.48,
        whole: true,
      })
      points[id] = V(0, -3, 0).applyMatrix4(spot)
    }),
  )
  return { 'amino-acids-0': b.done(), points }
}

/** Collagen as three strings of beads, one bead for each amino acid, with every glycine in black. */
function rope(b: Bench, name: string, atoms: Residue[], odd: Residue[] = []) {
  const ca = atoms.filter((a) => a.name === 'CA')
  STRANDS3.forEach((tint, k) => {
    const mine = ca.filter((a) => a.chain === 'ABC'[k])
    b.cord(
      `${name} ${k}`,
      mine.map((a) => a.p),
      tint,
      0.8,
    ).balls(
      `${name} beads ${k}`,
      mine.filter((a) => a.res !== 'GLY' && !odd.includes(a)),
      tint,
      1.45,
    )
  })
  return b.balls(
    `${name} glycine`,
    ca.filter((a) => a.res === 'GLY'),
    HUE.ink,
    1.45,
  )
}

/** Looking down the rope at the amino acid with this number in each chain, with the two behind it. */
function slice(atoms: Residue[], number: number, to: THREE.Matrix4, grow: number) {
  const nth = (a: Residue) => ((a.i - 1) % 30) + 1,
    x = (chain: string, i: number) =>
      atoms.find((a) => a.chain === chain && a.name === 'CA' && nth(a) === i)!.p.x,
    step = x('A', number) > x('A', number - 1) ? -1 : 1,
    cut = atoms.filter((a) => [0, step, 2 * step].includes(nth(a) - number)),
    c = centre(cut.filter((a) => a.name === 'CA'))
  return moved(
    cut,
    to
      .clone()
      .multiply(new THREE.Matrix4().makeScale(grow, grow, grow))
      .multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2 + 0.2))
      .multiply(shift(-c.x, -c.y, -c.z)),
  )
}

/** 1KX5 by charge: the phosphates of the DNA are negative, and the histones carry many
 * positive amino acids, above all on their loose tails. */
export function histoneCharge() {
  const raw = readPDB('1KX5')
      .filter((a) => a.res !== 'MN' && a.res !== 'CL' && a.el !== 'H')
      .map((a): Residue => ({ ...a, het: false })),
    dna = raw.filter((a) => 'IJ'.includes(a.chain)),
    m = frame(dna, { turn: [0, 0, 0] }),
    D = moved(dna, m),
    H = moved(
      raw.filter((a) => !'IJ'.includes(a.chain)),
      m,
    ),
    tint = (a: Residue) =>
      ['LYS', 'ARG'].includes(a.res) ? HUE.navy : ['ASP', 'GLU'].includes(a.res) ? HUE.brick : HUE.ice,
    ends = H.filter((a) => a.name === 'CA'),
    count = (l: string[]) => ends.filter((a) => l.includes(a.res)).length,
    k16 = ['B', 'F'].map((c) => at(H, c, 16, 'NZ'))
  return {
    'histone-charge-0': new Bench()
      .strands('DNA', D, HUE.brick, { r: 2.3, rung: 0, letters: false })
      .skin('histones', H, tint, { h: 2, r: 2, reach: 3 })
      .done(),
    points: {
      k16a: k16[0],
      k16b: k16[1],
      plus: V(count(['LYS', 'ARG'])),
      minus: V(count(['ASP', 'GLU'])),
      all: V(ends.length, D.filter((a) => a.name === 'P').length),
      tail: at(H, 'A', 10),
      tail2: at(H, 'E', 10),
      tail3: at(H, 'D', 10),
      tail4: at(H, 'H', 10),
    } as Points,
  }
}

export { at, named, of, opened, polymer, seen, spine }
