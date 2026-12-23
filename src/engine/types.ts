import type { WebGLRenderer } from 'three'

/** What the viewer asks a scene to draw. */
export interface Frame {
  /** 0 to 1, position along the zoom. Story events must depend on this alone. */
  progress: number
  /** Seconds since the scene opened. Use it only for ambient motion such as drifting. */
  time: number
  /** Extra camera rotation from the visitor dragging, in radians. */
  yaw: number
  pitch: number
}

/** A label already projected to the frame. x and y are 0 to 1 from the top left. */
export interface ScreenLabel {
  text: string
  sub?: string
  tone?: string
  x: number
  y: number
  /** Offset of the text from its anchor, in CSS pixels on a desktop screen. */
  dx: number
  dy: number
  opacity: number
}

/** The object every scene's `load` returns. It runs in a web worker: no DOM. */
export interface SceneRuntime {
  /** Metres from the top to the bottom of the frame at this progress. Must never increase. */
  heightAt(progress: number): number
  render(frame: Frame): ScreenLabel[]
  resize(width: number, height: number): void
}

export interface SceneContext {
  renderer: WebGLRenderer
  /** 0.35 on phones, 1 on a fast desktop. Scale instance counts with it. */
  quality: number
  /** Call between heavy build steps with progress from 0 to 1. */
  report(progress: number): Promise<void>
}
