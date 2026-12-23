// The two long zooms made before the map. They keep their own pages.
import pictures from 'virtual:pictures'
import { sceneStatus, type Reviewers, type SceneStatus } from './citations'
import reviewerList from './reviewers.json'
import type { SceneMeta } from './scene'

export const REPO = 'https://github.com/gabrycina/open-bio'
export const reviewers = reviewerList as Reviewers

export interface ReadyLesson {
  slug: string
  title: string
  scene: SceneMeta
  status: SceneStatus
  /** the opening frame, shown while the 3D scene builds */
  start?: string
}
const found = import.meta.glob<{ default: SceneMeta }>(['../scenes/*/scene.ts', '!../scenes/_*/**'], {
    eager: true,
  }),
  starts = import.meta.glob<string>('../scenes/*/start.webp', {
    eager: true,
    query: '?url',
    import: 'default',
  })

export const readyLessons: ReadyLesson[] = Object.values(found).map(({ default: scene }) => ({
  slug: scene.slug,
  title: scene.title,
  scene,
  status: sceneStatus(scene.citations, pictures[scene.slug], reviewers),
  start: starts[`../scenes/${scene.slug}/start.webp`],
}))
export const lessonBySlug = new Map(readyLessons.map((l) => [l.slug, l]))
