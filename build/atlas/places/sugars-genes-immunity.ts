// Sugars, dyes, immune cells and genes, laid side by side. Units: ångströms.
// `points` are spots worth a note: `npm run bake -- <name>` prints where they ended up.
import { HUE } from '../../../src/atlas/palette'
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { V, centre, readSDF } from '../molecules'
import { Bench, frame, moved, readEntry, type Residue } from '../molecule'
import { Pack, type Item } from '../pack'

type Points = Record<string, Vector3>
type Rod = [Vector3, Vector3]
const named = (atoms: Residue[], ...res: string[]) => atoms.filter((a) => res.includes(a.res)),
  polymer = (atoms: Residue[]) => atoms.filter((a) => !a.het),
  shift = (x: number, y = 0, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z),
  spin = (z: number) => new THREE.Matrix4().makeRotationZ(z),
  tilt = (x: number, y: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, 0, 'XYZ')),
  mix = (a: Vector3, b: Vector3, t: number) => a.clone().lerp(b, t),
  soft = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
const TINT: Record<string, string> = { C: HUE.slate, N: HUE.navy, O: HUE.brick, H: HUE.stone },
  SIZE: Record<string, number> = { C: 0.46, N: 0.46, O: 0.46, H: 0.31 }

/** Two amino acids join and a water leaves. Alanine 46 and glycine 47 of ubiquitin, 1UBQ, so the
 * finished bond is a measured one. */
export function peptide() {
  const all = polymer(readEntry('1UBQ').atoms),
    a = (i: number, name: string) => all.find((x) => x.i === i && x.name === name)!.p,
    [c, n, o, ca1, ca2] = [a(46, 'C'), a(47, 'N'), a(46, 'O'), a(46, 'CA'), a(47, 'CA')],
    six = [c, n, o, ca1, ca2],
    along = n.clone().sub(c),
    front = o.clone().sub(c).cross(along),
    level = ca2.clone().sub(ca1),
    m = tilt(-0.38, 0.3).multiply(
      frame(
        six.map((p) => ({ p })),
        { c: mix(c, n, 0.5), front, up: front.clone().cross(level) },
      ),
    ),
    at = (i: number, name: string) => a(i, name).clone().applyMatrix4(m),
    P = {
      N1: at(46, 'N'),
      CA1: at(46, 'CA'),
      CB1: at(46, 'CB'),
      C: at(46, 'C'),
      O: at(46, 'O'),
      N: at(47, 'N'),
      CA2: at(47, 'CA'),
      C2: at(47, 'C'),
      O2: at(47, 'O'),
    },
    unit = (from: Vector3, to: Vector3) => to.clone().sub(from).normalize(),
    away = (p: Vector3, x: Vector3, y: Vector3, far: number) =>
      p.clone().addScaledVector(unit(p, x).add(unit(p, y)).normalize(), -far),
    // the hydrogen that stays on the nitrogen points away from its two neighbors
    H = away(P.N, P.C, P.CA2, 1.01),
    end = away(P.C2, P.CA2, P.O2, 1.25),
    x = unit(P.C, P.N),
    down = unit(P.O, P.C),
    out = x.clone().cross(down),
    spot = (dx: number, dy: number, dz: number) =>
      V().addScaledVector(x, dx).addScaledVector(down, dy).addScaledVector(out, dz),
    left = new Set(['N1', 'CA1', 'CB1', 'C', 'O']),
    // how far apart the two are, and where the parts of the water go
    steps: { t: number; gap: number; w: Vector3 }[] = [
      { t: 0, gap: 2.5, w: spot(-1.85, 0.1, 0) },
      { t: 0.12, gap: 2.5, w: spot(-1.85, 0.1, 0) },
      { t: 0.46, gap: 0.8, w: spot(-0.1, 1.1, 1.3) },
      { t: 0.62, gap: 0, w: spot(0.3, 2.2, 1.6) },
      { t: 0.86, gap: 0, w: spot(0.6, 4.1, 0.6) },
      { t: 1, gap: 0, w: spot(0.6, 4.1, 0.6) },
    ],
    times = steps.map((s) => s.t),
    names = [...Object.keys(P), 'H', 'end'] as const,
    home: Record<string, Vector3> = { ...P, H, end },
    where = (name: string, gap: number) => home[name].clone().addScaledVector(x, left.has(name) ? -gap : gap),
    // the water: its oxygen and one hydrogen come from the acid, the other from the nitrogen
    water = steps.map(({ t, gap, w }) => {
      const joined = t >= 0.46,
        h1 = w.clone().add(joined ? spot(-0.76, 0.58, 0) : spot(0.35, 0.9, 0)),
        free = where('N', gap).add(
          unit(P.N, H)
            .multiplyScalar(-0.35)
            .add(spot(-0.75, 0, 0.55)),
        ),
        h2 = joined ? w.clone().add(spot(0.76, 0.58, 0)) : free
      return { w, h1, h2 }
    }),
    bonds = [
      ['N1', 'CA1'],
      ['CA1', 'CB1'],
      ['CA1', 'C'],
      ['C', 'O'],
      ['N', 'CA2'],
      ['CA2', 'C2'],
      ['C2', 'O2'],
      ['C2', 'end'],
      ['N', 'H'],
    ],
    el = (name: string) => (name === 'end' ? 'O' : name[0]),
    pack = new Pack(),
    look = { times, spec: 0.3 }
  pack
    .balls(
      'amino acids',
      steps.map((s) => names.map((k): Item => ({ p: where(k, s.gap), s: SIZE[el(k)] }))),
      names.map((k) => TINT[el(k)]),
      look,
    )
    .sticks(
      'bonds',
      steps.map((s) => bonds.map(([p, q]): Rod => [where(p, s.gap), where(q, s.gap)])),
      0.17,
      bonds.map(([p, q]): [string, string] => [TINT[el(p)], TINT[el(q)]]),
      look,
    )
    .balls(
      'water',
      water.map(({ w, h1, h2 }) => [
        { p: w, s: SIZE.O },
        { p: h1, s: SIZE.H },
        { p: h2, s: SIZE.H },
      ]),
      [HUE.blue, HUE.stone, HUE.stone],
      look,
    )
    .sticks(
      'water bonds',
      water.map(({ w, h1, h2 }, k): Rod[] => [
        [w, h1],
        // before: held by the nitrogen; after: by the oxygen
        [k > 1 ? w : where('N', steps[k].gap), h2],
        [w, k < 2 ? where('C', steps[k].gap) : w],
      ]),
      0.15,
      HUE.stone,
      look,
    )
    .sticks(
      'peptide bond',
      steps.map(({ gap }, k): Rod[] => {
        const p = where('C', gap)
        return [[p, k > 2 ? where('N', gap) : p]]
      }),
      0.27,
      HUE.ink,
      look,
    )
  // the sheet that holds six atoms, once they are joined
  const card = new THREE.BoxGeometry(5.7, 3.9, 0.02),
    face = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, down, out)),
    // the bond runs at a slant between the two outer carbons, so the card follows them
    slant = unit(P.CA1, P.CA2),
    turned = new THREE.Quaternion().setFromUnitVectors(x, slant).multiply(face),
    mid = centre([P.CA1, P.CA2, P.O, H].map((p) => ({ p })))
  pack.swarm(
    'plane',
    card,
    steps.map(({ t }) => [{ p: mid, q: turned, s: t > 0.8 ? 1 : 0.001 }]),
    HUE.sky,
    { times, alpha: 0.42, alphaRim: 0.42, order: 6, spec: 0 },
  )
  const flat = out.clone(),
    off = [P.CA1, P.C, P.O, P.N, H, P.CA2].map((p) => Math.abs(p.clone().sub(mid).dot(flat)))
  return {
    'peptide-bond-0': pack,
    points: {
      ...P,
      H,
      mid,
      water: water.at(-1)!.w,
      acidStart: where('CA1', 2.5),
      amineStart: where('CA2', 2.5),
      waterStart: water[0].w,
      hStart: water[0].h2,
      length: V(P.C.distanceTo(P.N), P.CA1.distanceTo(P.CA2), Math.max(...off)),
    } as Points,
  }
}

/** Glucose closes its ring. Its measured ring shape (ligand BGC) is unrolled bond by bond, so
 * lengths and angles stay true all the way. */
export function ring() {
  const m = readSDF('BGC'),
    near = m.atoms.map((_, i) =>
      m.bonds.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])).filter((k) => m.atoms[k].el !== 'H'),
    ),
    is = (i: number, el: string) => m.atoms[i].el === el,
    c1 = near.findIndex((l, i) => is(i, 'C') && l.filter((k) => is(k, 'O')).length === 2),
    C = [c1]
  while (C.length < 6) C.push(near[C.at(-1)!].find((k) => is(k, 'C') && !C.includes(k))!)
  const closing = near[c1].find((k) => is(k, 'O') && near[k].length === 2)!,
    O = C.map((c, i) => near[c].find((k) => is(k, 'O') && (i ? k !== closing || i === 4 : k !== closing))!)
  const rest = m.atoms.map((a) => a.p.clone()),
    torsion = (p: Vector3[], a: number, b: number, c: number, d: number) => {
      const u = p[b].clone().sub(p[a]),
        v = p[c].clone().sub(p[b]),
        w = p[d].clone().sub(p[c]),
        n = u.clone().cross(v),
        k = v.clone().cross(w)
      return Math.atan2(n.clone().cross(k).dot(v.normalize()), n.dot(k))
    },
    [t23, t34] = [torsion(rest, C[0], C[1], C[2], C[3]), torsion(rest, C[1], C[2], C[3], C[4])],
    // seen from the front and a little from above
    ringAtoms = [...C.slice(0, 5), closing].map((i) => ({ p: rest[i] })),
    normal = V()
  ringAtoms.forEach(({ p }, i) =>
    normal.add(
      p
        .clone()
        .sub(centre(ringAtoms))
        .cross(ringAtoms[(i + 1) % 6].p.clone().sub(rest[C[0]]).add(rest[C[0]]).sub(centre(ringAtoms))),
    ),
  )
  const F = tilt(-0.5, 0.1).multiply(
      frame(ringAtoms, { front: normal, up: mix(rest[C[4]], rest[closing], 0.5).sub(centre(ringAtoms)) }),
    ),
    build = (f: number) => {
      const p = rest.map((x) => x.clone()),
        turn = (a: number, b: number, move: number[], angle: number) => {
          const q = new THREE.Quaternion().setFromAxisAngle(p[b].clone().sub(p[a]).normalize(), angle),
            from = p[a].clone()
          for (const i of move) p[i].sub(from).applyQuaternion(q).add(from)
        }
      // open: both turns of the chain go to 180 degrees, the stretched zigzag
      turn(C[1], C[2], [C[0], O[0], O[1]], -f * (Math.sign(t23) * Math.PI - t23))
      turn(C[2], C[3], [C[4], C[5], O[3], O[4], O[5]], f * (Math.sign(t34) * Math.PI - t34))
      // the end of the open chain is flat: its oxygen swings into the plane, on a shorter double bond
      const back = p[C[0]].clone().sub(p[C[1]]).normalize(),
        side = p[O[0]].clone().sub(p[C[0]]),
        flat = side.clone().addScaledVector(back, -side.dot(back)).normalize(),
        goal = p[C[0]]
          .clone()
          .addScaledVector(back, 1.21 * Math.cos(Math.PI / 3))
          .addScaledVector(flat, 1.21 * Math.sin(Math.PI / 3))
      p[O[0]].lerp(goal, soft(0, 0.3, f))
      // the camera stays with the middle of the molecule
      const mid = centre([...C, ...O].map((i) => ({ p: p[i] })))
      return p.map((x) => x.sub(mid).applyMatrix4(new THREE.Matrix4().extractRotation(F)))
    },
    N = 26,
    times = Array.from({ length: N }, (_, k) => k / (N - 1)),
    shapes = times.map((t) => build(1 - soft(0.1, 0.8, t))),
    atoms = [...C, ...O],
    bonds = [...C.slice(1).map((c, i) => [C[i], c]), ...O.map((o, i) => [C[i], o])],
    tint = (i: number) =>
      i === c1 ? HUE.ink : i === closing ? HUE.amber : is(i, 'O') ? HUE.brick : HUE.slate,
    look = { times, spec: 0.3, spread: -1 }
  return {
    'sugar-ring-0': new Pack()
      .balls(
        'glucose',
        shapes.map((p) => atoms.map((i): Item => ({ p: p[i], s: i === c1 || i === closing ? 0.56 : 0.44 }))),
        atoms.map(tint),
        look,
      )
      .sticks(
        'bonds',
        shapes.map((p) => bonds.map(([a, b]): Rod => [p[a], p[b]])),
        0.17,
        bonds.map(([a, b]): [string, string] => [tint(a), tint(b)]),
        look,
      )
      .sticks(
        'second bond',
        shapes.map((p, k): Rod[] => {
          const open = 1 - soft(0.45, 0.8, times[k]),
            d = p[O[0]].clone().sub(p[c1]).normalize().cross(p[C[1]].clone().sub(p[c1])).normalize(),
            by = d.cross(p[O[0]].clone().sub(p[c1]).normalize()).multiplyScalar(0.36 * open)
          return [[p[c1].clone().add(by), p[O[0]].clone().add(by)]]
        }),
        0.1,
        HUE.brick,
        look,
      )
      .sticks(
        'closing bond',
        shapes.map((p, k): Rod[] => [[p[closing], mix(p[closing], p[c1], soft(0.78, 0.92, times[k]))]]),
        0.24,
        HUE.amber,
        look,
      ),
    points: {
      c1open: shapes[0][c1],
      c1: shapes.at(-1)![c1],
      o5open: shapes[0][closing],
      o5: shapes.at(-1)![closing],
      o1open: shapes[0][O[0]],
      c6: shapes.at(-1)![C[5]],
      c6open: shapes[0][C[5]],
      gap: V(...[0, N >> 1, N - 1].map((k) => shapes[k][c1].distanceTo(shapes[k][closing]))),
    } as Points,
  }
}

/** Seven linked glucose units twice: a stretch of cellulose from 4HG6 above, a coil of the
 * chain that starch is made of, 1C58, below. Same scale. */
const STRAIGHT = 8
export function polymers() {
  const UNITS = 7,
    chain = (id: string, c: string, from: number) =>
      readEntry(id).atoms.filter(
        (a) => ['GLC', 'BGC'].includes(a.res) && a.chain === c && a.i >= from && a.i < from + UNITS,
      ),
    straight = chain('4HG6', 'C', STRAIGHT),
    coil = chain('1C58', 'A', 1),
    c4 = (l: Residue[], i: number) => l.find((a) => a.i === i && a.name === 'C4')!.p,
    axis = [1].reduce(
      (s, i) =>
        s.add(
          c4(coil, i + 6)
            .clone()
            .sub(c4(coil, i)),
        ),
      V(),
    ),
    // the rings of cellulose lie in one ribbon: look at its broad side
    long = c4(straight, STRAIGHT + 6)
      .clone()
      .sub(c4(straight, STRAIGHT)),
    broad = [1, 2, 3, 4, 5]
      .map((k) => k + STRAIGHT)
      .reduce((s, i) => {
        const r = straight.filter((a) => a.i === i && /^(C[1-5]|O5)$/.test(a.name)),
          n = r[0].p.clone().sub(r[2].p).cross(r[1].p.clone().sub(r[4].p)).normalize()
        return s.addScaledVector(n, n.dot(s) < 0 ? -1 : 1)
      }, V()),
    top = moved(
      straight,
      shift(0, 8.6)
        .multiply(spin(-Math.PI / 2))
        .multiply(frame(straight, { up: long, front: broad })),
    ),
    low = moved(
      coil,
      shift(0, -6.2)
        .multiply(tilt(-0.5, 0.25))
        .multiply(frame(coil, { front: axis })),
    ),
    // the oxygen that holds two units together
    link = (l: Residue[]) => (a: Residue) =>
      a.el === 'O' &&
      l.filter((b) => b.el === 'C' && b.p.distanceTo(a.p) < 1.65).length === 2 &&
      a.name !== 'O5',
    paint = (l: Residue[], one: string, two: string) => {
      const joins = new Set(l.filter(link(l)))
      return (a: Residue) => (joins.has(a) ? HUE.ink : a.i % 2 ? one : two)
    },
    holds = top
      .filter((a) => a.name === 'O3')
      .flatMap((a) =>
        top
          .filter((b) => b.name === 'O5' && b.i !== a.i && b.p.distanceTo(a.p) < 3.3)
          .map((b): Rod => [a.p, b.p]),
      )
  const ends = Array.from({ length: 10 }, (_, k) => {
    const all = readEntry('4HG6').atoms.filter((a) => a.chain === 'C' && a.name === 'C4')
    return all.find((a) => a.i === k + 1)!.p.distanceTo(all.find((a) => a.i === k + 7)!.p)
  })
  return {
    'glucose-chains-0': new Bench()
      .sticks('cellulose', top, paint(top, HUE.leaf, HUE.mint), { ball: 0.6, rod: 0.36, whole: true })
      .dashes('hydrogen bonds', holds, HUE.ink, 0.12, 0.55)
      .sticks('coil', low, paint(low, HUE.amber, HUE.honey), { ball: 0.62, rod: 0.36, whole: true })
      .done(),
    points: {
      ends: V(ends.indexOf(Math.max(...ends)) + 1, Math.max(...ends)),
      top: centre(top),
      low: centre(low),
      linkTop: top.filter(link(top))[3].p,
      linkLow: low.filter(link(low))[2].p,
      flips: V(
        ...[1, 2, 3].map((k) => {
          const l = top.filter((a) => a.i === STRAIGHT + k),
            six = l.find((a) => a.name === 'C6')!.p
          return six.y - centre(l.filter((a) => /^C[1-5]$/.test(a.name))).y
        }),
      ),
      wide: V(
        Math.max(...top.map((a) => a.p.x)) - Math.min(...top.map((a) => a.p.x)),
        Math.max(...low.map((a) => a.p.x)) - Math.min(...low.map((a) => a.p.x)),
        holds.length,
      ),
    } as Points,
  }
}

/** The sugar tips that decide the blood group: O from 2J1V, A from 5TJK, B from 5TJN, each laid
 * on the galactose they share. */
export function blood() {
  const CORE = ['C1', 'C2', 'C3', 'C4', 'C5', 'O5'],
    b = new Bench(),
    points: Points = {}
  const load = (id: string, chain: string) =>
      readEntry(id).atoms.filter(
        (a) => a.chain === chain && ['A2G', 'GLA', 'FUC', 'GAL', 'HSH'].includes(a.res),
      ),
    sets = [
      { name: 'O', atoms: load('2J1V', 'C'), core: 'GAL', x: -14.5 },
      { name: 'A', atoms: load('5TJK', 'B'), core: 'HSH', x: -1.6 },
      { name: 'B', atoms: load('5TJN', 'B'), core: 'HSH', x: 11.6 },
    ]
  for (const { name, atoms, core, x } of sets) {
    const fuc = named(atoms, 'FUC'),
      extra = named(atoms, 'A2G', 'GLA'),
      // the galactose of the A and B entries has a tail that is no part of the blood group
      all = atoms.filter((a) => a.res === core),
      ringC = all.filter((a) => CORE.includes(a.name)),
      by1 = (l: Residue[]) => all.filter((a) => l.some((b) => b.p.distanceTo(a.p) < 1.65)),
      gal = [...new Set([...by1(ringC), ...by1(all.filter((a) => a.name === 'C6'))])],
      r = centre(ringC),
      by = (n: string) => ringC.find((a) => a.name === n)!.p,
      normal = by('C1').clone().sub(r).cross(by('C3').clone().sub(r)),
      m = shift(x, -0.6)
        .multiply(tilt(0.1, 0.3))
        .multiply(
          frame(gal, {
            c: r,
            front: normal,
            up: by('C3').clone().sub(by('C1')).add(by('C4').clone().sub(r).multiplyScalar(0.4)),
          }),
        ),
      G = moved(gal, m),
      F = moved(fuc, m),
      E = moved(extra, m),
      acetyl = (a: Residue) => ['N2', 'C7', 'C8', 'O7'].includes(a.name)
    b.sticks(
      name + ' all',
      [...G, ...F, ...E].map((a) => ({ ...a, chain: name })),
      (a) =>
        a.res === 'FUC'
          ? HUE.brick
          : a.res === 'A2G'
            ? acetyl(a)
              ? HUE.ink
              : HUE.blue
            : a.res === 'GLA'
              ? HUE.leaf
              : HUE.honey,
      { ball: 0.6, rod: 0.36, whole: true },
    )
    Object.assign(points, { [name + ' gal']: centre(G), [name + ' fuc']: centre(F) })
    if (E.length) points[name + ' extra'] = centre(E)
    if (name === 'A') points.acetyl = centre(E.filter(acetyl))
    points[name + ' counts'] = V(G.length, F.length, E.length)
    points[name + ' low'] = [...G, ...F, ...E].reduce((s, a) => (a.p.y < s.y ? a.p : s), V(0, 99))
  }
  return { 'blood-groups-0': b.done(), points }
}

/** The direction from which these groups are little hidden and stand well apart from each other. */
export function apart(protein: Residue[], groups: Residue[][]) {
  const ca = protein.filter((a) => a.name === 'CA').map((a) => a.p),
    mids = groups.map(centre)
  let best = V(0, 0, 1),
    most = -Infinity
  for (let k = 0; k < 900; k++) {
    const y = 1 - (2 * k + 1) / 900,
      r = Math.sqrt(1 - y * y),
      d = V(r * Math.cos(k * 2.39996), y, r * Math.sin(k * 2.39996)),
      off = (a: Vector3, b: Vector3) => a.clone().sub(b).cross(d).length()
    let score = 0
    mids.forEach((a, i) => {
      mids.slice(i + 1).forEach((b) => (score += Math.min(6, off(a, b)) * 1.2))
      for (const q of ca) if (q.clone().sub(a).dot(d) > 1) score -= Math.exp(-(off(q, a) ** 2) / 12)
    })
    if (score > most) [best, most] = [d, score]
  }
  return best
}

/** 1KW0: phenylalanine hydroxylase with a stand-in for phenylalanine next to its iron. */
export function hydroxylase() {
  const e = readEntry('1KW0'),
    protein = polymer(e.atoms),
    fake = named(e.atoms, 'TIH'),
    iron = named(e.atoms, 'FE2'),
    helper = named(e.atoms, 'H4B'),
    m = frame(protein, { front: apart(protein, [fake, iron, helper]) }),
    atoms = moved(protein, m),
    [F, I, H] = [fake, iron, helper].map((l) => moved(l, m)),
    seat = centre([...F, ...I]),
    clear = (a: Residue) => a.p.z > seat.z + 3 && Math.hypot(a.p.x - seat.x, a.p.y - seat.y) < 11,
    arg = atoms.filter((a) => a.i === 408),
    b = new Bench().cast(F).ribbons(
      'enzyme',
      e,
      atoms.filter((a) => !clear(a)),
      HUE.lilac,
      { fine: 6 },
    )
  if (atoms.filter((a) => clear(a) && a.name === 'CA').length > 4)
    b.ribbons('front', e, atoms.filter(clear), HUE.lilac, {
      fine: 5,
      look: { alpha: 0.2, alphaRim: 0.5, alphaPow: 1.3, order: 4, spec: 0.1 },
    })
  return {
    'hydroxylase-0': b
      .sticks('stand-in', F, HUE.amber, { ball: 1, rod: 0.6, whole: true })
      .sticks('helper', H, HUE.leaf, { ball: 0.7, rod: 0.42, whole: true })
      .balls('iron', I, HUE.brick, 1.6)
      .sticks('arginine 408', arg, HUE.ink, { ball: 1.05, rod: 0.6, whole: true })
      .done(),
    points: {
      seat: centre(F),
      iron: centre(I),
      helper: centre(H),
      arg: centre(arg),
      far: V(
        Math.min(...F.map((a) => a.p.distanceTo(I[0].p))),
        centre(arg).distanceTo(I[0].p),
        Math.min(...arg.flatMap((a) => F.map((x) => x.p.distanceTo(a.p)))),
      ),
      box: V(...(['x', 'y', 'z'] as const).map((k) => Math.max(...atoms.map((a) => Math.abs(a.p[k]))))),
    } as Points,
  }
}

/** DAPI in the groove of DNA, 1D30, next to flat rings pushed between its steps, 3FT6. */
export function dyes() {
  const b = new Bench(),
    points: Points = {}
  for (const { id, dye, x, color, name } of [
    { id: '1D30', dye: ['DAP'], x: -20, color: HUE.blue, name: 'groove' },
    { id: '3FT6', dye: ['PRL'], x: 14, color: HUE.amber, name: 'between' },
  ]) {
    const all = readEntry(id).atoms,
      dna = all.filter((a) => /^D[ACGT]$/.test(a.res)),
      glow = named(all, ...dye),
      sugars = dna.filter((a) => a.name === "C1'"),
      n = Math.max(...sugars.filter((a) => a.chain === 'A').map((a) => a.i)),
      // the middles of the base pairs, from one end to the other
      steps = sugars
        .filter((a) => a.chain === 'A')
        .map((a) => {
          const pair = sugars.filter((q) => q.chain === 'B').sort((p, q) => p.i - q.i)
          return mix(a.p, pair[pair.length - 1 - (a.i - 1)]?.p ?? a.p, 0.5)
        }),
      up = steps.at(-1)!.clone().sub(steps[0]),
      mid = centre(steps.map((p) => ({ p }))),
      side = centre(glow).sub(mid),
      front = side.addScaledVector(up, -side.dot(up) / up.lengthSq()),
      m = shift(x).multiply(
        name === 'groove'
          ? tilt(0, -0.45).multiply(frame(dna, { up, front }))
          : frame(dna, { up, front: sugars[2].p.clone().sub(mid).cross(up) }),
      ),
      D = moved(dna, m),
      G = moved(glow, m)
    b.strands(name + ' DNA', D, HUE.stone, { r: 1.15, rung: 0.8, letters: false }).sticks(
      name + ' dye',
      G,
      color,
      { ball: 0.95, rod: 0.8, whole: true },
    )
    points[name] = centre(G)
    points[name + ' top'] = V(x, Math.max(...D.map((a) => a.p.y)), Math.min(...D.map((a) => a.p.y)))
    points[name + ' rises'] = V(...steps.slice(1, 4).map((p, i) => p.distanceTo(steps[i])))
    points[name + ' rises2'] = V(...steps.slice(4).map((p, i) => p.distanceTo(steps[i + 3])), n)
    const one = G.filter((a) => a.i === G[0].i && a.chain === G[0].chain)
    points[name + ' one'] = centre(one)
  }
  return { 'dna-dyes-0': b.done(), points }
}

/** The two grips: CD4 on a class II molecule, 3T0E, and CD8 on a class I molecule, 1AKJ. */
export function helpers() {
  const b = new Bench(),
    points: Points = {}
  for (const { id, mhc, pep, grip, x, color, name, body } of [
    {
      id: '3T0E',
      mhc: 'AB',
      pep: '',
      grip: 'E',
      x: -48,
      color: HUE.blue,
      name: 'CD4',
      body: [HUE.sand, HUE.peach],
    },
    {
      id: '1AKJ',
      mhc: 'AB',
      pep: 'C',
      grip: 'DE',
      x: 50,
      color: HUE.brick,
      name: 'CD8',
      body: [HUE.sand, HUE.stone],
    },
  ]) {
    const e = readEntry(id),
      all = polymer(e.atoms),
      of = (c: string) => all.filter((a) => c.includes(a.chain)),
      // in 3T0E the peptide is the start of the second chain
      isPep = (a: Residue) => (pep ? pep.includes(a.chain) : a.chain === 'B' && a.i < 14),
      M = of(mhc).filter((a) => !isPep(a)),
      K = of(grip),
      // the two domains that hold the peptide stand on two that reach down to the membrane
      tray = (a: Residue) =>
        id === '1AKJ' ? a.chain === 'A' && a.i < 181 : a.i < (a.chain === 'A' ? 82 : 91),
      groove = centre(M.filter(tray)),
      base = centre(M.filter((a) => !tray(a))),
      up = groove.clone().sub(base),
      to = centre(K).sub(centre(M)),
      m = shift(x).multiply(frame([...M, ...K], { up, front: to.clone().cross(up) })),
      A = moved(M, m),
      G = moved(K, m),
      P = moved(all.filter(isPep), m)
    b.skin(name + ' MHC', A, (a) => (a.chain === 'A' ? body[0] : body[1]), { h: 2.3, r: 2.4 })
      .skin(name, G, color, { h: 2.3, r: 2.4 })
      .skin(name + ' peptide', P, HUE.ink, { h: 1.1, r: 2.1 })
    points[name] = centre(G)
    points[name + ' MHC'] = centre(A)
    points[name + ' peptide'] = centre(P)
    points[name + ' box'] = V(
      Math.max(...[...A, ...G].map((a) => a.p.x)),
      Math.max(...[...A, ...G].map((a) => a.p.y)),
      Math.min(...[...A, ...G].map((a) => a.p.y)),
    )
    points[name + ' left'] = V(Math.min(...[...A, ...G].map((a) => a.p.x)), P.length)
    const touch = G.filter((g) => A.some((a) => a.p.distanceToSquared(g.p) < 16))
    points[name + ' touch'] = centre(touch)
    const met = A.filter((a) => G.some((g) => a.p.distanceToSquared(g.p) < 16))
    points[name + ' met'] = V(
      met.filter((a) => a.chain === 'A').length,
      met.filter((a) => a.chain === 'B').length,
    )
  }
  return { 'helpers-0': b.done(), points }
}

/** Where the fly protein differs from the human one, as residues of 6PAX. Compared letter by
 * letter over 128 amino acids: UniProt P26367 from position 7, O18381 from position 59. */
export const CHANGED = [14, 78, 85, 105, 107, 129, 130]
/** 6PAX: the part of PAX6 that holds DNA. */
export function eyes() {
  const e = readEntry('6PAX'),
    protein = e.atoms.filter((a) => a.chain === 'A'),
    dna = e.atoms.filter((a) => 'BC'.includes(a.chain)),
    end = (i: number) => centre(dna.filter((a) => a.name === "C1'" && Math.abs(a.i - i) < 2)),
    along = end(1025).sub(end(1002)),
    out = centre(protein).sub(centre(dna)),
    m = tilt(0.1, 0.35).multiply(
      spin(-Math.PI / 2).multiply(
        frame([...protein, ...dna], { up: along, front: out.clone().cross(along).negate() }),
      ),
    ),
    P = moved(protein, m),
    D = moved(dna, m),
    other = P.filter((a) => CHANGED.includes(a.i)),
    ca = (i: number) => P.find((a) => a.i === i && a.name === 'CA')!.p
  return {
    'pax6-0': new Bench()
      .strands('DNA', D, HUE.stone, { r: 1.2, rung: 0.8, letters: false })
      .ribbons('protein', e, P, (a) => (CHANGED.includes(a.i) ? HUE.brick : HUE.leaf), { fine: 7 })
      .sticks('different', other, HUE.brick, { ball: 0.95, rod: 0.55, whole: true })
      .done(),
    points: {
      ...Object.fromEntries(CHANGED.map((i) => [`r${i}`, ca(i)])),
      dna: centre(D),
      protein: centre(P),
      left: centre(P.filter((a) => a.i < 60)),
      right: centre(P.filter((a) => a.i > 80)),
      // does any changed amino acid touch the DNA?
      near: V(
        ...[0, 1, 2].map((k) => {
          const l = CHANGED.map((i) =>
            Math.min(...P.filter((a) => a.i === i).flatMap((a) => D.map((d) => d.p.distanceTo(a.p)))),
          ).sort((a, b) => a - b)
          return l[k]
        }),
      ),
      box: V(
        ...(['x', 'y', 'z'] as const).map((k) => Math.max(...[...P, ...D].map((a) => Math.abs(a.p[k])))),
      ),
    } as Points,
  }
}

/** 1GAF: the arm of an antibody after training, with the nine amino acids that changed on the way
 * from its germline form, 1AJ7. */
export function matured() {
  const e = readEntry('1GAF'),
    late = polymer(e.atoms),
    early = polymer(readEntry('1AJ7').atoms),
    list = (l: Residue[], c: string) => l.filter((a) => a.chain === c && a.name === 'CA'),
    changed = new Set<string>()
  for (const c of 'LH') {
    // numbers differ between the entries, so compare by order in the chain
    const [x, y] = [list(late, c), list(early, c)]
    x.forEach((a, k) => a.res !== y[k]?.res && y[k] && changed.add(c + x.indexOf(a)))
  }
  const index = new Map<string, number>()
  for (const c of 'LH') list(late, c).forEach((a, k) => index.set(c + a.i + a.p.x.toFixed(2), k))
  const spots = [...changed].map((k) => list(late, k[0])[+k.slice(1)]),
    bait = named(e.atoms, 'NPE'),
    up = centre(bait).sub(centre(late)),
    tips = late.filter((a) => a.i < (a.chain === 'L' ? 108 : 114)),
    pair = centre(tips.filter((a) => a.chain === 'H')).sub(centre(tips.filter((a) => a.chain === 'L'))),
    m = frame(late, { up, front: pair.clone().cross(up) }),
    A = moved(late, m),
    B = moved(bait, m),
    mine = (s: Residue) => {
      const p = s.p.clone().applyMatrix4(m)
      const ca = A.find((a) => a.name === 'CA' && a.p.distanceTo(p) < 0.01)!,
        k = A.indexOf(ca)
      return A.filter(
        (a, i) => Math.abs(i - k) < 14 && a.chain === ca.chain && a.i === ca.i && a.res === ca.res,
      )
    },
    side = spots.map(mine),
    far = side.map((l) => Math.min(...l.flatMap((a) => B.map((b) => b.p.distanceTo(a.p)))))
  return {
    'matured-0': new Bench()
      .ribbons('antibody', e, A, (a) => (a.chain === 'L' ? HUE.peach : HUE.sky), { fine: 6 })
      .sticks('changes', side.flat(), HUE.plum, { ball: 1, rod: 0.55, whole: true })
      .sticks('target', B, HUE.ink, { ball: 1, rod: 0.6, whole: true })
      .done(),
    points: {
      target: centre(B),
      count: V(side.length, Math.min(...far), Math.max(...far)),
      ...Object.fromEntries(side.map((l, k) => [spots[k].chain + spots[k].i + spots[k].res, centre(l)])),
      box: V(
        Math.max(...A.map((a) => a.p.x)),
        Math.max(...A.map((a) => a.p.y)),
        Math.min(...A.map((a) => a.p.y)),
      ),
      light: centre(A.filter((a) => a.chain === 'L')),
      heavy: centre(A.filter((a) => a.chain === 'H')),
    } as Points,
  }
}
