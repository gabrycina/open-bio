import type { View } from '../types'

export const cloningAndGeneEditing: View[] = [
  {
    id: 'scissors-that-read',
    topic: 'cloning-and-gene-editing',
    idea: 'Restriction enzymes cut at exact sequences and leave sticky ends',
    kind: 'place',
    title: 'Restriction enzymes and sticky ends',
    caption:
      'Two copies of EcoRI grip the DNA where it reads GAATTC. Each cuts one strand. The cuts are not opposite each other, so short loose ends remain.',
    place: 'ecori',
    shot: { height: 88 },
    notes: [
      { text: 'Cut in one strand', at: [-7.3, 6.7, 11.4], d: [-240, -60] },
      { text: 'Cut in the other', at: [7.3, -6.7, 11.4], d: [300, 60] },
      { text: 'EcoRI', sub: 'first copy', at: [-10, 28, 5], d: [-190, -20], tone: '#6a5b9c' },
      { text: 'EcoRI', sub: 'second copy', at: [10, -28, 5], d: [190, 20], tone: '#4a4590' },
    ],
    claims: [
      {
        id: 'ecori-letters',
        text: 'Both strands read GAATTC in the middle, each in its own direction.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1ERI', locator: 'Chain B, residues 5 to 10, and its symmetry copy' }],
        look: { height: 68, mark: [0, 0, 16] },
      },
      {
        id: 'ecori-ends',
        text: 'The cuts leave loose ends of four letters, AATT, that can stick to other ends of the same kind.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.69.11.3448',
            locator: 'Abstract: short cohesive termini of four nucleotides',
          },
        ],
        look: { height: 68, mark: [-7.3, 6.7, 11.4] },
      },
    ],
    simplified: [
      'One moment of the process, just before the cut',
      'Black dots mark the links that get cut. They are not atoms',
      'A little of the enzyme in front of the cuts is left out',
    ],
  },
  {
    id: 'guide-finds-cas9-cuts',
    topic: 'cloning-and-gene-editing',
    idea: 'Cas9 finds its target by pairing a guide RNA with DNA, then cuts both strands',
    kind: 'place',
    title: 'CRISPR-Cas9 target recognition and cleavage',
    caption:
      'The guide RNA pairs with one DNA strand, letter by letter. If it fits, two parts of Cas9 cut the DNA, one part for each strand.',
    place: 'cas9',
    notes: [
      { text: 'Guide RNA', at: [16, 11, 15], d: [70, -190], tone: '#b0452b' },
      { text: 'Matched DNA strand', at: [-33, -2, 12], d: [-90, 210], tone: '#2c3f86' },
      { text: 'Cuts the matched strand', at: [0, -34, 14], d: [170, 70], tone: '#96700a' },
      { text: 'Cuts the other strand', at: [-44, 3, 0], d: [-60, -200], tone: '#2f6e49' },
    ],
    claims: [
      {
        id: 'cas9-pairs',
        text: 'Twenty letters of the guide are paired with the DNA here.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '5F9R',
            locator: 'Residues 1 to 20 of chain A face residues 30 to 11 of chain C',
          },
        ],
        look: { height: 60, at: [-6, 2, 0], mark: [-6, 2, 12] },
      },
      {
        id: 'cas9-two-cutters',
        text: 'One part of Cas9 cuts the strand that matches the guide. Another part cuts the other strand.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.1225829',
            locator: 'Abstract: the HNH domain and the RuvC-like domain',
          },
        ],
        look: { mark: [0, -34, 14] },
      },
      {
        id: 'cas9-before-the-cut',
        text: 'The first cutting part is still about 15 Å from the link it will cut.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '5F9R',
            locator: 'Coordinates: His 840 of chain B to the phosphorus of residue 14 in chain C',
          },
        ],
        look: { height: 60, at: [4, -10, 0], mark: [7.9, -6.3, 14.6] },
      },
    ],
    simplified: [
      'One moment of the process, just before the cut',
      'Parts of Cas9 in front of the DNA are cut away',
      'The black dot marks the link that gets cut in the matched strand. It is not an atom',
      'The first letter of the guide and a loose stretch of the other DNA strand are not drawn',
    ],
  },
]
