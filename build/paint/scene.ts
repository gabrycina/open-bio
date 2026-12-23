// Lists what the live map would show from the starting view of an idea or a place, and
// unpacks it for Blender: the same packs, the same camera, so the two pictures line up.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import * as THREE from 'three'
import { TAN, cameraFor, spots } from '../../src/atlas/engine/space'
import { unsqueeze } from '../../src/atlas/packing'
import { placeById, places } from '../../src/atlas/places'
import type { PackHeader, Part, Slab } from '../../src/atlas/types'
import { viewById, views } from '../../src/atlas/views'

/** Thousands of loose dots give a moving picture depth, and only blur a still one. */
const dust = (p: { kind: string; look: { fine?: boolean }; numbers: Record<string, { length: number }> }) =>
  p.kind === 'balls' && !!p.look.fine && p.numbers.spot.length > 12000

const PIXELS = 1200 // the live map chooses its detail for a window this tall
export const everything = () => [
  ...views.filter((v) => v.shot && !LIVE.has(v.place)).map((v) => v.id),
  ...places.filter((p) => p.levels.length && !LIVE.has(p.id)).map((p) => p.id),
]
/** Crowded scenes inside the cell are clearer as the live map draws them. The gut comes out with
 *  black slivers. */
const LIVE = new Set(['cell', 'nucleus', 'golgi', 'mitochondria', 'mitochondrion', 'gut-lining'])

export function sceneOf(id: string, file: string) {
  const view = viewById.get(id),
    stage = view?.place ?? id
  if (!placeById.get(stage)?.levels.length) throw new Error(`There is no view or place called ${id}.`)
  const cam = cameraFor(stage, view?.shot),
    D = cam.h / (2 * TAN),
    back = cam.q.clone().invert(),
    alone = placeById.get(stage)!.quiet ? stage : null,
    data: Uint8Array[] = [],
    parts: unknown[] = []
  let size = 0
  /** Numbers go to one binary file next to the scene; the scene says where they are. */
  const keep = (a: Float32Array | Uint32Array) => {
    const at = size
    data.push(new Uint8Array(a.buffer, a.byteOffset, a.byteLength))
    size += a.byteLength
    return { at, n: a.length, whole: a instanceof Uint32Array }
  }
  for (const s of spots.values()) {
    const rel = s.p.clone().sub(cam.c).divideScalar(D),
      seen = rel.clone().applyQuaternion(back),
      away = 1 - seen.z,
      r = s.r / D,
      flat = ((r / (2 * TAN)) * PIXELS) / Math.max(0.5, away)
    if (s.place.quiet ? s.place.id !== alone : alone) continue
    if (away - r > 3.1 || away + r < 0.3 || flat < 1.2) continue
    if (Math.hypot(seen.x, seen.y) > 1.6 * TAN * 1.25 * Math.max(0.5, away) + r) continue
    if (s.r / cam.h > (s.place.until ?? Infinity)) continue
    const level = s.place.levels.filter((l) => flat >= l.from).at(-1)
    if (!level) continue
    const k = s.place.unit / D,
      matrix = new THREE.Matrix4()
        .makeRotationFromQuaternion(back)
        .multiply(new THREE.Matrix4().compose(rel, s.q, new THREE.Vector3(k, k, k)))
    for (const pack of [level.pack, level.pack + '-fine']) {
      const fine = `.fine/${pack}.bin`,
        path = existsSync(fine) ? fine : `src/atlas/packs/${pack}.bin`
      if (existsSync(path))
        for (const p of unpack(path, s.place.rest ?? 0).filter((p) => !dust(p)))
          parts.push({
            ...p,
            matrix: matrix.clone().transpose().elements,
            unit: k,
            ...Object.fromEntries(Object.entries(p.numbers).map(([n, a]) => [n, keep(a)])),
            numbers: undefined,
          })
    }
  }
  const all = new Uint8Array(size)
  let at = 0
  for (const d of data) {
    all.set(d, at)
    at += d.length
  }
  writeFileSync(file + '.bin', all)
  // everything is in units of the distance from the camera to its target, which is 1
  return { data: file + '.bin', tall: 2 * TAN, parts }
}

function unpack(path: string, story: number) {
  const bytes = new Uint8Array(gunzipSync(readFileSync(path))),
    start = 8 + new DataView(bytes.buffer).getUint32(4, true),
    { parts } = JSON.parse(new TextDecoder().decode(bytes.subarray(8, start))) as PackHeader
  return parts.map((p) => {
    const read = (s: Slab) => unsqueeze(bytes, start + s.offset, s),
      T = p.times
    let k = 0
    while (k < T.length - 2 && story >= T[k + 1]) k++
    const mix = T.length > 1 ? Math.min(1, Math.max(0, (story - T[k]) / (T[k + 1] - T[k]))) : 0,
      spread = p.look.spread ?? 0,
      moves = p.slabs.delay && T.length > 1 ? read(p.slabs.delay[k]) : undefined,
      ease = (i: number) => {
        const t = Math.min(1, Math.max(0, mix * (1 + spread) - ((moves?.[i * 4] ?? 0) / 255) * spread))
        return t * t * (3 - 2 * t)
      }
    /** Four numbers for each point at this moment, as -1 to 1. */
    const now = (name: string) => {
      const list = p.slabs[name],
        a = read(list[Math.min(k, list.length - 1)]),
        b = list.length > 1 && mix > 0 ? read(list[k + 1]) : a,
        out = new Float32Array(a.length),
        full = a instanceof Int8Array ? 127 : 32767
      for (let i = 0; i < a.length; i++) out[i] = (a[i] + (b[i] - a[i]) * ease(i >> 2)) / full
      return out
    }
    const points = (name: string, box: number[]) => {
        const a = now(name),
          out = new Float32Array((a.length / 4) * 3)
        for (let i = 0, j = 0; i < a.length; i += 4)
          for (let c = 0; c < 3; c++) out[j++] = a[i + c] * box[3] + box[c]
        return out
      },
      fourth = (name: string, by: number) => {
        const a = now(name)
        return Float32Array.from({ length: a.length / 4 }, (_, i) => a[i * 4 + 3] * by)
      },
      /** the eye's red, green and blue turned into amounts of light */
      paint = (name: string) => {
        const a = read(p.slabs[name][0]),
          out = new Float32Array(a.length)
        for (let i = 0; i < a.length; i++) {
          const x = a[i] / 255
          out[i] = i % 4 === 3 ? x : x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
        }
        return out
      },
      box = p.box as unknown as number[],
      numbers: Record<string, Float32Array | Uint32Array> = {}
    if (p.kind === 'mesh' || p.kind === 'swarm') {
      numbers.position = points('position', p.kind === 'mesh' ? box : box.slice(4))
      numbers.color = paint('color')
      numbers.index = Uint32Array.from(read(p.slabs.index[0]))
    }
    if (p.kind !== 'mesh') {
      numbers.spot = points('spot', box)
      numbers.tint = paint('tint')
    }
    if (p.kind === 'swarm') numbers.turn = now('turn')
    if (p.kind === 'swarm' || p.kind === 'balls') numbers.scale = fourth('spot', p.big)
    if (p.kind === 'sticks') {
      numbers.end = points('end', box)
      numbers.tint2 = paint('tint2')
    }
    return { kind: p.kind, name: p.name, look: p.look, big: p.big, numbers } satisfies Partial<Part> & {
      numbers: typeof numbers
    }
  })
}
