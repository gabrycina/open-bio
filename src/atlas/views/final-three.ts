import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })
const RED = '#a33c3a',
  BLUE = '#2b56a0',
  GREEN = '#1f6f60'
const FIRST = '10.1073/pnas.66.2.352',
  FIFTH = '10.1093/genetics/74.2.267',
  RAD9 = '10.1126/science.3291120'

export const finalThree: View[] = [
  {
    id: 'yeast-that-stops-when-warm',
    topic: 'the-cell-cycle',
    idea: 'Temperature-sensitive yeast mutants uncovered the cycle genes',
    kind: 'data',
    title: 'Temperature-sensitive cell cycle mutants',
    caption:
      'Each mutant yeast has one gene that fails in the warmth. All its cells then stop at the same step, so that step needs this gene.',
    place: 'yeast-in-the-warmth',
    notes: [
      { text: 'Cool', sub: 'cells at every step', at: [0, 15.6, 0], d: [0, -44], tone: BLUE },
      {
        text: 'Warm, gene 1 fails',
        sub: 'all stop with a tiny bud',
        at: [0, 2.6, 0],
        d: [0, -44],
        tone: RED,
      },
      {
        text: 'Warm, gene 2 fails',
        sub: 'all stop halfway through dividing',
        at: [0, -10.6, 0],
        d: [0, -44],
        tone: RED,
      },
    ],
    board: {
      form: 'bars',
      title: 'What a search for such mutants in yeast found',
      rows: [
        { name: 'Mutants', value: 148 },
        { name: 'Genes that were broken in them', value: 32 },
      ],
      foot: 'Counted by Hartwell and others, 1973. Several mutants can have the same gene broken.',
    },
    claims: [
      {
        id: 'warm-counts',
        text: '148 mutants that stop in the warmth led to 32 genes of the cell cycle.',
        basis: 'measured',
        sources: [doi(FIFTH, 'Abstract, sentences 1 and 2')],
      },
      {
        id: 'warm-two-genes',
        text: 'When the gene cdc1 fails, most cells end up with a tiny bud that stays tiny. When cdc2 fails, they stop while dividing.',
        basis: 'measured',
        sources: [doi(FIRST, 'Abstract: termination points of cdc-1 and cdc-2')],
        look: { mark: [0, -0.6, 2.2] },
      },
      {
        id: 'warm-same-look',
        text: 'Mutants with the same broken gene look the same when they stop. Different genes often give a different look.',
        basis: 'measured',
        sources: [doi(FIFTH, 'Abstract, on the shapes at the restrictive temperature')],
        look: { mark: [0, -13.6, 2.2] },
      },
    ],
    simplified: [
      'Drawn by hand. The size of the cells follows a measured volume. The shapes of the buds are estimates',
      'Real dishes are less tidy: a few cells stop elsewhere, and some first finish the round they are in',
      'The top row stands for either mutant in the cool, where the gene still works',
    ],
  },
  {
    id: 'no-dividing-with-broken-dna',
    topic: 'the-cell-cycle',
    idea: 'Checkpoints pause the cycle when DNA is damaged',
    kind: 'process',
    title: 'DNA damage checkpoint',
    caption:
      'A thread of DNA breaks. The cell notices and stops its clock just before it would divide. Once the thread is mended, the clock runs on.',
    place: 'cell-that-waits',
    story: { seconds: 16 },
    notes: [
      { text: 'The DNA breaks', at: [0.2, 3.6, 2.6], d: [0, -124], tone: RED, when: [0.12, 0.27] },
      { text: 'Stop', sub: 'no dividing yet', at: [-3.3, 12.7, 0], d: [-90, -30], when: [0.18, 0.6] },
      { text: 'Being mended', at: [0.2, 3.6, 2.6], d: [0, -124], tone: GREEN, when: [0.32, 0.58] },
      { text: 'Go', sub: 'the DNA is whole', at: [-3.3, 12.7, 0], d: [-90, -30], when: [0.66, 0.8] },
      { text: 'Two cells', at: [5, 5.6, 0], d: [-60, -60], when: [0.96, 2] },
    ],
    claims: [
      {
        id: 'waits-until-mended',
        text: 'Yeast cells with X-ray damage wait before they divide. The more damage, the longer the wait.',
        basis: 'measured',
        sources: [doi(RAD9, 'Abstract: G2 cells delay for a time proportional to the damage')],
        look: { story: 0.36, mark: [-3.3, 12.7, 0.4] },
      },
      {
        id: 'waits-or-dies',
        text: 'Yeast without the gene RAD9 does not wait. It goes on dividing with broken DNA, and dies a few rounds later.',
        basis: 'measured',
        sources: [doi(RAD9, 'Abstract: rad9 cells continue to divide for several generations and die')],
      },
      {
        id: 'waits-not-perfect',
        text: 'The check is not perfect. Cells that are let go often still have one or two breaks.',
        basis: 'measured',
        sources: [doi('10.1083/jcb.200612047', 'Abstract: one to two chromosome breaks after release')],
        look: { height: 12, at: [0, 1.5, 0], story: 0.56, mark: [0.2, 2.2, 2.6] },
      },
    ],
    simplified: [
      'Cells can also stop at other points, before or while they copy their DNA. Only the stop before dividing is shown',
      'Only two chromosomes are drawn, and the break is far too wide. The proteins stand for a whole crew',
      'If the damage is too great, many cells never go on. That is not shown',
      'Drawn by hand. The sizes of the cell and its nucleus are estimates',
    ],
  },
  {
    id: 'a-test-before-they-leave',
    topic: 't-cells-and-antibodies',
    idea: 'Selection removes T cells that attack the self',
    kind: 'process',
    title: 'Negative selection of T cells in the thymus',
    caption:
      'Each young T cell has its own kind of receptor. In the thymus they touch pieces of the body itself. Those that grip too tightly die. The others may leave.',
    place: 'school-of-t-cells',
    story: { seconds: 16 },
    notes: [
      {
        text: 'Young T cells',
        sub: 'each with its own receptor',
        at: [-10.2, 15.6, 0],
        d: [0, -34],
        when: [-1, 0.12],
      },
      { text: 'Pieces of the body', at: [-7.9, -4.2, 0], d: [0, 104], when: [-1, 0.24] },
      { text: 'Grips too tightly', at: [8.5, 3.4, 0], d: [0, -46], tone: RED, when: [0.5, 0.6] },
      { text: 'It dies', at: [6.4, -2.2, 0.5], d: [-50, -60], tone: RED, when: [0.76, 2] },
      { text: 'These may leave', at: [1.2, 15.2, 0], d: [0, -34], tone: GREEN, when: [0.94, 2] },
    ],
    claims: [
      {
        id: 'thymus-removed',
        text: 'In mice, T cells whose receptor grips one of the body’s own proteins are there when young, but missing among the grown ones.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/0092-8674(87)90568-x',
            'Abstract: cells with V beta 17a, which react with the protein IE',
          ),
        ],
        look: { story: 0.8, mark: [8.5, -1, 1] },
      },
      {
        id: 'thymus-threshold',
        text: 'The line is sharp: a slightly tighter grip turns a cell that is kept into one that dies.',
        basis: 'measured',
        sources: [doi('10.1038/nature05269', 'Abstract: a small increase in affinity at the threshold')],
        look: { height: 16, at: [4.2, -2, 0], story: 0.52, mark: [8.5, -3.6, 0.6] },
      },
      {
        id: 'thymus-six',
        text: 'Most fail. In mice, about six times more cells die because they grip too well than pass every test.',
        basis: 'measured',
        sources: [
          doi('10.1073/pnas.1217532110', 'Abstract: six times more cells undergo negative selection'),
        ],
      },
    ],
    simplified: [
      'Far more cells die than are kept. Here it looks the other way round',
      'Cells whose receptor cannot hold on at all also die, in a test that is not shown',
      'Some cells with a fairly tight grip are kept, and become cells that calm the others',
      'Drawn by hand. Receptors and displays are far too large and too few, and their shapes stand for differences too small to see',
    ],
  },
]
