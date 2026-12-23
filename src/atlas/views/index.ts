import type { View } from '../types'
import { chemicalBonds } from './chemical-bonds'
import { nucleicAcids } from './nucleic-acids'
import { translation } from './translation'
import { cells } from './cells'
import { chartsMolecules } from './charts-molecules'
import { chartsDna } from './charts-dna'
import { chartsInheritance } from './charts-inheritance'
import { chartsCells } from './charts-cells'

export const views: View[] = [
  ...chemicalBonds,
  ...nucleicAcids,
  ...translation,
  ...cells,
  ...chartsMolecules,
  ...chartsDna,
  ...chartsInheritance,
  ...chartsCells,
]
export const viewById = new Map(views.map((v) => [v.id, v]))
