import type { View } from '../types'
import { chemicalBonds } from './chemical-bonds'
import { nucleicAcids } from './nucleic-acids'
import { dnaRepairAndTranscription } from './dna-repair-and-transcription'
import { chromatinAndRnaProcessing } from './chromatin-and-rna-processing'
import { translation } from './translation'
import { cells } from './cells'
import { cloningAndGeneEditing } from './cloning-and-gene-editing'
import { invasionAndNewTherapies } from './invasion-and-new-therapies'
import { innateAndAdaptiveImmunity } from './innate-and-adaptive-immunity'
import { tCellsAndAntibodies } from './t-cells-and-antibodies'
import { virusesAndEffluxPumps } from './viruses-and-efflux-pumps'
import { hivAndItsDrugs } from './hiv-and-its-drugs'

export const views: View[] = [
  ...chemicalBonds,
  ...nucleicAcids,
  ...dnaRepairAndTranscription,
  ...chromatinAndRnaProcessing,
  ...translation,
  ...cells,
  ...cloningAndGeneEditing,
  ...invasionAndNewTherapies,
  ...innateAndAdaptiveImmunity,
  ...tCellsAndAntibodies,
  ...virusesAndEffluxPumps,
  ...hivAndItsDrugs,
]
export const viewById = new Map(views.map((v) => [v.id, v]))
