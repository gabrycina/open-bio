// Starts the map in its worker and gives the page a few simple controls. Hands stay on the
// main thread, drawing stays in the worker, so neither ever waits for the other.
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import MapWorker from '../engine/worker?worker'
import type { Command, Goal, Size, Update } from '../engine/messages'

export type Frame = Extract<Update, { type: 'frame' }>
export interface MapControls {
  send(c: Command): void
  /** Calls back for every drawn frame, outside React, so nothing re-renders 60 times a second. */
  onFrame(f: (u: Frame) => void): () => void
  /** A paused story's latest moment, without re-rendering for each frame. */
  storyMoment(view: string): number | undefined
}
export interface MapState {
  phase: 'loading' | 'ready' | 'failed'
  message?: string
  here: string
  playing: boolean
  /** the camera is not where it started from */
  touched: boolean
  over?: string
}

export function useMap(
  box: RefObject<HTMLDivElement | null>,
  first: Goal,
  cover: { left: number; bottom: number },
  onPick: (place: string) => void,
) {
  const [state, setState] = useState<MapState>({
      phase: 'loading',
      here: first.place,
      playing: false,
      touched: false,
    }),
    worker = useRef<Worker | null>(null),
    listeners = useRef(new Set<(f: Frame) => void>()),
    last = useRef<Frame | null>(null),
    pick = useRef(onPick),
    // where a map that has to start again should open
    wanted = useRef({ go: first }),
    covered = useRef(cover),
    measure = useRef<() => Size>(null)
  pick.current = onPick
  covered.current = cover

  useEffect(() => {
    const el = box.current!
    if (!('transferControlToOffscreen' in HTMLCanvasElement.prototype)) {
      setState((s) => ({
        ...s,
        phase: 'failed',
        message: 'This map needs a newer browser. Update it, then reload.',
      }))
      return
    }
    let canvas: HTMLCanvasElement,
      w: Worker,
      tries = 0,
      later: ReturnType<typeof setTimeout>
    const size = (): Size => ({
      width: el.clientWidth,
      height: el.clientHeight,
      ratio: Math.min(devicePixelRatio || 1, 2),
      ...covered.current,
    })
    measure.current = size
    // A download can fail for no reason that matters. Start afresh before bothering anybody.
    const start = () => {
      tries++
      canvas = document.createElement('canvas')
      w = new MapWorker()
      el.prepend(canvas)
      worker.current = w
      w.onmessage = hear
      w.onerror = () => failed('The map could not be loaded. Check your connection, then reload.')
      const off = canvas.transferControlToOffscreen()
      w.postMessage(
        {
          type: 'open',
          canvas: off,
          size: size(),
          calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
          ...wanted.current,
        } satisfies Command,
        [off],
      )
    }
    const failed = (message: string) => {
      w.terminate()
      canvas.remove()
      if (tries < 3 && !/webgl/i.test(message)) later = setTimeout(start, 400 * tries)
      else
        setState((s) => ({
          ...s,
          phase: 'failed',
          message: /webgl/i.test(message)
            ? 'This map needs WebGL 2. Turn on hardware acceleration in your browser settings, then reload.'
            : message,
        }))
    }
    const hear = ({ data }: MessageEvent<Update>) => {
      if (data.type === 'ready') {
        canvas.classList.add('on')
        setState((s) => ({ ...s, phase: 'ready' }))
      } else if (data.type === 'failed') failed(data.message)
      else if (data.type === 'picked') pick.current(data.place)
      else {
        last.current = data
        listeners.current.forEach((f) => f(data))
        setState((s) =>
          s.here === data.here &&
          s.playing === data.playing &&
          s.touched === data.touched &&
          s.over === data.over
            ? s
            : { ...s, here: data.here, playing: data.playing, touched: data.touched, over: data.over },
        )
      }
    }
    start()
    const watch = new ResizeObserver(() => w.postMessage({ type: 'size', size: size() } satisfies Command)),
      seen = () => w.postMessage({ type: 'visible', on: !document.hidden } satisfies Command)
    watch.observe(el)
    document.addEventListener('visibilitychange', seen)
    return () => {
      clearTimeout(later)
      watch.disconnect()
      document.removeEventListener('visibilitychange', seen)
      w.terminate()
      canvas.remove()
      worker.current = null
      last.current = null
    }
    // the map opens once; everything after that is a flight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (measure.current) worker.current?.postMessage({ type: 'size', size: measure.current() })
  }, [cover.left, cover.bottom])

  const map = useMemo<MapControls>(
    () => ({
      send(c) {
        if (c.type === 'fly') {
          wanted.current.go = c
          last.current = null
        }
        worker.current?.postMessage(c)
      },
      storyMoment(view) {
        const frame = last.current
        if (frame?.view === view && !frame.flying && !frame.playing) return frame.story
      },
      onFrame(f) {
        listeners.current.add(f)
        if (last.current) f(last.current)
        return () => void listeners.current.delete(f)
      },
    }),
    [],
  )
  useHands(box, map)
  return [state, map] as const
}

/** Drag to turn, scroll or pinch to go closer, two fingers or Shift to slide, click to visit. */
function useHands(box: RefObject<HTMLDivElement | null>, map: MapControls) {
  useEffect(() => {
    const el = box.current!,
      fingers = new Map<number, [number, number]>(),
      { send } = map,
      share = (e: { clientX: number; clientY: number }) => {
        const r = el.getBoundingClientRect()
        return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const
      }
    let far = 0,
      many = false,
      speed: [number, number] = [0, 0],
      then = 0,
      glide = 0
    const TURN = 5.2
    // a flight ends any spin that is still running down
    const still = map.onFrame(({ flying }) => {
      if (!flying || !glide) return
      cancelAnimationFrame(glide)
      glide = 0
    })
    const coast = () => {
      speed = [speed[0] * 0.93, speed[1] * 0.93]
      if (Math.hypot(...speed) < 0.0004) return void (glide = 0)
      send({ type: 'orbit', x: speed[0], y: speed[1] })
      glide = requestAnimationFrame(coast)
    }
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest('button, a')) return
      cancelAnimationFrame(glide)
      glide = 0
      el.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      if (fingers.size === 1) {
        far = 0
        many = false
      } else many = true
      speed = [0, 0]
    }
    const move = (e: PointerEvent) => {
      const was = fingers.get(e.pointerId),
        H = el.clientHeight
      if (!was) {
        if (e.pointerType === 'mouse') {
          const [x, y] = (e.target as Element).closest('button, a') ? [-1, -1] : share(e)
          send({ type: 'point', x, y })
        }
        return
      }
      const dx = e.clientX - was[0],
        dy = e.clientY - was[1]
      far += Math.hypot(dx, dy)
      if (fingers.size === 1) {
        // a still hand trembles: nothing moves until it means it
        if (far > 4) {
          if (e.shiftKey || e.buttons & 6) send({ type: 'pan', x: dx / H, y: dy / H })
          else {
            speed = [(dx / H) * TURN, (dy / H) * TURN]
            send({ type: 'orbit', x: speed[0], y: speed[1] })
          }
        }
      } else {
        const [a, b] = [...fingers.values()],
          before = Math.hypot(a[0] - b[0], a[1] - b[1])
        fingers.set(e.pointerId, [e.clientX, e.clientY])
        const [c, d] = [...fingers.values()],
          [x, y] = share({ clientX: (c[0] + d[0]) / 2, clientY: (c[1] + d[1]) / 2 })
        send({ type: 'pan', x: dx / 2 / H, y: dy / 2 / H })
        if (before > 0)
          send({ type: 'zoom', amount: Math.log(Math.hypot(c[0] - d[0], c[1] - d[1]) / before), x, y })
      }
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      then = e.timeStamp
    }
    const up = (e: PointerEvent) => {
      if (!fingers.delete(e.pointerId)) return
      if (e.type === 'pointercancel' || fingers.size || many) return
      if (far <= 4) {
        const [x, y] = share(e)
        send({ type: 'click', x, y })
      } else if (e.timeStamp - then < 60 && !e.shiftKey) coast()
    }
    const leave = () => send({ type: 'point', x: -1, y: -1 })
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const [x, y] = share(e),
        by = e.deltaY * (e.deltaMode === 1 ? 16 : 1) * (e.ctrlKey ? 0.011 : 0.0024)
      send({ type: 'zoom', amount: Math.max(-0.6, Math.min(0.6, -by)), x, y })
    }
    const double = (e: MouseEvent) => {
      if ((e.target as Element).closest('button, a')) return
      const [x, y] = share(e)
      send({ type: 'zoom', amount: 0.9, x, y })
    }
    const menu = (e: Event) => e.preventDefault()
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('dblclick', double)
    el.addEventListener('contextmenu', menu)
    return () => {
      still()
      cancelAnimationFrame(glide)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('dblclick', double)
      el.removeEventListener('contextmenu', menu)
    }
  }, [box, map])
}
