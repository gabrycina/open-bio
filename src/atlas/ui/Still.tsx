// The satellite style: a picture painted ahead of time lies exactly over the live drawing. It
// fades in when the map comes to rest and is gone the moment anything moves.
import { useEffect, useRef } from 'react'
import index from '../satellite/index.json'
import type { MapControls } from './useMap'

const files = import.meta.glob<string>('../satellite/*.webp', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
  boxes = index as Record<string, number[]>
export const stillOf = (id: string): string | undefined => files[`../satellite/${id}.webp`]

export function Still({
  map,
  on,
  cover,
}: {
  map: MapControls
  on: boolean
  cover: { left: number; bottom: number }
}) {
  const root = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const el = root.current!
    let ready = ''
    const hide = () => el.classList.remove('on')
    if (!on) return hide()
    return map.onFrame(({ still, rest, flying }) => {
      const url = still && stillOf(still.id)
      if (!url || flying) return hide()
      if (el.dataset.id !== still.id) {
        hide()
        el.dataset.id = still.id
        el.src = url
        // decoded before it shows, so the fade never stutters
        el.decode().then(
          () => {
            ready = still.id
            if (el.dataset.waits === ready) el.classList.add('on')
          },
          () => {},
        )
      }
      const each = innerHeight / still.fit,
        [x, y, w, h] = boxes[still.id]
      el.style.width = `${w * each}px`
      el.style.height = `${h * each}px`
      el.style.left = `${(innerWidth + cover.left) / 2 + x * each}px`
      el.style.top = `${(innerHeight - cover.bottom) / 2 + y * each}px`
      el.dataset.waits = rest ? still.id : ''
      el.classList.toggle('on', rest && ready === still.id)
    })
  }, [map, on, cover])
  return <img className="still" ref={root} alt="" />
}
