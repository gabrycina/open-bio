// What stands beside the 3D view. Most ideas give a chart as plain data, drawn by charts.tsx.
// Here are the few pictures that need code of their own.
import { useEffect, useRef } from 'react'
import type { View } from '../types'
import { ChartView } from './charts'

/** Bessel function of the first kind, by its integral. */
const bessel = (n: number, x: number) => {
  let s = 0
  for (let i = 0; i < 64; i++) {
    const t = ((i + 0.5) / 64) * Math.PI
    s += Math.cos(n * t - x * Math.sin(t))
  }
  return s / 64
}
const RISE = 3.4,
  TURN = 34,
  RADIUS = 9.4,
  SHIFT = 3 / 8 // the second strand sits three eighths of a turn along
/** Brightness at R across and Z along the fiber, both in 1/Å (Cochran, Crick and Vand 1952). */
export function helixPattern(R: number, Z: number) {
  let sum = 0
  for (let l = -11; l <= 11; l++) {
    const off = (Z - l / TURN) * 190
    if (Math.abs(off) > 3) continue
    let line = 0
    for (let m = -1; m <= 1; m++) {
      // ten steps make a turn, so orders repeat every ten layer lines
      const n = l - (m * TURN) / RISE
      line += bessel(n, 2 * Math.PI * RADIUS * R) ** 2
    }
    sum += line * (2 * Math.cos(Math.PI * l * SHIFT)) ** 2 * Math.exp(-off * off)
  }
  return sum * Math.exp(-6 * (R * R + Z * Z))
}
function Diffraction() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current!,
      N = 300,
      half = N / 2,
      g = c.getContext('2d')!,
      image = g.createImageData(N, N)
    c.width = c.height = N
    // one quarter is enough: the pattern mirrors both ways
    for (let j = 0; j < half; j++)
      for (let i = 0; i < half; i++) {
        const R = ((i + 0.5) / half) * 0.34,
          Z = ((j + 0.5) / half) * 0.34,
          stop = Math.hypot(R, Z) < 0.018,
          dark = stop ? 0 : 1 - Math.exp(-2.6 * helixPattern(R, Z)),
          v = [255 - dark * 228, 255 - dark * 232, 255 - dark * 191]
        for (const [x, y] of [
          [half + i, half + j],
          [half - 1 - i, half + j],
          [half + i, half - 1 - j],
          [half - 1 - i, half - 1 - j],
        ])
          image.data.set([...v, 255], (y * N + x) * 4)
      }
    g.putImageData(image, 0, 0)
  }, [])
  return (
    <figure className="board pattern">
      <figcaption>The X-ray pattern this helix would make</figcaption>
      <div>
        <canvas ref={canvas} role="img" aria-label="Calculated pattern: a cross of short dark lines" />
        <ul>
          <li>The cross in the middle says it is a helix.</li>
          <li>The gap between the lines gives the length of a turn: 34 Å.</li>
          <li>The missing fourth line says there are two strands, not evenly spaced.</li>
          <li>The dark spots at the top and bottom give the step between letters: 3.4 Å.</li>
        </ul>
      </div>
    </figure>
  )
}

const LETTERS = ['U', 'C', 'A', 'G'],
  // the standard code, third letter changing fastest, in the order U, C, A, G; * is stop
  CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG',
  NAMES: Record<string, string> = Object.fromEntries(
    'Ala Arg Asn Asp Cys Gln Glu Gly His Ile Leu Lys Met Phe Pro Ser Thr Trp Tyr Val Stop'
      .split(' ')
      .map((name, i) => ['ARNDCQEGHILKMFPSTWYV*'[i], name]),
  )
/** The amino acid each of the 64 three letter words stands for. */
export const codons = [...CODE].map((a, i) => ({
  word: LETTERS[i >> 4] + LETTERS[(i >> 2) & 3] + LETTERS[i & 3],
  means: NAMES[a],
}))
function GeneticCode() {
  return (
    <figure className="board code">
      <figcaption>All 64 three letter words, and what they mean</figcaption>
      <table>
        <tbody>
          {LETTERS.map((_, row) => (
            <tr key={row}>
              {LETTERS.map((_, column) => (
                <td key={column}>
                  {codons.slice(row * 16 + column * 4, row * 16 + column * 4 + 4).map(({ word, means }) => (
                    <span
                      key={word}
                      className={means === 'Phe' ? 'here' : means === 'Stop' ? 'stop' : undefined}
                    >
                      {word} <b>{means}</b>
                    </span>
                  ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>The two words in black are the ones for phenylalanine, which this transfer RNA carries.</p>
    </figure>
  )
}

const SPECIAL: Record<Extract<View['board'], string>, () => React.ReactNode> = {
  diffraction: Diffraction,
  code: GeneticCode,
}
export function Board({ of: board }: { of: NonNullable<View['board']> }) {
  if (typeof board !== 'string') return <ChartView c={board} />
  const Special = SPECIAL[board]
  return <Special />
}
