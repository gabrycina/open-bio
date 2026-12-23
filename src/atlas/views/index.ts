import { AREAS, slug } from '../topics.ts'
import type { View } from '../types.ts'
import { aminoAcids } from './amino-acids.ts'
import { cancerGenes } from './cancer-genes.ts'
import { cellCycle } from './cell-cycle.ts'
import { cells } from './cells.ts'
import { chemicalBonds } from './chemical-bonds.ts'
import { chromatinAndRnaProcessing } from './chromatin-and-rna-processing.ts'
import { chromatin } from './chromatin.ts'
import { cloningAndOverview } from './cloning-and-overview.ts'
import { cloningAndGeneEditing } from './cloning-and-gene-editing.ts'
import { dnaRepairAndTranscription } from './dna-repair-and-transcription.ts'
import { enzymes } from './enzymes.ts'
import { fluorescentProteins } from './fluorescent-proteins.ts'
import { hivAndItsDrugs } from './hiv-and-its-drugs.ts'
import { innateAndAdaptiveImmunity } from './innate-and-adaptive-immunity.ts'
import { invasionAndNewTherapies } from './invasion-and-new-therapies.ts'
import { lifeAtAGlance } from './life-at-a-glance.ts'
import { machinesOfDna } from './machines-of-dna.ts'
import { neurons } from './neurons.ts'
import { nucleicAcids } from './nucleic-acids.ts'
import { proteinQuality } from './protein-quality.ts'
import { signaling } from './signaling.ts'
import { tCellsAndAntibodies } from './t-cells-and-antibodies.ts'
import { translation } from './translation.ts'
import { virusesAndEffluxPumps } from './viruses-and-efflux-pumps.ts'
import { chartsCells } from './charts-cells.ts'
import { chartsDna } from './charts-dna.ts'
import { chartsInheritance } from './charts-inheritance.ts'
import { chartsMolecules } from './charts-molecules.ts'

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
  ...cloningAndOverview,
  ...dnaRepairAndTranscription,
  ...enzymes,
  ...fluorescentProteins,
  ...hivAndItsDrugs,
  ...innateAndAdaptiveImmunity,
  ...invasionAndNewTherapies,
  ...lifeAtAGlance,
  ...machinesOfDna,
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
