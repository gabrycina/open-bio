// How the numbers of a drawing are squeezed. Neighbouring points are close together, so each
// number is stored as the difference from the one before it, small ones first in every sense:
// zigzag turns -1, 1, -2 into 1, 2, 3, and all the low bytes sit together, away from the high
// bytes, which are then nearly all zero. Unzipping does the rest. Halves every download.
import type { ArrayName, Slab } from './types'

export const ARRAYS = {
  Int16: Int16Array,
  Int8: Int8Array,
  Uint8: Uint8Array,
  Uint16: Uint16Array,
  Uint32: Uint32Array,
} satisfies Record<ArrayName, unknown>
export type Numbers = InstanceType<(typeof ARRAYS)[ArrayName]>

export function squeeze(a: Numbers, size: number): Uint8Array {
  const wide = a.BYTES_PER_ELEMENT,
    n = a.length / size,
    out = new Uint8Array(a.byteLength),
    sign = 32 - wide * 8
  for (let c = 0, start = 0; c < size; c++, start += n * wide)
    for (let i = 0, last = 0; i < n; i++) {
      const v = a[i * size + c],
        d = ((v - last) << sign) >> sign,
        z = (d << 1) ^ (d >> 31)
      for (let b = 0; b < wide; b++) out[start + b * n + i] = z >>> (b * 8)
      last = v
    }
  return out
}

export function unsqueeze(bytes: Uint8Array, at: number, { type, size, length }: Slab): Numbers {
  const out = new ARRAYS[type](length),
    wide = out.BYTES_PER_ELEMENT,
    n = length / size
  for (let c = 0, p = at; c < size; c++, p += n * wide)
    for (let i = 0, k = c, v = 0; i < n; i++, k += size) {
      let z = bytes[p + i]
      if (wide > 1) z |= bytes[p + n + i] << 8
      if (wide > 2) z |= (bytes[p + 2 * n + i] << 16) | (bytes[p + 3 * n + i] << 24)
      out[k] = v += (z >>> 1) ^ -(z & 1)
    }
  return out
}
