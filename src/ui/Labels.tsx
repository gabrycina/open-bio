import { useEffect, useRef, type RefObject } from 'react'
import { clamp } from '../engine/geometry'
import type { FrameUpdate, SceneControls } from '../viewer/useScene'

const MAX = 12

/** Labels follow the picture 60 times a second, so they are moved directly, not by React. */
export function Labels({
  controls,
  box,
}: {
  controls: SceneControls
  box: RefObject<HTMLDivElement | null>
}) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const items = [...root.current!.querySelectorAll<HTMLElement>('.label')],
      lines = [...root.current!.querySelectorAll<SVGGElement>('g')],
      shown: string[] = [],
      push = new Float32Array(MAX)
    const place = ({ labels }: FrameUpdate) => {
      const W = box.current!.clientWidth,
        H = box.current!.clientHeight,
        small = W < 760,
        k = small ? 0.5 : Math.min(1.1, H / 860),
        ruler = document.body.classList.contains('bare') ? 20 : small ? 40 : 240,
        taken: number[][] = []
      for (let i = 0; i < MAX; i++) {
        const el = items[i],
          g = lines[i],
          l = labels[i]
        if (!l || (small && i > 2)) {
          if (el.style.opacity !== '0') el.style.opacity = g.style.opacity = '0'
          continue
        }
        const key = l.text + (l.sub ?? '')
        if (shown[i] !== key) {
          shown[i] = key
          el.firstChild!.textContent = l.text
          el.lastChild!.textContent = l.sub ?? ''
          el.style.color = l.tone ?? ''
          g.style.color = l.tone ?? ''
        }
        const left = l.dx < 0,
          w = el.offsetWidth,
          h = el.offsetHeight,
          x = l.x * W,
          y = l.y * H,
          ex = clamp(x + l.dx * k, left ? w + 20 : 20, left ? W - 110 : Math.max(20, W - w - ruler)),
          from = left ? ex - w - 7 : ex + 7,
          rest = clamp(y + l.dy * k, 90, H - (small ? 250 : 190))
        // step aside for labels already placed, gliding so that nothing jumps
        let free = rest
        for (let again = 0; again < 3; again++)
          for (const [x0, x1, y0, y1] of taken)
            if (from < x1 && from + w > x0 && free - h / 2 < y1 && free + h / 2 > y0)
              free = l.dy < 0 ? y0 - h / 2 - 3 : y1 + h / 2 + 3
        push[i] = el.style.opacity === '0' ? free - rest : push[i] + (free - rest - push[i]) * 0.16
        const ey = rest + push[i]
        taken.push([from - 6, from + w + 6, free - h / 2, free + h / 2])
        el.style.transform = `translate(${from.toFixed(1)}px,${(ey - h / 2).toFixed(1)}px)`
        const [line, dot] = g.children
        line.setAttribute(
          'd',
          `M${x.toFixed(1)} ${y.toFixed(1)}L${(x > from + w / 2 ? from + w + 6 : from - 6).toFixed(1)} ${ey.toFixed(1)}`,
        )
        dot.setAttribute('cx', x.toFixed(1))
        dot.setAttribute('cy', y.toFixed(1))
        el.style.opacity = g.style.opacity = String(l.opacity)
      }
    }
    return controls.onFrame(place)
  }, [controls, box])
  return (
    <div className="labels" ref={root} aria-hidden="true">
      <svg>
        {Array.from({ length: MAX }, (_, i) => (
          <g key={i} style={{ opacity: 0 }}>
            <path stroke="currentColor" fill="none" />
            <circle r="3" stroke="currentColor" fill="#fff" />
          </g>
        ))}
      </svg>
      {Array.from({ length: MAX }, (_, i) => (
        <div key={i} className="label" style={{ opacity: 0 }}>
          <b />
          <small />
        </div>
      ))}
    </div>
  )
}
