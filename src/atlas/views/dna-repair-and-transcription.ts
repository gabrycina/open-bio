import type { View } from '../types'

export const dnaRepairAndTranscription: View[] = [
  {
    id: 'ligase-closes-the-gap',
    topic: 'dna-repair-and-transcription',
    idea: 'Ligase seals gaps between fragments',
    kind: 'place',
    title: 'A ring that mends broken DNA',
    caption:
      'One strand is whole. The other comes in two pieces that touch but are not joined. Ligase closes around the DNA like a ring and seals the break.',
    place: 'dna-ligase',
    notes: [
      { text: 'The break', sub: 'two ends, not yet joined', at: [-7.7, -1.8, 6.8], d: [-205, -100] },
      { text: 'First piece', at: [22, 5, 15], d: [150, -210], tone: '#b0452b' },
      { text: 'Second piece', at: [-7, 11, 4], d: [-190, -90], tone: '#a8475a' },
      { text: 'Ligase', sub: 'three parts, one ring', at: [-10, -26, 14], d: [-190, 50], tone: '#a85c1c' },
    ],
    claims: [
      {
        id: 'ligase-encircles',
        text: 'This human enzyme wraps all the way around the DNA.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1038/nature03082', locator: 'Title and abstract' },
          { type: 'pdb', id: '1X9N', locator: 'Chain A around chains B, C and D' },
        ],
      },
      {
        id: 'ligase-okazaki',
        text: 'It joins the fragments that are made when DNA is copied.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/nature03082',
            locator: 'Abstract: DNA ligase I joins Okazaki fragments during DNA replication',
          },
        ],
      },
      {
        id: 'ligase-nick',
        text: 'The two loose ends are only about 3.4 Å apart, but there is no bond between them.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1X9N',
            locator: "Coordinates: C3' of residue 13 in chain B to P of residue 1 in chain C",
          },
        ],
        look: { height: 66, at: [-4, 0, 0], mark: [-7.7, -1.8, 6.8] },
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'A window is cut into the enzyme so that the break can be seen',
      'The black dot is a mark, not an atom',
    ],
  },
  {
    id: 'dna-becomes-rna',
    topic: 'dna-repair-and-transcription',
    idea: 'RNA polymerase copies one DNA strand into RNA',
    kind: 'place',
    title: 'One strand is read, RNA is written',
    caption:
      'DNA enters from the right and opens. The enzyme reads only the dark strand and builds a matching strand of RNA on it, letter by letter.',
    place: 'rna-polymerase',
    shot: { height: 116, at: [18, -4, 0], wide: 1.1 },
    notes: [
      { text: 'New RNA', at: [2, 3, 5], d: [-170, -190], tone: '#b0452b' },
      { text: 'DNA strand being read', at: [22, 1, -5], d: [40, 150], tone: '#2c3f86' },
      { text: 'Other DNA strand', at: [48, 3, -10], d: [110, -200], tone: '#1f6a9c' },
    ],
    claims: [
      {
        id: 'polymerase-hybrid',
        text: 'About nine letters of the new RNA stay paired with the DNA.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.1059495',
            locator: 'Abstract: nine base pairs of DNA-RNA hybrid',
          },
          { type: 'pdb', id: '2E2I', locator: 'Coordinates: residues 2 to 10 of chain R face chain T' },
        ],
        look: { height: 60, at: [2, 0, 0], mark: [2, 3, 5] },
      },
      {
        id: 'polymerase-turn',
        text: 'Inside the enzyme the path turns by about 90 degrees: DNA comes in one way, DNA with RNA leaves another.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.1059495',
            locator: 'Abstract: at nearly right angles to the entering DNA',
          },
          { type: 'pdb', id: '2E2I', locator: 'Coordinates: angle between the two double helices' },
        ],
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'The front of the enzyme is cut away. In truth it closes over the DNA',
      'This enzyme comes from yeast',
      'Loose stretches of DNA that were too mobile to measure are missing',
    ],
  },
]
