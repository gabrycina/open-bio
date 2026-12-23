// Numbers only. Kept apart from geometry.ts so that the page can use it without loading
// the 3D library.

export type Rand = () => number

// ---- deterministic randomness and noise -------------------------------------
export function rng(seed: number): Rand {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// Ken Perlin's improved noise (2002), with his table
// prettier-ignore
const TABLE = [151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157, 184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180]
const at = (i: number) => TABLE[i & 255],
  fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10),
  mix = (a: number, b: number, t: number) => (1 - t) * a + t * b,
  slope = (hash: number, x: number, y: number, z: number) => {
    const h = hash & 15,
      u = h < 8 ? x : y,
      v = h < 4 ? y : h === 12 || h === 14 ? x : z
    return (h & 1 ? -u : u) + (h & 2 ? -v : v)
  }
function perlin(x: number, y: number, z: number) {
  const X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z)
  x -= X
  y -= Y
  z -= Z
  const u = fade(x),
    v = fade(y),
    corner = (i: number, j: number, k: number) =>
      slope(at(at(at(X + i) + Y + j) + Z + k), x - i, y - j, z - k),
    edge = (j: number, k: number) => mix(corner(0, j, k), corner(1, j, k), u),
    side = (k: number) => mix(edge(0, k), edge(1, k), v)
  return mix(side(0), side(1), fade(z))
}
export const noise = (x: number, y: number, z: number) => perlin(x + 91.7, y + 47.3, z + 13.1)
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const smax = (a: number, b: number, k: number) => {
  const h = clamp(0.5 - (0.5 * (b - a)) / k)
  return a * h + b * (1 - h) + k * h * (1 - h)
}

export const smin = (a: number, b: number, k: number) => -smax(-a, -b, k)
