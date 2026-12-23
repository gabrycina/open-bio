// The vocabulary of the atlas. A place is somewhere you can go. A view is one idea, shown
// at a place. Everything here is plain data, so the page, the worker and the tests share it.
import type { Claim, Source } from '../content/citations'
import type { HUE } from './palette'

export type Vec3 = [number, number, number]

export interface Level {
  /** pack file in src/atlas/packs, without .bin */
  pack: string
  /** the level is drawn once the place is at least this many pixels in radius */
  from: number
}
export interface Place {
  id: string
  name: string
  /** other words people search for */
  also?: string[]
  /** the place this one sits in; left out for the world itself */
  in?: string
  /** centre, in the parent's units */
  at: Vec3
  /** turn against the parent, as Euler angles x, y, z in radians */
  turn?: Vec3
  /** metres per unit of this place's own drawing */
  unit: number
  /** size of the sphere that holds the place, in its own units */
  radius: number
  levels: Level[]
  /** how much larger than the frame the place may get before it gives way to its contents */
  until?: number
  /** names of parts, printed on the picture when the place fills the frame */
  signs?: Sign[]
  /** true: drawn only while a view asks for it or the visitor is there, so it never clutters */
  quiet?: boolean
  /** its size in its own units, when that is not twice the radius: what moves needs more room */
  across?: number
  /** where the name is printed, in the place's units, if not at the centre; false: no name */
  label?: Vec3 | false
  /** the color its name is tinted with: that of the thing itself, or white on something dark */
  tone?: keyof typeof HUE
  /** one plain sentence */
  about: string
  sources: Source[]
  /** for things that move: the moment they show when no view is playing them, 0 to 1 */
  rest?: number
  /** where the camera stands on a visit; see Shot */
  shot?: Shot
}

export interface Sign {
  text: string
  /** in the place's units */
  at: Vec3
  /** as for places */
  tone?: keyof typeof HUE
}

/** A camera position, relative to a place. */
export interface Shot {
  /** height of the frame, in the place's units; default 2.7 radii */
  height?: number
  /** point looked at, in the place's units */
  at?: Vec3
  yaw?: number
  pitch?: number
  /** width of the subject against the height of the frame, so narrow windows step back; default 1.2 */
  wide?: number
}

/** What an idea needs on screen. */
export type Kind = 'place' | 'process' | 'comparison' | 'data' | 'zoom'

export interface Note {
  text: string
  sub?: string
  /** point it names, in the place's units */
  at: Vec3
  /** where that point has moved to by the end of the story */
  to?: Vec3
  /** offset of the text in pixels */
  d?: [number, number]
  tone?: string
  /** part of the story during which it shows */
  when?: [number, number]
}
export interface ViewClaim extends Claim {
  /** where in the picture to look when checking this claim */
  look?: Shot & { place?: string; story?: number; mark?: Vec3 }
}
export interface View {
  id: string
  /** the topic it belongs to, as in the address: /topic/nucleic-acids */
  topic: string
  /** the idea in curriculum/mit-7016-map.json this view teaches, word for word */
  idea: string
  kind: Kind
  title: string
  /** one or two plain sentences */
  caption: string
  place: string
  shot?: Shot
  /** a process: how long it takes to play */
  story?: { seconds: number }
  notes?: Note[]
  /** a chart shown beside the picture */
  board?: string
  claims: ViewClaim[]
  /** what the picture leaves out or changes */
  simplified: string[]
}

// ---- packs ------------------------------------------------------------------
export interface Look {
  alpha?: number
  alphaRim?: number
  alphaPow?: number
  spec?: number
  rim?: string
  rimAmt?: number
  shade?: Vec3
  side?: 'front' | 'back' | 'double'
  /** name of a pattern in engine/skins.ts */
  skin?: string
  order?: number
  /** true: left out of the simple map */
  fine?: boolean
  /** thermal drift, in units of the place */
  drift?: number
  /** dash length along a stick, in units of the place */
  dash?: number
  /** how far apart in time the first and last instance move, 0 to 1 */
  spread?: number
}
export type ArrayName = 'Int16' | 'Int8' | 'Uint8' | 'Uint16' | 'Uint32'
export interface Slab {
  type: ArrayName
  size: number
  offset: number
  length: number
}
/** One drawable thing. Moving parts hold one slab per state for the attributes that move. */
export interface Part {
  kind: 'mesh' | 'swarm' | 'balls' | 'sticks'
  name: string
  count: number
  look: Look
  /** centre and half-size that the 16-bit positions are stretched back to */
  box: [number, number, number, number]
  /** largest scale or radius, which 1.0 in the fourth component stands for */
  big: number
  /** story time of every state */
  times: number[]
  slabs: Record<string, Slab[]>
}
export interface PackHeader {
  parts: Part[]
}
