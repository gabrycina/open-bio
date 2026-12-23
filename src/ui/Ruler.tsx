import { useEffect, useRef } from 'react'
import type { Scale } from '../content/citations'
import { clamp } from '../engine/geometry'
import { formatLength } from '../engine/units'
import type { Player } from '../viewer/player'
import type { SceneControls } from '../viewer/useScene'

interface Props {
  scales: Scale[]
  stops: number[]
  map: Player
  heights(progress: number): number
  current: number
  controls: SceneControls
}

/** A true logarithmic ruler that is also the way to move: drag it, or pick a scale. */
export function Ruler({ scales, stops, map, heights, current, controls }: Props) {
  const track = useRef<HTMLDivElement>(null),
    thumb = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const move = (progress: number, height: number) => {
      const z = map.toZoom(progress)
      thumb.current!.style.top = `${z * 100}%`
      thumb.current!.firstChild!.textContent = formatLength(height)
      input.current!.value = String(z)
      input.current!.setAttribute('aria-valuetext', `${formatLength(height)} from top to bottom`)
    }
    return controls.onFrame((f) => move(f.progress, f.height))
  }, [controls, map])

  const drag = (y: number) => {
    const r = track.current!.getBoundingClientRect()
    controls.send({ type: 'goTo', progress: map.toProgress(clamp((y - r.top) / r.height)) })
  }
  // one tick for every power of ten between the first and the last view
  const first = heights(0),
    last = heights(1),
    ticks = []
  for (let e = Math.ceil(Math.log10(first)) - 1; 10 ** e > last; e--)
    ticks.push(Math.log(first / 10 ** e) / Math.log(first / last))

  return (
    <div className="ruler">
      <input
        ref={input}
        type="range"
        min="0"
        max="1"
        step="0.001"
        defaultValue="0"
        aria-label="Zoom"
        onChange={(e) => controls.send({ type: 'goTo', progress: map.toProgress(+e.target.value) })}
      />
      <div
        className="track"
        ref={track}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag(e.clientY)
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && drag(e.clientY)}
      >
        {ticks.map((t) => (
          <i key={t} style={{ top: `${t * 100}%` }} />
        ))}
        <div className="thumb" ref={thumb}>
          <span />
        </div>
      </div>
      <ol>
        {scales.map((s, i) => (
          <li key={s.id} style={{ top: `${map.toZoom(stops[i]) * 100}%` }}>
            <button
              aria-current={i === current ? 'step' : undefined}
              onClick={() => controls.send({ type: 'goTo', progress: stops[i] })}
            >
              {s.name}
              <small>{s.size}</small>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
