// Draws things that move: a film is a row of still frames, and the graphics chip blends from
// one to the next. Strands are ropes of beads, so they can bend, part, grow and join.
import type { BufferGeometry, Vector3 } from 'three'
import type { Look } from '../../src/atlas/types'
import { Pack, type Item } from './pack'

export interface Bead {
  p: Vector3
  /** not there yet, or gone: it waits, unseen, at the nearest bead that is there */
  off?: boolean
  /** the end of the letter that sticks out here */
  tip?: Vector3
  /** true: no link to the next bead */
  cut?: boolean
}
type Pair = [Vector3, Vector3]

export class Film {
  readonly pack = new Pack()
  private times: number[]
  constructor(frames: number) {
    this.times = Array.from({ length: frames }, (_, i) => i / (frames - 1))
  }
  /** What never changes is stored once. */
  private states<T>(at: (t: number) => T[]): T[][] {
    const all = this.times.map(at)
    return all.every((s) => JSON.stringify(s) === JSON.stringify(all[0])) ? [all[0]] : all
  }
  private when = (states: unknown[]) => (states.length > 1 ? { times: this.times } : {})

  /** `color` and `letter` say what each bead and the letter on it look like. A thin `link` shows
   * the beads one by one. */
  rope(
    name: string,
    r: number,
    color: (i: number) => string,
    at: (t: number) => Bead[],
    {
      letter,
      rung = r * 0.6,
      link = r,
    }: { letter?: (i: number) => string; rung?: number; link?: number } = {},
  ) {
    const states = this.states((t) => {
      const beads = at(t),
        // a cut ends one strand and begins the next
        strand = beads.map(() => 0)
      beads.forEach((_, i) => (strand[i] = i ? strand[i - 1] + (beads[i - 1].cut ? 1 : 0) : 0))
      return beads.map((b, i) => {
        if (!b.off) return b
        let near = -1
        for (let far = 1; near < 0 && far < beads.length; far++)
          for (const k of [i - far, i + far])
            if (near < 0 && strand[k] === strand[i] && !beads[k].off) near = k
        const p = near < 0 ? b.p : beads[near].p
        return { ...b, p, tip: p }
      })
    })
    const n = states[0].length,
      each = Array.from({ length: n }, (_, i) => i),
      stay = {
        spec: 0.2,
        ...this.when(states),
        delays: states.slice(1).map(() => each.map(() => 0)),
      }
    this.pack.balls(
      name,
      states.map((s) => s.map((b) => ({ p: b.p, s: b.off ? 0 : r }))),
      each.map(color),
      stay,
    )
    this.pack.sticks(
      name + ' links',
      states.map((s) =>
        s.slice(1).map((b, i): Pair => [s[i].p, s[i].cut || b.off || s[i].off ? s[i].p : b.p]),
      ),
      link,
      each.slice(1).map((i) => [color(i - 1), color(i)]),
      stay,
    )
    if (letter && states[0].some((b) => b.tip))
      this.pack.sticks(
        name + ' letters',
        states.map((s) => s.map((b): Pair => [b.p, b.tip ?? b.p])),
        rung,
        each.map((i) => [letter(i), letter(i)]),
        stay,
      )
    return this
  }
  /** Copies of one solid shape. */
  bodies(
    name: string,
    g: BufferGeometry,
    color: string | string[],
    at: (t: number) => Item[],
    look: Look = {},
  ) {
    const states = this.states(at)
    this.pack.swarm(name, g, states, color, {
      spec: 0.18,
      ...look,
      ...this.when(states),
      delays: states.slice(1).map((s) => s.map(() => 0)),
    })
    return this
  }
  balls(name: string, color: string | string[], at: (t: number) => Item[], look: Look = {}) {
    const states = this.states(at)
    this.pack.balls(name, states, color, {
      spec: 0.25,
      ...look,
      ...this.when(states),
      delays: states.slice(1).map((s) => s.map(() => 0)),
    })
    return this
  }
}
