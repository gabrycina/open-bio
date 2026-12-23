// Charts and calculated pictures that stand beside the 3D view.
import { useEffect, useRef } from 'react'

// atoms for each carbon atom in a dried E. coli cell, BioNumbers 101800
const RATIO = [
    ['Hydrogen', 1.77],
    ['Carbon', 1],
    ['Oxygen', 0.49],
    ['Nitrogen', 0.24],
  ] as const,
  SUM = RATIO.reduce((n, [, x]) => n + x, 0)

function Elements() {
  return (
    <figure className="board">
      <figcaption>Of every 100 of these atoms in a dried bacterium</figcaption>
      <table>
        <tbody>
          {RATIO.map(([name, x]) => {
            const n = (100 * x) / SUM
            return (
              <tr key={name} title={`${name}: ${n.toFixed(1)} of 100 atoms`}>
                <th scope="row">{name}</th>
                <td>
                  <i style={{ width: `${(n / 55) * 100}%` }} />
                  <span>{Math.round(n)}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p>Phosphorus and sulfur are also there, in amounts too small for this count.</p>
    </figure>
  )
}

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
export const BOARDS: Record<string, () => React.ReactNode> = { elements: Elements, diffraction: Diffraction }
