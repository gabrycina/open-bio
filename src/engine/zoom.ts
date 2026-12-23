// The zoom itself. A scene lists its stages from largest to smallest, each a small
// three.js world in its own unit, and this file flies one camera through all of them.
import * as THREE from 'three'
import type { Quaternion, Vector3 } from 'three'
import { V, clamp, smooth } from './geometry'
import { Pipeline } from './pipeline'
import type { Env } from './materials'
import type { SceneContext, SceneRuntime, ScreenLabel } from './types'

export const FOV = 32
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))

export interface StageLabel {
  text: string
  sub?: string
  tone?: string
  /** anchor in stage units */
  p: Vector3
  /** where the text sits relative to the anchor, in pixels */
  d: [number, number]
}

export interface Stage {
  scene: THREE.Scene
  env: Env
  /** metres per unit of this stage */
  meters: number
  /** resting view: height of the frame in stage units, the point looked at, and the camera angle */
  home: { H: number; c: Vector3; yaw: number; pitch: number; roll?: number }
  /** the point the next stage grows out of (not needed on the last stage) */
  anchor?: Vector3
  /** the point inside this stage that its dissolve opens from */
  origin?: Vector3
  bg: [string, string]
  aperture?: number
  focus?: number
  ao?: number
  ink?: number
  labels: StageLabel[]
  /** u runs 0 to 1 while flying to the next stage and -1 to 0 while arriving */
  update(time: number, u: number): void
}

export interface Hop {
  /** second of the 15 s flight at which the next stage is reached */
  arrive: number
  /** part of the hop over which one stage dissolves into the next */
  window: [number, number]
  /** Set this to draw less magnification than the true value, in ln units. Say so in the caption. */
  compressed?: number
  /** extra blur on the outgoing and incoming picture */
  veil?: [number, number]
  /** dissolve the whole frame at once instead of opening from the anchor */
  whole?: boolean
}

export const SECONDS = 15
const LINGER = 0.42

type Placed = Pick<Stage, 'home' | 'meters' | 'anchor'>

/** Camera path through the stages. t runs from 0 to stages.length - 1. */
export function makeTimeline(stages: Placed[], hops: Pick<Hop, 'window' | 'compressed'>[]) {
  const links = stages.slice(0, -1).map((s, i) => {
    const n = stages[i + 1],
      exact = Math.log((s.home.H * s.meters) / (n.home.H * n.meters)),
      gain = hops[i].compressed ?? exact,
      k = (s.home.H * Math.exp(-gain)) / n.home.H, // size of the next stage's unit in this stage's units
      anchor = s.anchor ?? V(0, 0, 0)
    return { gain, k, anchor, end: anchor.clone().addScaledVector(n.home.c, k) }
  })
  const turns = stages.map(({ home }) =>
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-home.pitch, home.yaw, home.roll ?? 0, 'YXZ')),
  )
  return (t: number) => {
    const last = stages.length - 1,
      i = Math.min(last - 1, Math.floor(clamp(t, 0, last))),
      u = clamp(t - i),
      { gain, k, anchor, end } = links[i],
      s = stages[i],
      n = stages[i + 1]
    const w = Math.exp(-gain * u),
      w1 = Math.exp(-gain),
      c = end.clone().addScaledVector(s.home.c.clone().sub(end), ((w - w1) / (1 - w1)) ** 1.5),
      H = s.home.H * w
    return {
      i,
      u,
      quat: turns[i].clone().slerp(turns[i + 1], smooth(0, 1, u)),
      // true height of the frame in metres, whatever is drawn
      height: Math.exp(THREE.MathUtils.lerp(Math.log(s.home.H * s.meters), Math.log(n.home.H * n.meters), u)),
      mix: smooth(...hops[i].window, u),
      A: { c, H },
      B: { c: c.clone().sub(anchor).divideScalar(k), H: H / k },
    }
  }
}

/** Seconds to timeline position: a smooth curve that slows at every stage without stopping. */
export function makePlayCurve(start: number, arrivals: number[]) {
  const T = [start, ...arrivals],
    n = T.length - 1,
    speed = (k: number) => (k === 0 || k === n ? 0 : (LINGER * 2) / (T[k + 1] - T[k - 1]))
  return (sec: number) => {
    if (sec <= T[0]) return 0
    if (sec >= T[n]) return n
    const i = T.findIndex((x) => x > sec) - 1,
      d = T[i + 1] - T[i],
      x = (sec - T[i]) / d
    return i + x * x * (3 - 2 * x) + d * (speed(i) * x * (1 - x) ** 2 - speed(i + 1) * x * x * (1 - x))
  }
}

/** Narrow screens pull the camera back so the subject still fits. */
export const fitFor = (aspect: number) => Math.max(1, 1.3 / aspect)

export async function createZoomRuntime(
  { renderer, report }: SceneContext,
  stages: Stage[],
  { start = 0.25, hops }: { start?: number; hops: Hop[] },
): Promise<SceneRuntime> {
  const pipe = new Pipeline(renderer),
    at = makeTimeline(stages, hops),
    curve = makePlayCurve(
      start,
      hops.map((h) => h.arrive),
    ),
    cams = [0, 1].map(() => new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)),
    paper = stages.map((s) => s.bg.map((c) => new THREE.Color(c)))
  let aspect = 1
  const q = new THREE.Quaternion(),
    e = new THREE.Euler(0, 0, 0, 'YXZ'),
    v = V(0, 0, 0)

  const aim = (cam: THREE.PerspectiveCamera, view: { c: Vector3; H: number }, turn: Quaternion, env: Env) => {
    const D = (view.H * fitFor(aspect)) / (2 * TAN)
    cam.quaternion.copy(turn)
    cam.position.set(0, 0, D).applyQuaternion(turn).add(view.c)
    cam.near = D * 0.05
    cam.far = D * 9
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    env.uDist.value = D
    return D
  }

  const labelsOf = (k: number, t: number, out: ScreenLabel[]) => {
    const opacity = 1 - smooth(0.1, 0.24, Math.abs(t - k))
    if (opacity === 0) return
    const { i } = at(t)
    for (const { text, sub, tone, p, d } of stages[k].labels) {
      v.copy(p).project(cams[k - i])
      out.push({ text, sub, tone, x: v.x * 0.5 + 0.5, y: 0.5 - v.y * 0.5, dx: d[0], dy: d[1], opacity })
    }
  }

  const draw = (t: number, time: number, yaw: number, pitch: number) => {
    const f = at(t),
      hop = hops[f.i],
      [a, b] = [stages[f.i], stages[f.i + 1]],
      U = pipe.comp.uniforms,
      veil = hop.veil ?? [0, 0]
    e.setFromQuaternion(f.quat)
    e.y += yaw + 0.05 * Math.sin(time * 0.32)
    e.x = clamp(e.x - pitch + 0.018 * Math.sin(time * 0.23), -1.45, 1.45)
    q.setFromEuler(e)
    const da = aim(cams[0], f.A, q, a.env),
      db = aim(cams[1], f.B, q, b.env)
    if (f.mix < 0.999) {
      a.env.uTime.value = time
      a.update(time, f.u)
      pipe.draw(0, a, cams[0], da, veil[0] * smooth(hop.window[0] - 0.12, hop.window[1], f.u))
    }
    if (f.mix > 0.001) {
      b.env.uTime.value = time
      b.update(time, f.u - 1)
      pipe.draw(1, b, cams[1], db, veil[1] * (1 - smooth(hop.window[0], hop.window[1] + 0.05, f.u)))
    }
    U.uTime.value = time
    U.uSpread.value = hop.whole ? 1 : 0
    U.uBg0.value.copy(paper[f.i][0]).lerp(paper[f.i + 1][0], f.mix)
    U.uBg1.value.copy(paper[f.i][1]).lerp(paper[f.i + 1][1], f.mix)
    v.copy(b.origin ?? V(0, 0, 0)).project(cams[1])
    U.uIris.value.set(clamp(v.x, -1, 1) * 0.5 * aspect, clamp(v.y, -1, 1) * 0.5)
    pipe.composite(f.mix)
  }

  const runtime: SceneRuntime = {
    heightAt: (progress) => at(curve(progress * SECONDS)).height * fitFor(aspect),
    render({ progress, time, yaw, pitch }) {
      const t = curve(progress * SECONDS),
        out: ScreenLabel[] = []
      draw(t, time, yaw, pitch)
      const { i } = at(t)
      labelsOf(i, t, out)
      labelsOf(i + 1, t, out)
      return out
    },
    resize(w, h) {
      aspect = w / h
      cams.forEach((c) => (c.aspect = aspect))
      pipe.resize(w, h)
    },
  }

  // Compile every shader and upload every buffer now, so nothing hitches in mid-flight.
  runtime.resize(320, 180)
  const last = stages.length - 1
  for (let i = 0; i < last; i++) {
    for (const u of [0, (hops[i].window[0] + hops[i].window[1]) / 2]) draw(i + u, 0, 0, 0)
    await report((i + 1) / last)
  }
  return runtime
}
