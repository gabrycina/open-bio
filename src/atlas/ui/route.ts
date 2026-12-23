import { go } from '../../ui/router'
import type { Goal } from '../engine/messages'
import { placeById } from '../places'
import type { Place, View } from '../types'
import { viewById, views } from '../views'
import { topicById, type Topic } from './library'

/** What the address names. */
export type Subject =
  | { type: 'home' }
  | { type: 'view'; view: View }
  | { type: 'place'; place: Place }
  | { type: 'topic'; topic: Topic }
  | { type: 'missing' }

export function subjectOf(path: string): Subject {
  const [, page, id = ''] = path.split('/')
  // /topics is where the list used to be
  if (!page || (page === 'topics' && !id)) return { type: 'home' }
  const view = viewById.get(id),
    place = placeById.get(id),
    topic = topicById.get(id)
  if (page === 'idea' && view) return { type: 'view', view }
  if (page === 'place' && place?.levels.length) return { type: 'place', place }
  if (page === 'topic' && topic) return { type: 'topic', topic }
  return { type: 'missing' }
}
export const isMap = (path: string) => /^\/($|topics$|(idea|place|topic)\/)/.test(path)

export const goalOf = (s: Subject): Goal | undefined =>
  s.type === 'view'
    ? { place: s.view.place, view: s.view.id, shot: s.view.shot }
    : s.type === 'place'
      ? { place: s.place.id }
      : s.type === 'topic' && s.topic.views[0]
        ? { place: s.topic.views[0].place, shot: s.topic.views[0].shot }
        : s.type === 'home'
          ? { place: 'cell' }
          : undefined
export const pathOf = {
  view: (v: View) => `/idea/${v.id}`,
  place: (id: string) => `/place/${id}`,
  topic: (id: string) => `/topic/${id}`,
}
export function beside(v: View, step: 1 | -1): View | undefined {
  return views[views.indexOf(v) + step]
}
export const visitPlace = (id: string) => go(pathOf.place(id))
