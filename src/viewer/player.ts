// Where the camera is along the zoom, and how it gets to where the visitor wants it.
// Distances are measured in zoom (the logarithm of size), so every scroll step is the
// same magnification at every scale.
import { clamp } from '../engine/geometry'

const SAMPLES = 600
/** the fastest move, as a share of the whole zoom per second */
const TOP_SPEED = 0.62

export class Player {
  progress = 0
  playing = false
  private target: number | null = null
  private speed = 0
  private table: number[] = []

  constructor(
    heightAt: (progress: number) => number,
    readonly seconds = 15,
  ) {
    this.measure(heightAt)
  }
  /** Call again when the frame changes shape. */
  measure(heightAt: (progress: number) => number) {
    const logs = Array.from({ length: SAMPLES + 1 }, (_, i) => -Math.log(heightAt(i / SAMPLES))),
      span = logs[SAMPLES] - logs[0]
    // the tiny slope keeps every zoom value tied to one progress, even where the camera rests
    this.table = logs.map((x, i) => 0.98 * ((x - logs[0]) / span) + (0.02 * i) / SAMPLES)
  }
  toZoom(progress: number) {
    const x = clamp(progress) * SAMPLES,
      i = Math.min(SAMPLES - 1, Math.floor(x))
    return this.table[i] + (this.table[i + 1] - this.table[i]) * (x - i)
  }
  toProgress(zoom: number) {
    let a = 0,
      b = SAMPLES
    while (b - a > 1) {
      const m = (a + b) >> 1
      if (this.table[m] <= zoom) a = m
      else b = m
    }
    const step = this.table[b] - this.table[a]
    return clamp((a + (step > 0 ? (zoom - this.table[a]) / step : 0)) / SAMPLES)
  }

  play() {
    if (this.progress > 0.995) this.progress = 0
    this.target = null
    this.playing = true
  }
  pause() {
    this.playing = false
  }
  goTo(progress: number) {
    this.playing = false
    this.target = this.toZoom(progress)
  }
  /** Zoom by a share of the whole range: 0.1 is a tenth of the way in. */
  zoomBy(amount: number) {
    this.playing = false
    this.target = clamp((this.target ?? this.toZoom(this.progress)) + amount)
  }
  jump(progress: number) {
    this.playing = false
    this.target = null
    this.speed = 0
    this.progress = clamp(progress)
  }

  step(dt: number) {
    if (this.playing) {
      this.progress = Math.min(1, this.progress + dt / this.seconds)
      if (this.progress === 1) this.playing = false
      return
    }
    if (this.target === null) return
    // a spring with no overshoot and a speed limit, so long trips stay readable
    const at = this.toZoom(this.progress),
      k = 9
    let left = dt,
      z = at
    while (left > 0) {
      const h = Math.min(left, 1 / 240)
      this.speed += (k * k * (this.target - z) - 2 * k * this.speed) * h
      this.speed = clamp(this.speed, -TOP_SPEED, TOP_SPEED)
      z += this.speed * h
      left -= h
    }
    if (Math.abs(this.target - z) < 1e-5 && Math.abs(this.speed) < 1e-4) {
      z = this.target
      this.target = null
      this.speed = 0
    }
    this.progress = this.toProgress(z)
  }
}
