import { clamp } from './geometry'

/** Largest 1-2-5 length (in metres) that fits the space available. */
export function niceBar(maxMeters: number) {
  const e = Math.floor(Math.log10(maxMeters)),
    f = maxMeters / 10 ** e
  return (f >= 5 ? 5 : f >= 2 ? 2 : 1) * 10 ** e
}

const UNITS: [number, string][] = [
  [1, 'm'],
  [1e-2, 'cm'],
  [1e-3, 'mm'],
  [1e-6, 'µm'],
  [1e-9, 'nm'],
  [1e-10, 'Å'],
]
export function formatLength(m: number) {
  for (const [size, name] of UNITS) if (m / size >= 0.9995) return `${+(m / size).toPrecision(2)} ${name}`
  return `${+(m / 1e-10).toPrecision(2)} Å`
}

/** Where a length sits on the shared ruler: 0 is one metre, 1 is one ångström. */
export const rulerPosition = (m: number) => clamp(-Math.log10(m) / 10)
