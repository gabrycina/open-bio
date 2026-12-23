import { AREAS, slug } from '../topics'
import type { View } from '../types'

/** Every file in this folder holds a list of ideas. They are shown in the order of the topics. */
const files = import.meta.glob<Record<string, View[]>>('./*.ts', { eager: true }),
  order = AREAS.flatMap(([, topics]) => topics.map(slug))
export const views: View[] = Object.entries(files)
  .filter(([file]) => file !== './index.ts')
  .flatMap(([, lists]) => Object.values(lists).flat())
  .sort((a, b) => order.indexOf(a.topic) - order.indexOf(b.topic))
export const viewById = new Map(views.map((v) => [v.id, v]))
