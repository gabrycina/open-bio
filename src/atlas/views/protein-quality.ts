import type { View } from '../types'

export const proteinQuality: View[] = [
  {
    id: 'a-room-to-fold-in',
    topic: 'protein-quality-and-signaling-basics',
    idea: 'Chaperones help proteins fold',
    kind: 'place',
    title: 'Chaperone-assisted protein folding',
    caption:
      'This barrel is cut open. A new protein is shut inside, under the lid, where it can fold without sticking to others.',
    place: 'chaperone',
    notes: [
      {
        text: 'Lid',
        at: [34, 92, -20],
        d: [110, -40],
        tone: '#b86a08',
      },
      {
        text: 'Room for one protein',
        sub: 'shut off from the rest',
        at: [0, 45, -30],
        d: [310, -60],
        tone: '#1f6f60',
      },
      {
        text: 'Second ring',
        sub: 'waits for its turn',
        at: [-62, -40, -10],
        d: [-130, 40],
        tone: '#5b3a7a',
      },
    ],
    claims: [
      {
        id: 'chaperonin-parts',
        text: 'It is built from 21 chains: two rings of seven and a lid of seven.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1AON',
            locator: 'Chains A to G, H to N and O to U',
          },
        ],
      },
      {
        id: 'chaperonin-room-doubles',
        text: 'When the lid closes, the room below it doubles in volume, and its walls turn from oily to water friendly.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/41944',
            locator: 'Abstract: "double the volume of the central cavity"',
          },
        ],
        look: {
          height: 130,
          at: [0, 45, 0],
          mark: [0, 45, -30],
        },
      },
      {
        id: 'chaperonin-no-clumps',
        text: 'Shutting an unfolded protein in keeps it from clumping, and folding can be faster inside than outside.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1016/s0092-8674(01)00517-7',
            locator: 'Abstract',
          },
        ],
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'The front half is cut away, and no folding protein is drawn in the room',
      'This chaperonin is from the bacterium E. coli. Other chaperones look very different',
    ],
  },
]
