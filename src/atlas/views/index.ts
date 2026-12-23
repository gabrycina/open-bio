import { AREAS, slug } from '../topics'
import type { View } from '../types'
import { aminoAcids } from './amino-acids'
import { cancerGenes } from './cancer-genes'
import { cellCycle } from './cell-cycle'
import { cells } from './cells'
import { chemicalBonds } from './chemical-bonds'
import { chromatinAndRnaProcessing } from './chromatin-and-rna-processing'
import { chromatin } from './chromatin'
import { cloningAndGeneEditing } from './cloning-and-gene-editing'
import { dnaRepairAndTranscription } from './dna-repair-and-transcription'
import { enzymes } from './enzymes'
import { fluorescentProteins } from './fluorescent-proteins'
import { hivAndItsDrugs } from './hiv-and-its-drugs'
import { innateAndAdaptiveImmunity } from './innate-and-adaptive-immunity'
import { invasionAndNewTherapies } from './invasion-and-new-therapies'
import { neurons } from './neurons'
import { nucleicAcids } from './nucleic-acids'
import { proteinQuality } from './protein-quality'
import { signaling } from './signaling'
import { tCellsAndAntibodies } from './t-cells-and-antibodies'
import { translation } from './translation'
import { virusesAndEffluxPumps } from './viruses-and-efflux-pumps'
import { chartsCells } from './charts-cells'
import { chartsDna } from './charts-dna'
import { chartsInheritance } from './charts-inheritance'
import { chartsMolecules } from './charts-molecules'

/** Sorted by topic below, so the order here does not matter. */
const order = AREAS.flatMap(([, topics]) => topics.map(slug))
export const views: View[] = [
  ...aminoAcids,
  ...cancerGenes,
  ...cellCycle,
  ...cells,
  ...chemicalBonds,
  ...chromatinAndRnaProcessing,
  ...chromatin,
  ...cloningAndGeneEditing,
  ...dnaRepairAndTranscription,
  ...enzymes,
  ...fluorescentProteins,
  ...hivAndItsDrugs,
  ...innateAndAdaptiveImmunity,
  ...invasionAndNewTherapies,
  ...neurons,
  ...nucleicAcids,
  ...proteinQuality,
  ...signaling,
  ...tCellsAndAntibodies,
  ...translation,
  ...virusesAndEffluxPumps,
  ...chartsCells,
  ...chartsDna,
  ...chartsInheritance,
  ...chartsMolecules,
].sort((a, b) => order.indexOf(a.topic) - order.indexOf(b.topic))
export const viewById = new Map(views.map((v) => [v.id, v]))
