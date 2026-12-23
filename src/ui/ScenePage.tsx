import { useEffect, useRef, useState } from 'react'
import { readyLessons, type ReadyLesson } from '../content/catalog'
import { clamp } from '../engine/math'
import { useScene } from '../viewer/useScene'
import { Badge } from './Badge'
import { PauseIcon, PlayIcon } from './icons'
import { Labels } from './Labels'
import { go } from './router'
import { Ruler } from './Ruler'
import { Sources } from './Sources'

export function ScenePage({ lesson, start }: { lesson: ReadyLesson; start: number }) {
  const { scene } = lesson,
    { scales } = scene.citations,
    box = useRef<HTMLDivElement>(null),
    [state, controls] = useScene(lesson.slug, box, start),
    [current, setCurrent] = useState(0),
    [panel, setPanel] = useState(false),
    [bare, setBare] = useState(false),
    [touched, setTouched] = useState(false),
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    ready = state.phase === 'ready',
    playing = ready && state.playing

  // the caption changes halfway between two scales
  useEffect(() => {
    let now = -1
    return controls.onFrame(({ progress }) => {
      let i = 0
      while (i < scene.stops.length - 1 && progress > (scene.stops[i] + scene.stops[i + 1]) / 2) i++
      if (i !== now) setCurrent((now = i))
    })
  }, [controls, scene])

  const act = (f: () => void) => {
    setTouched(true)
    f()
  }
  const toggle = () => act(() => controls.send({ type: playing ? 'pause' : 'play' })),
    toScale = (i: number) => act(() => controls.send({ type: 'goTo', progress: scene.stops[i] }))

  // wheel, drag and pinch
  useEffect(() => {
    const el = box.current!,
      fingers = new Map<number, PointerEvent>()
    let pinch = 0
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1)
      setTouched(true)
      controls.send({ type: 'zoomBy', amount: clamp(px, -140, 140) * (e.ctrlKey ? 0.0016 : 0.00034) })
    }
    const down = (e: PointerEvent) => {
      if (e.target !== el && !(e.target instanceof HTMLCanvasElement)) return
      el.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, e)
      pinch = 0
    }
    const move = (e: PointerEvent) => {
      const p = fingers.get(e.pointerId)
      if (!p) return
      fingers.set(e.pointerId, e)
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()],
          d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
        if (pinch) {
          setTouched(true)
          controls.send({ type: 'zoomBy', amount: Math.log(d / pinch) * 0.12 })
        }
        pinch = d
      } else
        controls.send({
          type: 'look',
          yaw: (p.clientX - e.clientX) * 0.0062,
          pitch: (e.clientY - p.clientY) * 0.0055,
        })
    }
    const up = (e: PointerEvent) => {
      fingers.delete(e.pointerId)
      pinch = 0
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [controls])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return
      const t = e.target as HTMLElement
      if (t.matches('input:not([type=range]), textarea, select')) return
      const range = t.matches('input[type=range]'),
        i = readyLessons.indexOf(lesson),
        n = readyLessons.length
      if (e.key === ' ' && !t.matches('button, a')) toggle()
      else if (!range && (e.key === 'ArrowDown' || e.key === 'ArrowRight'))
        toScale(Math.min(scales.length - 1, current + 1))
      else if (!range && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) toScale(Math.max(0, current - 1))
      else if (e.key === 'h') setBare((x) => !x)
      else if (e.key === 's') setPanel((x) => !x)
      else if (e.key === 'Escape') (setBare(false), setPanel(false))
      else if (e.key === ']') go(`/scene/${readyLessons[(i + 1) % n].slug}`)
      else if (e.key === '[') go(`/scene/${readyLessons[(i + n - 1) % n].slug}`)
      else return
      e.preventDefault()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  useEffect(() => {
    document.body.classList.toggle('bare', bare)
    return () => document.body.classList.remove('bare')
  }, [bare])

  const scale = scales[current],
    next = readyLessons[(readyLessons.indexOf(lesson) + 1) % readyLessons.length]
  return (
    <main className={`stage${panel ? ' with-sources' : ''}`}>
      <div className="view" ref={box}>
        {start === 0 && lesson.start && !ready && <img className="first" src={lesson.start} alt="" />}
      </div>
      <Labels controls={controls} box={box} />
      {bare ? (
        <button className="unhide" onClick={() => setBare(false)}>
          Show controls
        </button>
      ) : (
        <>
          <div className="heading">
            <h1>{lesson.title}</h1>
            <Badge status={lesson.status} />
          </div>
          {state.phase === 'failed' && <p className="notice">{state.message}</p>}
          {state.phase === 'building' && (
            <p className="building" role="status">
              Building the scene
              <progress value={state.progress} />
            </p>
          )}
          {ready && (
            <Ruler
              scales={scales}
              stops={scene.stops}
              map={state.map}
              heights={state.heights}
              current={current}
              controls={controls}
            />
          )}
          <div className="caption">
            <p aria-live="polite">
              <strong key={scale.id}>{scale.name}</strong>
              <span key={scale.id + 'c'}>{scale.caption}</span>
            </p>
            <div className="controls">
              {!calm && (
                <button className="primary" onClick={toggle} disabled={!ready}>
                  {playing ? <PauseIcon /> : <PlayIcon />}
                  {playing ? 'Pause' : 'Play the zoom'}
                </button>
              )}
              <button onClick={() => setPanel(!panel)} aria-expanded={panel}>
                Sources
              </button>
              <button onClick={() => setBare(true)}>Hide controls</button>
              {current === scales.length - 1 && next !== lesson && (
                <button onClick={() => go(`/scene/${next.slug}`)}>Next lesson</button>
              )}
            </div>
          </div>
          {ready && !touched && <p className="hint">Scroll to zoom, drag to look around</p>}
          {panel && (
            <Sources lesson={lesson} current={current} onClose={() => setPanel(false)} onScale={toScale} />
          )}
        </>
      )}
    </main>
  )
}
