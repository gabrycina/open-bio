import type { View } from '../types'

export const innateAndAdaptiveImmunity: View[] = [
  {
    id: 'four-chains-variable-tips',
    topic: 'innate-and-adaptive-immunity',
    idea: 'An antibody has two heavy and two light chains with variable tips',
    kind: 'place',
    title: 'Four chains, two gripping tips',
    caption:
      'Two long heavy chains in blue, two short light chains in orange. Only the dark tips differ much from one antibody to the next. They grip the target.',
    place: 'antibody',
    notes: [
      { text: 'Variable tip', sub: 'grips the target', at: [72, 30, 0], d: [70, 170] },
      { text: 'Light chain', at: [-27, 27, 0], d: [30, -130], tone: '#9a5a2a' },
      { text: 'Heavy chain', at: [8, -40, 8], d: [190, 20], tone: '#1f6a9c' },
      { text: 'Variable tip', at: [-72, 14, 0], d: [-10, 170] },
    ],
    claims: [
      {
        id: 'antibody-four-chains',
        text: 'It is built from two heavy chains of about 440 amino acids and two light chains of 214.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1IGT', locator: 'Chains B and D, chains A and C' }],
      },
      {
        id: 'antibody-variable',
        text: 'In light chains, the first 107 or so amino acids vary. Three short stretches vary most.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1084/jem.132.2.211',
            locator:
              'Abstract: 107 residues of the variable region, with residues 24 to 34, 50 to 56 and 89 to 97',
          },
        ],
        look: { height: 80, at: [55, 30, 0], mark: [61, 38.6, 3.7] },
      },
      {
        id: 'antibody-hinge',
        text: 'The thin links in the middle bend easily, so the arms can move.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1021/bi962514+',
            locator: 'Abstract: the hinge shows a high degree of mobility and gives segmental flexibility',
          },
        ],
        look: { height: 70, at: [0, 5, 0], mark: [0, 6, 0] },
      },
    ],
    simplified: [
      'Atoms are merged into one smooth surface',
      'Small sugars on the stem are not shown',
      'This is one frozen pose of a mouse antibody. In water the arms swing',
    ],
  },
]
