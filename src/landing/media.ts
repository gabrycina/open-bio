// What scripts/media.mjs films for the front page.
import type { Shot } from '../atlas/types'
import type { HUE } from '../atlas/palette'

/** left, top, width and height, as shares of the picture */
export type Box = [number, number, number, number]
/** Parts of the cell, seen from where the map starts, so that they fit back into it. */
export const CUTS: Record<
  string,
  {
    place: string
    only: string[]
    shot?: Shot
    story?: number
    size?: [number, number]
    box?: Box
    solid?: boolean
    tube?: number
  }
> = {
  'cell-body': {
    place: 'cell',
    only: ['cell', 'membrane', 'ribosome', 'microtubule'],
    size: [1500, 1500],
    solid: true,
  },
  'cell-nucleus': { place: 'cell', only: ['nucleus'], size: [2000, 2000], box: [0.385, 0.393, 0.31, 0.31] },
  'cell-golgi': { place: 'cell', only: ['golgi'], size: [2600, 2600], box: [0.205, 0.342, 0.2, 0.2] },
  // 32 nm of the track the motor walks on: the pattern repeats, so it can go on forever
  track: {
    place: 'motor',
    only: ['motor/microtubule'],
    shot: { height: 30, at: [0, 0, 0], yaw: 0, pitch: 0, wide: 0.1 },
    size: [1600, 480],
    box: [0.34, 0, 0.32, 1],
    tube: 12.5,
  },
  // the walking motor in parts, as it stands before its first step
  load: {
    place: 'motor',
    only: ['motor/vesicle'],
    story: 0,
    shot: { height: 43, at: [-68, 56.8, 0], yaw: 0, pitch: 0, wide: 0.1 },
    size: [430, 430],
  },
  'foot-far': {
    place: 'motor',
    only: ['motor/kinesin'],
    story: 0,
    shot: { height: 8, at: [-64, 15.8, -1.1], yaw: 0, pitch: 0, wide: 0.1 },
    size: [120, 120],
  },
  'foot-near': {
    place: 'motor',
    only: ['motor/kinesin'],
    story: 0,
    shot: { height: 8, at: [-56, 15.8, 1.1], yaw: 0, pitch: 0, wide: 0.1 },
    size: [120, 120],
  },
  mitochondrion: {
    place: 'mitochondrion',
    only: ['mitochondrion'],
    size: [1000, 1000],
    box: [0.09, 0.32, 0.84, 0.34],
  },
}
/** Ideas that play, and molecules that turn. */
export const LOOPS: Record<
  string,
  {
    view?: string
    place?: string
    color: keyof typeof HUE
    size?: [number, number]
    seconds?: number
    spin?: boolean
    /** closer than the map shows it */
    zoom?: number
  }
> = {
  motor: { view: 'a-motor-that-walks', color: 'sky', size: [1312, 640], seconds: 6 },
  mitosis: { view: 'one-cell-becomes-two', color: 'mint', zoom: 1.15 },
  virus: { view: 'a-stolen-coat', color: 'honey', zoom: 1.3 },
  synapse: { view: 'across-the-gap', color: 'lilac', zoom: 1.15 },
  dna: { place: 'dna', color: 'ink', spin: true, seconds: 7 },
  replication: { view: 'one-smooth-one-in-pieces', color: 'ice', size: [1312, 640], seconds: 6, zoom: 1.45 },
  cas9: { place: 'cas9', color: 'berry', spin: true, seconds: 7, zoom: 0.9 },
  ras: { view: 'a-switch-called-ras', color: 'peach', zoom: 1.2 },
  ribosome: { view: 'from-start-to-stop', color: 'plum', zoom: 1.15 },
  swallow: { view: 'the-cell-swallows', color: 'iris', zoom: 1.3 },
  embryo: { view: 'from-one-cell-to-a-hollow-ball', color: 'blue' },
  proteasome: { view: 'tagged-and-taken-apart', color: 'brick', zoom: 1.15 },
}
