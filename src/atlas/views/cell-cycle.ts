import type { View } from '../types'

export const cellCycle: View[] = [
  {
    id: 'cyclin-sets-the-kinase',
    topic: 'the-cell-cycle',
    idea: 'A kinase is active only while bound to its cyclin',
    kind: 'place',
    title: 'The kinase needs its cyclin',
    caption:
      'CDK2 is a kinase: it hands phosphate from ATP to other proteins. Cyclin leans on its side, pushes the red helix into place and opens the way in. Alone, CDK2 is idle.',
    place: 'cyclin-and-cdk2',
    notes: [
      {
        text: 'Cyclin',
        at: [33, 19, 0],
        d: [50, -70],
        tone: '#1f6f60',
      },
      {
        text: 'ATP',
        sub: 'the phosphate comes from here',
        at: [-19.7, 5.5, 5.5],
        d: [-170, -20],
        tone: '#3a4fc4',
      },
      {
        text: 'Helix pushed into place',
        at: [-3.2, 7.1, 3],
        d: [-250, -170],
        tone: '#b3252a',
      },
      {
        text: 'Loop pulled aside',
        at: [-3.4, -5.8, 15.2],
        d: [-250, 150],
        tone: '#5b3a7a',
      },
    ],
    claims: [
      {
        id: 'cyclin-moves-helix',
        text: 'Cyclin A binds at one side of the cleft of CDK2 and changes the position of a helix and a loop.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/376313a0',
            locator: 'Abstract, on the PSTAIRE helix and the T-loop',
          },
        ],
        look: {
          height: 46,
          at: [-3.2, 7.1, 3],
          mark: [-3.2, 7.1, 3],
        },
      },
      {
        id: 'cyclin-switches-on',
        text: 'These changes line up the working parts and free the entrance, which switches the kinase on.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/376313a0',
            locator: 'Abstract, last sentence',
          },
        ],
        look: {
          height: 46,
          at: [-3.4, -5.8, 15.2],
          mark: [-3.4, -5.8, 15.2],
        },
      },
      {
        id: 'cyclin-touches-helix',
        text: 'Cyclin touches the red helix: the closest atoms are 2.7 Å apart.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1FIN',
            locator: 'Shortest distance between chain B and residues 45 to 56 of chain A',
          },
        ],
        look: {
          height: 36,
          at: [-3.2, 7.1, 3],
          mark: [-3.2, 7.1, 3],
        },
      },
    ],
    simplified: [
      'CDK2 without cyclin is not shown, so the change itself cannot be seen',
      'Full activity also needs a phosphate on the loop, which is missing here',
      'CDK2 is drawn as a ribbon, cyclin as a surface',
    ],
  },
]
