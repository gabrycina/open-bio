import type { View } from '../types'
import { chemicalBonds } from './chemical-bonds'
import { nucleicAcids } from './nucleic-acids'
import { cells } from './cells'

export const views: View[] = [...chemicalBonds, ...nucleicAcids, ...cells]
export const viewById = new Map(views.map((v) => [v.id, v]))
