// The page's own index of the map: topics, what is drawn, and search.
import list from 'virtual:topics'
import prints from 'virtual:packs'
import type { Citations, Reviewers } from '../../content/citations'
import people from '../../content/reviewers.json'
import { atlasStatus, makeChecks } from '../content'
import minis from '../minis.json'
import sheet from '../minis.webp'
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
  /** other words people search for */
  also?: string[]
  /** where people talk about drawing it */
  issue?: number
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

const large = import.meta.glob<string>('../thumbs/*.webp', { eager: true, query: '?url', import: 'default' }),
  tiles = import.meta.glob<string>('../tiles/*.webp', { eager: true, query: '?url', import: 'default' })
export const thumbOf = (id: string) => large[`../thumbs/${id}.webp`] as string | undefined
export const tileOf = (id: string) => tiles[`../tiles/${id}.webp`] as string | undefined
/** Where the tiny picture is on the shared sheet, counted in pictures. */
export const miniOf = (id: string) => {
  const i = minis.indexOf(id)
  return i < 0 ? undefined : { x: i % 8, y: Math.floor(i / 8) }
}
export const fetchMinis = () => void (new Image().src = sheet)
export { sheet as MINIS }

/** How far something is: checked by an expert, drawn, or open for anyone to draw. */
export type Stage = 'checked' | 'drawn' | 'open'
const isChecked = (v: View) =>
  checks.ofView.get(v.id)!.every((c) => status.items[c.target].state === 'checked')
export const stageOf = (list: View[]): Stage =>
  !list.length ? 'open' : list.every(isChecked) ? 'checked' : 'drawn'
/** Claims an idea on GitHub, so that two people never draw the same thing. */
export const drawUrl = (topic: Topic, idea: Idea) =>
  idea.issue
    ? `${REPO}/issues/${idea.issue}`
    : `${REPO}/issues/new?${new URLSearchParams({
        template: 'draw.md',
        title: `Draw: ${idea.text}`,
        body: `I would like to draw this for the map.\n\n**Idea:** ${idea.text}\n**Topic:** [${topic.name}](https://openbiology.vercel.app/topic/${topic.id})\n\n**How I would show it:**\n\n**Sources I would use:**\n`,
      })}`

export type Found =
  | { type: 'view'; view: View }
  | { type: 'place'; place: Place }
  | { type: 'topic'; topic: Topic }
  | { type: 'idea'; topic: Topic; idea: Idea }
/** A result, and the words in it that match when its name does not say why it is here. */
export type Hit = Found & { why?: string }
interface Entry {
  found: Found
  title: string
  /** its other names */
  called?: string[]
  /** everything else worth searching, one phrase each */
  rest: string[]
  weight: number
}
const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const index: Entry[] = [
  ...topics.map((topic) => ({
    found: { type: 'topic' as const, topic },
    title: topic.name,
    rest: topic.ideas.map((i) => i.text),
    weight: 10,
  })),
  ...views.map((view) => {
    const place = placeById.get(view.place)!
    return {
      found: { type: 'view' as const, view },
      title: view.title,
      // a bench has no result of its own, so its names lead to what was drawn there
      called: place.quiet ? place.also : undefined,
      rest: [
        view.idea,
        view.caption,
        ...view.claims.map((c) => c.text),
        place.name,
        place.about,
        ...(place.also ?? []),
        ...view.claims.flatMap((c) => c.sources.map((s) => s.id)),
      ],
      weight: 9,
    }
  }),
  ...visible.map((place) => ({
    found: { type: 'place' as const, place },
    title: place.name,
    called: place.also,
    rest: [place.about, ...place.sources.map((s) => s.id)],
    weight: 8,
  })),
  ...topics.flatMap((topic) =>
    topic.ideas
      .filter((i) => !i.views.length)
      .map((idea) => ({
        found: { type: 'idea' as const, topic, idea },
        title: idea.text,
        called: idea.also,
        rest: [topic.name],
        weight: 0,
      })),
  ),
]
/** How everyday words start, and what the map calls them. */
const CALLED: [string, string][] = [
  ['nerv', 'neuron'],
  ['sugar', 'carbohydrate'],
  ['fat', 'lipid'],
  ['viru', 'viral'],
  ['divid', 'mitosis'],
]
/** Words of a question that say nothing about what is asked. */
const FILLER = new Set(
  'a an and are be by can do does for from get gets how i in into is it its made make of on or s so that the to what when where which who why with work works'.split(
    ' ',
  ),
)
/** Every word must match the start of a word somewhere. Names count most. */
export function find(query: string, most = 24): Hit[] {
  const said = plain(query)
      .replace(/[^a-z0-9.]+/g, ' ')
      .split(' ')
      .filter(Boolean),
    asked = said.filter((w) => !FILLER.has(w)),
    words = (asked.length ? asked : said).map((w) =>
      w.length > 5 ? w.replace(/(ing|ed|es|e|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w,
    )
  if (!words.length) return []
  const starts = (text: string, w: string) => {
      const t = ' ' + plain(text).replace(/[^a-z0-9.]+/g, ' ')
      return (
        t.includes(' ' + w) ||
        (/i$/.test(w) && t.includes(` ${w.slice(0, -1)}y`)) ||
        CALLED.some(([k, v]) => w.startsWith(k) && t.includes(' ' + v))
      )
    },
    hits = index
      .map((e) => ({ ...e, names: [e.title, ...(e.called ?? [])].join(' ') }))
      .filter((e) => words.every((w) => starts(e.names, w) || e.rest.some((r) => starts(r, w))))
      .map((e) => {
        const named = words.filter((w) => starts(e.names, w)).length,
          first = words.find((w) => !starts(e.names, w)),
          // what it is about, not only a detail that mentions the word
          about = words.filter(
            (w) => !starts(e.names, w) && e.rest.slice(0, 2).some((r) => starts(r, w)),
          ).length
        return {
          found: e.found,
          why: first && e.rest.flatMap((r) => r.split(/(?<=\.) /)).find((r) => starts(r, first)),
          // a topic that only touches on the word comes after what is about it
          score:
            (e.found.type === 'topic' && !named ? 5 : e.weight) +
            named * 4 +
            (e.found.type === 'topic' ? 0 : about) +
            (e.found.type === 'view' && e.found.view.story ? 0.5 : 0) +
            (plain(e.title).startsWith(words[0]) ? 2 : 0) +
            // the very name of a place
            (e.found.type === 'place' && e.called?.some((n) => plain(n) === plain(query).trim()) ? 3 : 0),
        }
      })
      .sort((a, b) => b.score - a.score),
    // a bench and the idea it was drawn for are the same picture: one of them is enough
    shown = new Set(hits.map((h) => h.found.type === 'view' && h.found.view.place))
  return hits
    .filter(({ found: f }) => !(f.type === 'place' && f.place.quiet && shown.has(f.place.id)))
    .slice(0, most)
    .map(({ found, why }) => ({ ...found, why }))
}
