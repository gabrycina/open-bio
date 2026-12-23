// Signals, membranes, nerves and bacteria. Measured structures come from the Protein Data Bank
// and are in ångströms. What is drawn by hand says so above its function.
import * as THREE from 'three'
import type { Vector3 } from 'three'
import { HUE } from '../../../src/atlas/palette'
import { noise, randomDir, rng } from '../../../src/engine/geometry'
import { Bench, frame, moved, readEntry, type Residue } from '../molecule'
import { V, centre, readSDF } from '../molecules'
import { Pack } from '../pack'
import { facing, fit } from './proteins'

const of = (atoms: Residue[], chains: string) => atoms.filter((a) => chains.includes(a.chain)),
  chain = (atoms: Residue[]) => atoms.filter((a) => !a.het || ['PTR', 'SEP', 'TPO', 'LYR'].includes(a.res)),
  named = (atoms: Residue[], ...res: string[]) => atoms.filter((a) => res.includes(a.res)),
  at = (atoms: Residue[], c: string, i: number, name = 'CA') =>
    atoms.find((a) => a.chain === c && a.i === i && a.name === name)!.p,
  spine = (atoms: Residue[]) => atoms.filter((a) => ['CA', 'C', 'N', 'CB'].includes(a.name)),
  shift = (x: number, y = 0, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z),
  spin = (x: number, y = 0, z = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z)),
  /** how far a drawing reaches, for choosing a camera */
  reach = (atoms: { p: Vector3 }[]) => {
    const b = new THREE.Box3().setFromPoints(atoms.map((a) => a.p))
    return { low: b.min, high: b.max }
  },
  GLASS = { alpha: 0.1, alphaRim: 0.5, alphaPow: 1.6, order: 4, spec: 0.1 }

/** The direction in which the helices of a membrane protein run, pointing towards `top`. */
function upright(
  spans: { type: string; chain: string; a: number; b: number }[],
  atoms: Residue[],
  top: Vector3,
) {
  const up = V(),
    out = top.clone().sub(centre(atoms))
  for (const s of spans.filter((s) => s.type === 'H' && s.b - s.a > 16)) {
    const [a, b] = [s.a, s.b].map(
      (i) => atoms.find((x) => x.chain === s.chain && x.i === i && x.name === 'CA')?.p,
    )
    if (!a || !b) continue
    const d = b.clone().sub(a).normalize()
    up.addScaledVector(d, d.dot(out) < 0 ? -1 : 1)
  }
  return up
}

/** A strip of membrane seen on its cut edge, drawn by hand: two rows of heads, tails between.
 * It leaves room for the proteins that stand in it. */
export function bilayer(
  pack: Pack,
  {
    x,
    z,
    y = 0,
    room = [] as { p: Vector3 }[],
    half = 18,
    gap = 9,
    near = 8.5,
  }: {
    x: [number, number]
    z: [number, number]
    y?: number
    room?: { p: Vector3 }[]
    half?: number
    gap?: number
    near?: number
  },
) {
  const r = rng(7),
    heads: { p: Vector3; s: number }[] = [],
    tails: [Vector3, Vector3][] = [],
    grid = new Set<string>(),
    key = (a: number, b: number, c: number) => [a, b, c].map((n) => Math.round(n / 3)).join()
  for (const { p } of room)
    if (Math.abs(p.y - y) < half)
      for (let a = -3; a <= 3; a++)
        for (let b = -3; b <= 3; b++)
          if (Math.hypot(a, b) * 3 < near) grid.add(key(p.x + a * 3, p.y, p.z + b * 3))
  const free = (p: Vector3) => ![-4, 0, 4].some((d) => grid.has(key(p.x, p.y + d, p.z)))
  let row = 0
  for (let w = z[1]; w >= z[0]; w -= gap * 0.87, row++)
    for (let u = x[0] + (row % 2) * gap * 0.5; u <= x[1]; u += gap)
      for (const side of [1, -1]) {
        const p = V(u + (r() - 0.5) * 2, y + side * (half + (r() - 0.5) * 2), w + (r() - 0.5) * 2)
        if (!free(p)) continue
        heads.push({ p, s: 4.1 })
        for (const k of [-1, 1]) {
          const from = p.clone().add(V(k * 1.7, -side * 3, 0)),
            to = V(p.x + k * 2.1 + (r() - 0.5) * 2, y + side * 0.7, p.z + (r() - 0.5) * 2)
          if (free(to)) tails.push([from, to])
        }
      }
  return pack
    .balls('membrane heads', heads, HUE.stone, { spec: 0.1 })
    .sticks('membrane tails', tails, 0.95, HUE.sand, { spec: 0.1 })
}

/** A small molecule from the PDB's dictionary without its hydrogens, as atoms of a chain. */
const small = (id: string, name = 'z'): Residue[] =>
  readSDF(id)
    .atoms.filter((a) => a.el !== 'H')
    .map((a, k) => ({
      name: a.el + k,
      res: id,
      chain: name,
      i: 1,
      el: a.el.toUpperCase(),
      het: true,
      p: a.p,
    }))

/** 1EJL: the address of a virus protein, seven amino acids long, in the groove of importin alpha. */
function address() {
  const e = readEntry('1EJL'),
    all = chain(e.atoms),
    label = of(all, 'A'),
    turned = moved(all, frame(all, { front: facing(of(all, 'I'), label), up: V(0.3, 1, 0.1) })),
    flat = moved(turned, frame(of(turned, 'I').map((a) => ({ p: V(a.p.x, a.p.y, 0) })))),
    groove = of(flat, 'I'),
    A = of(flat, 'A'),
    near = new Set(groove.filter((a) => A.some((q) => q.p.distanceTo(a.p) < 4)).map((a) => a.i)),
    acid = groove.filter((a) => /^O[DE]\d$/.test(a.name) && 'ASP GLU'.includes(a.res)),
    bridges = A.filter((a) => /^N[ZHE]/.test(a.name) && a.name !== 'N').map((a) => [
      a.i,
      Math.min(...acid.map((q) => q.p.distanceTo(a.p))),
    ])
  return {
    'address-0': new Bench()
      .cast(A.filter((a) => a.name === 'CA'))
      .skin('importin', groove, (a) => (near.has(a.i) ? HUE.mint : HUE.sea), { h: 1.35, r: 1.95 })
      .sticks('address', A, HUE.brick, { ball: 1.2, rod: 0.8, whole: true })
      .done(),
    points: {
      ...reach(flat),
      label: centre(A),
      first: at(A, 'A', 126),
      last: at(A, 'A', 132),
      near: near.size,
      bridges,
    },
  }
}

/** 1QLX and 7LNA: one protein, folded as usual and misfolded. The measured fibril has three
 * layers; the same step is repeated to make a longer stack. */
function prion() {
  const calm = readEntry('1QLX'),
    bad = readEntry('7LNA'),
    normal = chain(calm.atoms),
    three = chain(bad.atoms),
    ca = (c: string) => of(three, c).filter((a) => a.name === 'CA'),
    // from one layer to the next
    order = ['A', 'B', 'C'].sort((a, b) => centre(ca(a)).z - centre(ca(b)).z),
    step = fit(ca(order[0]), ca(order[1])),
    helix = (i: number) => (i >= 144 && i <= 154) || (i >= 173 && i <= 194) || (i >= 200 && i <= 228),
    tint = (a: Residue) => (helix(a.i) ? HUE.coral : HUE.ice),
    N = 8,
    layers: Residue[] = [],
    spans: typeof bad.spans = [],
    m = new THREE.Matrix4()
  for (let k = 0; k < N; k++) {
    const c = String.fromCharCode(97 + k)
    layers.push(...moved(of(three, order[0]), m).map((a) => ({ ...a, chain: c })))
    spans.push(...bad.spans.filter((s) => s.chain === order[0]).map((s) => ({ ...s, chain: c })))
    m.multiply(step)
  }
  const axis = centre(ca(order[2]))
      .sub(centre(ca(order[0])))
      .normalize(),
    stack = moved(
      layers,
      shift(24, 0, 0)
        .multiply(spin(0.62, 0, 0))
        .multiply(frame(layers, { up: axis, front: V(1, 0.2, 0) })),
    ),
    one = moved(normal, shift(-64, 0, 0).multiply(frame(normal))),
    share = (e: typeof calm, c: string, atoms: Residue[], type: string) =>
      new Set(
        atoms
          .filter((a) => a.chain === c && a.i >= 125 && a.i <= 228)
          .filter((a) => e.spans.some((s) => s.type === type && s.chain === c && a.i >= s.a && a.i <= s.b))
          .map((a) => a.i),
      ).size
  return {
    'prion-0': new Bench()
      .ribbons('normal', calm, one, tint, { fine: 6 })
      .ribbons('stack', { spans }, stack, tint, { fine: 4 })
      .done(),
    points: {
      one: reach(one),
      stack: reach(stack),
      gap: centre(ca(order[1])).distanceTo(centre(ca(order[0]))),
      normal: { helix: share(calm, 'A', normal, 'H'), sheet: share(calm, 'A', normal, 'E') },
      bad: { helix: share(bad, 'A', three, 'H'), sheet: share(bad, 'A', three, 'E') },
    },
  }
}

/** 1IR3 and 1G1H: the insulin receptor's kinase with three phosphates on its own loop, and the
 * phosphatase PTP1B holding a piece of the same loop. Same scale, phosphates enlarged alike. */
function phosphate() {
  const on = readEntry('1IR3'),
    off = readEntry('1G1H'),
    kin = chain(on.atoms),
    pho = chain(off.atoms),
    loop = (a: Residue) => a.i >= 1150 && a.i <= 1172,
    P = (atoms: Residue[]) =>
      atoms.filter((a) => a.res === 'PTR' && ['P', 'O1P', 'O2P', 'O3P'].includes(a.name)),
    side = (atoms: Residue[]) =>
      atoms.filter((a) => a.res === 'PTR' && !['N', 'C', 'O', 'P', 'O1P', 'O2P', 'O3P'].includes(a.name)),
    A = of(kin, 'A'),
    left = moved(
      [...kin, ...named(on.atoms, 'ANP')],
      shift(-29).multiply(
        frame(A, { up: centre(A.filter((a) => a.i < 1080)).sub(centre(A)), front: facing(A, P(A)) }),
      ),
    ),
    T = of(pho, 'A'),
    R = of(pho, 'B'),
    right = moved(pho, shift(27, 2).multiply(frame(T, { front: facing(T, P(R)), up: V(0, 1, 0.2) }))),
    l = of(left, 'A').filter((a) => a.res !== 'ANP'),
    held = of(right, 'B')
  return {
    'phosphate-0': new Bench()
      .ribbons('kinase', on, l, (a) => (loop(a) ? HUE.plum : HUE.amber), { fine: 6 })
      .skin('kinase skin', spine(l), HUE.amber, { h: 1.9, r: 2.3, look: GLASS })
      .sticks('ATP', named(left, 'ANP'), HUE.navy, { ball: 0.7, rod: 0.4 })
      .sticks('tyrosines', side(l), HUE.plum, { ball: 0.6, rod: 0.45, whole: true })
      .balls('phosphates on', P(l), HUE.brick, 1.5)
      .ribbons('phosphatase', off, of(right, 'A'), HUE.sea, { fine: 6 })
      .skin('phosphatase skin', spine(of(right, 'A')), HUE.sea, { h: 1.9, r: 2.3, look: GLASS })
      .sticks(
        'piece of the loop',
        held.filter((a) => !P(held).includes(a)),
        HUE.plum,
        { ball: 0.6, rod: 0.45, whole: true },
      )
      .balls('phosphates off', P(held), HUE.brick, 1.5)
      .done(),
    points: {
      l: reach(l),
      r: reach(right),
      p: Object.fromEntries(
        [...l, ...held].filter((a) => a.name === 'P' && a.res === 'PTR').map((a) => [a.chain + a.i, a.p]),
      ),
      atp: centre(named(left, 'ANP')),
      cys: Math.min(...P(held).map((p) => p.p.distanceTo(at(right, 'A', 215, 'CB')))),
      site: T.filter((a) => a.i === 215).map((a) => a.res)[0],
      close: [1162, 1163].map((i) =>
        Math.min(
          ...P(held)
            .filter((p) => p.i === i)
            .map((p) => p.p.distanceTo(at(right, 'A', 215, 'CB'))),
        ),
      ),
    },
  }
}

/** 6EID: channelrhodopsin 2, with retinal inside. The front of the skin is left away. */
function lightGate() {
  const e = readEntry('6EID'),
    all = chain(e.atoms).filter((a) => a.chain === 'A'),
    lens = named(all, 'LYR').filter((a) => !['N', 'CA', 'C', 'O', 'CB', 'CG', 'CD'].includes(a.name)),
    up = upright(
      e.spans.filter((s) => s.chain === 'A'),
      all,
      centre(all.filter((a) => a.i < 60)),
    ),
    m = frame(all, { up, front: facing(all, lens, up) }),
    atoms = moved(all, m),
    ret = moved(lens, m),
    pack = new Bench()
      .cast(ret)
      .ribbons('channel', e, atoms, HUE.coral, { fine: 6 })
      .skin('skin', spine(atoms), HUE.coral, { h: 1.7, r: 2.3, look: GLASS })
      .sticks('retinal', ret, HUE.honey, { ball: 1.15, rod: 0.8, whole: true })
      .done()
  return {
    'light-gate-0': bilayer(pack, { x: [-62, 62], z: [-20, -2], room: atoms }),
    points: {
      ...reach(atoms),
      ret: centre(ret),
      n: at(atoms, 'A', 40),
      names: lens.map((a) => a.name).join(' '),
    },
  }
}

/** A soft shape that travels as one piece: it is drawn around its own centre. */
function solid(
  atoms: Residue[],
  color: string | ((a: Residue) => string),
  { h = 1.7, r = 2.2, reach = 5 } = {},
) {
  const c = centre(atoms),
    own = moved(atoms, shift(-c.x, -c.y, -c.z))
  return { c, g: new Bench().skin('solid', own, color, { h, r, reach }).shape() }
}
/** Even moments from 0 to 1. Close together, so that easing between them cannot be seen. */
const moments = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n),
  ease = (a: number, b: number, t: number) => {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
    return x * x * (3 - 2 * x)
  },
  /** where something is at time t, on a smooth way through the points, between a and b */
  along = (points: Vector3[], a: number, b: number) => {
    const c = new THREE.CatmullRomCurve3(points, false, 'centripetal')
    return (t: number) => c.getPointAt(ease(a, b, t))
  }

/** Two ribbons of one chain can have their long edges the wrong way round against each other, and
 * would then turn inside out on the way from one to the other. This slides the points of the
 * second around its own rim until each lies where it lies on the first. Its form stays the same. */
function matched(a: THREE.BufferGeometry, b: THREE.BufferGeometry) {
  const seg = process.env.HD ? 20 : 8, // as many points around as `ribbons` in molecule.ts draws
    S = seg + 1,
    read = (g: THREE.BufferGeometry, name: string) =>
      Array.from({ length: g.attributes[name].count }, (_, i) =>
        V().fromBufferAttribute(g.attributes[name] as THREE.BufferAttribute, i),
      ),
    [pa, pb, nb] = [read(a, 'position'), read(b, 'position'), read(b, 'normal')],
    R = pa.length / S,
    mids = (p: Vector3[]) =>
      Array.from({ length: R }, (_, q) =>
        p
          .slice(q * S, q * S + seg)
          .reduce((s, v) => s.add(v), V())
          .divideScalar(seg),
      ),
    [ca, cb] = [mids(pa), mids(pb)],
    runs: [number, number][] = []
  for (let q = 0, from = 0; q < R; q++)
    if (q === R - 1 || ca[q].distanceTo(ca[q + 1]) > 3) (runs.push([from, q]), (from = q + 1))
  const turn = new Float32Array(R)
  for (const [lo, hi] of runs) {
    // the way the broad side points, told in the terms of the chain around it
    const local = (p: Vector3[], c: Vector3[], q: number) => {
        const [u, w] = [c[Math.max(lo, q - 5)], c[Math.min(hi, q + 5)]],
          t = w.clone().sub(u).normalize(),
          d = u.clone().add(w).addScaledVector(c[q], -2),
          e = d.addScaledVector(t, -d.dot(t)).normalize(),
          x = p[q * S].clone().sub(c[q]).normalize()
        return V(x.dot(t), x.dot(e), x.dot(t.clone().cross(e)))
      },
      cost: [number, number][] = [],
      from: [number, number][] = []
    for (let q = lo; q <= hi; q++) {
      const same = local(pa, ca, q).dot(local(pb, cb, q)),
        last = cost.at(-1) ?? [0, 0],
        SWITCH = 6,
        pick = (k: 0 | 1) => (last[k] <= last[1 - k] + SWITCH ? k : 1 - k)
      from.push([pick(0), pick(1)])
      cost.push([Math.min(last[0], last[1] + SWITCH) - same, Math.min(last[1], last[0] + SWITCH) + same])
    }
    let k = cost.at(-1)![0] <= cost.at(-1)![1] ? 0 : 1
    for (let q = hi; q >= lo; q--) {
      turn[q] = k
      k = from[q - lo][k]
    }
    // never at once: the points slide round over a few steps
    const hard = turn.slice(lo, hi + 1)
    for (let q = lo; q <= hi; q++) {
      let sum = 0
      for (let d = -4; d <= 4; d++) sum += hard[Math.min(hi - lo, Math.max(0, q - lo + d))]
      turn[q] = sum / 9
    }
  }
  const out = b.clone(),
    P = out.attributes.position as THREE.BufferAttribute,
    N = out.attributes.normal as THREE.BufferAttribute
  for (let q = 0; q < R; q++)
    for (let j = 0; j < S; j++) {
      const x = (j % seg) + (turn[q] * seg) / 2,
        i = Math.floor(x),
        [u, w] = [q * S + (i % seg), q * S + ((i + 1) % seg)],
        p = pb[u].clone().lerp(pb[w], x - i),
        n = nb[u]
          .clone()
          .lerp(nb[w], x - i)
          .normalize()
      P.setXYZ(q * S + j, p.x, p.y, p.z)
      N.setXYZ(q * S + j, n.x, n.y, n.z)
    }
  return out
}

/** 6R3Q: adenylate cyclase 9 with the alpha part of the G protein. Both shapes are measured.
 * How they meet, and how ATP and cyclic AMP travel, is drawn. */
function cyclase() {
  const e = readEntry('6R3Q'),
    all = chain(e.atoms),
    A = of(all, 'A'),
    B = of(all, 'B').filter((a) => a.res !== 'GSP'),
    up = upright(
      e.spans.filter((s) => s.chain === 'A'),
      A,
      centre(A).add(centre(A).sub(centre(B))),
    ),
    side = centre(B).sub(centre(A)),
    front = up.clone().cross(side).negate(),
    m = frame(A, { up, front }),
    pump = moved(A, m),
    g = moved(B, m),
    alpha = solid(spine(g), HUE.amber),
    T = moments(40),
    r = rng(5),
    bounds = reach(pump),
    // the two working halves hang below the membrane
    site = centre(pump.filter((a) => a.p.y < bounds.low.y + 48)),
    mouth = V(site.x, site.y - 6, site.z),
    out = Array.from({ length: 9 }, (_, i) => {
      const a = -2.75 + ((i * 0.618) % 1) * 2.35,
        far = 58 + 34 * r()
      return V(site.x + Math.cos(a) * far * 1.25, site.y + Math.sin(a) * far * 0.62, 30 + 10 * r())
    }),
    atp = small('ATP').map((a) => ({ ...a, p: a.p.clone().sub(centre(small('ATP'))) })),
    camp = small('CMP').map((a) => ({ ...a, p: a.p.clone().sub(centre(small('CMP'))) })),
    tint = (carbon: string) => (a: Residue) => (a.el === 'P' ? HUE.brick : carbon),
    lay = (mol: Residue[], where: (t: number, i: number) => { p: Vector3; s: number }, n: number) =>
      T.map((t) =>
        Array.from({ length: n }, (_, i) => {
          const w = where(t, i),
            q = new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 1.3 + t * 2, i * 2.1 + t, i))
          return mol.map((a) => ({
            p: a.p.clone().multiplyScalar(1.5).applyQuaternion(q).add(w.p),
            s: 2 * w.s + 1e-4,
          }))
        }).flat(),
      ),
    start = (i: number) => 0.34 + i * 0.045,
    paths = out.map((o, i) =>
      along(
        [
          mouth,
          mouth
            .clone()
            .lerp(o, 0.5)
            .add(V(0, 0, 14)),
          o,
        ],
        start(i) + 0.05,
        start(i) + 0.3,
      ),
    ),
    from = Array.from({ length: 9 }, (_, i) =>
      V(site.x - 92 + ((i * 4) % 9) * 21, bounds.low.y - 12 - (i % 3) * 13, 26),
    ),
    inn = from.map((f, i) =>
      along(
        [
          f,
          f
            .clone()
            .lerp(mouth, 0.5)
            .add(V(0, 0, 10)),
          mouth,
        ],
        start(i) - 0.22,
        start(i),
      ),
    ),
    pack = new Bench()
      .cast(g)
      .skin('cyclase', spine(pump), HUE.iris, { h: 1.8, r: 2.3 })
      .done()
      .swarm(
        'G protein alpha',
        alpha.g,
        T.map((t) => [{ p: alpha.c.clone().add(V(76, 6, 10).multiplyScalar(1 - ease(0.02, 0.26, t))) }]),
        HUE.white,
        { times: T, spec: 0.18 },
      )
      .balls(
        'ATP',
        lay(atp, (t, i) => ({ p: inn[i](t), s: 1 - ease(start(i) - 0.04, start(i), t) }), 9),
        Array.from({ length: 9 }, () => atp.map(tint(HUE.navy))).flat(),
        { times: T, spec: 0.3 },
      )
      .balls(
        'cyclic AMP',
        lay(camp, (t, i) => ({ p: paths[i](t), s: ease(start(i) + 0.04, start(i) + 0.1, t) }), 9),
        Array.from({ length: 9 }, () => camp.map(tint(HUE.honey))).flat(),
        { times: T, spec: 0.3 },
      )
  void from
  return {
    'cyclase-0': bilayer(pack, {
      x: [-100, 125],
      z: [-22, 2],
      y: membraneOf(e.spans, pump, 'A'),
      room: pump,
    }),
    points: { ...reach(pump), y: membraneOf(e.spans, pump, 'A'), alpha: alpha.c, site, out },
  }
}
/** The height of the middle of the membrane: where the long helices have their middles. */
function membraneOf(
  spans: { type: string; chain: string; a: number; b: number }[],
  atoms: Residue[],
  c: string,
) {
  const mids: number[] = []
  for (const s of spans.filter((s) => s.type === 'H' && s.chain === c && s.b - s.a > 18)) {
    const [a, b] = [s.a, s.b].map((i) => atoms.find((x) => x.chain === c && x.i === i && x.name === 'CA')?.p)
    if (a && b && Math.abs(a.y - b.y) > 0.75 * a.distanceTo(b) && a.distanceTo(b) < 50)
      mids.push((a.y + b.y) / 2)
  }
  mids.sort((x, y) => x - y)
  return mids[mids.length >> 1]
}

/** 4LDO and 4P6X: adrenaline stops at a receptor in the membrane, cortisol goes through to one
 * inside the cell. Shapes and seats are measured; the ways there are drawn. */
function through() {
  const a2 = readEntry('4LDO'),
    gr = readEntry('4P6X'),
    r2 = chain(a2.atoms)
      .filter((a) => (a.i > 1000 || a.i < 0 ? a.i >= 1029 : true))
      .filter((a) => a.i > 1000),
    adr = named(a2.atoms, 'ALE'),
    lbd = of(chain(gr.atoms), 'A'),
    cor = named(gr.atoms, 'HCY').filter((a) => a.chain === 'A'),
    up2 = upright(
      a2.spans.filter((s) => s.a > 1000),
      r2,
      centre(adr),
    ),
    right = moved([...r2, ...adr], shift(46).multiply(frame(r2, { up: up2, front: facing(r2, adr, up2) }))),
    y = membraneOf(
      a2.spans.filter((s) => s.a > 1000),
      right,
      'A',
    ),
    left = moved(
      [...lbd, ...cor],
      shift(-46, y - 58, 0).multiply(frame(lbd, { front: facing(lbd, cor), up: V(0.2, 1, 0) })),
    ),
    seatA = right.filter((a) => a.res === 'ALE'),
    seatC = left.filter((a) => a.res === 'HCY'),
    T = moments(30),
    go = (seat: Residue[], way: Vector3[], a: number, b: number) => {
      const c = centre(seat),
        path = along([...way, c], a, b),
        turn = V(0.4, 1, 0.3).normalize()
      return T.map((t) => {
        const p = path(t),
          q = new THREE.Quaternion().setFromAxisAngle(turn, 2.4 * (1 - ease(a, b, t)))
        return seat.map((s) => s.p.clone().sub(c).applyQuaternion(q).add(p))
      })
    },
    bonds = (atoms: Residue[]) =>
      atoms.flatMap((a, i) =>
        atoms.slice(i + 1).flatMap((b, k) => (a.p.distanceTo(b.p) < 1.7 ? [[i, i + 1 + k]] : [])),
      ),
    cs = centre(seatC),
    cortisol = go(seatC, [V(cs.x - 6, y + 52, 14), V(cs.x - 3, y + 20, 14), V(cs.x, y - 18, 14)], 0.05, 0.85),
    as = centre(seatA),
    adrenaline = go(seatA, [V(as.x - 22, y + 52, 14), V(as.x - 8, y + 34, 12)], 0.1, 0.55),
    pack = new Bench()
      .cast(seatC)
      .ribbons(
        'receptor in the membrane',
        a2,
        right.filter((a) => a.res !== 'ALE'),
        HUE.blue,
        { fine: 5 },
      )
      .ribbons(
        'receptor inside',
        gr,
        left.filter((a) => a.res !== 'HCY'),
        HUE.sea,
        { fine: 5 },
      )
      .skin('skin 1', spine(right), HUE.blue, { h: 2, r: 2.3, look: GLASS })
      .skin('skin 2', spine(left), HUE.sea, { h: 2, r: 2.3, look: GLASS })
      .done()
  for (const [name, states, seat, color] of [
    ['cortisol', cortisol, seatC, HUE.coral],
    ['adrenaline', adrenaline, seatA, HUE.honey],
  ] as const)
    pack
      .balls(
        name,
        states.map((s) => s.map((p) => ({ p, s: 1.35 }))),
        color,
        { times: T, spec: 0.3 },
      )
      .sticks(
        name + ' bonds',
        states.map((s) => bonds(seat).map(([i, j]) => [s[i], s[j]] as [Vector3, Vector3])),
        0.9,
        color,
        { times: T },
      )
  return {
    'through-0': bilayer(pack, { x: [-92, 92], z: [-20, 2], y, room: right }),
    points: { l: reach(left), r: reach(right), y, cs, as },
  }
}

/** 3WGU and 3KDP: the sodium pump holding sodium and holding potassium (rubidium in the
 * crystal); 3UM7: a potassium channel that is always a little open. The change between the two
 * measured shapes, and the ways of the ions, are drawn. */
function resting() {
  const SWING = [0, 0.2, 0.38, 0.7, 0.88, 1],
    na = readEntry('3WGU'),
    k = readEntry('3KDP'),
    leak = readEntry('3UM7'),
    P1 = chain(na.atoms),
    P2 = chain(k.atoms),
    keep = new Set(P2.filter((a) => a.name === 'CA').map((a) => a.chain + a.i)),
    keep1 = new Set(P1.filter((a) => a.name === 'CA').map((a) => a.chain + a.i)),
    both = (atoms: Residue[]) =>
      atoms.filter(
        (a) => keep.has(a.chain + a.i) && keep1.has(a.chain + a.i) && (a.chain === 'A' || a.i > 27),
      ),
    still = (atoms: Residue[]) =>
      atoms.filter((a) => a.chain === 'A' && a.name === 'CA' && a.i > 846 && a.i < 1000),
    lay = fit(still(P2), still(P1)),
    beta = centre(of(P1, 'B').filter((a) => a.i > 70)),
    up = upright(
      na.spans.filter((s) => s.chain === 'A' && s.a > 770),
      of(P1, 'A'),
      beta,
    ),
    f = shift(-38).multiply(
      frame(P1, {
        up,
        front: V(...up.toArray())
          .cross(centre(of(P1, 'A').filter((a) => a.i > 380 && a.i < 580)).sub(centre(P1)))
          .negate(),
      }),
    ),
    one = moved(both(P1), f),
    two = moved(both(P2), f.clone().multiply(lay)),
    y = membraneOf(
      na.spans.filter((s) => s.a > 770),
      one,
      'A',
    ),
    L = chain(leak.atoms),
    filter = named(leak.atoms, 'K'),
    upL = upright(leak.spans, L, centre(L.filter((a) => a.i > 60 && a.i < 95))),
    first = frame(L, { up: upL, front: V(1, 0.3, 0.2) }),
    yL = membraneOf(
      leak.spans.filter((s) => s.a > 100),
      moved(L, first),
      'A',
    ),
    fl = shift(52, y - yL, 0).multiply(first),
    ch = moved(L, fl),
    Kf = moved(filter, fl).sort((a, b) => a.p.y - b.p.y),
    naSeat = moved(
      named(na.atoms, 'NA').filter((a) => a.chain === 'A' && a.i >= 2005 && a.i <= 2007),
      f,
    ),
    kSeat = moved(
      named(k.atoms, 'RB').filter((a) => a.chain === 'A' && a.i <= 2004),
      f.clone().multiply(lay),
    ),
    // three lumps inside the cell that move as wholes, and the helices that cross the membrane
    lump = (a: Residue) =>
      a.chain !== 'A'
        ? ''
        : a.i < 82 || (a.i > 158 && a.i < 276)
          ? 'A'
          : a.i > 377 && a.i < 590
            ? 'N'
            : a.i > 345 && a.i < 758
              ? 'P'
              : '',
    helices = (a: Residue) => a.chain === 'A' && !lump(a),
    form = (atoms: Residue[]) =>
      new Bench().ribbons('pump', { spans: na.spans }, atoms.filter(helices), HUE.sea, { fine: 3 }).shape(),
    A = form(one),
    B = matched(A, form(two)),
    lumps = ['A', 'N', 'P'].map((k) => {
      const [u, v] = [one, two].map((l) => l.filter((a) => lump(a) === k)),
        piece = solid(spine(u), k === 'N' ? HUE.leaf : k === 'A' ? HUE.mint : HUE.sea, { h: 2, r: 2.3 }),
        m = fit(
          u.filter((a) => a.name === 'CA'),
          v.filter((a) => a.name === 'CA'),
        ),
        q = new THREE.Quaternion().setFromRotationMatrix(m)
      return { ...piece, there: piece.c.clone().applyMatrix4(m), q }
    }),
    T = moments(60),
    c = centre(naSeat),
    ck = centre(kSeat),
    trail = (points: Vector3[], a: number, b: number, more: Vector3[], c2: number, d: number) => {
      const p = along(points, a, b),
        q = along(more, c2, d)
      return T.map((t) => (t < c2 ? p(t) : q(t)))
    },
    // seats move a little with the shape
    Na = naSeat.map((s, i) =>
      trail(
        [V(c.x - 34 + i * 7, y - 46 - i * 6, 24), V(c.x - 14, y - 26, 20), s.p],
        0.02 + i * 0.03,
        0.16 + i * 0.03,
        [s.p, V(ck.x + 2, ck.y + 10, ck.z + 10), V(c.x + 22 + i * 11, y + 40 + ((i * 7) % 16), 22)],
        0.36 + i * 0.02,
        0.56 + i * 0.03,
      ),
    ),
    K = kSeat.map((s, i) =>
      trail(
        [V(c.x + 38 + i * 13, y + 30 + i * 9, 26), V(ck.x + 6, ck.y + 16, ck.z + 14), s.p],
        0.5 + i * 0.04,
        0.68 + i * 0.03,
        [s.p, V(c.x - 14, y - 26, 20), V(c.x - 38 + i * 15, y - 40 - i * 7, 26)],
        0.84 + i * 0.02,
        0.98 + i * 0.01,
      ),
    ),
    mid = centre(Kf),
    leaks = [0, 1, 2, 3].map((i) =>
      T.map(
        along(
          [
            V(mid.x - 14 + i * 9, y - 48 - ((i * 5) % 9), 18),
            V(mid.x, y - 24, 4),
            V(mid.x, mid.y - 9, mid.z),
            V(mid.x, mid.y + 9, mid.z),
            V(mid.x + (i % 2 ? 13 : -13), mid.y + 15, 12),
            V(mid.x + [-34, 38, -47, 50][i], y + [56, 50, 40, 62][i], 16),
          ],
          0.03 + i * 0.2,
          0.33 + i * 0.2,
        ),
      ),
    ),
    r = rng(12),
    crowd = (n: number, lo: number, hi: number) => {
      const out: Vector3[] = []
      const solidAtoms = [...one, ...two, ...ch].filter((a) => a.name === 'CA')
      while (out.length < n) {
        const p = V((r() - 0.5) * 210, lo + r() * (hi - lo), -8 + r() * 30)
        if (
          out.every((q) => q.distanceTo(p) > 13) &&
          solidAtoms.every((a) => Math.hypot(a.p.x - p.x, a.p.y - p.y) > 8)
        )
          out.push(p)
      }
      return out.map((p) => ({ p, s: 3 }))
    },
    outNa = crowd(17, y + 28, y + 72),
    inK = crowd(17, y - 86, y - 30),
    pack = new Bench()
      .skin('pump, outer part', spine(one.filter((a) => a.chain === 'B')), HUE.ice, { h: 2, r: 2.3 })
      .ribbons('leak channel', leak, ch, HUE.berry, { fine: 3 })
      .skin('leak skin', spine(ch), HUE.berry, { h: 3, r: 3, look: GLASS })
      .done()
      .mesh('pump helices', [A, A, B, B, A, A], { times: SWING, spec: 0.18 })
      .balls(
        'sodium',
        T.map((_, t) => Na.map((n) => ({ p: n[t], s: 3 }))),
        HUE.iris,
        { times: T, spec: 0.3 },
      )
      .balls(
        'potassium',
        T.map((_, t) => [...K, ...leaks].map((n) => ({ p: n[t], s: 3 }))),
        HUE.amber,
        { times: T, spec: 0.3 },
      )
      .balls('sodium outside', outNa, HUE.iris, { spec: 0.3, drift: 0.6 })
      .balls('potassium inside', inK, HUE.amber, { spec: 0.3, drift: 0.6 })
  lumps.forEach(({ c: here, g, there, q }, i) => {
    const [u, v] = [{ p: here }, { p: there, q }]
    pack.swarm(`pump lump ${i}`, g, [[u], [u], [v], [v], [u], [u]], HUE.white, { times: SWING, spec: 0.18 })
  })
  return {
    'resting-0': bilayer(pack, {
      x: [-112, 112],
      z: [-26, 0],
      y,
      room: [...one, ...two, ...ch].filter((a) => a.name !== 'O'),
    }),
    points: {
      one: reach(one),
      two: reach(two),
      ch: reach(ch),
      y,
      c,
      ck,
      mid,
      na: naSeat.length,
      kf: Kf.length,
      moves: one
        .filter((a) => a.name === 'CA')
        .reduce(
          (m, a) =>
            Math.max(
              m,
              a.p.distanceTo(two.find((b) => b.chain === a.chain && b.i === a.i && b.name === 'CA')!.p),
            ),
          0,
        ),
    },
  }
}

/** 6P6W and 5VB8: one sodium channel, at rest and open. The front one of its four parts is left
 * out. The change between the two measured shapes, and the way of the ions, are drawn. */
function sodiumGate() {
  const rest = readEntry('6P6W'),
    open = readEntry('5VB8'),
    A = chain(rest.atoms),
    unit = chain(open.atoms),
    have = new Set(unit.filter((a) => a.name === 'CA').map((a) => a.i)),
    has = new Set(
      of(A, 'A')
        .filter((a) => a.name === 'CA')
        .map((a) => a.i),
    ),
    common = (a: Residue) => have.has(a.i) && has.has(a.i) && a.i > 1000,
    B0 = open.copies.flatMap((m, k) => moved(unit, m).map((a) => ({ ...a, chain: 'ABCD'[k] }))),
    pore = (a: Residue) => a.name === 'CA' && a.i > 1160 && a.i < 1200,
    tag = (atoms: Residue[], map: string) =>
      atoms
        .filter(pore)
        .filter(common)
        .map((a) => ({ ...a, i: a.i + 1000 * map.indexOf(a.chain) })),
    // which copy is which: the order that fits best
    best = ['ABCD', 'ABDC', 'ACBD', 'ACDB', 'ADBC', 'ADCB']
      .map((o) => {
        const m = fit(tag(B0, 'ABCD'), tag(A, o)),
          to = new Map(tag(A, o).map((a) => [a.i, a.p]))
        return {
          o,
          m,
          miss: tag(B0, 'ABCD').reduce((s, a) => s + a.p.clone().applyMatrix4(m).distanceTo(to.get(a.i)!), 0),
        }
      })
      .sort((a, b) => a.miss - b.miss)[0],
    axis = V(),
    mid = centre(A.filter(pore))
  for (const c of 'ABCD')
    axis.add(
      at(A, c, 1175)
        .clone()
        .sub(at(A, c, 1215)),
    )
  const lean = frame(A, { up: axis, front: centre(of(A, 'A').filter((a) => a.i < 1110)).sub(mid), c: mid }),
    turned = shift(0)
      .multiply(spin(0, -0.42, 0))
      .multiply(lean),
    one = moved(A.filter(common), turned),
    two = moved(B0.filter(common), turned.clone().multiply(best.m)).map((a) => ({
      ...a,
      chain: best.o['ABCD'.indexOf(a.chain)],
    })),
    zOf = (c: string) => centre(of(one, c)).z,
    front = [...'ABCD'].sort((a, b) => zOf(b) - zOf(a))[0],
    drawn = (atoms: Residue[]) => [...'ABCD'].flatMap((c) => of(atoms, c)).filter((a) => a.chain !== front),
    s4 = (a: Residue) => a.i >= 1096 && a.i <= 1112,
    tint = (a: Residue) => (s4(a) ? HUE.brick : a.i < 1113 ? HUE.peach : HUE.sea),
    spans = [...'ABCD'].flatMap((c) => open.spans.map((s) => ({ ...s, chain: c }))),
    form = (atoms: Residue[]) =>
      new Bench().ribbons('channel', { spans }, drawn(atoms), tint, { fine: 4 }).shape(),
    plus = (atoms: Residue[]) =>
      [...'ABCD']
        .filter((c) => c !== front)
        .flatMap((c) => [1099, 1102, 1105, 1108].map((i) => ({ p: tip(atoms, c, i), s: 2.1 }))),
    // where the charge sits; the crystal does not show the end of the first arm, so it is drawn on
    tip = (atoms: Residue[], c: string, i: number) =>
      atoms.find((a) => a.chain === c && a.i === i && a.name === 'CZ')?.p ??
      at(atoms, c, i, 'CB')
        .clone()
        .lerp(at(atoms, c, i), -3),
    F0 = form(one),
    F = [F0, matched(F0, form(two))],
    y = membraneOf(spans, one, front === 'A' ? 'B' : 'A'),
    T = moments(50),
    top = Math.max(...one.map((a) => a.p.y)),
    low = Math.min(...one.map((a) => a.p.y)),
    r = rng(4),
    ions = Array.from({ length: 9 }, (_, i) => {
      const from = V(-22 + ((i * 29) % 45), top + 9 + ((i * 13) % 17), 4 + 8 * r()),
        to = V(-30 + ((i * 41) % 61), low - 13 - ((i * 17) % 13), 4 + 10 * r())
      return T.map(
        along(
          [from, V(0, top + 2, 1), V(0, y + 4, 0), V(0, low + 6, 0), to],
          0.5 + i * 0.026,
          0.76 + i * 0.03,
        ),
      )
    }),
    more: Vector3[] = []
  while (more.length < 16) {
    const p = V((r() - 0.5) * 120, top + 6 + r() * 20, -6 + r() * 14)
    if (Math.abs(p.x) > 26 && more.every((q) => q.distanceTo(p) > 9)) more.push(p)
  }
  const pack = new Bench()
    .cast([])
    .done()
    .mesh('channel', [F[0], F[0], F[1], F[1]], { times: [0, 0.22, 0.46, 1], spec: 0.18 })
    .balls('charges', [plus(one), plus(one), plus(two), plus(two)], HUE.navy, {
      times: [0, 0.22, 0.46, 1],
      spec: 0.3,
    })
    .balls(
      'sodium',
      T.map((_, t) => ions.map((n) => ({ p: n[t], s: 2.3 }))),
      HUE.iris,
      { times: T, spec: 0.3 },
    )
    .balls(
      'more sodium',
      more.map((p) => ({ p, s: 2.3 })),
      HUE.iris,
      { spec: 0.3, drift: 0.5 },
    )
  const gate = (atoms: Residue[]) => {
      const q = [...'ABCD'].map((c) => at(atoms, c, 1217))
      return [q[0].distanceTo(q[1]), q[0].distanceTo(q[2]), q[0].distanceTo(q[3])]
    },
    left = [...'ABCD'].filter((c) => c !== front)
  return {
    'sodium-gate-0': bilayer(pack, { x: [-74, 74], z: [-26, 0], y, room: [...drawn(one), ...drawn(two)] }),
    points: {
      best: best.o + best.miss.toFixed(0),
      front,
      one: reach(drawn(one)),
      two: reach(drawn(two)),
      y,
      gate: [gate(one), gate(two)],
      s4: left.map((c) => [centre(of(one, c).filter(s4)), centre(of(two, c).filter(s4))]),
      rise: [1099, 1102, 1105, 1108].map((i) => at(two, left[0], i).y - at(one, left[0], i).y),
      s6: left.map((c) => at(two, c, 1215)),
    },
  }
}

/** 3NJP, 2M20 and 2GS6: the outer part, the crossing and the working part of the EGF receptor,
 * each measured as a pair. The threads that join them, the tails and the meeting are drawn. */
function pair() {
  const outer = readEntry('3NJP'),
    cross = readEntry('2M20'),
    inner = readEntry('2GS6'),
    E0 = chain(outer.atoms),
    ca = (l: Residue[], c: string) => of(l, c).filter((a) => a.name === 'CA'),
    cA = centre(ca(E0, 'A')),
    cB = centre(ca(E0, 'B')),
    tail = (c: string) => centre(ca(E0, c).filter((a) => a.i > 590)),
    foot = tail('A').add(tail('B')).multiplyScalar(0.5),
    head = cA.clone().add(cB).multiplyScalar(0.5),
    ecto = moved(
      E0,
      frame(E0, { up: head.clone().sub(foot), front: cB.clone().sub(cA).cross(head.clone().sub(foot)) }),
    ),
    low = reach(ecto).low.y,
    lift = shift(0, 24 - low),
    E = moved(ecto, lift),
    // the pair of helices, upright, the start outside
    X = chain(cross.atoms).filter(
      (a) => (a.i <= 34 && a.chain === 'A') || (a.chain === 'B' && a.i > 60 && a.i <= 94),
    ),
    ends = (from: number, to: number) =>
      centre(X.filter((a) => [from, from + 1, from + 60, from + 61].includes(a.i))).sub(
        centre(X.filter((a) => [to, to - 1, to + 60, to + 59].includes(a.i))),
      ),
    cx = (c: string, l: Residue[]) => centre(ca(l, c)),
    T = moved(X, frame(X, { up: ends(4, 26), front: cx('B', X).sub(cx('A', X)).cross(ends(4, 26)) })),
    K0 = chain(inner.atoms).filter((a) => a.chain === 'A'),
    K1 = moved(K0, inner.copies[1]).map((a) => ({ ...a, chain: 'B' })),
    duo = [...K0, ...K1],
    k = moved(duo, shift(0, -78).multiply(frame(duo))),
    leftFirst = centre(of(E, 'A')).x < centre(of(E, 'B')).x ? ['A', 'B'] : ['B', 'A'],
    order = (l: Residue[]) => (centre(of(l, 'A')).x < centre(of(l, 'B')).x ? ['A', 'B'] : ['B', 'A']),
    [tO, kO] = [order(T), order(k)],
    AWAY = 62,
    times = [0, 0.16, 0.5, 1],
    move = (side: number) => [AWAY, AWAY, 0, 0].map((d) => [{ p: V(side * d) }]),
    end = (l: Residue[], c: string, first: boolean) => {
      const m = ca(l, c)
      return (first ? m[0] : m.at(-1)!).p
    },
    pack = new Bench().done(),
    marks: Vector3[][] = [[], []],
    shapes = [0, 1].map((s) => {
      const side = s ? 1 : -1,
        color = s ? HUE.sky : HUE.blue,
        e = of(E, leftFirst[s]),
        t = of(T, tO[s]),
        w = of(k, kO[s]),
        whole = new Bench()
          .skin('receptor', [...spine(e), ...spine(t), ...spine(w)], color, { h: 2.1, r: 2.4 })
          .shape(),
        foot = end(k, kO[s], false),
        // a loose tail, with places for phosphate
        tail = [
          foot,
          foot.clone().add(V(side * 14, -14, 8)),
          V(side * 58, -112, 14),
          V(side * 78, -96, 14),
          V(side * 96, -112, 12),
          V(side * 112, -98, 10),
        ],
        thread = new Bench()
          .cord(
            'threads',
            [
              end(E, leftFirst[s], false),
              end(T, tO[s], true)
                .clone()
                .add(V(side * 2, 4, 2)),
              end(T, tO[s], true),
            ],
            color,
            1.5,
          )
          .shape(),
        under = new Bench()
          .cord('threads', [end(T, tO[s], false), V(side * 10, -34, 6), end(k, kO[s], true)], color, 1.5)
          .shape(),
        loose = new Bench().cord('tail', tail, color, 1.5).shape(),
        curve = new THREE.CatmullRomCurve3(tail, false, 'centripetal')
      marks[s] = [0.42, 0.68, 0.94].map((u) => curve.getPointAt(u))
      for (const [n, g] of [
        ['receptor', whole],
        ['outer thread', thread],
        ['inner thread', under],
        ['tail', loose],
      ] as const)
        pack.swarm(`${n} ${s}`, g, move(side), HUE.white, { times, spec: 0.18 })
      return { side, e, w }
    }),
    egf = ['C', 'D'].map((c) => {
      const own = of(E, c),
        s = centre(own).x < 0 ? 0 : 1
      return { ...solid(spine(own), HUE.honey, { h: 1.6, r: 2.2 }), s }
    })
  for (const { c, g, s } of egf) {
    const side = s ? 1 : -1
    pack.swarm(
      `signal ${s}`,
      g,
      [V(side * (AWAY + 34), 34, 30), V(side * AWAY), V(), V()].map((d) => [{ p: c.clone().add(d) }]),
      HUE.white,
      { times, spec: 0.18 },
    )
  }
  // phosphate leaves the working part of one and lands on the tail of the other
  const M = moments(40),
    middle = centre(k),
    land = marks.flatMap((m, s) =>
      m.map((p, i) =>
        along(
          [middle.clone().setX(s ? -14 : 14), V((s ? 1 : -1) * 40, -92, 30), p],
          0.54 + i * 0.12,
          0.7 + i * 0.12,
        ),
      ),
    )
  pack.balls(
    'phosphate',
    M.map((t) =>
      land.map((f, j) => ({ p: f(t), s: 4.6 * ease(0.54 + (j % 3) * 0.12, 0.6 + (j % 3) * 0.12, t) + 1e-4 })),
    ),
    HUE.brick,
    { times: M, spec: 0.3 },
  )
  const slots = shapes.flatMap(() => [...T, ...moved(T, shift(AWAY)), ...moved(T, shift(-AWAY))])
  return {
    'pair-0': bilayer(pack, { x: [-150, 150], z: [-24, -9], room: slots, near: 5 }),
    points: {
      e: reach(E),
      t: reach(T),
      k: reach(k),
      marks,
      egf: egf.map((x) => x.c),
      count: [kO, tO, leftFirst],
    },
  }
}

/** 1PWC and 1FVM: penicillin fixed to the enzyme that ties the wall together, and vancomycin
 * closed over the end of a wall piece. The second is drawn three times larger. */
function wallDrugs() {
  const pen = readEntry('1PWC'),
    van = readEntry('1FVM'),
    enzyme = chain(pen.atoms).filter((a) => a.res !== 'PNM'),
    drug = named(pen.atoms, 'PNM'),
    look = facing(enzyme, drug),
    left = moved(
      [...enzyme, ...drug],
      shift(-36).multiply(frame(enzyme, { front: look, up: V(0.2, 1, 0.1) })),
    ),
    pill = left.filter((a) => a.res === 'PNM'),
    body = left.filter((a) => a.res !== 'PNM'),
    near = new Set(body.filter((a) => pill.some((q) => q.p.distanceTo(a.p) < 4.2)).map((a) => a.i)),
    cup = van.atoms.filter((a) => a.chain === 'A'),
    end = van.atoms.filter((a) => a.chain === 'G'),
    big = new THREE.Matrix4().makeScale(2.6, 2.6, 2.6),
    f = shift(39)
      .multiply(big)
      .multiply(
        frame([...cup, ...end], {
          front: centre(cup)
            .sub(centre(end))
            .cross(V(0.3, 1, 0.2)),
          up: centre(end).sub(centre(cup)),
        }),
      ),
    [bowl, piece] = [moved(cup, f), moved(end, f)],
    holds = bowl
      .filter((a) => a.el === 'N' || a.el === 'O')
      .flatMap((a) =>
        piece
          .filter((b) => (b.el === 'N' || b.el === 'O') && b.el !== a.el && a.p.distanceTo(b.p) < 3.3 * 2.6)
          .map((b) => [a.p, b.p] as [Vector3, Vector3]),
      ),
    bench = new Bench()
      .cast(pill)
      .skin('enzyme', body, (a) => (near.has(a.i) ? HUE.lilac : HUE.iris), { h: 1.4, r: 1.95 })
      .sticks('penicillin', pill, HUE.coral, { ball: 1.3, rod: 0.9, whole: true })
      .skin('vancomycin', bowl, HUE.coral, {
        h: 1.5,
        r: 4.4,
        look: { alpha: 0.12, alphaRim: 0.55, alphaPow: 1.6, order: 4, spec: 0.1 },
      })
      .sticks('vancomycin atoms', bowl, HUE.coral, { ball: 1.5, rod: 1, whole: true, scale: 2.6 })
      .sticks('end of the wall piece', piece, HUE.sea, { ball: 2, rod: 1.4, whole: true, scale: 2.6 })
      .dashes('hydrogen bonds', holds, HUE.ink, 0.4, 1.6)
  return {
    'wall-drugs-0': bench.done(),
    points: {
      l: reach(body),
      r: reach([...bowl, ...piece]),
      pill: centre(pill),
      piece: centre(piece),
      bowl: centre(bowl),
      holds: holds.length,
      bond: Math.min(
        ...pill.flatMap((p) =>
          body.filter((a) => a.i === 62 && a.name === 'OG').map((a) => a.p.distanceTo(p.p)),
        ),
      ),
    },
  }
}

/** 6MSE: the human proteasome at work, cut open. Its shape, the first ubiquitin and the thread
 * inside the ring of motors are measured. The rest of the way, and the pieces, are drawn. */
function shredder() {
  const e = readEntry('6MSE'),
    all = e.atoms,
    up = centre(of(all, 'NOPQRST')).sub(centre(of(all, 'nopqrst'))),
    c = centre(of(all, 'NOPQRSTnopqrst')),
    out = centre(of(all, 'u')).sub(c),
    m = shift(0, -66).multiply(frame(all, { c, up, front: out.clone().cross(up) })),
    atoms = moved(all, m),
    CORE = 'GHIJKLMNOPQRSTghijklmnopqrst',
    MOTOR = 'ABCDEF',
    held = of(atoms, 'v')
      .map((a) => a.p)
      .reverse(),
    tag = of(atoms, 'u'),
    ring = of(atoms, MOTOR),
    wall = (a: Residue) => Math.hypot(a.p.x, a.p.z) < 34,
    y0 = -66,
    // nothing may stand in front of the way
    open = atoms.filter(
      (a) =>
        !'uv'.includes(a.chain) &&
        a.p.z < (CORE.includes(a.chain) ? 0 : MOTOR.includes(a.chain) ? 3 : 14) &&
        !held.some((h) => Math.hypot(h.x - a.p.x, h.y - a.p.y) < 11 && a.p.z > h.z - 6),
    ),
    bench = new Bench()
      .skin(
        'core',
        open.filter((a) => CORE.includes(a.chain)),
        (a) => (wall(a) ? HUE.mint : HUE.sea),
        { h: 3.7, r: 3.8, shade: 1.2 },
      )
      .skin(
        'motors',
        open.filter((a) => MOTOR.includes(a.chain)),
        HUE.amber,
        { h: 3.7, r: 3.8, shade: 1.2 },
      )
      .skin(
        'cap',
        open.filter((a) => !(CORE + MOTOR).includes(a.chain)),
        HUE.lilac,
        { h: 3.8, r: 3.9, shade: 1.2 },
      ),
    pack = bench.done(),
    // the way of the thread: measured where it is held, straight on from there to the rooms
    first = held[0],
    room = V(0, y0 + 4, 4),
    way = [
      first.clone().add(V(6, 16, 8)),
      ...held.filter((_, i) => i % 3 === 0),
      V(0, y0 + 74, 3),
      V(0, y0 + 44, 4),
      room,
    ],
    line = new THREE.CatmullRomCurve3(way, false, 'centripetal'),
    LONG = line.getLength(),
    lead = line.getPointAt(0),
    N = 88,
    STEP = 4.2,
    PIECE = 8,
    r = rng(31),
    knot = lead.clone().add(V(13, 15, 6)),
    // the folded protein: beads on a winding way through a small ball
    ball = Array.from({ length: N }, (_, i) => {
      const u = i / N,
        q = 17 * Math.cbrt(1 - u * 0.96),
        a = i * 0.72,
        b = i * 0.31
      return knot
        .clone()
        .add(V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).multiplyScalar(-q))
    }),
    T = moments(72),
    IN = 0.2,
    speed = (t: number) => (t < IN ? 0 : ((t - IN) / (0.86 - IN)) * (LONG + N * STEP + 10)),
    goal = Array.from({ length: N / PIECE }, (_, k) =>
      V(((k * 5) % 11) * 15 - 75, y0 - 100 - ((k * 7) % 5) * 6, 12 + (k % 3) * 8),
    ),
    lean = goal.map(() => r() * 3),
    beads = T.map((t) => {
      const come = V(36, 32, 26).multiplyScalar(1 - ease(0, 0.16, t))
      return ball.map((home, i) => {
        const s = speed(t) - i * STEP,
          k = Math.floor(i / PIECE)
        if (s <= -16) return { p: home.clone().add(come), s: 3.3 }
        if (s < 0 || t <= IN)
          return {
            p: home
              .clone()
              .lerp(lead, ease(-16, 0, s))
              .add(come),
            s: 3.3,
          }
        // when a whole piece is in the room it is cut off, and leaves
        const cutAt = LONG + (k * PIECE + PIECE - 1) * STEP,
          tCut = IN + (cutAt / (LONG + N * STEP + 10)) * (0.86 - IN),
          j = (i % PIECE) - PIECE / 2,
          free = ease(tCut, tCut + 0.12, t),
          own = V(Math.sin(i * 1.9 + lean[k]) * 5, j * 3.6, Math.cos(i * 1.9) * 5),
          inside =
            s < LONG
              ? line.getPointAt(s / LONG)
              : room
                  .clone()
                  .add(
                    V(
                      Math.sin(i * 1.7) * 9,
                      Math.cos(i * 2.3) * 10,
                      4 + Math.sin(i * 0.9) * 5,
                    ).multiplyScalar(ease(LONG, LONG + 14, s)),
                  )
        if (free <= 0) return { p: inside, s: 3.3 }
        const go = ease(tCut + 0.03, tCut + 0.2, t),
          down = room.clone().lerp(V(0, y0 - 92, 6), Math.min(1, go * 1.6)),
          last = down.lerp(goal[k], ease(0.55, 1, go)),
          turn = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), ease(0.55, 1, go) * (lean[k] - 1.5))
        return { p: inside.clone().lerp(last.add(own.applyQuaternion(turn)), free), s: 3.3 }
      })
    }),
    // a chain of four ubiquitins: one measured, three more drawn outwards from it
    one = solid(tag, HUE.honey, { h: 2.2, r: 3.4 }),
    dir = V(0.86, 0.5, 0).normalize(),
    chainOf = (t: number) =>
      [0, 1, 2, 3].map((i) => ({
        p: one.c
          .clone()
          .addScaledVector(dir, i * 29)
          .add(V(0, (i % 2) * 9, 0))
          .add(V(36, 32, 26).multiplyScalar(1 - ease(0, 0.16, t)))
          .add(V(26, 26, 22).multiplyScalar(ease(0.32, 0.6, t))),
        q: new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), i * 1.2),
      }))
  pack
    .balls('protein', beads, HUE.berry, { times: T, spec: 0.25 })
    .swarm('ubiquitin', one.g, T.map(chainOf), HUE.white, { times: T, spec: 0.18 })
  return {
    'shredder-0': pack,
    points: {
      all: reach(atoms),
      tag: one.c,
      lead,
      held: [held[0], held.at(-1)],
      knot,
      room,
      ring: centre(ring),
      cap: centre(of(atoms, 'UVWXYZabcdef')),
      N: all.length,
    },
  }
}

/** 5O66, cut open: a pump of E. coli through both of its membranes. The seat of the drug is
 * taken from 4DX5, laid over the same part. The ways of the drugs are drawn. */
function efflux() {
  const e = readEntry('5O66'),
    drugged = readEntry('4DX5'),
    ca = (l: Residue[]) => l.filter((a) => a.name === 'CA' && !a.het),
    B = ca(drugged.atoms),
    seats = [...'JKL']
      .map((c) => {
        const goal = of(e.atoms, c),
          m = fit(B, goal),
          to = new Map(goal.map((a) => [a.i, a.p]))
        return {
          c,
          m,
          miss:
            B.reduce(
              (s, a) => s + (to.has(a.i) ? a.p.clone().applyMatrix4(m).distanceTo(to.get(a.i)!) : 0),
              0,
            ) / B.length,
        }
      })
      .sort((a, b) => a.miss - b.miss),
    mid = centre(of(e.atoms, 'ABC')).setZ(centre(e.atoms).z),
    drug0 = moved(named(drugged.atoms, 'MIY'), seats[0].m),
    toDrug = centre(drug0).sub(mid).setZ(0),
    // up is out of the cell; the drug's seat lies to the right of the axis
    f = frame(e.atoms, { c: mid, up: V(0, 0, 1), front: toDrug.clone().cross(V(0, 0, 1)) }),
    atoms = moved(e.atoms, f),
    seat = centre(moved(drug0, f)),
    tolc = of(atoms, 'ABC'),
    acrb = of(atoms, 'JKL'),
    yOut = Math.max(...tolc.map((a) => a.p.y)) - 24,
    cross = acrb.filter((a) => (a.i > 339 && a.i < 495) || (a.i > 872 && a.i < 1030)),
    yIn = centre(cross).y,
    keep = atoms.filter(
      (a) => a.p.z < 2 && !(Math.hypot(a.p.x - seat.x, a.p.y - seat.y) < 13 && a.p.z > seat.z - 9),
    ),
    // what lines the way through is paler: the innermost atoms at each height and side
    cell = (a: Residue) => `${Math.round(a.p.y / 9)},${Math.round(Math.atan2(a.p.x, a.p.z) * 3)}`,
    inner = atoms.reduce(
      (m, a) => m.set(cell(a), Math.min(m.get(cell(a)) ?? 99, Math.hypot(a.p.x, a.p.z))),
      new Map<string, number>(),
    ),
    PAIR = (a: Residue) =>
      'ABC'.includes(a.chain)
        ? [HUE.blue, HUE.ice]
        : 'JKL'.includes(a.chain)
          ? [HUE.sea, HUE.mint]
          : 'DEFGHI'.includes(a.chain)
            ? [HUE.honey, HUE.sand]
            : [HUE.slate, HUE.slate],
    lining = (a: Residue) =>
      a.p.y > seat.y - 16 && Math.hypot(a.p.x, a.p.z) < Math.min(30, inner.get(cell(a))! + 5),
    tint = (a: Residue) => PAIR(a)[lining(a) || a.p.distanceTo(seat) < 15 ? 1 : 0],
    T = moments(60),
    // no lipids inside the pump
    plug = [yIn, yOut].flatMap((y) =>
      Array.from({ length: 800 }, (_, i) => ({
        p: V(((i % 10) - 4.5) * 5, y - 18 + (Math.floor(i / 10) % 5) * 9, -Math.floor(i / 50) * 3),
      })),
    ),
    pack = new Bench().skin('pump', keep, tint, { h: 2.6, r: 3.4, shade: 1.25 }).done(),
    top = Math.max(...atoms.map((a) => a.p.y)),
    n = 8,
    bits = T.map((t) =>
      Array.from({ length: n }, (_, i) => {
        const start = V(74 + ((i * 17) % 40), yIn + 34 + ((i * 29) % 46), 16),
          door = V(seat.x + 26, seat.y - 4, 14),
          end = V(((i * 5) % 8) * 26 - 92, top + 20 + ((i * 3) % 4) * 10, 14),
          a = 0.02 + i * 0.075,
          walk = along(
            [
              start,
              door,
              V(seat.x, seat.y, seat.z + 5),
              V(seat.x * 0.4, seat.y + 28, 4),
              V(0, seat.y + 70, 4),
              V(0, yOut - 20, 4),
              V(0, top + 4, 6),
              end,
            ],
            a,
            a + 0.43,
          )
        return walk(t)
      }),
    )
  // each drug is a small clump, the size of minocycline
  const mol = moved(drug0, f).map((a) => a.p.clone().sub(seat)),
    q = Array.from({ length: n }, (_, i) =>
      new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2, i * 3)),
    )
  pack.balls(
    'antibiotic',
    bits.map((s) =>
      s.flatMap((p, i) =>
        mol.map((v) => ({ p: v.clone().multiplyScalar(1.25).applyQuaternion(q[i]).add(p), s: 2.6 })),
      ),
    ),
    HUE.coral,
    { times: T, spec: 0.3 },
  )
  const wide = {
    x: [-150, 150] as [number, number],
    z: [-46, -2] as [number, number],
    room: [...atoms, ...plug],
    near: 9,
  }
  bilayer(pack, { ...wide, y: yIn })
  bilayer(pack, { ...wide, y: yOut })
  return {
    'efflux-0': pack,
    points: {
      all: reach(atoms),
      yIn,
      yOut,
      seat,
      miss: seats.map((s) => [s.c, s.miss]),
      long: top - Math.min(...atoms.map((a) => a.p.y)),
    },
  }
}

/** 7R5J: one eighth of the human nuclear pore, repeated around its axis. The front three parts
 * are left out. The two membranes, the loose threads and the ways through are drawn. 1EJL is
 * the reader of addresses, 1A49 pyruvate kinase, the protein of the old experiment. */
function pore() {
  const spoke = readEntry('7R5J').atoms,
    C = 993.6,
    Z = 985,
    // up is out of the nucleus
    turned = spoke.map((a) => ({ ...a, p: V(a.p.x - C, a.p.z - Z, -(a.p.y - C)) })),
    tint = (a: Residue) =>
      a.chain === '1'
        ? HUE.stone
        : '0UVW'.includes(a.chain)
          ? HUE.berry
          : 'HIJ'.includes(a.chain)
            ? HUE.honey
            : 'KLMNOPQRST'.includes(a.chain)
              ? HUE.iris
              : HUE.sea,
    part = new Bench().skin('spoke', turned, tint, { h: 11, r: 11, reach: 16 }).shape(),
    own = Math.atan2(centre(turned).z, centre(turned).x),
    spokes = Array.from({ length: 5 }, (_, k) => ({
      // from the left, round the back, to the right
      p: V(),
      q: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), own + (k * Math.PI) / 4),
    })),
    // the wall of the nucleus: two membranes that run into each other at the pore
    [EDGE, BEND, FAR] = [575, 135, 1050],
    profile: [number, number][] = []
  for (let r = FAR; r > EDGE + BEND; r -= 45) profile.push([r, BEND])
  for (let a = 90; a >= -90; a -= 9)
    profile.push([EDGE + BEND - BEND * Math.cos((a * Math.PI) / 180), BEND * Math.sin((a * Math.PI) / 180)])
  for (let r = EDGE + BEND + 45; r <= FAR; r += 45) profile.push([r, -BEND])
  const sheet = (off: number) => {
      // the wall is 40 Å thick; `off` moves along its own direction
      return profile.map(([r, y], i) => {
        const [a, b] = [profile[Math.max(0, i - 1)], profile[Math.min(profile.length - 1, i + 1)]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return [r + ((b[1] - a[1]) / l) * off, y - ((b[0] - a[0]) / l) * off] as [number, number]
      })
    },
    [inner, outer] = [sheet(-20), sheet(20)],
    FROM = Math.PI,
    TO = 2 * Math.PI,
    M = 72,
    pos: number[] = [],
    col: number[] = [],
    idx: number[] = [],
    skinColor = new THREE.Color(HUE.coral),
    edge = new THREE.Color(HUE.sand),
    grid = (rows: number, cols: number, f: (i: number, j: number) => Vector3, c: THREE.Color) => {
      const o = pos.length / 3
      for (let i = 0; i <= rows; i++)
        for (let j = 0; j <= cols; j++) (pos.push(...f(i, j).toArray()), col.push(c.r, c.g, c.b))
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++) {
          const a = o + i * (cols + 1) + j
          idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1)
        }
    },
    round = ([r, y]: [number, number], a: number) => V(r * Math.cos(a), y, r * Math.sin(a)),
    P = profile.length - 1
  for (const s of [inner, outer]) grid(P, M, (i, j) => round(s[i], FROM + ((TO - FROM) * j) / M), skinColor)
  for (const a of [FROM, TO]) grid(P, 1, (i, j) => round(j ? outer[i] : inner[i], a), edge)
  const envelope = new THREE.BufferGeometry()
  envelope.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  envelope.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  envelope.setIndex(idx)
  envelope.computeVertexNormals()
  // loose threads that fill the channel
  const r = rng(8),
    threads = new Bench(),
    ways: Vector3[][] = []
  for (let k = 0; k < 34; k++) {
    const a = Math.PI + r() * Math.PI,
      y = (r() - 0.5) * 210,
      way = [V(Math.cos(a) * 330, y, Math.sin(a) * 330)]
    for (let s = 1; s < 9; s++) {
      const last = way.at(-1)!,
        goal = V(-last.x, (r() - 0.5) * 120, Math.min(-90, -last.z * 0.2 - 120))
          .sub(last)
          .setLength(34)
      way.push(
        last
          .clone()
          .add(goal)
          .add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(95)),
      )
    }
    ways.push(way.map((p) => p.setZ(Math.min(p.z, -70))))
  }
  ways.forEach((w, i) => threads.cord(`thread ${i}`, w, HUE.honey, 5, 5))
  const im = readEntry('1EJL'),
    reader = of(chain(im.atoms), 'I'),
    label = of(chain(im.atoms), 'A'),
    look = frame(reader, { front: facing(reader, label), up: V(0.3, 1, 0.1) }),
    read = moved(
      reader,
      shift(0)
        .multiply(spin(0, 0, 2.6))
        .multiply(look),
    ),
    seat = centre(
      moved(
        label,
        shift(0)
          .multiply(spin(0, 0, 2.6))
          .multiply(look),
      ),
    ),
    BIG = 1.35,
    readerShape = new Bench()
      .skin('importin', spine(read), HUE.sea, { h: 3, r: 3 })
      .shape()
      .scale(BIG, BIG, BIG),
    pk = readEntry('1A49').atoms,
    cargo = moved(pk, frame(pk)),
    cargoShape = new Bench().skin('cargo', cargo, HUE.blue, { h: 3.6, r: 4 }).shape().scale(BIG, BIG, BIG),
    T = moments(60),
    rel = V(seat.x * BIG, seat.y * BIG, seat.z * BIG + 6),
    // cargo with an address: above, met by the reader, through, let go inside
    course = along(
      [V(-190, 560, 120), V(-60, 420, 90), V(0, 190, 60), V(0, 0, 50), V(0, -190, 70), V(40, -430, 110)],
      0.16,
      0.76,
    ),
    tagged = T.map((t) => course(t).add(V(90, -45, 0).multiplyScalar(ease(0.78, 0.98, t)))),
    drop = V(0, -92, -6),
    tagAt = tagged.map((p) => p.clone().add(V(-6, -62, 40))),
    readerAt = T.map((t, i) => {
      const on = tagAt[i].clone().sub(rel),
        before = V(-330, -10, 20).multiplyScalar(1 - ease(0, 0.15, t)),
        after = V(-240, 40, 10).multiplyScalar(ease(0.77, 0.98, t))
      return on.add(before).add(after)
    }),
    plain = T.map((t) => {
      const p = along(
        [V(300, 600, 130), V(150, 400, 110), V(110, 330, 100), V(260, 420, 120), V(380, 520, 130)],
        0.12,
        0.95,
      )(t)
      return p
    })
  void drop
  const shaded = new Pack()
  shaded
    .swarm('spokes', part, spokes, HUE.white, { spec: 0.16 })
    .mesh('nuclear envelope', envelope, { side: 'double', spec: 0.15 })
    .mesh('threads', threads.all(), { spec: 0.12 })
    .swarm(
      'importin',
      readerShape,
      readerAt.map((p) => [{ p }]),
      HUE.white,
      { times: T, spec: 0.18 },
    )
    .swarm(
      'cargo',
      cargoShape,
      T.map((_, i) => [
        { p: tagged[i] },
        { p: plain[i], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0.8, 0.3)) },
      ]),
      HUE.white,
      { times: T, spec: 0.18 },
    )
    .balls(
      'address',
      tagAt.map((p) =>
        Array.from({ length: 7 }, (_, i) => ({
          p: p.clone().add(V((i - 3) * 6, Math.sin(i * 1.6) * 6 + (3 - Math.abs(i - 3)) * -1.5, 4)),
          s: 9.5,
        })),
      ),
      HUE.brick,
      { times: T, spec: 0.3 },
    )
  return {
    'pore-0': shaded,
    points: {
      spoke: reach(turned),
      tagged: [0, 20, 40, 60].map((i) => tagged[i]),
      reader: [0, 20, 40, 60].map((i) => readerAt[i]),
      plain: [0, 20, 40, 60].map((i) => plain[i]),
      hole: Math.min(...turned.map((a) => Math.hypot(a.p.x, a.p.z))),
    },
  }
}

/** Collects patches of points into one surface with a color for each patch. */
class Patches {
  private pos: number[] = []
  private col: number[] = []
  private idx: number[] = []
  add(rows: number, cols: number, f: (i: number, j: number) => Vector3, color: string, flip = false) {
    const c = new THREE.Color(color),
      o = this.pos.length / 3
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        this.pos.push(...f(i, j).toArray())
        this.col.push(c.r, c.g, c.b)
      }
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const a = o + i * (cols + 1) + j,
          [b, c2, d] = [a + 1, a + cols + 1, a + cols + 2]
        this.idx.push(...(flip ? [a, c2, b, b, c2, d] : [a, b, c2, b, d, c2]))
      }
    return this
  }
  done() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3))
    g.setIndex(this.idx)
    g.computeVertexNormals()
    return g
  }
}
/** A pipe along x from x0 to x1, its wall from radius a to b, between two angles around x.
 * Angle 0 points up, a quarter turn points to the viewer. `round` softens the outer ends. */
function pipe(
  into: Patches,
  [x0, x1]: number[],
  [a, b]: number[],
  [from, to]: number[],
  [outside, within, cut]: string[],
  round = 0,
) {
  const N = Math.max(8, Math.round((to - from) * 11)),
    M = round ? 28 : 2,
    dir = (t: number) => V(0, Math.cos(t), Math.sin(t)),
    turn = (j: number) => from + ((to - from) * j) / N,
    // more steps near the ends, where it bends
    along = (i: number) => (round ? 0.5 - 0.5 * Math.cos((Math.PI * i) / M) : i / M),
    x = (i: number) => x0 + (x1 - x0) * along(i),
    outer = (i: number) => {
      const d = Math.min(x(i) - x0, x1 - x(i))
      return d >= round ? b : a + 0.02 + (b - a - 0.02) * Math.sqrt(Math.max(0, 1 - (1 - d / round) ** 2))
    },
    p = (i: number, t: number, r: number) => dir(t).multiplyScalar(r).setX(x(i))
  into.add(M, N, (i, j) => p(i, turn(j), outer(i)), outside)
  into.add(M, N, (i, j) => p(i, turn(j), a), within, true)
  for (const [i, f] of [
    [0, false],
    [M, true],
  ] as const)
    into.add(1, N, (k, j) => p(i, turn(j), k ? outer(i) : a), cut, f)
  if (to - from < 6.28)
    for (const [t, f] of [
      [from, true],
      [to, false],
    ] as const)
      into.add(M, 1, (i, j) => p(i, t, j ? outer(i) : a), cut, f)
  return into
}

/** A piece of an axon, cut open along its length, with one signal passing. Drawn by hand, in
 * micrometres. The signal is far shorter than in life; see the idea that shows it. */
function impulse() {
  const BACK = [Math.PI + 0.12, 2 * Math.PI + 0.42],
    shell = pipe(new Patches(), [-26, 26], [0.94, 1], BACK, [HUE.lilac, HUE.lilac, HUE.sand]).done(),
    band = (x: number[], color: string) =>
      pipe(new Patches(), x, [0.915, 1.025], BACK, [color, color, color]).done(),
    T = moments(60),
    [X0, X1] = [-4.4, 3.1],
    front = (t: number) => X0 + (X1 - X0) * t,
    r = rng(15),
    pores: { p: Vector3; q: THREE.Quaternion }[] = [],
    ions: Vector3[][] = T.map(() => []),
    turnTo = (d: Vector3) => new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)
  for (let k = 0; k < 118; k++) {
    const x = -13 + (k / 117) * 26 + (r() - 0.5) * 0.1,
      a = BACK[0] + 0.16 + ((k * 0.618) % 1) * (BACK[1] - BACK[0] - 0.32),
      d = V(0, Math.cos(a), Math.sin(a))
    pores.push({ p: d.clone().multiplyScalar(0.97).setX(x), q: turnTo(d) })
    for (let j = 0; j < 3; j++) {
      const out = d
          .clone()
          .multiplyScalar(1.17 + 0.3 * r())
          .setX(x + (r() - 0.5) * 0.3),
        gate = d.clone().multiplyScalar(0.97).setX(x),
        within = d
          .clone()
          .multiplyScalar(0.72 - 0.42 * r())
          .setX(x + (r() - 0.5) * 0.5),
        // when the front is here
        now = (x - X0) / (X1 - X0) + j * 0.012 - 0.01,
        way = along([out, gate, within], now, now + 0.075)
      T.forEach((t, i) => ions[i].push(x > X1 + 0.5 ? out : x < X0 - 1.5 ? within : way(t)))
    }
  }
  const pore = new THREE.CylinderGeometry(0.075, 0.075, 0.17, 12),
    pack = new Pack()
      .mesh('axon', shell, { side: 'double', spec: 0.12 })
      .swarm('channels', pore, pores, HUE.sea, { spec: 0.2 })
      .balls(
        'sodium',
        ions.map((s) => s.map((p) => ({ p, s: 0.05 }))),
        HUE.iris,
        { times: T, spec: 0.3 },
      )
  for (const [name, x, color] of [
    ['signal', [-1.1, 0.2], HUE.honey],
    ['rest', [-2.9, -1.1], HUE.stone],
  ] as const)
    pack.swarm(
      name,
      band([...x], color),
      T.map((t) => [{ p: V(front(t)) }]),
      HUE.white,
      { times: T, side: 'double', spec: 0.15 },
    )
  return { 'impulse-0': pack, points: { from: front(0), to: front(1) } }
}

/** Two axons with myelin sleeves; the lower one has lost a sleeve. The signal takes twenty times
 * longer for a bare stretch than for a wrapped one. Drawn by hand, in micrometres across; sleeves
 * are far shorter than in life. */
function myelin() {
  const L = 8,
    GAP = 0.8,
    STEP = L + GAP,
    Y = 3.4,
    FULL = [0, 2 * Math.PI],
    HOP = 0.042,
    SLOW = 20 * HOP,
    T = [...new Set([...moments(80), ...Array.from({ length: 30 }, (_, i) => i / 100)])].sort(
      (a, b) => a - b,
    ),
    // nodes sit at the ends of the sleeves
    node = (i: number) => (i - 2.5) * STEP,
    core = () => pipe(new Patches(), [-26, 26], [0.05, 1], FULL, [HUE.lilac, HUE.lilac, HUE.lilac]),
    sleeve = (open: boolean) => {
      const g = new Patches(),
        layers = 6,
        far = open ? [Math.PI * 0.78, Math.PI * 2.2] : FULL
      for (let k = 0; k < layers; k++) {
        const a = 1.06 + (k * 0.98) / layers,
          b = 1.06 + ((k + 1) * 0.98) / layers,
          c = k % 2 ? HUE.sand : HUE.peach
        if (!open && k < layers - 1) continue
        pipe(
          g,
          [-L / 2 + (layers - 1 - k) * 0.11, L / 2 - (layers - 1 - k) * 0.11],
          [open ? a : 1.06, b],
          far,
          [HUE.sand, c, c],
          open ? 0.34 : 0.9,
        )
      }
      return g.done()
    },
    [closed, cutOpen] = [sleeve(false), sleeve(true)],
    ring = (w: number, color: string, r = 1.04) =>
      pipe(new Patches(), [-w / 2, w / 2], [0.6, r], FULL, [color, color, color]).done(),
    pack = new Pack().swarm('axons', core().done(), [{ p: V(0, Y) }, { p: V(0, -Y) }], HUE.white, {
      spec: 0.12,
    }),
    sites: Vector3[] = [],
    opened: Vector3[] = []
  for (const row of [0, 1])
    for (let i = -1; i < 6; i++) {
      const p = V(node(i) + STEP / 2, row ? -Y : Y)
      if (row && i === 2) continue
      ;(i === 3 && !row ? opened : sites).push(p)
    }
  pack
    .swarm(
      'sleeves',
      closed,
      sites.map((p) => ({ p })),
      HUE.white,
      { spec: 0.12 },
    )
    .swarm(
      'sleeve, cut open',
      cutOpen,
      opened.map((p) => ({ p })),
      HUE.white,
      { side: 'double', spec: 0.12 },
    )
  // when the signal is at each node
  const at0 = (i: number) => 0.03 + i * HOP,
    at1 = (i: number) => (i <= 2 ? at0(i) : at0(2) + SLOW + (i - 3) * HOP),
    lit = (when: number, t: number) =>
      ease(when - 0.012, when + 0.004, t) * (1 - ease(when + 0.05, when + 0.075, t)),
    spots = [0, 1].flatMap((row) =>
      Array.from({ length: 6 }, (_, i) => ({ p: V(node(i), row ? -Y : Y), when: row ? at1(i) : at0(i) })),
    )
  pack.swarm(
    'signal at the gaps',
    ring(GAP * 0.94, HUE.honey, 1.16),
    T.map((t) => spots.map(({ p, when }) => ({ p, s: 0.8 + 0.2 * lit(when, t) }))),
    HUE.white,
    { times: T, spec: 0.2 },
  )
  // on the bare stretch it creeps
  const creep = (t: number) => node(2) + STEP * Math.min(1, Math.max(0, (t - at1(2)) / SLOW)),
    size = (t: number) =>
      0.9 + 0.1 * ease(at1(2) - 0.005, at1(2) + 0.02, t) * (1 - ease(at1(3) - 0.02, at1(3) + 0.01, t))
  pack.swarm(
    'signal on the bare stretch',
    ring(1.3, HUE.honey, 1.05),
    T.map((t) => [{ p: V(creep(t), -Y), s: size(t) }]),
    HUE.white,
    { times: T, spec: 0.2 },
  )
  return {
    'myelin-0': pack,
    points: { nodes: [0, 1, 2, 3, 4, 5].map(node), times: [at0(5), at1(2), at1(3), at1(5)] },
  }
}

/** Where one neuron meets the next, cut open, in nanometres. Drawn by hand after measured sizes:
 * vesicles 42 nm across, a cleft of 24 nm. Calcium comes in, one vesicle opens, and what it
 * holds crosses over. */
function synapse() {
  const R = 18.6, // middle of the vesicle's wall
    W = 2.4, // half its thickness
    CLEFT = 24,
    FLAT = 2 * R, // the flat patch with the area of the vesicle
    OUT = 150,
    // how closed the vesicle is, from a ball to flat, and how far it floats above
    steps: [open: number, lift: number][] = [
      [Math.PI, 6.4],
      [Math.PI, 6.4],
      [2.8, 0],
      [2.56, 0],
      [2.5, 0],
      [1.9, 0],
      [1.15, 0],
      [0.45, 0],
      [0.02, 0],
      [0.02, 0],
    ],
    times = [0, 0.38, 0.44, 0.49, 0.74, 0.8, 0.86, 0.91, 0.95, 1],
    A = 44,
    B = 40,
    turn = (j: number) => Math.PI + (j / B) * Math.PI,
    wall = (k: number, part: 'cap' | 'sheet') => {
      const [open, lift] = steps[k],
        ball = Math.max(R, (FLAT / open) * (open < 2 ? 1 : 0)),
        hole = open > 3.1 ? 0.01 : ball * Math.sin(open),
        neck = open > 3.1 || open < 0.3 ? 0 : 5 * Math.min(1, (open - 0.3) / 0.8),
        f = (i: number, a: number, off: number) => {
          if (part === 'cap') {
            // starts at the top of the ball, ends at its mouth
            const u = (i / A) * open,
              n = V(Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a)),
              y = neck + ball * (Math.cos(u) - Math.cos(open)) + lift
            return V(ball * n.x, y, ball * n.z).addScaledVector(n, off)
          }
          const u = (i / A) ** 1.6,
            q = hole + u * (OUT - hole),
            y =
              neck * Math.exp(-(q - hole) / 5) +
              1.6 * noise(q * Math.cos(a) * 0.03, 2, q * Math.sin(a) * 0.03) * Math.min(1, u * 4)
          return V(q * Math.cos(a), y + off, q * Math.sin(a))
        },
        g = new Patches()
      g.add(A, B, (i, j) => f(i, turn(j), W), part === 'cap' ? HUE.coral : HUE.coral)
      g.add(A, B, (i, j) => f(i, turn(j), -W), part === 'cap' ? HUE.rose : HUE.coral, true)
      g.add(A, 1, (i, j) => f(i, Math.PI, j ? W : -W), HUE.sand, true)
      g.add(A, 1, (i, j) => f(i, 0, j ? W : -W), HUE.sand)
      return g.done()
    },
    K = steps.map((_, k) => k),
    pack = new Pack()
  for (const part of ['sheet', 'cap'] as const)
    pack.mesh(
      'releasing membrane ' + part,
      K.map((k) => wall(k, part)),
      { times, side: 'double', spec: 0.15 },
    )
  // the other neuron
  const low = -CLEFT - 2 * W,
    under = new Patches(),
    base = (q: number, a: number, off: number) =>
      V(
        q * Math.cos(a),
        low + off + 1.8 * noise(q * Math.cos(a) * 0.025, 7, q * Math.sin(a) * 0.025),
        q * Math.sin(a),
      )
  under
    .add(24, B, (i, j) => base((i / 24) * OUT, turn(j), W), HUE.sky)
    .add(24, B, (i, j) => base((i / 24) * OUT, turn(j), -W), HUE.sky, true)
    .add(24, 1, (i, j) => base((i / 24) * OUT, Math.PI, j ? W : -W), HUE.sand, true)
    .add(24, 1, (i, j) => base((i / 24) * OUT, 0, j ? W : -W), HUE.sand)
  pack.mesh('receiving membrane', under.done(), { side: 'double', spec: 0.15 })
  // more vesicles waiting: whole ones behind, so nothing needs a cut
  const waiting = [V(-60, 37, -30), V(60, 40, -32), V(-104, 52, -40), V(106, 48, -40), V(0, 82, -44)]
  pack.balls(
    'waiting vesicles',
    waiting.map((p) => ({ p, s: R + W })),
    HUE.peach,
    { spec: 0.15 },
  )
  // channels for calcium left and right of the docked one, receptors below
  const stud = (r1: number, h: number) => new THREE.CylinderGeometry(r1, r1 * 0.86, h, 20),
    gates = [V(-34, 0, 1), V(34, 0, 1)],
    seats = [-66, -44, -22, 0, 22, 44, 66].map((x) => V(x, low + 2, 2))
  pack
    .swarm(
      'calcium channels',
      stud(4.6, 12),
      gates.map((p) => ({ p })),
      HUE.sea,
      { spec: 0.2 },
    )
    .swarm(
      'receptors',
      stud(5, 13),
      seats.map((p) => ({ p })),
      HUE.blue,
      { spec: 0.2 },
    )
  const T = moments(72),
    r = rng(23),
    calcium = Array.from({ length: 26 }, (_, i) => {
      const g = gates[i % 2],
        s = i % 2 ? 1 : -1,
        from = V(g.x + s * (6 + r() * 34) - s * 8, -6 - r() * 7, 6 + r() * 6),
        // they gather between the channel and the vesicle, never in it
        to = V(s * (24 + r() * 26), 9 + r() * 24, 9 + r() * 10),
        a = 0.08 + (i / 26) * 0.16
      return along([from, V(g.x, -9, 7), V(g.x, 9, 7), to], a, a + 0.16)
    }),
    centreAt = R + steps[0][1] - R * Math.cos(Math.PI) - R,
    N = 84,
    cargo = Array.from({ length: N }, (_, i) => {
      const home = randomDir(r).multiplyScalar((R - W - 2.6) * Math.cbrt(r() * 0.97 + 0.03))
      home.z = -Math.abs(home.z) * 0.9 + 1
      const lowFirst = (home.y + R) / (2 * R),
        a = 0.47 + lowFirst * 0.11 + r() * 0.03,
        seat = seats[Math.floor(r() * seats.length)],
        bound = i < 21,
        goal = bound
          ? seats[i % 7].clone().add(V(((i % 3) - 1) * 3.4, 8.4, 3 + (i % 2) * 2))
          : V(seat.x * (0.7 + 0.7 * r()) + (r() - 0.5) * 24, -5.5 - r() * 13, 2 + r() * 12)
      return { home: home.add(V(0, centreAt, 0)), a, goal, wide: r() * 0.12 }
    }),
    way = cargo.map(({ home, a, goal, wide }) =>
      along(
        [home, V(home.x * 0.18, 4, 3), V(home.x * 0.25 + goal.x * 0.12, -7, 4), goal],
        a,
        a + 0.26 + wide,
      ),
    )
  pack
    .balls(
      'calcium',
      T.map((t) => calcium.map((f) => ({ p: f(t), s: 1.9 }))),
      HUE.leaf,
      { times: T, spec: 0.3 },
    )
    .balls(
      'messenger',
      T.map((t) =>
        way.map((f, i) => ({
          // the vesicle comes down a little as it opens, and takes its load along
          p: f(t).add(V(0, -5 * ease(0.38, 0.49, t) * (1 - ease(cargo[i].a, cargo[i].a + 0.1, t)))),
          s: 1.75,
        })),
      ),
      HUE.honey,
      { times: T, spec: 0.3 },
    )
  return { 'synapse-0': pack, points: { centreAt, low, seats, gates, waiting } }
}

/** 3J7R, cut open along its tunnel: a ribosome on the channel Sec61. Both are measured, and so is
 * the way through the tunnel. The new chain, the membrane and the way there are drawn. */
function factory() {
  const raw = readEntry('3J7R').atoms,
    SEC = '123',
    sec0 = raw.filter((a) => SEC.includes(a.chain)),
    ribo0 = raw.filter((a) => !SEC.includes(a.chain)),
    // from where amino acids are joined to the channel, by the widest way
    tunnel = [
      [300, 278, 272],
      [308, 276, 278],
      [315, 274, 285],
      [319, 268, 297],
      [329, 264, 301],
      [340, 264, 302],
      [351, 264, 304],
      [359, 264, 310],
      [370, 266, 312],
      [378, 270, 318],
      [385, 274, 325],
      [391, 276, 334],
      [399, 278, 339],
    ].map(([x, y, z]) => V(x, y, z)),
    c = centre(sec0),
    out = centre(ribo0).sub(c),
    // the helices of the channel stand upright in the membrane
    up = V()
  for (const a of sec0) {
    const b = sec0.find((b) => b.chain === a.chain && b.i === a.i + 15)
    if (!b) continue
    const d = b.p.clone().sub(a.p),
      long = d.length()
    if (long > 20 && long < 26 && Math.abs(d.dot(out)) > 0.6 * long * out.length())
      up.addScaledVector(d, Math.sign(d.dot(out)))
  }
  up.normalize()
  const lean = tunnel[0].clone().sub(tunnel.at(-1)!),
    m = frame(sec0, { c, up, front: lean.clone().cross(up) }),
    sec = moved(sec0, m),
    ribo = moved(ribo0, m),
    way = tunnel.map((p) => p.clone().applyMatrix4(m)),
    zAt = (y: number) => {
      const k = way.findIndex((p) => p.y < y)
      return k < 0 ? way.at(-1)!.z : way[Math.max(0, k)].z
    },
    clear = (p: Vector3, r: number) =>
      !way.some((w) => Math.hypot(w.x - p.x, w.y - p.y) < r && p.z > w.z - r),
    // one protein of the large part shares its letter with the small part, but not its place
    minor = new Set(ribo.filter((a, i) => a.chain === 'S' && !(ribo0[i].p.x > 285 && ribo0[i].p.y < 243))),
    cut = ribo.filter((a) => a.p.z < zAt(a.p.y) + 1 && clear(a.p, 10)),
    body = new Bench()
      .skin(
        'ribosome',
        cut,
        (a) =>
          minor.has(a) ? (a.name === 'P' ? HUE.amber : HUE.brick) : a.name === 'P' ? HUE.blue : HUE.navy,
        { h: 4.6, r: 5.8, shade: 1.2, reach: 10 },
      )
      .shape(),
    gate = sec.filter((a) => a.p.z < 2 && clear(a.p, 7)),
    T = moments(72),
    // the ribosome comes from above and lands on the channel
    lift = (t: number) => 46 * (1 - ease(0.02, 0.18, t)),
    door = way.at(-1)!,
    below = V(door.x, -34, door.z + 3),
    knot = V(36, -84, 10),
    line = new THREE.CatmullRomCurve3(
      [...way, V(door.x, -14, door.z + 2), below, V(24, -56, 10), knot],
      false,
      'centripetal',
    ),
    LONG = line.getLength(),
    SIGNAL = 14,
    N = 104,
    STEP = 3.9,
    // how much of the chain has been made; it starts with the signal just outside the tunnel
    made = (t: number) => 118 + (LONG + N * STEP + 30 - 118) * Math.max(0, (t - 0.2) / 0.68),
    side = V(-31, 0, 8),
    ball = Array.from({ length: N }, (_, i) => {
      const q = 18.5 * Math.cbrt(0.04 + (0.96 * ((i * 37) % N)) / N),
        a = i * 0.72,
        b = i * 0.31
      return knot
        .clone()
        .add(V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).multiplyScalar(q))
    }),
    DOOR = LONG - 112,
    beads = T.map((t) =>
      ball.map((home, i) => {
        const s = made(t) - i * STEP,
          up = V(0, lift(t), 0)
        if (s <= 0) return { p: way[0].clone().add(up), s: 1e-3 }
        const on = line.getPointAt(Math.min(1, s / LONG)),
          y = on.y > -10 ? lift(t) : 0,
          p = on.add(V(0, y, 0)),
          size = 3.4 * ease(0, 6, s)
        if (i < SIGNAL) {
          // the signal steps out of the channel sideways and stays in the membrane
          const a = (i * 100 * Math.PI) / 180,
            seat = side.clone().add(V(Math.cos(a) * 3.4, 17 - i * 2.7, Math.sin(a) * 3.4))
          return { p: p.lerp(seat, ease(DOOR - 6, DOOR + 62, s)), s: size }
        }
        return { p: p.lerp(home, ease(LONG - 22, LONG + 14, s)), s: size }
      }),
    ),
    pack = new Bench()
      .skin('channel', gate, HUE.sea, { h: 2.6, r: 4.6, shade: 1.2 })
      .done()
      .swarm(
        'ribosome',
        body,
        T.map((t) => [{ p: V(0, lift(t), 0) }]),
        HUE.white,
        { times: T, spec: 0.16 },
      )
      .balls(
        'new protein',
        beads,
        ball.map((_, i) => (i < SIGNAL ? HUE.honey : HUE.berry)),
        { times: T, spec: 0.25 },
      )
  return {
    'factory-0': bilayer(pack, {
      near: 15,
      x: [-190, 190],
      z: [-22, 2],
      room: [
        ...sec,
        ...line.getPoints(30).map((p) => ({ p })),
        ...[-18, -6, 6, 18].map((x) => ({ p: V(x, -15, 0) })),
      ],
    }),
    points: { sec: reach(sec), ribo: reach(ribo), way, LONG, up },
  }
}

/** 2MSC: K-Ras lying on a membrane, three copies of it. The body and how it lies are measured.
 * The tags, the membrane and the ways are drawn; the ubiquitin is 1UBQ. */
function tags() {
  const raw = readEntry('2MSC').atoms,
    ras = of(raw, 'B').filter((a) => !a.het),
    disc = of(raw, 'AC').filter((a) => a.name === 'CA'),
    // the disc is flat: its thin direction is the way through the membrane
    e = frame(disc).elements,
    flat = V(e[2], e[6], e[10]),
    up = flat.multiplyScalar(Math.sign(flat.dot(centre(disc).sub(centre(ras))))),
    m = frame(ras, {
      up,
      front: facing(
        ras,
        of(ras, 'B').filter((a) => a.i === 170 || a.i === 181),
        up,
      ),
    }),
    one = moved(ras, m),
    mid = centre(moved(disc, m)).y,
    end = at(one, 'B', 185),
    body = new Bench()
      .skin(
        'K-Ras',
        one.filter((a) => a.i < 172),
        HUE.sea,
        { h: 1.5, r: 2 },
      )
      .shape(),
    tail = one.filter((a) => a.name === 'CA' && a.i > 168).map((a) => a.p),
    X = [-82, 0, 82],
    LOW = -78,
    T = moments(60),
    // each copy: when it goes up, and when it lets go again
    go = [
      [0.2, 2],
      [0.24, 0.54],
      [0.28, 0.78],
    ],
    high = (k: number, t: number) =>
      ease(go[k][0], go[k][0] + 0.18, t) * (1 - ease(go[k][1], go[k][1] + 0.18, t)),
    place = (k: number, t: number) => {
      const h = high(k, t),
        left = ease(go[k][1], go[k][1] + 0.18, t),
        q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, (1 - h) * [0.5, -0.4, 0.45][k]))
      return { p: V(X[k] + left * [0, -6, 6][k], (1 - h) * LOW, (1 - h) * 6), q }
    },
    on = (k: number, t: number, p: Vector3) => {
      const w = place(k, t)
      return p.clone().applyQuaternion(w.q).add(w.p)
    },
    // the lipid: fifteen carbons in a zigzag, straight into the membrane
    lipid = Array.from({ length: 13 }, (_, i) => end.clone().add(V(i % 2 ? 1.1 : -1.1, 2 + i * 1.55, 0))),
    seatP = at(one, 'B', 181)
      .clone()
      .add(V(0, -2, 5)),
    ub = solid(chain(readEntry('1UBQ').atoms), HUE.honey, { h: 1.7, r: 2.1 }),
    seatU = at(one, 'B', 170)
      .clone()
      .add(V(27, 4, 8)),
    arrive = (seat: Vector3, k: number, from: Vector3, a: number) => (t: number) =>
      on(k, t, seat).add(from.clone().multiplyScalar(1 - ease(a, a + 0.12, t))),
    P = arrive(seatP, 1, V(60, -120, 10), 0.41),
    U = arrive(seatU, 2, V(130, -70, 10), 0.63),
    each = <A>(f: (k: number, t: number) => A) => T.map((t) => X.map((_, k) => f(k, t))),
    lip = (i: number, k: number, t: number) =>
      on(k, t, lipid[i]).add(
        V(-30 + 8 * k, -34, 0).multiplyScalar(1 - ease(0.03 + k * 0.02, 0.15 + k * 0.02, t)),
      ),
    pack = new Pack()
      .swarm('K-Ras', body, each(place), HUE.white, { times: T, spec: 0.18 })
      .balls(
        'tail',
        T.map((t) => X.flatMap((_, k) => tail.map((p) => ({ p: on(k, t, p), s: 2.6 })))),
        HUE.sea,
        { times: T, spec: 0.2 },
      )
      .balls(
        'lipid tag',
        T.map((t) => X.flatMap((_, k) => lipid.map((_, i) => ({ p: lip(i, k, t), s: 1.7 })))),
        HUE.coral,
        { times: T, spec: 0.25 },
      )
      .balls(
        'phosphate',
        T.map((t) =>
          [V(), V(3, 0, 0), V(-1.5, 2.6, 0), V(-1.5, -2.6, 0), V(0, 0, 3)].map((d, i) => ({
            p: P(t).add(d),
            s: i ? 2.5 : 3,
          })),
        ),
        HUE.brick,
        { times: T, spec: 0.3 },
      )
      .swarm(
        'ubiquitin',
        ub.g,
        T.map((t) => [{ p: U(t) }]),
        HUE.white,
        { times: T, spec: 0.18 },
      ),
    y = Math.min(mid, end.y + 20)
  return {
    'tags-0': bilayer(pack, {
      x: [-150, 150],
      z: [-22, 2],
      y,
      near: 6,
      room: X.flatMap((x) => [...lipid, ...one.map((a) => a.p)].map((p) => ({ p: p.clone().add(V(x)) }))),
    }),
    points: { one: reach(one), mid, y, end, seatP, seatU, k170: at(one, 'B', 170), s181: at(one, 'B', 181) },
  }
}

/** 6Q6H, 4YC3, 1UBQ and 6MSE at one scale: the machine that tags cyclin, cyclin with its kinase,
 * the tag, and the shredder. Their shapes are measured; where they stand and all ways are drawn. */
function cyclinEnd() {
  const apc = readEntry('6Q6H').atoms,
    seat = centre(of(apc, 'S')),
    d = seat.clone().sub(centre(apc)),
    tall = V(0.3, 1, 0.2).addScaledVector(d, -V(0.3, 1, 0.2).dot(d) / d.lengthSq()),
    front = d.clone().normalize().applyAxisAngle(tall.clone().normalize(), -0.9),
    m = shift(-190, 30).multiply(frame(apc, { up: tall, front })),
    tagger = moved(apc, m),
    hold = seat.clone().applyMatrix4(m),
    pair = chain(readEntry('4YC3').atoms),
    B = of(pair, 'B'),
    turned = moved(pair, frame(pair, { front: V(0, 0.2, 1), up: centre(B).sub(centre(of(pair, 'A'))) })),
    kin = solid(
      of(turned, 'A').filter((a) => a.name !== 'O'),
      HUE.coral,
      { h: 2.4, r: 2.6 },
    ),
    kin2 = solid(
      of(turned, 'A').filter((a) => a.name !== 'O'),
      HUE.stone,
      { h: 2.4, r: 2.6 },
    ),
    cyc = solid(
      of(turned, 'B').filter((a) => a.name !== 'O'),
      HUE.berry,
      { h: 2.4, r: 2.6 },
    ),
    ub = solid(chain(readEntry('1UBQ').atoms), HUE.honey, { h: 2.4, r: 2.5 }),
    mill = readEntry('6MSE').atoms.filter((a) => !a.het && a.name === 'CA'),
    up = centre(of(mill, 'NOPQRST')).sub(centre(of(mill, 'nopqrst'))),
    c = centre(of(mill, 'NOPQRSTnopqrst')),
    out = centre(of(mill, 'u')).sub(c),
    m2 = shift(196, -62).multiply(frame(mill, { c, up, front: out.clone().cross(up) })),
    shred = moved(mill, m2),
    mouth = centre(of(shred, 'u')),
    CORE = 'GHIJKLMNOPQRSTghijklmnopqrst',
    MOTOR = 'ABCDEF',
    T = moments(72),
    side = V(46, -6, 26),
    site = hold.clone().add(side),
    start = site.clone().add(V(6, -128, 40)),
    // cyclin: comes, waits for its tags, crosses over, goes in
    come = along([start, site.clone().add(V(30, -60, 40)), site], 0, 0.16),
    cross = along(
      [
        site,
        V(-10, 120, 60),
        V(mouth.x - 70, mouth.y + 50, 50),
        mouth.clone().add(V(8, 14, 20)),
        mouth.clone().add(V(-14, -26, -14)),
      ],
      0.46,
      0.76,
    ),
    cycAt = (t: number) => (t < 0.46 ? come(t) : cross(t)),
    apart = kin.c.clone().sub(cyc.c),
    fall = along([site.clone().add(apart), V(-60, -70, 40), V(-20, -110, 40)], 0.47, 0.72),
    kinAt = (t: number) => (t < 0.47 ? cycAt(t).add(apart) : fall(t)),
    off = ease,
    gone = (t: number) => 1 - ease(0.7, 0.77, t),
    ubAt = (i: number, t: number) => {
      const own = V(20 + i * 23, 20 + (i % 2) * 14, 16),
        on = cycAt(Math.min(t, 0.72)).add(own),
        a = 0.17 + i * 0.065,
        far = V(130, 90 - i * 30, 40).multiplyScalar(1 - ease(a, a + 0.1, t)),
        free = V(-6 - i * 34, 44 - (i % 2) * 20, 10).multiplyScalar(ease(0.71, 0.95, t))
      return on.add(far).add(free)
    },
    bits = Array.from({ length: 46 }, (_, i) => {
      const a = 0.77 + (i / 46) * 0.13,
        low = V(196, -62 - 80, 0),
        k = Math.floor(i / 6),
        end = V(
          196 - 78 + ((k * 3) % 8) * 22 + (i % 6) * 3.4,
          -166 - (k % 3) * 13 + Math.sin(i * 1.7) * 3,
          14,
        )
      return { a, go: along([low, low.clone().lerp(end, 0.4), end], a, a + 0.1) }
    }),
    pack = new Bench()
      .skin(
        'tagger',
        tagger.filter((a, i) => a.chain !== 'S' && i % 2),
        (a) => (a.chain === 'R' ? HUE.plum : HUE.lilac),
        {
          h: 5.2,
          r: 5.8,
          shade: 1.2,
          reach: 15,
        },
      )
      .skin(
        'shredder',
        shred.filter((a) => !'uv'.includes(a.chain) && a.i % 3 === 0),
        (a) => (CORE.includes(a.chain) ? HUE.sea : MOTOR.includes(a.chain) ? HUE.amber : HUE.mint),
        { h: 5.4, r: 5.6, shade: 1.2, reach: 15 },
      )
      .done()
      .swarm(
        'cyclin',
        cyc.g,
        T.map((t) => [{ p: cycAt(t), s: Math.max(1e-3, gone(t)) }]),
        HUE.white,
        {
          times: T,
          spec: 0.18,
        },
      )
      .swarm(
        'CDK1, at work',
        kin.g,
        T.map((t) => [{ p: kinAt(t), s: Math.max(1e-3, 1 - off(0.52, 0.56, t)) }]),
        HUE.white,
        {
          times: T,
          spec: 0.18,
        },
      )
      .swarm(
        'CDK1, stopped',
        kin2.g,
        T.map((t) => [{ p: kinAt(t), s: Math.max(1e-3, off(0.5, 0.52, t)) }]),
        HUE.white,
        {
          times: T,
          spec: 0.18,
        },
      )
      .swarm(
        'ubiquitin',
        ub.g,
        T.map((t) =>
          [0, 1, 2, 3].map((i) => ({
            p: ubAt(i, t),
            q: new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), i * 1.2),
          })),
        ),
        HUE.white,
        { times: T, spec: 0.18 },
      )
      .balls(
        'pieces',
        T.map((t) => bits.map((b) => ({ p: b.go(t), s: 1e-3 + 3.6 * ease(b.a, b.a + 0.02, t) }))),
        HUE.berry,
        { times: T, spec: 0.25 },
      )
  return {
    'cyclin-end-0': pack,
    points: { tagger: reach(tagger), shred: reach(shred), hold, site, mouth, apart, last: kinAt(1) },
  }
}

/** 3SN6, 6R3Q, 1ATP, 8JFK and 1GPA at one scale: every protein between adrenaline and glycogen.
 * Their shapes are measured. The glycogen is drawn as a ball of its measured size; the places,
 * the ways and the switching from gray to color are drawn too. */
function cascade() {
  const Y = 190,
    lite = { h: 3, r: 3.2, reach: 9 },
    bare = (atoms: Residue[]) => atoms.filter((a) => ['CA', 'CB'].includes(a.name)),
    // the receptor with its G protein
    e1 = readEntry('3SN6'),
    gs = chain(e1.atoms).filter((a) => a.chain !== 'N' && (a.chain !== 'R' || a.i < 1000)),
    R = of(gs, 'R'),
    up1 = upright(
      e1.spans.filter((s) => s.chain === 'R' && s.a < 1000),
      R,
      centre(R).add(centre(R).sub(centre(of(gs, 'AB')))),
    ),
    m1 = frame(R, {
      up: up1,
      front: centre(of(gs, 'B'))
        .sub(centre(of(gs, 'A')))
        .cross(up1),
    }),
    y1 = membraneOf(
      e1.spans.filter((s) => s.a < 1000),
      moved(R, m1),
      'R',
    ),
    g1 = moved(bare(gs), shift(-345, Y - y1).multiply(m1)),
    // the enzyme that makes cyclic AMP
    e2 = readEntry('6R3Q'),
    ac = of(chain(e2.atoms), 'A'),
    ga = of(chain(e2.atoms), 'B'),
    up2 = upright(
      e2.spans.filter((s) => s.chain === 'A'),
      ac,
      centre(ac).add(centre(ac).sub(centre(ga))),
    ),
    m2 = frame(ac, { up: up2, front: up2.clone().cross(centre(ga).sub(centre(ac))) }),
    y2 = membraneOf(e2.spans, moved(ac, m2), 'A'),
    to2 = shift(-190, Y - y2).multiply(m2),
    g2 = moved(bare(ac), to2),
    dock = centre(moved(ga, to2)),
    lay = (atoms: Residue[], at: Vector3, opt?: Parameters<typeof frame>[1]) =>
      moved(atoms, shift(at.x, at.y, at.z).multiply(frame(atoms, opt))),
    pka = lay(bare(of(chain(readEntry('1ATP').atoms), 'E')), V(-300, -30, 0)),
    phk = lay(readEntry('8JFK').atoms, V(-40, -20, 0)),
    gp = lay(bare(chain(readEntry('1GPA').atoms)), V(168, 38, 0)),
    T = moments(72),
    pack = new Pack(),
    /** gray until time `a`, then in its own color */
    turnsOn = (name: string, atoms: Residue[], color: string, a: number, look = lite) => {
      for (const [k, c] of [
        [0, HUE.stone],
        [1, color],
      ] as const) {
        const s = solid(atoms, c, look)
        pack.swarm(
          name + (k ? ', on' : ', off'),
          s.g,
          T.map((t) => [
            { p: s.c, s: Math.max(1e-3, k ? ease(a, a + 0.03, t) : 1 - ease(a + 0.025, a + 0.05, t)) },
          ]),
          HUE.white,
          { times: T, spec: 0.18 },
        )
      }
      return centre(atoms)
    },
    drawn = (name: string, atoms: Residue[], color: string) => {
      const s = solid(atoms, color, lite)
      pack.swarm(name, s.g, [{ p: s.c }], HUE.white, { spec: 0.18 })
      return s.c
    }
  drawn('receptor', of(g1, 'R'), HUE.blue)
  drawn('G protein, beta and gamma', of(g1, 'BG'), HUE.sand)
  const alpha = solid(of(g1, 'A'), HUE.amber, lite),
    slide = along(
      [
        alpha.c,
        alpha.c
          .clone()
          .lerp(dock, 0.5)
          .add(V(0, -26, 26)),
        dock,
      ],
      0.1,
      0.2,
    )
  pack.swarm(
    'G protein, alpha',
    alpha.g,
    T.map((t) => [{ p: slide(t) }]),
    HUE.white,
    { times: T, spec: 0.18 },
  )
  turnsOn('cyclase', g2, HUE.iris, 0.19)
  const kinase = turnsOn('PKA', pka, HUE.coral, 0.4),
    big = turnsOn('phosphorylase kinase', phk, HUE.mauve, 0.54, { h: 5.2, r: 6, reach: 15 }),
    cutter = turnsOn('phosphorylase', gp, HUE.sea, 0.68, { h: 3.4, r: 3.4, reach: 9 }),
    r = rng(77),
    seat = centre(of(g1, 'R')).add(V(0, 30, 16)),
    comes = along([seat.clone().add(V(-50, 70, 20)), seat.clone().add(V(-10, 40, 20)), seat], 0, 0.09),
    camp = Array.from({ length: 16 }, (_, i) => {
      const from = centre(g2).add(V(0, -62, 24)),
        a = 0.21 + i * 0.008,
        near = randomDir(r).multiplyScalar(42 + 26 * r())
      near.z = Math.abs(near.z) + 14
      return along(
        [
          from,
          from
            .clone()
            .lerp(kinase, 0.5)
            .add(V(24 * (r() - 0.5), 10, 30)),
          kinase.clone().add(near),
        ],
        a,
        a + 0.14,
      )
    }),
    marks = (from: Vector3, to: Vector3, a: number, n: number, wide: number) =>
      Array.from({ length: n }, (_, i) => {
        const d = V((r() - 0.7) * wide, (i / (n - 1) - 0.5) * 1.5 * wide, 34 + 20 * r()),
          s = a + i * 0.008
        return {
          a: s,
          go: along(
            [
              from.clone().add(V(20, 0, 30)),
              from
                .clone()
                .lerp(to, 0.5)
                .add(V(0, 40, 50)),
              to.clone().add(d),
            ],
            s,
            s + 0.09,
          ),
        }
      }),
    phosphates = [...marks(kinase, big, 0.44, 6, 80), ...marks(big, cutter, 0.58, 6, 40)]
  // glycogen: chains of glucose that branch as they grow outwards
  const C = V(368, -34, 0),
    RAD = 100,
    beads: Vector3[] = [],
    grow = (p: Vector3, dir: Vector3, left: number) => {
      for (let i = 0; i < 9; i++) {
        dir = dir.clone().addScaledVector(randomDir(r), 0.42).normalize()
        p = p.clone().addScaledVector(dir, 7.6)
        if (p.length() > RAD) return
        beads.push(p)
        if (left && i === 5) grow(p, dir.clone().addScaledVector(randomDir(r), 1.1).normalize(), left - 1)
      }
      if (left) grow(p, dir, left - 1)
    }
  for (let k = 0; k < 9; k++) {
    const d = V(
      Math.cos(k * 2.4) * Math.sqrt(1 - ((k - 4) / 4.6) ** 2),
      (k - 4) / 4.6,
      Math.sin(k * 2.4) * Math.sqrt(1 - ((k - 4) / 4.6) ** 2),
    )
    grow(d.clone().multiplyScalar(8), d, 5)
  }
  const seen = beads.filter((p) => p.z > -30),
    rim = seen
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => p.length() > 62 && p.z > 0)
      .sort((a, b) => a.p.x - b.p.x)
      .filter((_, i) => i % 2 === 0)
      .slice(0, 100),
    free = rim.map(({ i, p }, k) => {
      const home = p.clone().add(C),
        a = 0.71 + (k / rim.length) * 0.17,
        goal = V(90 + ((k * 0.618) % 1) * 190 + r() * 20 + (k % 3) * 30, -96 - r() * 84, 30 + r() * 20)
      return {
        i,
        go: along(
          [
            home,
            home.clone().add(V(-16, 6, 26)),
            home
              .clone()
              .lerp(goal, 0.6)
              .add(V(-10, 0, 30)),
            goal,
          ],
          a,
          a + 0.13,
        ),
      }
    }),
    loose = new Set(free.map((f) => f.i))
  pack
    .balls(
      'glycogen',
      seen.filter((_, i) => !loose.has(i)).map((p) => ({ p: p.clone().add(C), s: 5 })),
      HUE.leaf,
      { spec: 0.2 },
    )
    .balls(
      'glucose',
      T.map((t) => free.map((f) => ({ p: f.go(t), s: 5 }))),
      HUE.leaf,
      { times: T, spec: 0.25 },
    )
    .balls(
      'adrenaline',
      T.map((t) => [V(), V(8, 3, 0), V(-7, 4, 0), V(1, 8, 0)].map((d) => ({ p: comes(t).add(d), s: 5.6 }))),
      HUE.honey,
      { times: T, spec: 0.3 },
    )
    .balls(
      'cyclic AMP',
      T.map((t) =>
        camp.map((f, i) => ({ p: f(t), s: 1e-3 + 6 * ease(0.21 + i * 0.008, 0.24 + i * 0.008, t) })),
      ),
      HUE.honey,
      { times: T, spec: 0.3 },
    )
    .balls(
      'phosphates',
      T.map((t) => phosphates.map((p) => ({ p: p.go(t), s: 1e-3 + 7.5 * ease(p.a, p.a + 0.02, t) }))),
      HUE.brick,
      { times: T, spec: 0.3 },
    )
  return {
    'cascade-0': bilayer(pack, {
      x: [-450, 470],
      z: [-14, 2],
      y: Y,
      gap: 10,
      room: [...of(g1, 'R'), ...g2],
      near: 12,
    }),
    points: {
      g1: reach(g1),
      g2: reach(g2),
      dock,
      kinase,
      big,
      phk: reach(phk),
      cutter,
      gp: reach(gp),
      n: seen.length,
      rim: rim.length,
    },
  }
}

/** 1JDH, 1O9U, 4F0A and 1UBQ at one scale: beta-catenin, the kinase GSK3, Wnt on its receptor,
 * and ubiquitin are measured. The rest is drawn: the threads of the destruction complex, the
 * part of the receptor in the membrane, both membranes, the DNA, and all ways. */
function wnt() {
  const TOP = 190,
    LOW = -150,
    LINE = -262,
    slim = (atoms: Residue[]) => atoms.filter((a) => ['CA', 'CB', 'C'].includes(a.name)),
    big = { h: 3.2, r: 3, reach: 9 },
    raw = slim(of(chain(readEntry('1JDH').atoms), 'A')).filter((a) => a.i > 149),
    cat = solid(moved(raw, frame(raw)), HUE.sea, big),
    g3 = slim(of(chain(readEntry('1O9U').atoms), 'A')),
    HOME = V(70, 20, 0),
    gsk = moved(g3, shift(HOME.x + 62, HOME.y + 34, -8).multiply(frame(g3))),
    ub = solid(slim(chain(readEntry('1UBQ').atoms)), HUE.honey, { h: 2.6, r: 2.8, reach: 9 }),
    w = readEntry('4F0A').atoms.filter((a) => !a.het),
    crd0 = of(w, 'A'),
    wnt0 = of(w, 'B'),
    FZ = V(-215, TOP + 52, 0),
    m = shift(FZ.x, FZ.y, 0).multiply(
      frame(crd0, { up: centre(wnt0).sub(centre(crd0)), front: V(0.2, 0.3, 1) }),
    ),
    crd = slim(moved(crd0, m)),
    sig = solid(slim(moved(wnt0, m)), HUE.honey, big),
    T = moments(80),
    r = rng(19),
    OFF = 0.42,
    born = (i: number) => (i < 4 ? 0.0 + i * 0.085 : i < 6 ? 0.33 + (i - 4) * 0.06 : 0.44 + (i - 6) * 0.036),
    // where each copy ends: the first four are destroyed, two get stuck, the others stay free
    held = V(HOME.x - 22, HOME.y - 26, 26),
    PORE = 262,
    rest = [
      held,
      held,
      held,
      held,
      held,
      V(HOME.x + 20, HOME.y + 92, 24),
      V(150, LINE + 32, 10),
      V(-20, LINE + 34, 10),
      V(318, LINE + 33, 10),
      V(-330, 84, 0),
      V(-168, 70, 10),
      V(-372, -8, 14),
      V(-120, -84, 18),
      V(-215, 0, 0),
      V(-310, -92, 6),
      V(300, -36, 14),
    ],
    lean = rest.map((_, i) =>
      i === 5 ? 0.25 : i < 5 ? -0.2 : i < 9 ? [0.06, -0.05, 0.1][i - 6] : (r() - 0.5) * 2.4,
    ),
    ways = rest.map((goal, i) => {
      const from = V(-560, -40 + ((i * 37) % 90), 10),
        b = born(i),
        via =
          i >= 6 && i < 9
            ? [V(-200, -20, 30), V(PORE - 60, -90, 40), V(PORE, LOW - 6, 20), V(PORE - 30, LINE + 70, 24)]
            : i === 15
              ? [V(-100, -90, 50)]
              : [
                  from
                    .clone()
                    .lerp(goal, 0.5)
                    .add(V(0, 20, 10)),
                ]
      return along([from, ...via, goal], b, b + (i < 6 ? 0.1 : i < 9 ? 0.32 : 0.16))
    }),
    at = (i: number, t: number) =>
      ways[i](t).add(i > 8 ? V(Math.sin(t * 9 + i) * 5, Math.cos(t * 8 + i * 2) * 5, 0) : V()),
    dies = (i: number) => (i < 4 ? born(i) + 0.15 : 9),
    turn = (i: number, t: number) =>
      new THREE.Quaternion().setFromAxisAngle(
        V(0, 0, 1),
        lean[i] + (1 - ease(born(i), born(i) + 0.14, t)) * 0.9,
      ),
    bits = Array.from({ length: 4 * 14 }, (_, k) => {
      const i = Math.floor(k / 14),
        d = randomDir(r)
      d.z = Math.abs(d.z)
      return { i, from: held.clone().add(V((((k % 14) - 6.5) / 6.5) * 46, d.y * 12, 8)), d }
    }),
    cx = (t: number) => ease(OFF, OFF + 0.03, t),
    thread = (color: string) => {
      const c = HOME.clone(),
        p = [
          V(-78, 20, 4),
          V(-52, 44, 0),
          V(-10, 30, -6),
          V(18, 52, 0),
          V(50, 66, -2),
          V(96, 60, 6),
          V(112, 22, 4),
          V(84, -8, 0),
          V(44, 0, -4),
          V(46, -44, 0),
          V(10, -64, 0),
          V(-40, -58, 4),
          V(-86, -40, 4),
        ]
      return new Bench()
        .cord(
          't',
          p.map((q) => q.add(c)),
          color,
          6,
          10,
        )
        .all()
    },
    pack = new Pack()
  // the complex: at work in color, stopped in gray
  for (const [name, color, s] of [
    ['at work', HUE.plum, (t: number) => 1 - ease(OFF + 0.025, OFF + 0.05, t)],
    ['stopped', HUE.stone, cx],
  ] as const) {
    const kin = solid(gsk, color === HUE.plum ? HUE.mauve : HUE.stone, big),
      own = thread(color).translate(-HOME.x, -HOME.y, 0)
    pack
      .swarm(
        'threads, ' + name,
        own,
        T.map((t) => [{ p: HOME, s: Math.max(1e-3, s(t)) }]),
        HUE.white,
        { times: T },
      )
      .swarm(
        'kinase, ' + name,
        kin.g,
        T.map((t) => [{ p: kin.c, s: Math.max(1e-3, s(t)) }]),
        HUE.white,
        {
          times: T,
          spec: 0.18,
        },
      )
  }
  const lands = along(
    [sig.c.clone().add(V(-150, 130, 40)), sig.c.clone().add(V(-20, 40, 20)), sig.c],
    0.28,
    0.4,
  )
  pack
    .swarm(
      'beta-catenin',
      cat.g,
      T.map((t) =>
        rest.map((_, i) => ({
          p: at(i, t),
          q: turn(i, t),
          s: Math.max(1e-3, 1 - ease(dies(i), dies(i) + 0.02, t)),
        })),
      ),
      HUE.white,
      { times: T, spec: 0.18 },
    )
    .balls(
      'pieces',
      T.map((t) =>
        bits.map((b) => {
          const a = dies(b.i),
            g = ease(a, a + 0.1, t)
          return {
            p: b.from.clone().addScaledVector(b.d, g * 60),
            s: 1e-3 + 5 * ease(a, a + 0.015, t) * (1 - ease(a + 0.04, a + 0.11, t)),
          }
        }),
      ),
      HUE.sea,
      { times: T, spec: 0.2 },
    )
    .swarm(
      'ubiquitin',
      ub.g,
      T.map((t) =>
        [0, 1, 2, 3].flatMap((i) =>
          [0, 1].map((k) => {
            const a = born(i) + 0.1
            return {
              p: held
                .clone()
                .add(V(-52 - k * 25, -20 - k * 12, 14))
                .add(
                  V(-50, -40, 10).multiplyScalar(
                    1 - ease(a, a + 0.035, t) + ease(dies(i), dies(i) + 0.05, t),
                  ),
                ),
              s: Math.max(1e-3, ease(a, a + 0.02, t) * (1 - ease(dies(i) + 0.01, dies(i) + 0.05, t))),
            }
          }),
        ),
      ),
      HUE.white,
      { times: T, spec: 0.18 },
    )
    .swarm(
      'Wnt',
      sig.g,
      T.map((t) => [{ p: lands(t) }]),
      HUE.white,
      { times: T, spec: 0.18 },
    )
  const head = solid(crd, HUE.blue, big),
    barrel = new THREE.CapsuleGeometry(20, 34, 8, 24),
    neck = new THREE.CylinderGeometry(4, 4, 36, 12)
  pack
    .swarm('receptor, outer part', head.g, [{ p: head.c }], HUE.white, { spec: 0.18 })
    .swarm('receptor', barrel, [{ p: V(FZ.x, TOP, 0) }], HUE.blue, { spec: 0.18 })
    .swarm('receptor, neck', neck, [{ p: V(FZ.x, TOP + 28, 0) }], HUE.blue, { spec: 0.18 })
  // the wall of the nucleus: two flat sheets that meet at the pore
  const slab = (x0: number, x1: number) => {
    const s = new THREE.Shape(),
      H = 16
    s.moveTo(x0, LOW - H)
    s.lineTo(x1, LOW - H)
    s.absarc(x1, LOW, H, -Math.PI / 2, Math.PI / 2, false)
    s.lineTo(x0, LOW + H)
    s.absarc(x0, LOW, H, Math.PI / 2, Math.PI * 1.5, false)
    const h = new THREE.Path(),
      K = 9
    h.moveTo(x0, LOW - K)
    h.absarc(x0, LOW, K, Math.PI * 1.5, Math.PI / 2, true)
    h.lineTo(x1, LOW + K)
    h.absarc(x1, LOW, K, Math.PI / 2, -Math.PI / 2, true)
    h.lineTo(x0, LOW - K)
    s.holes.push(h)
    return new THREE.ExtrudeGeometry(s, { depth: 50, bevelEnabled: false, curveSegments: 10 }).translate(
      0,
      0,
      -50,
    )
  }
  pack
    .mesh('wall of the nucleus 1', slab(-640, PORE - 62), { color: HUE.lilac, spec: 0.1 })
    .mesh('wall of the nucleus 2', slab(PORE + 62, 640), { color: HUE.lilac, spec: 0.1 })
  // DNA, 34 per turn and 20 across
  const strand = (o: number) =>
      Array.from({ length: 330 }, (_, i) => {
        const x = -640 + i * 3.9,
          a = (x / 34) * Math.PI * 2 + o
        return V(x, LINE + Math.sin(a) * 9, Math.cos(a) * 9)
      }),
    [s1, s2] = [strand(0), strand(2.4)]
  pack
    .balls(
      'DNA',
      [...s1, ...s2].map((p) => ({ p, s: 3.2 })),
      HUE.navy,
      { spec: 0.2 },
    )
    .sticks(
      'letters',
      s1.map((p, i) => [p, s2[i]] as [Vector3, Vector3]),
      1.1,
      HUE.ice,
    )
  return {
    'wnt-0': bilayer(pack, {
      x: [-640, 640],
      z: [-10, 2],
      y: TOP,
      gap: 11,
      room: Array.from({ length: 9 }, (_, i) => ({ p: V(FZ.x - 16 + i * 4, TOP + (i % 3) * 14 - 14, -4) })),
      near: 9,
    }),
    points: { crd: reach(crd), wnt: sig.c, gsk: reach(gsk), cat: reach(moved(raw, frame(raw))) },
  }
}

/** Two rod-shaped bacteria without their outer membrane, in micrometres, drawn by hand. The net
 * around them is drawn far too coarse, or nothing of it would be seen. On the right it is torn. */
function net() {
  const R = 0.5,
    HALF = 0.72, // of the straight part
    OUT = R + 0.045,
    r = rng(61),
    // a point on the rod: s runs along its outline from one pole to the other, a around it
    CAP = (Math.PI / 2) * OUT,
    LONG = 2 * HALF + 2 * CAP,
    on = (s: number, a: number, o = OUT) => {
      if (s < CAP) {
        const u = s / OUT
        return V(Math.sin(u) * o * Math.cos(a), -HALF - Math.cos(u) * o, Math.sin(u) * o * Math.sin(a))
      }
      if (s > LONG - CAP) {
        const u = (LONG - s) / OUT
        return V(Math.sin(u) * o * Math.cos(a), HALF + Math.cos(u) * o, Math.sin(u) * o * Math.sin(a))
      }
      return V(o * Math.cos(a), -HALF + s - CAP, o * Math.sin(a))
    },
    tear = V(0.42, 0.2, 0.36),
    HOLE = 0.34,
    ROWS = 34,
    pack = new Pack(),
    turned = [spin(0, 0, 0.2).setPosition(-1.05, 0, 0), spin(0, 0, -0.12).setPosition(0.78, 0, 0)]
  turned.forEach((m, k) => {
    const strands: [Vector3, Vector3][] = [],
      links: [Vector3, Vector3][] = [],
      put = (into: [Vector3, Vector3][], a: Vector3, b: Vector3) => {
        const far = Math.min(a.distanceTo(tear), b.distanceTo(tear))
        if (k && far < HOLE) return
        // at the edge of the tear the net is pushed outwards
        const push = (p: Vector3) =>
          k
            ? p
                .clone()
                .addScaledVector(
                  V(p.x, 0, p.z).normalize(),
                  0.11 * Math.max(0, 1 - (p.distanceTo(tear) - HOLE) / 0.16),
                )
            : p
        into.push([push(a).applyMatrix4(m), push(b).applyMatrix4(m)])
      }
    for (let i = 0; i < ROWS; i++) {
      const s = ((i + 0.6) / (ROWS + 0.2)) * LONG,
        round = Math.max(0.05, Math.hypot(on(s, 0).x, on(s, 0).z)),
        n = Math.max(6, Math.round((2 * Math.PI * round) / 0.075)),
        bend = (j: number) => s + 0.012 * Math.sin(j * 1.3 + i * 2.1)
      let left = 4 + Math.floor(r() * 14)
      for (let j = 0; j < n; j++) {
        const a = (j / n) * 2 * Math.PI,
          b = ((j + 1) / n) * 2 * Math.PI
        // strands have ends: now and then one is missing
        if (left-- > 0) put(strands, on(bend(j), a), on(bend(j + 1), b))
        else left = 6 + Math.floor(r() * 16)
        if (i < ROWS - 1 && (j + i) % 2 === 0) {
          const next = ((i + 1.6) / (ROWS + 0.2)) * LONG
          put(links, on(bend(j), a), on(next, a + (r() - 0.5) * 0.06))
        }
      }
    }
    const body = new THREE.CapsuleGeometry(R, 2 * HALF, 24, 64, 1).applyMatrix4(m)
    pack
      .mesh('cell ' + (k + 1), body, { color: HUE.peach, spec: 0.12 })
      .sticks('strands ' + (k + 1), strands, 0.0125, HUE.sea, { spec: 0.2 })
      .sticks('links ' + (k + 1), links, 0.0075, HUE.honey, { spec: 0.2 })
    if (k) {
      const dir = V(tear.x, 0, tear.z).normalize(),
        profile = [
          [0, 0.33],
          [0.05, 0.3],
          [0.1, 0.275],
          [0.15, 0.285],
          [0.22, 0.335],
          [0.32, 0.385],
          [0.42, 0.39],
          [0.52, 0.355],
          [0.6, 0.29],
          [0.66, 0.2],
          [0.69, 0.1],
          [0.7, 0.001],
        ].map(([h, w]) => new THREE.Vector2(w, h)),
        smooth = new THREE.SplineCurve(profile).getPoints(60),
        bulge = new THREE.LatheGeometry(smooth, 64)
          .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir))
          .translate(dir.x * 0.4, tear.y, dir.z * 0.4)
          .applyMatrix4(m)
      pack.mesh('bulge', bulge, { color: HUE.peach, spec: 0.12, side: 'double' })
    }
  })
  return { 'net-0': pack, points: { tear: tear.clone().applyMatrix4(turned[1]) } }
}

/** The walls of two kinds of bacteria, cut, at one scale in ångströms. Drawn by hand from measured
 * distances: left a gap of 220 and a wall of 330, right two membranes as far apart as the pump
 * 5O66 holds them, with one thin layer between. The dye is drawn far too large. */
function stain() {
  const T = moments(48),
    r = rng(83),
    THICK = [238, 568],
    OUTER = 283,
    LEFT = [-790, -70],
    RIGHT = [70, 790],
    pack = new Pack(),
    strands: [Vector3, Vector3][] = [],
    links: [Vector3, Vector3][] = [],
    layer = ([x0, x1]: number[], y: number, z: number, wild: number) => {
      const line: Vector3[] = []
      for (let x = x0; x <= x1; x += 24) line.push(V(x, y + (r() - 0.5) * wild, z + (r() - 0.5) * 6))
      line.slice(1).forEach((p, i) => strands.push([line[i], p]))
      return line
    }
  for (const z of [0, -34]) {
    let below: Vector3[] | undefined
    for (let y = THICK[0] + 8; y <= THICK[1]; y += 29) {
      const line = layer(LEFT, y, z, 12)
      if (below) line.forEach((p, i) => (i + Math.round(y / 29)) % 2 === 0 && links.push([below![i], p]))
      below = line
    }
    layer(RIGHT, 178, z, 9)
  }
  const thin = strands.filter(([a]) => a.x > 0)
  thin.forEach(([a], i) => i % 2 === 0 && links.push([a, a.clone().add(V(4, -20, 0))]))
  pack
    .sticks('strands', strands, 6.2, HUE.sea, { spec: 0.2 })
    .sticks('links', links, 3.4, HUE.honey, { spec: 0.2 })
  bilayer(pack, { x: LEFT as [number, number], z: [-20, 4], gap: 11 })
  bilayer(pack, { x: RIGHT as [number, number], z: [-20, 4], gap: 11 })
  // the outer membrane comes off in pieces when the alcohol comes
  const heads: Vector3[] = [],
    tails: [Vector3, Vector3][] = [],
    PIECES = 5,
    wide = (RIGHT[1] - RIGHT[0]) / PIECES,
    which = (x: number) => Math.max(0, Math.min(PIECES - 1, Math.floor((x - RIGHT[0]) / wide))),
    loose = (p: Vector3, t: number) => {
      const k = which(p.x),
        a = 0.46 + ((k * 3) % 5) * 0.025,
        g = ease(a, a + 0.3, t),
        c = V(RIGHT[0] + (k + 0.5) * wide, OUTER, 0),
        turn = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), [0.7, -0.5, 0.4, -0.8, 0.6][k] * g)
      return p
        .clone()
        .sub(c)
        .applyQuaternion(turn)
        .add(c)
        .add(V((k - 2) * 60 * g, 760 * g, 0))
    }
  for (const z of [4, -6, -16])
    for (let x = RIGHT[0]; x <= RIGHT[1]; x += 11)
      for (const s of [1, -1]) {
        const p = V(x + (z === -6 ? 5 : 0), OUTER + s * 18, z)
        heads.push(p)
        for (const k of [-1, 1])
          tails.push([p.clone().add(V(k * 1.7, -s * 3, 0)), p.clone().add(V(k * 2, -s * 17.3, 0))])
      }
  const S = [0, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.86, 1]
  pack
    .balls(
      'outer membrane heads',
      S.map((t) => heads.map((p) => ({ p: loose(p, t), s: 4.3 }))),
      HUE.stone,
      { times: S, spec: 0.1 },
    )
    .sticks(
      'outer membrane tails',
      S.map((t) => tails.map(([a, b]) => [loose(a, t), loose(b, t)] as [Vector3, Vector3])),
      1.15,
      HUE.sand,
      { times: S, spec: 0.1 },
    )
  // the dye goes into both cells; the alcohol takes it out of one
  const N = 96,
    dye = [LEFT, RIGHT].flatMap(([x0, x1], side) =>
      Array.from({ length: N }, (_, i) => {
        const home = V(
            x0 + 22 + ((i * 0.618) % 1) * (x1 - x0 - 44),
            -46 - ((i * 0.7548) % 1) * 176,
            (r() - 0.5) * 20,
          ),
          from = V(home.x + (r() - 0.5) * 200, 700 + r() * 260, 20),
          a = r() * 0.12,
          come = along([from, V(home.x + (r() - 0.5) * 40, 300, 16), home], a, a + 0.25),
          out = V(home.x + (r() - 0.5) * 260, 760 + r() * 240, 20),
          b = 0.56 + r() * 0.2,
          leave = along([home, V(home.x + (r() - 0.5) * 60, 150, 16), out], b, b + 0.22)
        return (t: number) => (side && t > b ? leave(t) : come(t)).add(V(0, Math.sin(t * 20 + i) * 3, 0))
      }),
    )
  pack.balls(
    'dye',
    T.map((t) => dye.map((f) => ({ p: f(t), s: 14 }))),
    HUE.plum,
    { times: T, spec: 0.25 },
  )
  return { 'stain-0': pack, points: { strands: strands.length, links: links.length, tails: tails.length } }
}

export const signalsAndNerves = {
  address,
  prion,
  phosphate,
  'light-gate': lightGate,
  cyclase,
  through,
  resting,
  'sodium-gate': sodiumGate,
  pair,
  'wall-drugs': wallDrugs,
  shredder,
  efflux,
  pore,
  impulse,
  myelin,
  synapse,
  factory,
  tags,
  'cyclin-end': cyclinEnd,
  cascade,
  wnt,
  net,
  stain,
}
