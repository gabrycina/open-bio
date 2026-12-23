// Every lesson the site knows about: finished scenes, and open ones waiting for someone.
import openLessons from 'virtual:open-lessons'
import pictures from 'virtual:pictures'
import { CHAPTERS } from './chapters'
import { sceneStatus, type Reviewers, type SceneStatus } from './citations'
import reviewerList from './reviewers.json'
import type { SceneMeta } from './scene'

export const REPO = 'https://github.com/gabrycina/open-bio'
export const reviewers = reviewerList as Reviewers

export interface OpenLesson {
  slug: string
  title: string
  chapter: string
  summary: string
  /** GitHub issue where the lesson can be claimed */
  issue?: number
  keywords: string[]
  /** PDB entries the scene must use */
  structures: string[]
  scales: { name: string; size: string; sizeMeters: number }[]
}

interface Common {
  slug: string
  title: string
  chapter: string
  summary: string
  /** largest and smallest size shown, in metres */
  range: [number, number]
  /** lower-case text that search looks through */
  haystack: string
}
export interface ReadyLesson extends Common {
  ready: true
  scene: SceneMeta
  status: SceneStatus
  /** the best frame, for cards */
  poster?: string
  /** the opening frame, shown while the 3D scene builds */
  start?: string
}
export interface WaitingLesson extends Common {
  ready: false
  open: OpenLesson
}
export type Lesson = ReadyLesson | WaitingLesson

const found = import.meta.glob<{ default: SceneMeta }>(['../scenes/*/scene.ts', '!../scenes/_*/**'], {
    eager: true,
  }),
  posters = import.meta.glob<string>('../scenes/*/poster.webp', {
    eager: true,
    query: '?url',
    import: 'default',
  })

const starts = import.meta.glob<string>('../scenes/*/start.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const ready: ReadyLesson[] = Object.values(found).map(({ default: scene }) => {
  const { scales } = scene.citations
  return {
    ready: true,
    slug: scene.slug,
    title: scene.title,
    chapter: scene.chapter,
    summary: scene.summary,
    range: [scales[0].sizeMeters, scales.at(-1)!.sizeMeters],
    haystack: [
      scene.title,
      scene.summary,
      ...scene.keywords,
      ...scales.flatMap((s) => [s.name, s.caption, ...s.claims.flatMap((c) => c.sources.map((x) => x.id))]),
    ]
      .join(' ')
      .toLowerCase(),
    scene,
    status: sceneStatus(scene.citations, pictures[scene.slug], reviewers),
    poster: posters[`../scenes/${scene.slug}/poster.webp`],
    start: starts[`../scenes/${scene.slug}/start.webp`],
  }
})
const built = new Set(ready.map((l) => l.slug))
const waiting: WaitingLesson[] = openLessons
  .filter((o) => !built.has(o.slug))
  .map((open) => ({
    ready: false,
    slug: open.slug,
    title: open.title,
    chapter: open.chapter,
    summary: open.summary,
    range: [open.scales[0].sizeMeters, open.scales.at(-1)!.sizeMeters],
    haystack: [
      open.title,
      open.summary,
      ...open.keywords,
      ...open.structures,
      ...open.scales.map((s) => s.name),
    ]
      .join(' ')
      .toLowerCase(),
    open,
  }))

const place = ({ order }: { order: string[] }, slug: string) =>
  order.includes(slug) ? order.indexOf(slug) : order.length
/** In teaching order. */
export const lessons: Lesson[] = CHAPTERS.flatMap((c) =>
  [...ready, ...waiting]
    .filter((l) => l.chapter === c.id)
    .sort((a, b) => place(c, a.slug) - place(c, b.slug)),
)
export const readyLessons = lessons.filter((l) => l.ready)
export const lessonBySlug = new Map(lessons.map((l) => [l.slug, l]))
export const chapters = CHAPTERS.map((c) => ({
  ...c,
  lessons: lessons.filter((l) => l.chapter === c.id),
})).filter((c) => c.lessons.length)

export const issueUrl = (o: OpenLesson) =>
  o.issue ? `${REPO}/issues/${o.issue}` : `${REPO}/issues?q=is%3Aissue+${encodeURIComponent(o.slug)}`

const bodies = import.meta.glob<string>('../../prompts/intro-to-bio/open/*.md', {
  query: '?raw',
  import: 'default',
})
/** The prompt itself, without its front matter. */
export const promptFor = async (slug: string) =>
  (await bodies[`../../prompts/intro-to-bio/open/${slug}.md`]()).replace(/^---\n[\s\S]*?\n---\n+/, '')

/** Words must all match. Titles count most, then keywords and everything else. */
export function search(query: string): Lesson[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return lessons
    .filter((l) => words.every((w) => l.haystack.includes(w)))
    .map((l) => ({
      l,
      score:
        words.filter((w) => l.title.toLowerCase().includes(w)).length * 2 +
        (l.ready ? 1.5 : 0) +
        words.filter((w) => l.haystack.split(/\W+/).includes(w)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .map(({ l }) => l)
}
