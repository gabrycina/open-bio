// Benches that go with a chart, each shown alone. Drawn by build/atlas/places/numbers-of-life.ts.
import type { Source } from '../content/citations'
import type { Place } from './types'

const pdb = (id: string, locator = 'Coordinates'): Source => ({ type: 'pdb', id, locator }),
  doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })

type Bench = Omit<Place, 'at' | 'unit' | 'quiet' | 'levels'> & { in: string; pack: string; unit?: number }
const BENCHES: Bench[] = [
  {
    id: 'stopped-copy',
    pack: 'stopper',
    name: 'Chain-terminated DNA',
    in: 'nucleus',
    radius: 48,
    shot: { height: 86, wide: 0.95, at: [-3, 1, 0] },
    about: 'A DNA polymerase that has added a letter after which no other can follow.',
    also: ['dideoxynucleotide', 'Sanger sequencing', 'ddNTP', 'DNA polymerase', 'Taq', 'chain terminator'],
    sources: [pdb('1QSS')],
  },
  {
    id: 'apc-and-catenin',
    pack: 'polyps',
    name: 'APC and beta-catenin',
    in: 'cell',
    radius: 70,
    shot: { height: 92, wide: 1.45, at: [-2, -3, 0] },
    about: 'The protein beta-catenin with a piece of APC, which helps to get rid of it.',
    also: ['adenomatous polyposis coli', 'Wnt', 'colon cancer', 'polyp', 'tumor suppressor'],
    sources: [pdb('1TH1', 'Chains A and C')],
  },
  {
    id: 'escape-from-a-drug',
    pack: 'escape',
    name: 'Dihydrofolate reductase and trimethoprim',
    in: 'cell',
    radius: 32,
    shot: { height: 58, wide: 0.95 },
    about: 'An enzyme of a bacterium with an antibiotic inside, and the spots where it can change to escape.',
    also: ['dihydrofolate reductase', 'DHFR', 'antibiotic resistance', 'E. coli', 'mutation'],
    sources: [pdb('6XG5')],
  },
  {
    id: 'pox-virus-protein',
    pack: 'pox',
    name: 'Antibody on a pox virus protein',
    in: 'membrane',
    radius: 62,
    shot: { height: 144, wide: 0.6, at: [1, -2, 0] },
    about: 'A protein from the coat of the virus in the smallpox vaccine, gripped by an antibody.',
    also: ['vaccinia', 'smallpox', 'variola', 'cowpox', 'vaccine', 'Jenner', 'L1'],
    sources: [pdb('2I9L', 'Chains A, B and I')],
  },
  {
    id: 'push-and-pull',
    pack: 'pull',
    name: 'Malate dehydrogenase and citrate synthase',
    in: 'mitochondrion',
    radius: 90,
    shot: { height: 135, wide: 1.6 },
    about: 'Two enzymes of the mitochondrion. The second uses up what the first one makes.',
    also: ['malate dehydrogenase', 'citrate synthase', 'oxaloacetate', 'Krebs cycle', 'citric acid cycle'],
    sources: [pdb('1MLD', 'Chains A and B'), pdb('2CTS', 'Chain A and its twin')],
  },
  {
    id: 'signal-on-and-off',
    pack: 'plug',
    name: 'GPCR with G protein and with arrestin',
    in: 'membrane',
    radius: 110,
    shot: { height: 156, wide: 1.5, at: [-3, 2, 0] },
    about:
      'One kind of receptor twice: with the partner that passes the signal on, and with the plug that ends it.',
    also: ['rhodopsin', 'arrestin', 'G protein', 'GPCR', 'desensitization', 'feedback'],
    sources: [pdb('3SN6', 'Chains A, B, G and R'), pdb('5W0P', 'Chain A')],
  },
  {
    id: 'two-kinds-of-guard',
    pack: 'guards',
    name: 'TLR4 and antibody',
    in: 'membrane',
    radius: 180,
    shot: { height: 250, wide: 1.45, at: [12, -14, 0] },
    about: 'A sensor for bacteria that every person is born with, next to an antibody made to measure.',
    also: ['Toll-like receptor', 'TLR4', 'innate immunity', 'adaptive immunity', 'endotoxin', 'LPS'],
    sources: [pdb('3FXI'), pdb('1IGT')],
  },
  {
    id: 'four-spores',
    pack: 'spores',
    name: 'Yeast tetrad',
    in: 'cell',
    unit: 1e-6,
    radius: 13,
    shot: { height: 13.2, wide: 1.45, at: [-0.8, 0, 0] },
    about: 'The four spores that one yeast cell turns into, still together in their sac.',
    also: ['tetrad', 'ascus', 'crossing over', 'Saccharomyces', 'recombination'],
    sources: [doi('10.1038/nature07135', 'Figure 1: four spores from one meiosis')],
  },
  {
    id: 'family-tree',
    pack: 'family',
    name: 'Family pedigree',
    in: 'nucleus',
    unit: 1e-6,
    radius: 20,
    shot: { height: 27, wide: 1.2, at: [0, -2, 0] },
    about: 'A made-up family with an inherited illness, and one pair of chromosomes for each member.',
    also: ['pedigree', 'linkage', 'marker', 'dominant', 'recombinant', 'haplotype'],
    sources: [doi('10.1126/science.2270482', 'Abstract: the method, in families with breast cancer')],
  },
  {
    id: 'gene-array',
    pack: 'array',
    name: 'DNA microarray',
    in: 'cell',
    unit: 1e-4,
    radius: 14,
    shot: { height: 20.5, wide: 1.2 },
    about: 'A glass slide with one spot of DNA for each gene. Here, 320 genes of yeast.',
    also: ['microarray', 'DNA chip', 'gene expression', 'hybridization', 'two-color'],
    sources: [doi('10.1126/science.278.5338.680', 'The measurements, kept as GEO dataset GDS37')],
  },
  {
    id: 'cells-of-a-patient',
    pack: 'patient',
    name: 'Patient-derived cells',
    in: 'cell',
    unit: 1e-6,
    radius: 128,
    shot: { height: 176, wide: 1.62, at: [-6, -8, 0] },
    about: 'A skin cell, the stem cells made from it, and a nerve cell grown from those.',
    also: ['induced pluripotent stem cell', 'iPS', 'reprogramming', 'fibroblast', 'motor neuron', 'SMA'],
    sources: [doi('10.1038/nature07677', 'Figures 1 and 3')],
  },
]

/** Benches of one parent stand in a column beside it. */
export const numbersOfLife = (parents: Place[]): Place[] =>
  BENCHES.map(({ pack, unit = 1e-10, ...p }, k) => {
    const up = parents.find((q) => q.id === p.in)!
    return {
      ...p,
      unit,
      at: [up.radius * 7, up.radius * 0.4 * (k - 5), 0],
      quiet: true,
      levels: [{ pack: `${pack}-0`, from: 0 }],
    }
  })
