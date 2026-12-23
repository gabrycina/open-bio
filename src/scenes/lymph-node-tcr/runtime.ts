// Two worlds share one camera: everything down to the contact zone in micrometres, then
// the receptors in nanometres. Both are true to scale, so nothing jumps between them.
import * as THREE from 'three'
import { V, clamp, smooth } from '../../engine/geometry'
import { makeEnv } from '../../engine/materials'
import { Pipeline } from '../../engine/pipeline'
import type { SceneContext, SceneRuntime, ScreenLabel } from '../../engine/types'
import { fitFor } from '../../engine/zoom'
import { buildCleft } from './cleft'
import { buildNode } from './node'
import { flight, molecular, FOV, SECONDS, TAN } from './path'
import { buildSynapse, dendritic } from './synapse'

const PAPER = '#f1f5fa'

// log10 of the frame height in metres, then the lens at that size:
// aperture, sharp range, contact shading, contour, and where the distance fades out
const LENS: [number, number[]][] = [
  [-9, [0.01, 0.2, 0.85, 0.4, 1.14, 2.1]],
  [-7.4, [0.01, 0.2, 0.85, 0.36, 1.14, 2.1]],
  [-6.6, [0.012, 0.18, 0.8, 0.28, 1.3, 2.6]],
  [-5, [0.012, 0.24, 0.85, 0.34, 1.2, 2.5]],
  [-4.3, [0.012, 0.15, 0.9, 0.32, 1.12, 2.15]],
  [-3.4, [0.014, 0.1, 0.9, 0.2, 1.04, 1.75]],
  [-2.7, [0.012, 0.12, 0.9, 0.18, 1.04, 1.7]],
  [-2.35, [0.005, 0.25, 0.8, 0.16, 1.06, 1.6]],
  [-1.9, [0.004, 0.3, 0.75, 0.16, 1.1, 1.5]],
]
function lensAt(x: number) {
  let i = 0
  while (i < LENS.length - 2 && LENS[i + 1][0] < x) i++
  const [[xa, a], [xb, b]] = [LENS[i], LENS[i + 1]],
    u = smooth(xa, xb, x)
  return a.map((v, k) => v + (b[k] - v) * u)
}

interface Tag {
  text: string
  sub?: string
  world: 0 | 1
  p: THREE.Vector3
  d: [number, number]
  /** the label shows while the frame height is between these two sizes, in metres */
  from: number
  to: number
}
const TAGS: Tag[] = [
  { text: 'B-cell follicle', world: 0, p: V(-1650, 1150, 300), d: [-60, -70], from: 9e-3, to: 5e-3 },
  { text: 'Blood vessel', world: 0, p: V(1500, -4900, 1100), d: [120, 30], from: 1.1e-2, to: 7e-3 },
  { text: 'T-cell zone', world: 0, p: V(500, -250, 100), d: [130, -60], from: 3.4e-3, to: 1.3e-3 },
  { text: 'Dendritic cell', world: 0, p: V(-13, 15, -6), d: [-120, -50], from: 8.5e-5, to: 3.2e-5 },
  { text: 'T cell', world: 0, p: V(1.5, -5, 1), d: [130, 50], from: 1.5e-5, to: 7.5e-6 },
  { text: 'Contact zone', world: 0, p: V(-2.2, 0, -1), d: [-120, -60], from: 1.5e-5, to: 7.5e-6 },
  { text: 'Peptide', world: 1, p: V(0, 0.3, 0.4), d: [170, -20], from: 4.2e-8, to: 1e-9 },
  {
    text: 'MHC',
    sub: 'on the dendritic cell',
    world: 1,
    p: V(1.6, 3.4, 1),
    d: [130, -40],
    from: 4.2e-8,
    to: 1e-9,
  },
  {
    text: 'T-cell receptor',
    sub: 'on the T cell',
    world: 1,
    p: V(1.8, -3, 1),
    d: [140, 30],
    from: 4.2e-8,
    to: 1e-9,
  },
]

export default async function load({ renderer, quality, report }: SceneContext): Promise<SceneRuntime> {
  const pipe = new Pipeline(renderer),
    env = makeEnv(PAPER, [1.2, 2.5]),
    scene = new THREE.Scene()
  await report(0.05)
  const dc = dendritic()
  await report(0.3)
  const node = buildNode(env, scene, dc, quality)
  await report(0.6)
  const synapse = buildSynapse(env, scene, dc, quality)
  await report(0.75)
  const cleft = buildCleft(quality)
  await report(0.92)

  const worlds = [
      { scene, env, unit: 1e-6 },
      { scene: cleft.scene, env: cleft.env, unit: 1e-9 },
    ],
    cams = worlds.map(() => new THREE.PerspectiveCamera(FOV, 1, 1, 10)),
    turn = new THREE.Quaternion(),
    e = new THREE.Euler(0, 0, 0, 'YXZ'),
    v = V(0, 0, 0),
    U = pipe.comp.uniforms
  let aspect = 1,
    pixels = 1
  U.uBg0.value.set('#ffffff')
  U.uBg1.value.set('#e9eff7')
  U.uHazeUp.value.set('#fdf0dd')
  U.uHazeDown.value.set('#e0eafb')

  const runtime: SceneRuntime = {
    heightAt: (progress) => flight(progress * SECONDS).H * fitFor(aspect),
    render({ progress, time, yaw, pitch }) {
      const t = progress * SECONDS,
        f = flight(t),
        H = f.H * fitFor(aspect),
        mix = molecular(f.H),
        [aperture, focus, ao, ink, fade0, fade1] = lensAt(Math.log10(f.H))
      e.setFromQuaternion(f.q)
      e.y += yaw
      e.x = clamp(e.x - pitch, -1.45, 1.45)
      turn.setFromEuler(e)
      const shift = V(-f.sx, -f.sy, 0).applyQuaternion(turn)
      pipe.inkMat.uniforms.uFade.value.set(fade0, fade1)

      worlds.forEach((w, i) => {
        if (i ? mix < 0.002 : mix > 0.998) return
        const h = H / w.unit,
          D = h / (2 * TAN),
          cam = cams[i]
        cam.quaternion.copy(turn)
        cam.position.set(0, 0, D).applyQuaternion(turn).addScaledVector(shift, h)
        cam.near = D * 0.05
        cam.far = D * 9
        cam.updateProjectionMatrix()
        cam.updateMatrixWorld()
        if (!i) w.env.uFog.value.set(fade0, fade1)
        w.env.uDist.value = D
        w.env.uTime.value = time
        w.env.uPx.value = pixels / (2 * TAN)
        if (i) cleft.update(t, time, f.H)
        else {
          if (f.H > 5e-5) node.update(time)
          synapse.update(t, time, f.H)
        }
        pipe.draw(i ? 1 : 0, { scene: w.scene, aperture, focus, ao, ink }, cam, D, 0)
      })
      const near = smooth(Math.log(150e-9), Math.log(42e-9), Math.log(f.H))
      U.uTime.value = time
      U.uHaze.value.set(mix * (0.8 - 0.6 * near), f.sy)
      pipe.composite(mix)

      const out: ScreenLabel[] = []
      for (const { text, sub, world, p, d, from, to } of TAGS) {
        const opacity = smooth(from, from * 0.88, f.H) * smooth(to * 0.9, to, f.H)
        if (opacity === 0) continue
        v.copy(p).project(cams[world])
        out.push({ text, sub, x: v.x * 0.5 + 0.5, y: 0.5 - v.y * 0.5, dx: d[0], dy: d[1], opacity })
      }
      return out
    },
    resize(w, h) {
      aspect = w / h
      pixels = h
      cams.forEach((c) => (c.aspect = aspect))
      pipe.resize(w, h)
    },
  }

  // compile shaders and upload buffers before the first real frame
  runtime.resize(320, 180)
  for (const progress of [0, 0.6, 0.78, 1]) {
    runtime.render({ progress, time: 0, yaw: 0, pitch: 0 })
    await report(0.94 + 0.06 * progress)
  }
  return runtime
}
