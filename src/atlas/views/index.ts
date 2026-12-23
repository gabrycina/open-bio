import type { View } from '../types'
import { chemicalBonds } from './chemical-bonds'
import { aminoAcids } from './amino-acids'
import { enzymes } from './enzymes'
import { nucleicAcids } from './nucleic-acids'
import { chromatin } from './chromatin'
import { translation } from './translation'
import { cells } from './cells'
import { proteinQuality } from './protein-quality'
import { signaling } from './signaling'
import { neurons } from './neurons'
import { cellCycle } from './cell-cycle'
import { cancerGenes } from './cancer-genes'
import { fluorescentProteins } from './fluorescent-proteins'

export const views: View[] = [
  ...chemicalBonds,
  ...aminoAcids,
  ...enzymes,
  ...nucleicAcids,
  ...chromatin,
  ...translation,
  ...cells,
  ...proteinQuality,
  ...signaling,
  ...neurons,
  ...cellCycle,
  ...cancerGenes,
  ...fluorescentProteins,
]
export const viewById = new Map(views.map((v) => [v.id, v]))
