import { expect, test } from 'vitest'
import { V } from '../src/engine/geometry'
import { formatLength, niceBar } from '../src/engine/units'
import { makePlayCurve, makeTimeline } from '../src/engine/zoom'
import { Player } from '../src/viewer/player'
import { flight, LOCK, molecular } from '../src/scenes/lymph-node-tcr/path'

test('the flight only moves inward and lands on the last stage', () => {
  const curve = makePlayCurve(0.25, [3.75, 6.65, 9.35, 11.75, 14.4])
  let last = -1
  for (let s = 0; s <= 15; s += 1 / 120) {
    expect(curve(s)).toBeGreaterThanOrEqual(last - 1e-12)
    last = curve(s)
  }
  expect(curve(0)).toBe(0)
  expect(curve(15)).toBeCloseTo(5, 9)
})
test('one stage hands over to the next at the same place and the same size', () => {
  const stage = (H: number, meters: number, anchor: [number, number, number]) => ({
      home: { H, c: V(1, 2, 0), yaw: 0, pitch: 0 },
      meters,
      anchor: V(...anchor),
    }),
    at = makeTimeline(
      [
        stage(30, 1e-2, [3, 1, 0]),
        stage(300, 1e-6, [0, 0, 0]),
        stage(20, 1e-6, [0, 7, 0]),
        stage(31, 1e-9, [0, 0, 0]),
      ],
      Array.from({ length: 3 }, () => ({ window: [0.4, 0.8] as [number, number] })),
    )
  for (const i of [1, 2]) {
    const before = at(i - 1e-7),
      after = at(i)
    expect(before.B.H / after.A.H).toBeCloseTo(1, 5)
    expect(before.B.c.distanceTo(after.A.c) / after.A.H).toBeCloseTo(0, 5)
    expect(before.height / after.height).toBeCloseTo(1, 4)
  }
})
test('sizes read well', () => {
  expect([1e-1, 1e-3, 1e-5, 1e-7, 5e-9, 5e-10].map(formatLength)).toEqual([
    '10 cm',
    '1 mm',
    '10 µm',
    '100 nm',
    '5 nm',
    '5 Å',
  ])
  expect(niceBar(0.27)).toBeCloseTo(0.2, 12)
})

// six powers of ten, with a rest in the middle where the size does not change
const heightAt = (p: number) => 10 ** -(p < 0.4 ? p * 7.5 : p < 0.6 ? 3 : 3 + (p - 0.6) * 7.5)
const run = (player: Player, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) player.step(1 / 60)
}
test('play runs the whole zoom in 15 seconds, then stops', () => {
  const p = new Player(heightAt)
  p.play()
  run(p, 14.9)
  expect(p.playing).toBe(true)
  run(p, 0.2)
  expect([p.progress, p.playing]).toEqual([1, false])
})
test('goTo arrives without passing its target, forwards and back', () => {
  const p = new Player(heightAt)
  for (const goal of [0.8, 0.1]) {
    const up = goal > p.progress
    p.goTo(goal)
    for (let i = 0; i < 400; i++) {
      p.step(1 / 60)
      if (up) expect(p.progress).toBeLessThanOrEqual(goal + 1e-3)
      else expect(p.progress).toBeGreaterThanOrEqual(goal - 1e-3)
    }
    expect(p.progress).toBeCloseTo(goal, 3)
  }
})
test('the same scroll is the same magnification at every scale', () => {
  const p = new Player(heightAt),
    change = (from: number) => {
      p.jump(from)
      p.zoomBy(0.05)
      run(p, 3)
      return Math.log(heightAt(from) / heightAt(p.progress))
    }
  expect(change(0.1) / change(0.8)).toBeCloseTo(1, 1)
})

const steps = Array.from({ length: 901 }, (_, i) => i / 60)
test('lymph node: the camera moves inward with no jolt', () => {
  const H = steps.map((t) => flight(t).H),
    v = H.slice(1).map((h, i) => Math.log(H[i] / h) * 60)
  expect(Math.min(...v)).toBeGreaterThan(0)
  expect(Math.max(...v)).toBeLessThan(4.5)
  for (let i = 1; i < v.length; i++) expect(Math.abs(v[i] - v[i - 1])).toBeLessThan(0.12)
  expect(H[0]).toBeGreaterThan(9e-3)
  expect(H[900]).toBeLessThan(35e-9)
  expect(molecular(flight(11).H)).toBe(0)
  expect(molecular(flight(LOCK.bind).H)).toBe(1)
})
