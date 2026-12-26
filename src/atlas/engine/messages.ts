import type { Shot } from '../types'

export interface Pin {
  id: string
  place: string
  at: readonly number[]
  text: string
  /** the one being looked at */
  on?: boolean
}
export type Command =
  | { type: 'open'; canvas: OffscreenCanvas; size: Size; calm: boolean; go: Goal }
  | { type: 'size'; size: Size }
  | { type: 'visible'; on: boolean }
  | ({ type: 'fly'; quick?: boolean } & Goal)
  | { type: 'orbit'; x: number; y: number }
  | { type: 'pan'; x: number; y: number }
  /** amount is in ln units; x and y are the pointer, 0 to 1 */
  | { type: 'zoom'; amount: number; x: number; y: number; into?: string }
  /** to where the camera started from */
  | { type: 'back' }
  | { type: 'point'; x: number; y: number }
  | { type: 'click'; x: number; y: number }
  /** fetch a place before anyone asks for it */
  | { type: 'warm'; place: string }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'story'; at: number }
  | { type: 'pins'; pins: Pin[] }
export interface Goal {
  place: string
  view?: string
  shot?: Shot
  /** hold the story at this moment instead of playing it */
  story?: number
}
export interface Size {
  width: number
  height: number
  ratio: number
  /** pixels at the left and bottom covered by panels */
  left: number
  bottom: number
}

export interface Tag {
  key: string
  kind: 'place' | 'note' | 'pin' | 'sign'
  text: string
  sub?: string
  tone?: string
  x: number
  y: number
  dx: number
  dy: number
  opacity: number
  /** places: size on screen, so the larger one keeps its name when two collide */
  size?: number
  /** places: the point was picked by hand, so the name goes right there */
  inside?: boolean
  /** pins: the one being looked at */
  on?: boolean
}
export type Update =
  | { type: 'ready' }
  | { type: 'failed'; message: string }
  | { type: 'picked'; place: string }
  | {
      type: 'frame'
      tags: Tag[]
      /** height of the frame in metres */
      height: number
      /** the innermost place the camera is in */
      here: string
      flying: boolean
      /** The idea whose story is shown in this frame. */
      view?: string
      story: number
      playing: boolean
      /** somebody has turned, slid or zoomed since the last flight */
      touched: boolean
      /** place under the pointer */
      over?: string
      /** a view or place whose ready-made picture lines up with this frame, and how far the
       *  camera stepped back to fit it into the window */
      still?: { id: string; fit: number }
      /** share of the wanted detail that has loaded */
      loaded: number
      ms: number
      /** nothing moves any more: no further frames until something happens */
      rest: boolean
    }
