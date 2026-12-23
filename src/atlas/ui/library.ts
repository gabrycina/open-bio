// The page's own index of the map: topics, what is drawn, and search.
import list from 'virtual:topics'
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
  views: View[]
}
export interface Topic {
  id: string
  name: string
  area: string
  ideas: Idea[]
  views: View[]
}
export const topics: Topic[] = list.map((t) => {
  const own = views.filter((v) => v.topic === t.id)
  return {
    ...t,
    ideas: t.ideas.map((i) => ({ ...i, views: own.filter((v) => v.idea === i.text) })),
    views: own,
  }
})
export const topicById = new Map(topics.map((t) => [t.id, t]))
export const visible = places.filter((p) => p.levels.length)
export const inside = (id: string) => visible.filter((p) => p.in === id)

const pictures = import.meta.glob<string>('../thumbs/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
export const thumbOf = (id: string) => pictures[`../thumbs/${id}.webp`] as string | undefined

export type Found =
  { type: 'view'; view: View } | { type: 'place'; place: Place } | { type: 'idea'; topic: Topic; idea: Idea }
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
        topicById.get(view.topic)!.name,
        placeById.get(view.place)!.name,
        ...(placeById.get(view.place)!.also ?? []),
        ...view.claims.flatMap((c) => c.sources.map((s) => s.id)),
      ].join(' '),
    ),
    weight: 8,
  })),
  ...topics.flatMap((topic) =>
    topic.ideas
      .filter((i) => !i.views.length)
      .map((idea) => ({
        found: { type: 'idea' as const, topic, idea },
        title: plain(idea.text),
        rest: plain(`${topic.name} ${topic.area}`),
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
