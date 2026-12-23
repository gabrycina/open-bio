import type { View } from '../types'
import { lecture02 } from './lecture-02'
import { lecture06 } from './lecture-06'
import { lecture11 } from './lecture-11'

export const views: View[] = [...lecture02, ...lecture06, ...lecture11]
export const viewById = new Map(views.map((v) => [v.id, v]))
