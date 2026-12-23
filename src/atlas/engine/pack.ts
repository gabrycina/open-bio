// Reads the packs written by build/atlas/pack.ts and turns their parts into three.js meshes.
import * as THREE from 'three'
import { unsqueeze } from '../packing'
import type { PackHeader, Part, Slab } from '../types'
import { dress, type Air, type Dress } from './dress'

export interface Pack {
  header: PackHeader
  bytes: Uint8Array
  /** where the numbers begin */
  start: number
  /** what two parts share is unpacked, and sent to the graphics chip, once */
  shared: Map<string, THREE.BufferAttribute>
}
const urls = import.meta.glob<string>('../packs/*.bin', { eager: true, query: '?url', import: 'default' })
export const packUrl = (name: string) => urls[`../packs/${name}.bin`]

export async function fetchPack(name: string, signal?: AbortSignal): Promise<Pack> {
  const url = packUrl(name)
  if (!url) throw new Error(`There is no pack called ${name}. Run npm run bake.`)
  const r = await fetch(url, { signal })
  if (!r.ok || !r.body) throw new Error(`Could not load ${name}.`)
  const bytes = new Uint8Array(
      await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
    ),
    start = 8 + new DataView(bytes.buffer).getUint32(4, true)
  return {
    header: JSON.parse(new TextDecoder().decode(bytes.subarray(8, start))),
    bytes,
    start,
    shared: new Map(),
  }
}

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
  QUAD_INDEX = [0, 1, 2, 0, 2, 3]
/** A rod with six sides is round enough: its light is worked out per pixel. */
const ROD = (() => {
  const p: number[] = [],
    index: number[] = [],
    n = 8
  for (let i = 0; i <= n; i++)
    for (const y of [0, 1]) p.push(Math.cos((i / n) * 2 * Math.PI), y, Math.sin((i / n) * 2 * Math.PI))
  for (let i = 0; i < n; i++) {
    const a = i * 2
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  return { p: new Float32Array(p), index }
})()

/** Attributes that differ from state to state, and the pair of names the shader reads them by. */
const MOVING: [slab: string, now: string, next: string][] = [
  ['position', 'position', 'positionB'],
  ['normal', 'normal', 'normalB'],
  ['spot', 'spot', 'spotB'],
  ['turn', 'turn', 'turnB'],
  ['end', 'end', 'endB'],
]

export interface Actor {
  part: Part
  mesh: THREE.Mesh
  uniforms: Dress
  /** moves the part to this moment of the story, 0 to 1 */
  tell(story: number): void
}

export function makeActor(pack: Pack, part: Part, air: Air, show: { value: number }): Actor {
  const g = part.kind === 'mesh' ? new THREE.BufferGeometry() : new THREE.InstancedBufferGeometry(),
    perCopy = new Set(['spot', 'turn', 'tint', 'tint2', 'end', 'delay'])
  const attribute = (name: string, s: Slab) => {
    const copies = perCopy.has(name),
      key = `${s.offset}/${copies}`,
      have = pack.shared.get(key)
    if (have) return have
    const Kind = copies ? THREE.InstancedBufferAttribute : THREE.BufferAttribute,
      made = new Kind(unsqueeze(pack.bytes, pack.start + s.offset, s), s.size, name !== 'index')
    pack.shared.set(key, made)
    return made
  }
  const states: Record<string, THREE.BufferAttribute[]> = {}
  for (const name in part.slabs) {
    if (name === 'index') continue
    states[name] = part.slabs[name].map((s) => attribute(name, s))
    g.setAttribute(name, states[name][0])
  }
  if (part.kind === 'balls') {
    g.setAttribute('position', new THREE.BufferAttribute(QUAD, 3))
    g.setIndex(QUAD_INDEX)
  } else if (part.kind === 'sticks') {
    g.setAttribute('position', new THREE.BufferAttribute(ROD.p, 3))
    g.setIndex(ROD.index)
  } else {
    g.setIndex(attribute('index', part.slabs.index[0]))
  }
  if (g instanceof THREE.InstancedBufferGeometry) g.instanceCount = part.count

  const moves = part.times.length > 1,
    { material, uniforms } = dress(part, air, part.look.fine ? { value: 0 } : show, moves),
    mesh = new THREE.Mesh(g, material)
  mesh.frustumCulled = false
  mesh.renderOrder = part.look.order ?? 0
  let at = -1
  const tell = (story: number) => {
    if (!moves) return
    const T = part.times
    let k = 0
    while (k < T.length - 2 && story >= T[k + 1]) k++
    uniforms.uMix.value = Math.min(1, Math.max(0, (story - T[k]) / (T[k + 1] - T[k])))
    if (k === at) return
    at = k
    for (const [slab, now, next] of MOVING)
      if (states[slab]?.length > 1) {
        g.setAttribute(now, states[slab][k])
        g.setAttribute(next, states[slab][k + 1])
      } else if (states[slab]) g.setAttribute(next, states[slab][0])
    if (states.delay) g.setAttribute('delay', states.delay[k])
  }
  tell(0)
  return { part, mesh, uniforms, tell }
}
