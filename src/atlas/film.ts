// The map with its clock in our hands: scripts/film.mjs asks for one frame at a time, so a film
// is perfectly smooth however long a frame takes to draw. Development only.
import '@fontsource-variable/mona-sans/wdth.css'
import * as THREE from 'three'
import { Atlas } from './engine/atlas'
import type { Goal } from './engine/messages'

const canvas = document.body.appendChild(document.createElement('canvas')),
  label = document.querySelector('p')!,
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }),
  atlas = new Atlas(renderer, false)
/** Draws the next moment, once everything it needs has arrived. */
async function step(dt: number) {
  for (let i = 0; i < 400 && atlas.frame(0).loaded < 1; i++) await new Promise((r) => setTimeout(r, 8))
  return atlas.frame(dt).flying
}
Object.assign(window, {
  atlas,
  step,
  async open(goal: Goal) {
    await atlas.open(goal)
    for (let i = 0; i < 40; i++) await step(0.05)
  },
  label(name: string, sub: string, opacity: number) {
    const small = document.createElement('small')
    small.textContent = sub
    label.replaceChildren(name, small)
    label.style.opacity = String(opacity)
  },
})
atlas.resize({ width: innerWidth, height: innerHeight, ratio: 2, left: 0, bottom: 0 }, 1)
await document.fonts.load('640 40px "Mona Sans Variable"')
document.body.dataset.ready = ''
