// Benches for sugars, dyes, genes and immune cells, each shown alone at its true size. Drawn by
// build/atlas/places/sugars-genes-immunity.ts.
import type { Source } from '../content/citations'
import type { Place } from './types'

const pdb = (id: string, locator = 'Coordinates'): Source => ({ type: 'pdb', id, locator })

type Bench = Omit<Place, 'at' | 'unit' | 'quiet' | 'levels'> & { in: string; pack: string; unit?: number }
const BENCHES: Bench[] = [
  {
    id: 'peptide-bond',
    pack: 'peptide-bond',
    name: 'Peptide bond',
    in: 'cell',
    radius: 8,
    shot: { height: 10.6, wide: 1.2, at: [0, 0.6, 0] },
    rest: 1,
    about: 'The link between two amino acids. All proteins are held together by it.',
    also: ['amide', 'condensation', 'alanine', 'glycine'],
    sources: [pdb('1UBQ', 'Residues 46 and 47')],
  },
  {
    id: 'sugar-ring',
    pack: 'sugar-ring',
    name: 'Glucose',
    in: 'cell',
    radius: 6,
    shot: { height: 9.5, wide: 1.1 },
    rest: 1,
    about: 'The most common sugar in the body, as an open chain and as a ring.',
    also: ['sugar', 'carbohydrate', 'monosaccharide', 'aldehyde', 'blood sugar'],
    sources: [{ type: 'ligand', id: 'BGC', locator: 'Ideal coordinates' }],
  },
  {
    id: 'glucose-chains',
    pack: 'glucose-chains',
    name: 'Cellulose and starch',
    in: 'cell',
    radius: 32,
    shot: { height: 32, wide: 1.25 },
    about: 'Two chains of seven glucose units. Only the way they are linked differs.',
    also: ['glycogen', 'amylose', 'polysaccharide', 'alpha linkage', 'beta linkage', 'fiber'],
    sources: [pdb('4HG6', 'Chain C, sugars 8 to 14'), pdb('1C58', 'Chain A, sugars 1 to 7')],
  },
  {
    id: 'blood-groups',
    pack: 'blood-groups',
    name: 'Blood group sugars',
    in: 'membrane',
    radius: 24,
    shot: { height: 23, wide: 1.72, at: [-0.8, 0.6, 0] },
    about: 'The sugar tips on red blood cells that make blood group O, A or B.',
    also: ['ABO', 'antigen', 'transfusion', 'red blood cell', 'fucose', 'galactose'],
    sources: [
      pdb('2J1V', 'Chain C: group O (H)'),
      pdb('5TJK', 'Chain B: group A'),
      pdb('5TJN', 'Chain B: group B'),
    ],
  },
  {
    id: 'phenylalanine-hydroxylase',
    pack: 'hydroxylase',
    name: 'Phenylalanine hydroxylase',
    in: 'cell',
    radius: 36,
    shot: { height: 72, wide: 1.1 },
    about: 'The enzyme that turns the amino acid phenylalanine into tyrosine.',
    also: ['PAH', 'PKU', 'phenylketonuria', 'tyrosine', 'R408W'],
    sources: [pdb('1KW0')],
  },
  {
    id: 'dna-dyes',
    pack: 'dna-dyes',
    name: 'Dyes on DNA',
    in: 'nucleus',
    radius: 38,
    shot: { height: 58, wide: 1.2, at: [-1, -1, 0] },
    about: 'Two dyes that stick to DNA: one lies in its groove, the other slips between its steps.',
    also: ['DAPI', 'ethidium', 'proflavine', 'intercalation', 'minor groove', 'stain'],
    sources: [pdb('1D30'), pdb('3FT6')],
  },
  {
    id: 'cd4-and-cd8',
    pack: 'helpers',
    name: 'CD4 and CD8',
    in: 'membrane',
    radius: 100,
    shot: { height: 158, wide: 1.3, at: [-2, 9, 0] },
    about: 'Two proteins on T cells that decide which kind of display molecule the cell can read.',
    also: ['helper T cell', 'killer T cell', 'MHC class I', 'MHC class II', 'coreceptor', 'HLA'],
    sources: [pdb('3T0E', 'Chains A, B and E'), pdb('1AKJ')],
  },
  {
    id: 'pax6',
    pack: 'pax6',
    name: 'PAX6 on DNA',
    in: 'nucleus',
    radius: 54,
    shot: { height: 68, wide: 1.55, at: [-3, 0, 0] },
    about: 'A protein that switches on the genes for making eyes, holding on to DNA.',
    also: ['eyeless', 'aniridia', 'paired domain', 'eye', 'Small eye'],
    sources: [pdb('6PAX')],
  },
  {
    id: 'matured-antibody',
    pack: 'matured',
    name: 'A trained antibody',
    in: 'membrane',
    radius: 46,
    shot: { height: 92, wide: 0.85 },
    about: 'One arm of an antibody that improved step by step inside a mouse.',
    also: ['affinity maturation', 'somatic hypermutation', 'germline', 'Fab', '48G7'],
    sources: [pdb('1GAF'), pdb('1AJ7', 'Compared with 1GAF')],
  },
]

/** Benches of one parent stand in a column beside it. */
export const sugarsGenesImmunity = (parents: Place[]): Place[] =>
  BENCHES.map(({ pack, unit = 1e-10, ...p }, k) => {
    const up = parents.find((q) => q.id === p.in)!
    return {
      ...p,
      unit,
      at: [up.radius * 4.5, up.radius * 0.4 * (k - 6), 0],
      quiet: true,
      levels: [{ pack: `${pack}-0`, from: 0 }],
    }
  })
