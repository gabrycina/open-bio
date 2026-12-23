import type { Citations } from './citations'

/** What a scene's scene.ts exports. The 3D part lives in runtime.ts and loads only when opened. */
export interface SceneMeta {
  slug: string
  title: string
  /** id of a chapter in src/content/chapters.ts */
  chapter: string
  /** one or two plain sentences, shown in search and on cards */
  summary: string
  /** words people might search for that are not in the title or captions */
  keywords: string[]
  /** where along the zoom, 0 to 1, each scale from citations.json is in full view */
  stops: number[]
  citations: Citations
}
export const defineScene = (scene: SceneMeta) => scene
