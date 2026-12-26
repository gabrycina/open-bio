import { go } from '../../ui/router'
import type { Goal } from '../engine/messages'
import { placeById } from '../places'
import { slug } from '../topics'
import type { Place, View } from '../types'
import { views } from '../views'
import { topicById, type Topic } from './library'

/** What the address names. */
export type Subject =
  | { type: 'home' }
  | { type: 'view'; view: View; moment?: number }
  | { type: 'place'; place: Place }
  | { type: 'topic'; topic: Topic }
  | { type: 'missing' }

/** An idea lives at its title. Its id leads there too, so old links go on working. */
const viewAt = new Map(views.flatMap((v) => [v.id, slug(v.title)].map((at) => [at, v] as const)))

export function subjectOf(address: string): Subject {
  const [path, search] = address.split('?'),
    [, page, id = ''] = path.split('/')
  // the map used to start at /, and its list of topics had a page of its own
  if (!page || (['map', 'topics'].includes(page) && !id)) return { type: 'home' }
  const view = viewAt.get(id),
    place = placeById.get(id),
    topic = topicById.get(id)
  if (page === 'idea' && view) {
    const raw = new URLSearchParams(search).get('at'),
      moment = raw?.trim() ? Number(raw) : NaN
    return view.story && Number.isFinite(moment) && moment >= 0 && moment <= 1
      ? { type: 'view', view, moment }
      : { type: 'view', view }
  }
  if (page === 'place' && place?.levels.length) return { type: 'place', place }
  if (page === 'topic' && topic) return { type: 'topic', topic }
  return { type: 'missing' }
}
export const isMap = (path: string) => /^\/($|map$|topics$|(idea|place|topic)\/)/.test(path)

export const goalOf = (s: Subject): Goal | undefined =>
  s.type === 'view'
    ? { place: s.view.place, view: s.view.id, shot: s.view.shot, story: s.moment }
    : s.type === 'place'
      ? { place: s.place.id }
      : s.type === 'topic' && s.topic.views[0]
        ? { place: s.topic.views[0].place, shot: s.topic.views[0].shot }
        : s.type === 'home'
          ? { place: 'cell' }
          : undefined
export const pathOf = {
  home: '/map',
  view: (v: View, moment?: number) => `/idea/${slug(v.title)}${moment === undefined ? '' : `?at=${moment}`}`,
  place: (id: string) => `/place/${id}`,
  topic: (id: string) => `/topic/${id}`,
}
export function beside(v: View, step: 1 | -1): View | undefined {
  return views[views.indexOf(v) + step]
}
export const visitPlace = (id: string) => go(pathOf.place(id))
