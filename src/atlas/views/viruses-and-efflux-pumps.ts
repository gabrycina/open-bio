import type { View } from '../types'

export const virusesAndEffluxPumps: View[] = [
  {
    id: 'one-block-sixty-times',
    topic: 'viruses-and-efflux-pumps',
    idea: 'Viruses pack a genome in a symmetric protein shell',
    kind: 'place',
    title: 'Icosahedral viral capsid',
    caption:
      'The shell of this cold virus is one block, repeated sixty times. Five blocks meet at each of twelve corners. The virus keeps its genome inside.',
    place: 'cold-virus',
    notes: [
      { text: 'One corner', sub: 'five blocks meet here', at: [-31.4, -33.8, 151], d: [-330, 150] },
      { text: 'One block', at: [30, -20, 127], d: [300, 250], tone: '#2b56a0' },
      {
        text: 'The next corner',
        sub: 'five more blocks',
        at: [105, 55, 100],
        d: [150, -190],
        tone: '#1f6a9c',
      },
    ],
    claims: [
      {
        id: 'virus-sixty',
        text: 'Sixty copies of one block, turned and moved, make the whole shell.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '4RHV', locator: 'REMARK 350: sixty transformations of one unit' }],
        look: { mark: [20, -25, 127] },
      },
      {
        id: 'virus-corners',
        text: 'They form twelve groups of five. Mathematicians call this shape an icosahedron.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '4RHV', locator: 'REMARK 350: the axes of the turns by 72 degrees' },
          { type: 'doi', id: '10.1038/317145a0', locator: 'Abstract: similar to known icosahedral viruses' },
        ],
        look: { height: 330, at: [-20, -20, 0], mark: [-31.4, -33.8, 151] },
      },
      {
        id: 'virus-width',
        text: 'The shell is about 32 nanometers wide.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '4RHV', locator: 'Coordinates: the farthest atom is 162 Å from the center' },
        ],
      },
    ],
    simplified: [
      'All blocks are alike. The colors only show where one ends and the next begins',
      'Each block is made of four proteins, drawn as one. The smallest, on the inside, is left out',
      'The genome inside is not shown',
    ],
  },
]
