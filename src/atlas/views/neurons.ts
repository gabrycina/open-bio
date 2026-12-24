import type { View } from '../types'

export const neurons: View[] = [
  {
    id: 'a-drug-stuck-in-the-pump',
    topic: 'neurons-and-action-potentials',
    idea: 'Reuptake clears the cleft, and some antidepressants block it',
    kind: 'place',
    title: 'Serotonin reuptake inhibition by paroxetine',
    caption:
      'This pump takes serotonin back into the nerve cell. Cut open, it shows the drug paroxetine stuck where serotonin should sit.',
    place: 'serotonin-transporter',
    notes: [
      {
        text: 'Way in',
        sub: 'open to the outside',
        at: [8.9, 8.9, 3.7],
        d: [190, -110],
        tone: '#1f6f60',
      },
      {
        text: 'Drug',
        sub: 'in the seat of serotonin',
        at: [-0.8, -3.7, 1.3],
        d: [-230, 10],
        tone: '#b8482c',
      },
      {
        text: 'Outside the cell',
        at: [-40, 13, -20],
        d: [-60, -40],
      },
      {
        text: 'Inside the cell',
        at: [-40, -21, -20],
        d: [-60, 40],
      },
    ],
    claims: [
      {
        id: 'sert-drug-blocks',
        text: 'The drug lies in the central site, blocks serotonin from binding, and locks the pump open to the outside.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/nature17629',
            locator: 'Abstract',
          },
        ],
        look: {
          height: 46,
          at: [-0.8, -3.7, 1.3],
          mark: [-0.8, -3.7, 1.3],
        },
      },
      {
        id: 'sert-ends-signal',
        text: 'The pump ends a serotonin signal: it takes serotonin back into the cell that sent it. Sodium and chloride drive it.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/nature17629',
            locator: 'Abstract, first sentence',
          },
        ],
      },
      {
        id: 'sert-contacts',
        text: 'Fourteen amino acids of the pump touch the drug.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '5I6X',
            locator: 'Residues of chain A with an atom within 4 Å of 8PR',
          },
        ],
        look: {
          height: 46,
          at: [-0.8, -3.7, 1.3],
          mark: [-0.8, -3.7, 1.3],
        },
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'The front half is cut away, and no serotonin is drawn',
      'The two gray lines stand for the faces of the membrane. They are drawn, not measured',
    ],
  },
]
