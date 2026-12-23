// Benches about cloning, mutants, the daily clock and life at a glance. Their drawings are in
// build/atlas/places/cloning-and-overview.ts and cloning-and-overview-stories.ts.
import type { Source } from '../content/citations'
import type { Place, Shot } from './types'

const pdb = (id: string, locator = 'Coordinates'): Source => ({ type: 'pdb', id, locator })
const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })
const book = (id: string, locator: string): Source => ({ type: 'bionumbers', id, locator })
type Bench = Omit<Place, 'at' | 'unit' | 'quiet' | 'levels'> & { pack: string; unit?: number; shot: Shot }
const NM = 1e-9,
  UM = 1e-6

const BENCHES: Bench[] = [
  {
    pack: 'mending-0',
    unit: NM,
    id: 'mended-cut',
    name: 'Two ways to mend a cut',
    also: ['double-strand break', 'homology-directed repair', 'end joining', 'NHEJ', 'HDR', 'gene editing'],
    in: 'nucleus',
    radius: 30,
    shot: { height: 31, wide: 1.62, at: [0, -1.4, 0] },
    rest: 1,
    about: 'DNA cut in two and mended: once by joining the ends, once with a donor to copy from.',
    sources: [doi('10.1016/j.dnarep.2016.05.001', 'Abstract')],
  },
  {
    pack: 'plasmid-0',
    unit: UM,
    id: 'plasmid',
    name: 'A plasmid and its bacteria',
    also: ['cloning', 'recombinant DNA', 'transformation', 'antibiotic resistance', 'vector', 'E. coli'],
    in: 'cell',
    radius: 6,
    shot: { height: 6.7, wide: 1.66, at: [0.25, 0, 0] },
    rest: 0.44,
    about: 'A small ring of DNA carries a foreign piece into a bacterium.',
    sources: [
      doi('10.1073/pnas.70.11.3240', 'Abstract'),
      book('101788', 'Rule of thumb for the size of E. coli'),
    ],
  },
  {
    pack: 'library-0',
    unit: UM,
    id: 'clone-library',
    name: 'A library of clones',
    also: ['cDNA library', 'complementation', 'cdc2', 'fission yeast', 'screen', 'CDK1'],
    in: 'cell',
    radius: 58,
    shot: { height: 58, wide: 1.55 },
    about: 'Mutant yeast cells, each given one human gene. One of the genes rescues its cell.',
    sources: [doi('10.1038/327031a0', 'Abstract')],
  },
  {
    pack: 'cdna-0',
    unit: NM,
    id: 'copying-a-message',
    name: 'A message becomes DNA',
    also: ['cDNA', 'reverse transcriptase', 'complementary DNA', 'oligo(dT)', 'mRNA'],
    in: 'nucleus',
    radius: 26,
    shot: { height: 28, wide: 1.52, at: [0, 0.6, 0] },
    rest: 0.5,
    about: 'Reverse transcriptase makes a DNA copy of a messenger RNA.',
    sources: [pdb('1RTD', 'Shape of the enzyme')],
  },
  {
    pack: 'fly-embryo-0',
    unit: UM,
    id: 'fly-embryo',
    name: 'Fly embryo',
    also: ['Drosophila', 'fushi tarazu', 'in situ hybridization', 'segmentation', 'blastoderm'],
    in: 'cell',
    radius: 255,
    shot: { height: 345, wide: 1.6 },
    about: 'An embryo of a fruit fly. Dark cells have one chosen gene switched on.',
    sources: [doi('10.1016/0092-8674(84)90418-5', 'Abstract: seven evenly spaced bands of cells')],
  },
  {
    pack: 'mutants-0',
    unit: UM,
    id: 'fly-mutants',
    name: 'Fly mutants',
    also: ['hedgehog', 'Notch', 'Drosophila', 'segment polarity', 'wing', 'larva'],
    in: 'cell',
    radius: 2400,
    shot: { height: 2800, wide: 1.64 },
    about: 'A fly larva and a wing as they should be, and the same with one gene broken.',
    sources: [
      doi('10.1093/genetics/120.4.1061', 'Abstract: larvae without hedgehog'),
      doi('10.1006/dbio.1999.9477', 'Abstract: wings with a weak Notch pathway'),
    ],
  },
  {
    pack: 'clock-0',
    unit: UM,
    id: 'clock-cell',
    name: 'A clock cell',
    also: ['circadian rhythm', 'period', 'PER', 'timeless', 'Drosophila', 'sleep'],
    in: 'cell',
    radius: 7,
    shot: { height: 15.6, wide: 1.02, at: [0, -0.25, 0] },
    rest: 0.64,
    about: 'A nerve cell of a fly that keeps the time of day with a protein that rises and falls.',
    sources: [doi('10.1016/0896-6273(95)90292-9', 'Abstract')],
  },
  {
    pack: 'generations-0',
    unit: NM,
    id: 'three-generations',
    name: 'Three generations of DNA',
    also: ['Meselson', 'Stahl', 'semiconservative replication', 'nitrogen', 'density'],
    in: 'nucleus',
    radius: 36,
    shot: { height: 54, wide: 1.2 },
    about: 'Old DNA is heavy and new DNA is light, so their mixture tells how DNA is copied.',
    sources: [doi('10.1073/pnas.0407539101', 'Abstract')],
  },
  {
    pack: 'cousins-0',
    id: 'cytochrome-c',
    name: 'Cytochrome c of four species',
    also: ['evolution', 'common ancestry', 'heme', 'human', 'tuna', 'rice', 'yeast', 'homology'],
    in: 'mitochondrion',
    radius: 48,
    shot: { height: 84, wide: 1.08 },
    about: 'The same small protein from a human, a tuna, rice and yeast.',
    sources: [pdb('3ZCF'), pdb('5CYT'), pdb('1CCR'), pdb('1YCC')],
  },
  {
    pack: 'ladder-0',
    id: 'sizes-of-life',
    mixed: true,
    name: 'From a molecule to a person',
    also: ['scale', 'size', 'glucose', 'virus', 'red blood cell', 'worm', 'human'],
    in: 'cell',
    radius: 56,
    shot: { height: 62, wide: 1.6 },
    about: 'Five things side by side, each much larger than the one before.',
    sources: [
      { type: 'ligand', id: 'GLC', locator: 'Ideal coordinates' },
      doi('10.1093/emboj/cdg143', 'Abstract: size of the virus'),
      book('100509', 'Red blood cell diameter'),
      book('100579', 'Length of C. elegans'),
    ],
  },
  {
    pack: 'embrace-0',
    id: 'barnase-barstar',
    name: 'Two proteins holding on',
    also: ['barnase', 'barstar', 'hydrogen bond', 'salt bridge', 'non-covalent', 'complex'],
    in: 'cell',
    radius: 36,
    shot: { height: 50, wide: 1.4 },
    about: 'A bacterial enzyme and the protein that blocks it, held together without a chemical bond.',
    sources: [pdb('1BRS')],
  },
  {
    pack: 'genomes-0',
    unit: UM,
    id: 'three-genomes',
    name: 'Three genomes',
    also: ['synthetic genome', 'minimal cell', 'Mycoplasma', 'E. coli', 'genome size'],
    in: 'cell',
    radius: 262,
    shot: { height: 560, wide: 1 },
    about: 'The genomes of three bacteria as rings of DNA, at the same scale. Two were built in a lab.',
    sources: [
      doi('10.1126/science.277.5331.1453', 'Abstract: length of the E. coli genome'),
      doi('10.1126/science.aad6253', 'Abstract: lengths of the two synthetic genomes'),
    ],
  },
]

/** They stand in a column of their own, past the benches in places-machines-of-dna.ts. */
export const cloningAndOverview = (parents: Place[]): Place[] =>
  BENCHES.map(({ pack, unit = 1e-10, ...p }, k) => {
    const up = parents.find((q) => q.id === p.in)!
    return {
      ...p,
      at: [up.radius * 8, up.radius * 0.5 * (k - 6), 0],
      unit,
      quiet: true,
      levels: [{ pack, from: 0 }],
    }
  })
