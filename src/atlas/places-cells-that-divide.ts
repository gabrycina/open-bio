// Cells that divide, move, swallow and change, each shown alone. Drawn by hand in
// build/atlas/places/cells-that-divide.ts and cells-that-act.ts, at the sizes in the sources.
import type { Source } from '../content/citations'
import type { Place, Shot, Sign } from './types.ts'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  number = (id: string, locator: string): Source => ({ type: 'bionumbers', id, locator })

interface Bench {
  id: string
  pack: string
  name: string
  also: string[]
  parent: 'cell' | 'sizes'
  /** metres per unit of the drawing */
  unit: number
  radius: number
  shot: Shot
  /** the moment shown when no story plays */
  rest?: number
  signs?: Sign[]
  about: string
  sources: Source[]
}
const UM = 1e-6,
  NM = 1e-9
const egg = doi('10.1093/oxfordjournals.humrep.a137155', 'Abstract: volume of the egg, thickness of its coat')

const BENCHES: Bench[] = [
  {
    id: 'mitosis',
    pack: 'mitosis',
    name: 'Mitosis',
    also: [
      'cell division',
      'cell divides',
      'mitosis',
      'metaphase',
      'anaphase',
      'spindle',
      'sister chromatids',
      'M phase',
    ],
    parent: 'cell',
    unit: 0.96 * UM,
    radius: 15.5,
    shot: { height: 23, wide: 1.52, yaw: 0.12, pitch: 0.1 },
    rest: 0.44,
    about: 'A human cell that splits its chromosomes evenly between two new cells.',
    sources: [
      number('103725', 'Volume of a HeLa cell'),
      doi('10.1083/jcb.201505056', 'Abstract: cells swell by up to 30% while they divide'),
    ],
  },
  {
    id: 'meiosis',
    pack: 'meiosis',
    name: 'Meiosis',
    also: ['gametes', 'sperm', 'egg cell', 'homologous chromosomes', 'haploid'],
    parent: 'cell',
    unit: UM,
    radius: 15,
    shot: { height: 24, wide: 1.4, yaw: 0.05, pitch: 0.06 },
    rest: 0.36,
    about: 'The two divisions that make cells with half the chromosomes, such as sperm.',
    sources: [doi('10.1017/S1751731118000435', 'Abstract, on the two divisions and four cells')],
  },
  {
    id: 'crossing-over',
    pack: 'crossing',
    name: 'Homologous chromosomes',
    also: ['crossing over', 'recombination', 'homologs', 'chiasma'],
    parent: 'cell',
    unit: UM,
    radius: 6,
    shot: { height: 10.6, at: [0, 0.6, 0], wide: 1.2, yaw: 0.06, pitch: 0.04 },
    rest: 1,
    about: 'Two chromosomes with the same genes, one from each parent, side by side.',
    sources: [doi('10.1105/tpc.112.102483', 'Abstract, first sentence')],
  },
  {
    id: 'chromosome-sets',
    pack: 'sets',
    name: 'Diploid and haploid chromosome sets',
    also: ['diploid', 'haploid', 'karyotype', '46 chromosomes', 'gamete'],
    parent: 'cell',
    unit: UM,
    radius: 22,
    shot: { height: 29, at: [0, 0, 0], wide: 1.62 },
    about: 'All chromosomes of a body cell, next to those of an egg or a sperm.',
    sources: [doi('10.1007/s10815-018-1340-0', 'Abstract: 46 in the body, 23 in every normal sperm')],
  },
  {
    id: 'cell-cycle',
    pack: 'cycle',
    name: 'The cell cycle',
    also: ['G1', 'S phase', 'G2', 'M phase', 'interphase'],
    parent: 'cell',
    unit: 1.15 * UM,
    radius: 15,
    shot: { height: 33, wide: 1.42 },
    rest: 0.45,
    about: 'A clock around one cell. The length of each arc is the time a human cell spends in it.',
    sources: [
      number('108483', 'G1 in HeLa cells, about 400 minutes'),
      number('108485', 'S, about 530 minutes'),
      number('109225', 'G2, about 190 minutes'),
      number('109226', 'M, about 50 minutes'),
    ],
  },
  {
    id: 'dna-on-spools',
    pack: 'packing',
    name: 'DNA and nucleosomes',
    also: ['nucleosomes', 'histones', 'chromatin', 'beads on a string', 'DNA packing'],
    parent: 'cell',
    unit: NM,
    radius: 112,
    shot: { height: 146, wide: 1.6, pitch: 0.12 },
    about: 'One piece of DNA drawn three times: bare, wound around proteins, and folded up.',
    sources: [doi('10.1016/S0022-2836(02)00386-8', 'Abstract: 147 base pairs on each nucleosome core')],
  },
  {
    id: 'gut-lining',
    pack: 'crypt',
    name: 'Intestinal epithelium',
    also: ['intestine', 'crypt', 'villus', 'villi', 'Paneth cells', 'Lgr5', 'stem cells', 'epithelium'],
    parent: 'sizes',
    unit: UM,
    radius: 270,
    shot: { height: 385, at: [0, 40, 0], wide: 1.45, pitch: 0.08 },
    rest: 0.6,
    about:
      'A cut through the wall of the small intestine: villi, finger-like folds, with crypts between them.',
    sources: [
      doi('10.1038/s41575-018-0021-x', 'Abstract: from the crypt up to the tip of the villus'),
      doi('10.1038/nature09637', 'Abstract: stem cells between Paneth cells at the bottom of the crypt'),
    ],
  },
  {
    id: 'embryo',
    pack: 'embryo',
    name: 'Early embryo',
    also: ['zygote', 'blastocyst', 'morula', 'inner cell mass', 'embryonic stem cells', 'cleavage'],
    parent: 'sizes',
    unit: 1.25 * UM,
    radius: 92,
    shot: { height: 212, wide: 1.2 },
    rest: 1,
    about: 'A human embryo in its first week, inside the clear coat of the egg.',
    sources: [egg, doi('10.1242/dev.107.3.597', 'Abstract: number of inner and outer cells on day 7')],
  },
  {
    id: 'nuclear-transfer',
    pack: 'transfer',
    name: 'Nuclear transfer',
    also: ['cloning', 'Dolly', 'enucleated egg', 'somatic cell nuclear transfer'],
    parent: 'sizes',
    unit: 1.25 * UM,
    radius: 165,
    shot: { height: 200, at: [5, 0, 0], wide: 1.5, pitch: 0.05 },
    rest: 0.8,
    about: 'An egg, held by a glass tube, gets the nucleus of a grown cell.',
    sources: [egg, doi('10.1038/385810a0', 'Abstract: one nucleus into an egg without its own')],
  },
  {
    id: 'dead-cell',
    pack: 'engulf',
    name: 'Apoptotic cell',
    also: ['apoptosis', 'phagocytosis', 'efferocytosis', 'engulfment', 'eat me signal'],
    parent: 'cell',
    unit: UM,
    radius: 20,
    shot: { height: 27, at: [-1.7, 0, 0], wide: 1.56, yaw: 0.08, pitch: 0.08 },
    rest: 0.52,
    about: 'A cell that has died neatly, about to be swallowed by the cell next to it.',
    sources: [doi('10.1002/cpz1.951', 'Abstract: shrinking, blistering, broken nucleus')],
  },
  {
    id: 'virus-budding',
    pack: 'budding',
    name: 'Budding HIV',
    also: ['HIV', 'budding', 'envelope', 'Gag', 'enveloped virus'],
    parent: 'cell',
    unit: NM,
    radius: 260,
    shot: { height: 385, at: [0, 40, 0], wide: 1.3, yaw: 0.04, pitch: 0.18 },
    rest: 0.58,
    about: 'HIV pushing out through the membrane of a cell, cut in half.',
    sources: [doi('10.1093/emboj/cdg143', 'Abstract: virions are about 145 nm wide')],
  },
  {
    id: 'flu-swap',
    pack: 'reassort',
    name: 'Influenza coinfection',
    also: ['influenza', 'reassortment', 'segments', 'pandemic', 'antigenic shift'],
    parent: 'cell',
    unit: NM,
    radius: 240,
    shot: { height: 436, at: [0, 14, 0], wide: 1.15 },
    rest: 1,
    about: 'Flu viruses with their genes in eight pieces, above a cell drawn far too small.',
    sources: [doi('10.1038/nature04378', 'Abstract: size of the virus and of its eight pieces')],
  },
  {
    id: 'loose-cell',
    pack: 'loosen',
    name: 'Migrating epithelial cell',
    also: ['EMT', 'epithelial mesenchymal transition', 'E-cadherin', 'invasion', 'metastasis'],
    parent: 'cell',
    unit: UM,
    radius: 62,
    shot: { height: 68, at: [0, -9.5, 0], wide: 1.6, pitch: 0.1 },
    rest: 0.8,
    about: 'An epithelium on its basement membrane. One cell has let go and crawls away below.',
    sources: [doi('10.1016/j.ejcb.2016.06.002', 'Abstract: the floor, and the cells that break it')],
  },
]

/** They stand in two columns, those of a cell beside the cell, the larger ones below the sizes. */
const placed = { cell: 0, sizes: 0 }
export const cellsThatDivide: Place[] = BENCHES.map(({ pack, parent, rest, signs, ...b }) => {
  const k = placed[parent]++
  return {
    ...b,
    in: parent,
    at: parent === 'cell' ? [-34, 40 * (k - 4), 0] : [420 * (k - 1), -480, 0],
    quiet: true,
    levels: [{ pack: `${pack}-0`, from: 0 }],
    ...(rest !== undefined && { rest }),
    ...(signs && { signs }),
  }
})
