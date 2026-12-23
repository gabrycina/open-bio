// Cells at work, each shown alone: cargo, crawling, growing, starting over, and a virus. Drawn in
// build/atlas/places/last-cells.ts at the sizes in the sources.
import type { Source } from '../content/citations'
import type { Place } from './types.ts'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })
const UM = 1e-6,
  NM = 1e-9

const BENCHES: Omit<Place, 'in' | 'at' | 'quiet' | 'levels'>[] = [
  {
    id: 'vesicle-traffic',
    name: 'A parcel between compartments',
    also: ['vesicle', 'transport vesicle', 'COPII', 'SNARE', 'secretory pathway', 'ER to Golgi'],
    unit: NM,
    radius: 290,
    shot: { height: 390, wide: 1.32, pitch: 0.1 },
    rest: 0.5,
    about: 'A small bubble of membrane that carries proteins from one compartment of the cell to the next.',
    sources: [
      doi('10.1016/0092-8674(94)90138-4', 'Abstract: vesicles are 60 to 65 nm wide, their coat 10 nm thick'),
    ],
  },
  {
    id: 'front-edge',
    name: 'Front edge of a crawling cell',
    also: ['lamellipodium', 'actin', 'integrin', 'Arp2/3', 'focal adhesion', 'cell migration'],
    unit: NM,
    radius: 330,
    shot: { height: 350, at: [-20, -28, 0], wide: 1.5, pitch: 0.1 },
    rest: 0.75,
    about: 'A thin slice through the edge that a cell pushes forward when it crawls.',
    sources: [doi('10.1016/s0006-3495(99)77018-9', 'Abstract: the edge is 176 nm thick in living cells')],
  },
  {
    id: 'two-dishes',
    name: 'Two dishes of cells',
    also: ['growth factor', 'survival signal', 'cell culture', 'tumor cells', 'hallmarks of cancer'],
    unit: UM,
    radius: 165,
    shot: { height: 212, at: [0, 0, 0], wide: 1.62, pitch: 1.28 },
    rest: 1,
    about: 'Normal cells and tumor cells, grown side by side without any signal that tells them to grow.',
    sources: [doi('10.1038/356397a0', 'Abstract: many cells die unless other cells signal them to live')],
  },
  {
    id: 'made-young-again',
    name: 'A skin cell made young again',
    also: [
      'iPS cells',
      'induced pluripotent stem cells',
      'Yamanaka factors',
      'Oct4',
      'Sox2',
      'Klf4',
      'c-Myc',
    ],
    unit: UM,
    radius: 120,
    shot: { height: 142, at: [0, 0, 2], wide: 1.55, pitch: 1 },
    rest: 1,
    about: 'Cells from grown skin. One of them has turned back into a stem cell and divides.',
    sources: [doi('10.1016/j.cell.2007.11.019', 'Abstract: stem cells made from skin cells of adults')],
  },
  {
    id: 'virus-at-work',
    name: 'A virus and the ribosomes of its host',
    also: ['poliovirus', 'viral replication', 'infection', 'host cell', 'RNA virus', '2PLV'],
    unit: NM,
    radius: 230,
    shot: { height: 290, at: [0, 6, 0], wide: 1.62 },
    rest: 1,
    about: 'Poliovirus in a small corner of a human cell. Virus and ribosomes are drawn at one scale.',
    sources: [
      { type: 'pdb', id: '2PLV', locator: 'Coordinates and symmetry of the poliovirus shell' },
      { type: 'pdb', id: '4UG0', locator: 'Coordinates of the human ribosome' },
    ],
  },
]
const PACKS: Record<string, string> = {
  'vesicle-traffic': 'traffic',
  'front-edge': 'crawl',
  'two-dishes': 'dishes',
  'made-young-again': 'young',
  'virus-at-work': 'borrow',
}

/** One column beside the cell, next to that of the cells that divide. */
export const lastCells: Place[] = BENCHES.map((b, k) => ({
  ...b,
  in: 'cell',
  at: [-74, 40 * (k - 2), 0],
  quiet: true,
  levels: [{ pack: `${PACKS[b.id]}-0`, from: 0 }],
}))
