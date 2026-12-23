import type { View } from '../types'
import { chemicalBonds } from './chemical-bonds'
import { nucleicAcids } from './nucleic-acids'
import { translation } from './translation'
import { cells } from './cells'

export const views: View[] = [...chemicalBonds, ...nucleicAcids, ...translation, ...cells]
export const viewById = new Map(views.map((v) => [v.id, v]))
