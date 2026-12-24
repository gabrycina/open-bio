// Three benches: yeast that stops in the warmth, a cell that waits for its DNA, and the test of
// young T cells. Drawn in build/atlas/places/final-three.ts.
import type { Source } from '../content/citations'
import type { Place } from './types.ts'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })
const UM = 1e-6

const BENCHES: (Omit<Place, 'in' | 'at' | 'quiet' | 'levels'> & { pack: string })[] = [
  {
    id: 'yeast-in-the-warmth',
    pack: 'warm',
    name: 'Temperature-sensitive yeast',
    also: ['budding yeast', 'cdc mutants', 'Hartwell', 'temperature sensitive', 'cell cycle genes'],
    unit: UM,
    radius: 27,
    shot: { height: 46, at: [0, -0.4, 0], wide: 1.1 },
    about: 'Three rows of baker’s yeast: one kept cool, two kept warm, each with a different broken gene.',
    sources: [
      { type: 'bionumbers', id: '100427', locator: 'Volume of a budding yeast cell, 42 cubic micrometers' },
      doi('10.1073/pnas.66.2.352', 'Abstract: where the cells of each mutant stop'),
    ],
  },
  {
    id: 'cell-that-waits',
    pack: 'waiting',
    name: 'DNA damage checkpoint',
    also: ['checkpoint', 'DNA damage', 'G2 checkpoint', 'double strand break', 'RAD9', 'cell cycle arrest'],
    unit: 1.15 * UM,
    radius: 15.5,
    shot: { height: 33, wide: 1.06 },
    rest: 0.36,
    about:
      'A cell inside the clock of its cycle. One thread of its DNA is broken, so the clock stands still.',
    sources: [doi('10.1126/science.3291120', 'Abstract: cells stop in G2 until the damage is repaired')],
  },
  {
    id: 'school-of-t-cells',
    pack: 'thymus',
    name: 'T cell selection in the thymus',
    also: [
      'thymus',
      'negative selection',
      'central tolerance',
      'thymocytes',
      'autoimmunity',
      'self tolerance',
    ],
    unit: UM,
    radius: 25,
    shot: { height: 32.5, at: [0, 1.8, 0], wide: 1.42, pitch: 0.06 },
    rest: 0.8,
    mixed: true,
    about:
      'Inside the thymus, a gland above the heart: young T cells touch a cell that shows pieces of the body.',
    sources: [doi('10.1038/nri3667', 'Abstract, first sentence: thymic cells display pieces of the body')],
  },
]

/** One more column beside the cell. */
export const finalThree: Place[] = BENCHES.map(({ pack, ...b }, k) => ({
  ...b,
  in: 'cell',
  at: [-134, 60 * (k - 1), 0],
  quiet: true,
  levels: [{ pack: `${pack}-0`, from: 0 }],
}))
