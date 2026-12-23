import { AREAS, slug } from '../topics.ts'
import type { View } from '../types.ts'
import { aminoAcids } from './amino-acids.ts'
import { cancerGenes } from './cancer-genes.ts'
import { cellCycle } from './cell-cycle.ts'
import { cells } from './cells.ts'
import { cellsThatAct } from './cells-that-act.ts'
import { cellsThatDivide } from './cells-that-divide.ts'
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
import { cellWalls } from './cell-walls.ts'
import { makingAndMoving } from './making-and-moving.ts'
import { nerves } from './nerves.ts'
import { finalThree } from './final-three.ts'
import { lastCells } from './last-cells.ts'
import { neurons } from './neurons.ts'
import { numbersOfLifeViews } from './numbers-of-life.ts'
import { nucleicAcids } from './nucleic-acids.ts'
import { proteinQuality } from './protein-quality.ts'
import { seeingAndSignals } from './seeing-and-signals.ts'
import { signaling } from './signaling.ts'
import { sugarsGenesImmunityViews } from './sugars-genes-immunity.ts'
import { signalsAndNerves } from './signals-and-nerves.ts'
import { tCellsAndAntibodies } from './t-cells-and-antibodies.ts'
import { trafficAndWalls } from './traffic-and-walls.ts'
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
  ...cellsThatAct,
  ...cellsThatDivide,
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
  ...cellWalls,
  ...makingAndMoving,
  ...nerves,
  ...lastCells,
  ...finalThree,
  ...neurons,
  ...nucleicAcids,
  ...numbersOfLifeViews,
  ...proteinQuality,
  ...seeingAndSignals,
  ...signaling,
  ...sugarsGenesImmunityViews,
  ...signalsAndNerves,
  ...tCellsAndAntibodies,
  ...trafficAndWalls,
  ...translation,
  ...virusesAndEffluxPumps,
  ...chartsCells,
  ...chartsDna,
  ...chartsInheritance,
  ...chartsMolecules,
].sort((a, b) => order.indexOf(a.topic) - order.indexOf(b.topic))
export const viewById = new Map(views.map((v) => [v.id, v]))
