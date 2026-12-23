// The page's own index of the map: lectures, what is drawn, and search.
import course from 'virtual:course'
import prints from 'virtual:packs'
import type { Citations, Reviewers } from '../../content/citations'
import people from '../../content/reviewers.json'
import { atlasStatus, makeChecks } from '../content'
import { placeById, places } from '../places'
import record from '../reviews.json'
import type { Kind, Place, View } from '../types'
import { views } from '../views'

export const REPO = 'https://github.com/gabrycina/open-bio'
export const reviewers = people as Reviewers
export const checks = makeChecks(prints)
export const status = atlasStatus(
  checks.all,
  record as unknown as Pick<Citations, 'authors' | 'reviews'>,
  reviewers,
)

export interface Idea {
  text: string
  kind: Kind
  /** where in the recording it comes up, minutes:seconds */
  at: string
  views: View[]
}
export interface Lecture {
  number: number
  topic: string
  url: string
  ideas: Idea[]
  views: View[]
}
export const lectures: Lecture[] = course.map((l) => ({
  ...l,
  ideas: l.ideas.map((i) => ({
    ...i,
    views: views.filter((v) => v.lecture === l.number && v.idea === i.text),
  })),
  views: views.filter((v) => v.lecture === l.number),
}))
export const lectureByNumber = new Map(lectures.map((l) => [l.number, l]))
export const visible = places.filter((p) => p.levels.length)
export const inside = (id: string) => visible.filter((p) => p.in === id)

const pictures = import.meta.glob<string>('../thumbs/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
export const thumbOf = (id: string) => pictures[`../thumbs/${id}.webp`] as string | undefined

export type Found =
  | { type: 'view'; view: View }
  | { type: 'place'; place: Place }
  | { type: 'idea'; lecture: Lecture; idea: Idea }
interface Entry {
  found: Found
  title: string
  rest: string
  weight: number
}
const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const index: Entry[] = [
  ...visible.map((place) => ({
    found: { type: 'place' as const, place },
    title: plain(place.name),
    rest: plain([...(place.also ?? []), place.about, ...place.sources.map((s) => s.id)].join(' ')),
    weight: 9,
  })),
  ...views.map((view) => ({
    found: { type: 'view' as const, view },
    title: plain(view.title),
    rest: plain(
      [
        view.idea,
        view.caption,
        `lecture ${view.lecture}`,
        placeById.get(view.place)!.name,
        ...(placeById.get(view.place)!.also ?? []),
        ...view.claims.flatMap((c) => c.sources.map((s) => s.id)),
      ].join(' '),
    ),
    weight: 8,
  })),
  ...lectures.flatMap((lecture) =>
    lecture.ideas
      .filter((i) => !i.views.length)
      .map((idea) => ({
        found: { type: 'idea' as const, lecture, idea },
        title: plain(idea.text),
        rest: plain(`${lecture.topic} lecture ${lecture.number}`),
        weight: 0,
      })),
  ),
]
/** Every word must match the start of a word somewhere. Names count most. */
export function find(query: string, most = 24): Found[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const starts = (text: string, w: string) => (' ' + text.replace(/[^a-z0-9.]+/g, ' ')).includes(' ' + w)
  return index
    .filter((e) => words.every((w) => starts(e.title, w) || starts(e.rest, w)))
    .map((e) => ({
      e,
      score:
        e.weight +
        words.filter((w) => starts(e.title, w)).length * 4 +
        (e.title.startsWith(words[0]) ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, most)
    .map(({ e }) => e.found)
}
