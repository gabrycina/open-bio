// Minimal color keys for measured PDB and ligand structures. Every color comes from
// palette.ts and matches the exact tones baked in build/atlas/places/.
import { HUE } from '../palette'
import type { Place, Tone } from '../types'

export interface Swatch {
  name: string
  tone: Tone
}
export interface ColorKey {
  title: string
  swatches: Swatch[]
}

const s = (name: string, tone: Tone): Swatch => ({ name, tone })

/** Standard atom (CPK) colors used in ball-and-stick drawings (build/atlas/molecules.ts). */
export const ELEMENT_SWATCHES: Swatch[] = [
  s('Carbon (C)', 'slate'),
  s('Nitrogen (N)', 'navy'),
  s('Oxygen (O)', 'brick'),
  s('Phosphorus (P)', 'amber'),
  s('Sulfur (S)', 'honey'),
]

/** Exact per-place color keys for PDB and ligand structures. */
export const PLACE_LEGENDS: Record<string, Swatch[]> = {
  // Nucleic acids and chromatin (build/atlas/places/nucleic.ts)
  dna: [
    s('Strand A', 'navy'),
    s('Strand B', 'amber'),
    s('A', 'leaf'),
    s('T', 'brick'),
    s('G', 'honey'),
    s('C', 'blue'),
  ],
  'base-pairs': [
    s('A', 'leaf'),
    s('T', 'brick'),
    s('G', 'honey'),
    s('C', 'blue'),
    s('N', 'navy'),
    s('O', 'brick'),
    s('Backbone', 'stone'),
  ],
  nucleotide: [s('Phosphate (P)', 'amber'), s('Sugar', 'navy'), s('Base (A)', 'leaf')],
  'dna-and-rna': [
    s('DNA sugar', 'navy'),
    s('RNA sugar', 'mauve'),
    s('Phosphate (P)', 'amber'),
    s('O', 'brick'),
    s('T', 'brick'),
    s('U', 'mauve'),
  ],
  'transfer-rna': [s('A', 'leaf'), s('U', 'mauve'), s('G', 'honey'), s('C', 'blue')],
  nucleosome: [s('DNA strands', 'navy'), s('DNA (second)', 'amber'), s('Histones', 'iris')],
  'histone-charge': [
    s('Positive (Lys, Arg)', 'navy'),
    s('Negative (DNA, Asp, Glu)', 'brick'),
    s('Neutral', 'ice'),
  ],

  // Ribosome (build/atlas/places/machines.ts)
  ribosome: [
    s('Small subunit RNA', 'amber'),
    s('Small subunit protein', 'brick'),
    s('Large subunit RNA', 'blue'),
    s('Large subunit protein', 'navy'),
  ],

  // Lipids (build/atlas/places/lipids.ts)
  phospholipid: [s('Carbon', 'honey'), s('Nitrogen', 'navy'), s('Oxygen', 'brick'), s('Phosphorus', 'amber')],
  'fatty-acids': [
    s('Saturated', 'honey'),
    s('Trans', 'amber'),
    s('Cis', 'berry'),
    s('Double bond', 'navy'),
    s('Oxygen', 'brick'),
  ],

  // Protein and molecular-machine benches (build/atlas/places/proteins.ts)
  'amino-acids': [
    s('Backbone', 'stone'),
    s('Hydrophobic', 'honey'),
    s('Polar', 'leaf'),
    s('Positive', 'navy'),
    s('Negative', 'brick'),
  ],
  'helix-and-sheet': [
    s('Alpha helix', 'coral'),
    s('Beta sheet', 'sky'),
    s('N', 'navy'),
    s('O', 'brick'),
    s('H-bonds', 'ink'),
  ],
  'four-levels': [s('Highlighted helix', 'coral'), s('Beta chain', 'blue'), s('Other chains', 'sand')],
  collagen: [s('Chain A', 'coral'), s('Chain B', 'blue'), s('Chain C', 'honey'), s('Glycine', 'ink')],
  'collagen-changed': [
    s('Chain A', 'coral'),
    s('Chain B', 'blue'),
    s('Chain C', 'honey'),
    s('Glycine', 'ink'),
    s('Alanine change', 'brick'),
  ],
  lysozyme: [
    s('Enzyme', 'iris'),
    s('Active groove', 'lilac'),
    s('Sugar (C)', 'honey'),
    s('O', 'brick'),
    s('N', 'navy'),
  ],
  hemoglobin: [
    s('Alpha chains', 'peach'),
    s('Beta chains', 'sky'),
    s('Heme', 'brick'),
    s('Iron', 'amber'),
    s('Oxygen', 'ink'),
  ],
  'sickle-hemoglobin': [
    s('Hemoglobin 1', 'sky'),
    s('Hemoglobin 2', 'peach'),
    s('Valine 6', 'ink'),
    s('Pocket', 'brick'),
  ],
  'green-fluorescent-protein': [s('Beta barrel', 'leaf'), s('Chromophore (Ser, Tyr, Gly)', 'honey')],
  'cyclin-and-cdk2': [
    s('CDK2', 'peach'),
    s('Cyclin A', 'sea'),
    s('ATP', 'navy'),
    s('Activation loop', 'plum'),
  ],
  'abl-and-imatinib': [s('ABL kinase', 'sky'), s('Activation loop', 'plum'), s('Imatinib', 'coral')],
  ras: [
    s('Ras', 'mint'),
    s('Switch loops', 'plum'),
    s('Guanine/sugar', 'navy'),
    s('Phosphates', 'honey'),
    s('Third phosphate', 'brick'),
  ],
  chaperone: [s('Lid (GroES)', 'amber'), s('Upper ring', 'sea'), s('Lower ring', 'iris')],
  'retinoblastoma-protein': [s('Rb protein', 'sky'), s('E2F peptide', 'brick')],
  cas9: [
    s('Cas9', 'sand'),
    s('HNH domain', 'honey'),
    s('RuvC domain', 'leaf'),
    s('Guide RNA', 'coral'),
    s('Target DNA', 'navy'),
    s('Other DNA', 'sky'),
    s('Cut site', 'ink'),
  ],
  'rna-polymerase': [
    s('Polymerase', 'lilac'),
    s('New RNA', 'coral'),
    s('Template DNA', 'navy'),
    s('Other DNA', 'sky'),
  ],
  'tata-binding-protein': [
    s('TBP', 'sea'),
    s('DNA strands', 'navy'),
    s('A', 'leaf'),
    s('T', 'brick'),
    s('G', 'honey'),
    s('C', 'blue'),
  ],
  'dna-ligase': [s('Ligase', 'sea'), s('Intact DNA', 'navy'), s('DNA fragments', 'coral'), s('Nick', 'ink')],
  ecori: [s('EcoRI dimer', 'iris'), s('DNA strands', 'navy'), s('Cut sites', 'ink')],
  'reverse-transcriptase': [
    s('Enzyme', 'lilac'),
    s('Template', 'amber'),
    s('New strand', 'navy'),
    s('Incoming dTTP', 'brick'),
  ],
  'hiv-protease': [
    s('Protease', 'iris'),
    s('Flaps', 'amber'),
    s('Indinavir', 'leaf'),
    s('Catalytic Asp', 'brick'),
  ],
  antibody: [
    s('Heavy chains', 'sky'),
    s('Light chains', 'peach'),
    s('Heavy tips', 'navy'),
    s('Light tips', 'brick'),
  ],
  'mhc-and-peptide': [s('MHC groove', 'blue'), s('Beta-2m', 'lilac'), s('Peptide', 'coral')],
  her2: [s('HER2', 'rose'), s('Trastuzumab', 'sea')],
  'pd1-and-pdl1': [s('PD-1', 'sea'), s('PD-L1', 'berry')],
  'pd1-and-nivolumab': [s('PD-1', 'sea'), s('Nivolumab', 'blue'), s('Blocked PD-L1', 'berry')],
  'receptor-and-g-protein': [
    s('Receptor', 'blue'),
    s('G-alpha', 'amber'),
    s('G-beta', 'sea'),
    s('G-gamma', 'brick'),
    s('Signal', 'honey'),
  ],
  'serotonin-transporter': [
    s('Transporter', 'sea'),
    s('Pocket', 'mint'),
    s('Paroxetine', 'coral'),
    s('Sodium', 'iris'),
  ],
  'gp120-and-cd4': [s('CD4', 'blue'), s('HIV gp120', 'coral'), s('Phe 43', 'ink')],
  'cold-virus': [s('One subunit (5 copies)', 'coral'), s('Capsid shell', 'stone')],
}

export const isMeasuredStructure = (place: Place) =>
  place.sources.some((src) => src.type === 'pdb' || src.type === 'ligand')

/** Returns the molecular color key for a measured PDB/ligand place, or undefined. */
export function legendFor(place: Place | undefined): ColorKey | undefined {
  if (!place || !isMeasuredStructure(place)) return
  const exact = PLACE_LEGENDS[place.id]
  if (exact) return { title: 'Color key', swatches: exact }
  if (place.sources.every((src) => src.type === 'ligand'))
    return { title: 'Atom colors', swatches: ELEMENT_SWATCHES }
  return
}

export { HUE }
