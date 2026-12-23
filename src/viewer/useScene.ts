// Runs one scene in its own worker and hands the page a few simple controls.
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import SceneWorker from './worker?worker'
import { Player } from './player'
import type { Command, Update } from './messages'

export type FrameUpdate = Extract<Update, { type: 'frame' }>
export interface SceneControls {
  send(c: Command): void
  /** Calls back for every drawn frame, outside React, so nothing re-renders 60 times a second. */
  onFrame(f: (u: FrameUpdate) => void): () => void
}
export type SceneState =
  | { phase: 'building'; progress: number }
  | { phase: 'ready'; map: Player; heights: (progress: number) => number; playing: boolean }
  | { phase: 'failed'; message: string }

/** Phones and small machines get fewer cells and lipids. */
function guessQuality() {
  const cores = navigator.hardwareConcurrency ?? 4,
    touch = matchMedia('(pointer: coarse)').matches
  return touch || cores <= 4 ? 0.45 : 0.85
}

export function useScene(slug: string, holder: RefObject<HTMLDivElement | null>, start = 0) {
  const [state, setState] = useState<SceneState>({ phase: 'building', progress: 0 }),
    worker = useRef<Worker | null>(null),
    listeners = useRef(new Set<(f: FrameUpdate) => void>()),
    last = useRef<FrameUpdate | null>(null)

  useEffect(() => {
    const box = holder.current!
    setState({ phase: 'building', progress: 0 })
    if (!('transferControlToOffscreen' in HTMLCanvasElement.prototype)) {
      setState({ phase: 'failed', message: 'This scene needs a newer browser. Update it, then reload.' })
      return
    }
    // a canvas can be handed over only once, so each scene gets a new one
    const canvas = document.createElement('canvas'),
      w = new SceneWorker(),
      ratio = () => Math.min(devicePixelRatio || 1, 1.75),
      size = () => ({ width: box.clientWidth, height: box.clientHeight, ratio: ratio() })
    box.prepend(canvas)
    worker.current = w
    let playing = false
    w.onmessage = ({ data }: MessageEvent<Update>) => {
      if (data.type === 'building') setState({ phase: 'building', progress: data.progress })
      else if (data.type === 'failed') {
        const noGl = /webgl/i.test(data.message)
        setState({
          phase: 'failed',
          message: noGl
            ? 'This scene needs WebGL 2. Turn on hardware acceleration in your browser settings, then reload.'
            : `The scene could not be built: ${data.message} Reload to try again.`,
        })
      } else if (data.type === 'ready') {
        const h = data.heights,
          heights = (p: number) => {
            const x = p * (h.length - 1),
              i = Math.min(h.length - 2, Math.floor(x))
            return h[i] * (h[i + 1] / h[i]) ** (x - i)
          }
        canvas.classList.add('on')
        setState({ phase: 'ready', map: new Player(heights), heights, playing: false })
      } else {
        last.current = data
        listeners.current.forEach((f) => f(data))
        if (data.playing !== playing) {
          playing = data.playing
          setState((s) => (s.phase === 'ready' ? { ...s, playing } : s))
        }
      }
    }
    w.onerror = () =>
      setState({
        phase: 'failed',
        message: 'The scene could not be loaded. Check your connection, then reload.',
      })
    const offscreen = canvas.transferControlToOffscreen()
    w.postMessage(
      {
        type: 'open',
        slug,
        canvas: offscreen,
        ...size(),
        quality: guessQuality(),
        still: matchMedia('(prefers-reduced-motion: reduce)').matches,
        start,
      } satisfies Command,
      [offscreen],
    )
    const watch = new ResizeObserver(() => w.postMessage({ type: 'resize', ...size() } satisfies Command)),
      seen = () => w.postMessage({ type: 'visible', on: !document.hidden } satisfies Command)
    watch.observe(box)
    document.addEventListener('visibilitychange', seen)
    return () => {
      watch.disconnect()
      document.removeEventListener('visibilitychange', seen)
      w.terminate()
      canvas.remove()
      worker.current = null
      last.current = null
    }
  }, [slug, holder, start])

  const controls = useMemo<SceneControls>(
    () => ({
      send: (c) => worker.current?.postMessage(c),
      onFrame(f) {
        listeners.current.add(f)
        if (last.current) f(last.current)
        return () => void listeners.current.delete(f)
      },
    }),
    [],
  )
  return [state, controls] as const
}
