// Writes packs: small binary files that go to the graphics chip almost unchanged. Positions
// are stored as 16-bit numbers inside a box, so an atom costs 12 bytes and a lipid 20.
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import * as THREE from 'three'
import type { BufferGeometry, Quaternion, Vector3 } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { ArrayName, Look, Part, Slab } from '../../src/atlas/types'
import { ARRAYS, squeeze, type Numbers } from '../../src/atlas/packing'
import { HUE } from '../../src/atlas/palette'

export interface Item {
  p: Vector3
  q?: Quaternion
  s?: number
}
type Color = THREE.ColorRepresentation
const color = new THREE.Color()
const rgb = (c: Color) => {
  color.set(c)
  // stored as sRGB, so eight bits are enough in the shadows
  const { r, g, b } = color.convertLinearToSRGB()
  return [r, g, b]
}
const i16 = (x: number) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)
const i8 = (x: number) => Math.round(Math.max(-1, Math.min(1, x)) * 127)

/** Triangles that meet share their corner points, which makes a mesh four times smaller. */
function shared(g: BufferGeometry) {
  const x = g.clone()
  x.deleteAttribute('uv')
  return mergeVertices(x, 1e-5)
}

export class Pack {
  private parts: Part[] = []
  private numbers = new Map<Slab, Numbers>()

  private slab(type: ArrayName, size: number, data: ArrayLike<number>): Slab {
    const a = ARRAYS[type].from(data),
      out = { type, size, offset: 0, length: a.length }
    this.numbers.set(out, a)
    return out
  }
  private box(points: Iterable<Vector3>): Part['box'] {
    const b = new THREE.Box3()
    for (const p of points) b.expandByPoint(p)
    const c = b.getCenter(new THREE.Vector3()),
      s = b.getSize(new THREE.Vector3())
    return [c.x, c.y, c.z, Math.max(s.x, s.y, s.z) / 2 || 1]
  }
  private points(list: Vector3[], [x, y, z, h]: Part['box'], w?: (i: number) => number) {
    const out = new Int16Array(list.length * 4)
    list.forEach((p, i) =>
      out.set([i16((p.x - x) / h), i16((p.y - y) / h), i16((p.z - z) / h), w ? i16(w(i)) : 0], i * 4),
    )
    return this.slab('Int16', 4, out)
  }
  private colors(list: Color[], seeds?: number[]) {
    return this.slab(
      'Uint8',
      4,
      list.flatMap((c, i) => [
        ...rgb(c).map((x) => Math.round(x * 255)),
        Math.round((seeds?.[i] ?? 0) * 255),
      ]),
    )
  }
  private delays(delays: number[][] | undefined, n: number, states: number) {
    return Array.from({ length: Math.max(1, states - 1) }, (_, k) =>
      this.slab(
        'Uint8',
        4,
        Array.from({ length: n }, (_, i) => [
          Math.round((delays?.[k]?.[i] ?? (i * 0.618034) % 1) * 255),
          0,
          0,
          0,
        ]).flat(),
      ),
    )
  }
  private shape(gs: BufferGeometry[], box: Part['box'], paint?: Color): Record<string, Slab[]> {
    if (gs.length === 1) gs = [shared(gs[0])]
    const g = gs[0],
      n = g.attributes.position.count,
      at = (x: BufferGeometry, name: string) =>
        Array.from({ length: n }, (_, i) =>
          new THREE.Vector3().fromBufferAttribute(x.attributes[name] as THREE.BufferAttribute, i),
        ),
      col = g.attributes.color
    const colors = Array.from({ length: n }, (_, i) =>
      col ? new THREE.Color(col.getX(i), col.getY(i), col.getZ(i)) : new THREE.Color(paint ?? HUE.white),
    )
    const index = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i)
    return {
      position: gs.map((x) => this.points(at(x, 'position'), box)),
      normal: gs.map((x) =>
        this.slab(
          'Int8',
          4,
          at(x, 'normal').flatMap((v) => [i8(v.x), i8(v.y), i8(v.z), 0]),
        ),
      ),
      color: [this.colors(colors)],
      index: [this.slab(n > 65535 ? 'Uint32' : 'Uint16', 1, index)],
    }
  }
  private times = (n: number, times?: number[]) =>
    times ?? Array.from({ length: n }, (_, i) => (n > 1 ? i / (n - 1) : 0))

  /** One surface. Give several geometries with the same points to make it change shape. */
  mesh(
    name: string,
    g: BufferGeometry | BufferGeometry[],
    look: Look & { color?: Color; times?: number[] } = {},
  ) {
    const { color: paint, times, ...rest } = look,
      gs = Array.isArray(g) ? g : [g],
      all = gs.flatMap((x) => {
        const p = x.attributes.position
        return Array.from({ length: p.count }, (_, i) => new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)))
      }),
      box = this.box(all)
    this.parts.push({
      kind: 'mesh',
      name,
      count: 0,
      look: rest,
      box,
      big: 1,
      times: this.times(gs.length, times),
      slabs: this.shape(gs, box, paint),
    })
    return this
  }
  /** Many copies of one shape. states[k][i] is where copy i is in state k. */
  swarm(
    name: string,
    g: BufferGeometry,
    states: Item[] | Item[][],
    colors: Color[] | Color,
    look: Look & { times?: number[]; delays?: number[][] } = {},
  ) {
    const { times, delays, ...rest } = look,
      S = (Array.isArray(states[0]) ? states : [states]) as Item[][],
      n = S[0].length,
      box = this.box(S.flat().map((x) => x.p)),
      big = Math.max(...S.flat().map((x) => x.s ?? 1)),
      shape = this.box(
        Array.from({ length: g.attributes.position.count }, (_, i) =>
          new THREE.Vector3().fromBufferAttribute(g.attributes.position as THREE.BufferAttribute, i),
        ),
      )
    const last: Quaternion[] = []
    const slabs = this.shape([g], shape)
    slabs.spot = S.map((s) =>
      this.points(
        s.map((x) => x.p),
        box,
        (i) => (s[i].s ?? 1) / big,
      ),
    )
    slabs.turn = S.map((s) =>
      this.slab(
        'Int16',
        4,
        s.flatMap((x, i) => {
          const q = (x.q ?? new THREE.Quaternion()).clone().normalize()
          if (last[i] && last[i].dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w)
          last[i] = q
          return [i16(q.x), i16(q.y), i16(q.z), i16(q.w)]
        }),
      ),
    )
    slabs.tint = [
      this.colors(
        Array.isArray(colors) ? colors : Array.from({ length: n }, () => colors),
        Array.from({ length: n }, (_, i) => (i * 0.7548777) % 1),
      ),
    ]
    slabs.delay = this.delays(delays, n, S.length)
    // the shape has a box of its own; it travels in the fifth to eighth number
    this.parts.push({
      kind: 'swarm',
      name,
      count: n,
      look: rest,
      box: [...box, ...shape] as unknown as Part['box'],
      big,
      times: this.times(S.length, times),
      slabs,
    })
    return this
  }
  /** Spheres, drawn pixel by pixel: atoms, ions, lipid heads. */
  balls(
    name: string,
    states: Item[] | Item[][],
    colors: Color[] | Color,
    look: Look & { times?: number[]; delays?: number[][] } = {},
  ) {
    const { times, delays, ...rest } = look,
      S = (Array.isArray(states[0]) ? states : [states]) as Item[][],
      n = S[0].length,
      box = this.box(S.flat().map((x) => x.p)),
      big = S.flat().reduce((m, x) => Math.max(m, x.s ?? 1), 0)
    this.parts.push({
      kind: 'balls',
      name,
      count: n,
      look: rest,
      box,
      big,
      times: this.times(S.length, times),
      slabs: {
        spot: S.map((s) =>
          this.points(
            s.map((x) => x.p),
            box,
            (i) => (s[i].s ?? 1) / big,
          ),
        ),
        tint: [this.colors(Array.isArray(colors) ? colors : Array.from({ length: n }, () => colors))],
        delay: this.delays(delays, n, S.length),
      },
    })
    return this
  }
  /** Straight rods between two points, half in each colour: bonds, linkers, dashes. */
  sticks(
    name: string,
    states: [Vector3, Vector3][] | [Vector3, Vector3][][],
    radius: number,
    colors: [Color, Color][] | Color,
    look: Look & { times?: number[]; delays?: number[][] } = {},
  ) {
    const { times, delays, ...rest } = look,
      S = (Array.isArray(states[0]?.[0]) ? states : [states]) as [Vector3, Vector3][][],
      n = S[0].length,
      box = this.box(S.flat(2)),
      pair = (i: number, k: 0 | 1) => (Array.isArray(colors) ? colors[i][k] : colors),
      each = Array.from({ length: n }, (_, i) => i)
    this.parts.push({
      kind: 'sticks',
      name,
      count: n,
      look: rest,
      box,
      big: radius,
      times: this.times(S.length, times),
      slabs: {
        spot: S.map((s) =>
          this.points(
            s.map((x) => x[0]),
            box,
          ),
        ),
        end: S.map((s) =>
          this.points(
            s.map((x) => x[1]),
            box,
          ),
        ),
        tint: [this.colors(each.map((i) => pair(i, 0)))],
        tint2: [this.colors(each.map((i) => pair(i, 1)))],
        delay: this.delays(delays, n, S.length),
      },
    })
    return this
  }

  get fine() {
    return this.parts.some((p) => p.look.fine)
  }
  /** What only the detailed style shows goes in a file of its own, so the simple map never waits for it. */
  bytes(fine = false) {
    const chunks = new Map<string, { at: number; bytes: Uint8Array }>()
    let size = 0
    const parts = this.parts
        .filter((p) => !!p.look.fine === fine)
        .map((p) => ({
          ...p,
          slabs: Object.fromEntries(
            Object.entries(p.slabs).map(([name, list]) => [
              name,
              list.map((s) => {
                const bytes = squeeze(this.numbers.get(s)!, s.size),
                  // the front and the back of a membrane are the same points: store them once
                  key = s.type + s.size + createHash('sha1').update(bytes).digest('hex')
                if (!chunks.has(key)) {
                  chunks.set(key, { at: size, bytes })
                  size += bytes.length
                }
                return { ...s, offset: chunks.get(key)!.at }
              }),
            ]),
          ),
        })),
      head = new TextEncoder().encode(JSON.stringify({ parts })),
      out = new Uint8Array(8 + head.length + size)
    out.set(new TextEncoder().encode('OBP2'))
    new DataView(out.buffer).setUint32(4, head.length, true)
    out.set(head, 8)
    for (const { at, bytes } of chunks.values()) out.set(bytes, 8 + head.length + at)
    return gzipSync(out, { level: 9 })
  }
}
