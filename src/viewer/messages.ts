import type { ScreenLabel } from '../engine/types'

/** page to worker */
export type Command =
  | {
      type: 'open'
      slug: string
      canvas: OffscreenCanvas
      width: number
      height: number
      ratio: number
      quality: number
      /** draw only when asked, at exact moments, with no ambient motion */
      still: boolean
      start: number
    }
  | { type: 'resize'; width: number; height: number; ratio: number }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'goTo'; progress: number }
  | { type: 'jump'; progress: number }
  | { type: 'zoomBy'; amount: number }
  | { type: 'look'; yaw: number; pitch: number }
  | { type: 'visible'; on: boolean }

/** worker to page */
export type Update =
  | { type: 'building'; progress: number }
  | { type: 'ready'; heights: number[] }
  | {
      type: 'frame'
      progress: number
      height: number
      playing: boolean
      labels: ScreenLabel[]
      ms: number
      ratio: number
    }
  | { type: 'failed'; message: string }
