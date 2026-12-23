import { useEffect, useRef } from 'react'
import { clamp, smooth } from '../../engine/math'
import { HUE } from '../palette'
import type { Frame, MapControls } from './useMap'

interface Shown {
  el: HTMLElement
  line?: SVGGElement
  push: number
  text: string
  /** size of the words, measured only when they change */
  w: number
  h: number
  measured: number
}
const SVG = 'http://www.w3.org/2000/svg'

/** Names, notes and review pins. They follow the picture on every frame, so they are moved
 *  directly, not by React. */
export function Tags({
  map,
  cover,
  open,
  onPlace,
  onPin,
}: {
  map: MapControls
  cover: { left: number; bottom: number }
  /** in review mode: how many things are still open at each place */
  open?: Record<string, number>
  onPlace(id: string): void
  onPin(id: string): void
}) {
  const root = useRef<HTMLDivElement>(null),
    now = useRef({ cover, open })
  now.current = { cover, open }
  useEffect(() => {
    const box = root.current!,
      svg = box.querySelector('svg')!,
      shown = new Map<string, Shown>()
    const make = (key: string, kind: string): Shown => {
      const el = document.createElement(kind === 'note' || kind === 'sign' ? 'div' : 'button')
      el.className = `tag ${kind}`
      el.dataset.key = key
      el.innerHTML = '<b></b><small></small>'
      box.append(el)
      const s: Shown = { el, push: 0, text: '', w: 0, h: 0, measured: 0 }
      if (kind === 'note') {
        s.line = document.createElementNS(SVG, 'g')
        s.line.innerHTML =
          '<path stroke="currentColor" fill="none"/><circle r="3" stroke="currentColor" fill="#fff"/>'
        svg.append(s.line)
      }
      shown.set(key, s)
      return s
    }
    // Asking the page for a size makes it lay everything out again, so this happens only
    // when the window or the typeface has changed.
    let W = 0,
      H = 0,
      round = 0
    const again = () => {
      W = box.clientWidth
      H = box.clientHeight
      round++
    }
    again()
    const watch = new ResizeObserver(again)
    watch.observe(box)
    document.fonts.addEventListener('loadingdone', again)
    const draw = ({ tags }: Frame) => {
      const { cover, open } = now.current,
        x0 = cover.left,
        y1 = H - cover.bottom,
        small = W < 760,
        k = small ? 0.55 : Math.min(1.1, H / 860),
        taken: number[][] = [],
        seen = new Set<string>(),
        clash = (a: number, b: number, c: number, d: number) =>
          taken.find(([p, q, r, s]) => a < q && b > p && c < s && d > r)
      // notes first, then pins, then place names from large to small, then the names of parts
      const rank = { note: 0, pin: 1, place: 2, sign: 3 }
      tags.sort((a, b) => rank[a.kind] - rank[b.kind] || (b.size ?? 0) - (a.size ?? 0))
      for (const t of tags) {
        seen.add(t.key)
        const s = shown.get(t.key) ?? make(t.key, t.kind),
          { el } = s,
          count = t.kind === 'place' ? open?.[t.key] : undefined,
          text = `${t.text}|${t.sub ?? ''}|${count ?? ''}`
        if (s.text !== text) {
          s.text = text
          s.measured = 0
          el.firstChild!.textContent = t.text
          el.lastChild!.textContent = count ? String(count) : (t.sub ?? '')
          if (t.kind === 'note') el.style.color = t.tone ?? ''
          else {
            el.classList.toggle('light', t.tone === HUE.white)
            el.style.setProperty('--hue', t.tone ?? HUE.slate)
          }
          if (s.line) s.line.style.color = t.tone ?? ''
        }
        if (t.kind === 'pin') el.classList.toggle('on', !!t.on)
        const print = round * 2 + (t.on ? 1 : 0)
        if (s.measured !== print) {
          s.w = el.offsetWidth
          s.h = el.offsetHeight
          s.measured = print
        }
        const { w, h } = s,
          x = t.x * W,
          y = t.y * H
        let left: number,
          top: number,
          opacity = t.opacity
        if (t.kind === 'note') {
          const side = t.dx < 0,
            ex = clamp(
              x + t.dx * k,
              x0 + (side ? w + 20 : 16),
              side ? W - 60 : Math.max(x0 + 16, W - w - 64),
            ),
            rest = clamp(y + t.dy * k, 84, y1 - (small ? 60 : 96))
          left = side ? ex - w - 7 : ex + 7
          // step aside for notes already placed, gliding so that nothing jumps
          let free = rest
          for (let again = 0; again < 3; again++) {
            const c = clash(left, left + w, free - h / 2, free + h / 2)
            if (c) free = t.dy < 0 ? c[2] - h / 2 - 3 : c[3] + h / 2 + 3
          }
          s.push += (free - rest - s.push) * (el.style.opacity ? 0.16 : 1)
          const ey = rest + s.push
          top = ey - h / 2
          taken.push([left - 6, left + w + 6, free - h / 2, free + h / 2])
          const [path, dot] = s.line!.children
          path.setAttribute(
            'd',
            // to the nearer side, or straight up or down when the point is under the words
            x > left - 5 && x < left + w + 5
              ? `M${x.toFixed(1)} ${y.toFixed(1)}V${(ey + (y > ey ? h / 2 + 3 : -h / 2 - 3)).toFixed(1)}`
              : `M${x.toFixed(1)} ${y.toFixed(1)}L${(x > left ? left + w + 5 : left - 5).toFixed(1)} ${ey.toFixed(1)}`,
          )
          dot.setAttribute('cx', x.toFixed(1))
          dot.setAttribute('cy', y.toFixed(1))
          s.line!.style.opacity = String(opacity)
        } else {
          left = x - w / 2
          top = y - (t.kind === 'pin' ? h + 7 : h / 2)
          if (t.kind === 'place' && !t.inside) {
            // a large thing carries its name, a smaller one has it just below, and one too
            // small to see is marked with a dot
            const size = t.size ?? 0
            top += (1 - smooth(w * 0.55, w * 0.75, size)) * (h / 2 + Math.max(5, size * 0.9))
            el.style.setProperty('--dot', smooth(12, 8, size).toFixed(2))
            el.style.setProperty('--up', `${(y - top).toFixed(1)}px`)
          }
          if (t.kind !== 'pin') {
            const off = x < x0 + 8 || left + w > W - 8 || y > y1 - 8 || y < 60
            if (off || clash(left - 4, left + w + 4, top, top + h)) opacity = 0
            else taken.push([left - 4, left + w + 4, top, top + h])
          }
        }
        el.style.transform = `translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`
        el.style.opacity = opacity.toFixed(2)
        el.style.visibility = opacity < 0.02 ? 'hidden' : ''
      }
      for (const [key, s] of shown)
        if (!seen.has(key)) {
          s.el.remove()
          s.line?.remove()
          shown.delete(key)
        }
    }
    const stop = map.onFrame(draw)
    return () => {
      stop()
      watch.disconnect()
      document.fonts.removeEventListener('loadingdone', again)
    }
  }, [map])
  return (
    <div
      className="tags"
      ref={root}
      onClick={(e) => {
        const key = (e.target as Element).closest<HTMLElement>('button.tag')?.dataset.key
        if (key?.startsWith('pin/')) onPin(key.slice(4))
        else if (key) onPlace(key)
      }}
    >
      <svg aria-hidden="true" />
    </div>
  )
}
