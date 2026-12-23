import type { View } from '../types'

export const signaling: View[] = [
  {
    id: 'a-switch-called-ras',
    topic: 'signaling-pathways',
    idea: 'G proteins are switches: on with GTP, off with GDP',
    kind: 'process',
    title: 'Off with two, on with three',
    caption:
      'Ras is a switch. With GDP, which has two phosphates, it is off. GTP brings a third one, in red. Two loops close in on it, and Ras can pass the signal on.',
    place: 'ras',
    story: {
      seconds: 9,
    },
    notes: [
      {
        text: 'GDP',
        sub: 'two phosphates: off',
        at: [-0.6, 4.9, 12],
        when: [-1, 0.07],
        d: [150, -190],
        tone: '#3a4fc4',
      },
      {
        text: 'Third phosphate',
        sub: 'GTP: on',
        at: [-7.8, 3.4, 8.7],
        when: [0.58, 2],
        d: [-190, -60],
        tone: '#b3252a',
      },
      {
        text: 'These loops move',
        at: [-18.1, 2.2, -2.5],
        to: [-16.7, -5.4, 1.7],
        d: [-40, 130],
        tone: '#5b3a7a',
      },
    ],
    claims: [
      {
        id: 'ras-third-phosphate',
        text: 'The third phosphate causes the difference between on and off.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.2406906',
            locator: 'Abstract: the changes "are induced by the gamma-phosphate"',
          },
        ],
        look: {
          height: 26,
          at: [-7.8, 3.4, 8.7],
          story: 1,
          mark: [-7.8, 3.4, 8.7],
        },
      },
      {
        id: 'ras-two-loops',
        text: 'Two regions change most: residues 30 to 38 and 60 to 76.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.2406906',
            locator: 'Abstract, on the switch I and switch II regions',
          },
        ],
        look: {
          story: 1,
          mark: [-16.7, -5.4, 1.7],
        },
      },
      {
        id: 'ras-loops-distance',
        text: 'Between the two structures these regions shift by up to 5 and 10 Å. The rest shifts by about 0.5 Å.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '4Q21',
            locator: 'CA atoms, laid over 5P21',
          },
          {
            type: 'pdb',
            id: '5P21',
            locator: 'CA atoms of residues 30 to 38, 60 to 76 and the steady core',
          },
        ],
        look: {
          story: 0,
          mark: [-18.1, 2.2, -2.5],
        },
      },
    ],
    simplified: [
      'The path between the two measured shapes is a guess, and so are the paths of GDP and GTP',
      'In a cell other proteins help GDP out and make Ras cut off the third phosphate',
      'The GTP is a stand-in from the experiment, GppNHp, that Ras can hardly cut',
    ],
  },
  {
    id: 'seven-helices-and-a-partner',
    topic: 'signaling-pathways',
    idea: 'Seven-helix receptors activate trimeric G proteins',
    kind: 'place',
    title: 'A message through the membrane',
    caption:
      'A signal, in yellow, sits in the receptor from outside. Inside the cell, the receptor grips a G protein of three parts.',
    place: 'receptor-and-g-protein',
    notes: [
      {
        text: 'Signal',
        sub: 'from outside',
        at: [8.1, 45.1, -7.1],
        d: [150, -50],
        tone: '#96700a',
      },
      {
        text: 'Receptor',
        sub: 'seven helices',
        at: [6.6, 31.5, -8.2],
        d: [-170, -10],
        tone: '#3a4fc4',
      },
      {
        text: 'Alpha',
        sub: 'it holds GDP or GTP',
        at: [34, -10, 20],
        d: [90, 60],
        tone: '#b86a08',
      },
      {
        text: 'Beta and gamma',
        at: [-24, -22, 20],
        d: [-150, 70],
        tone: '#1f6f60',
      },
    ],
    claims: [
      {
        id: 'receptor-helix-swings',
        text: 'When the receptor is active, the inner end of its sixth helix swings out by 14 Å and makes room for the G protein.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/nature10361',
            locator: 'Abstract: "a 14 Å outward movement"',
          },
        ],
        look: {
          height: 70,
          at: [6, 18, 0],
          mark: [6, 14, 0],
        },
      },
      {
        id: 'receptor-swaps-gdp',
        text: 'The active receptor makes the G protein swap GDP for GTP. Then alpha lets go of beta and gamma, and both carry the signal on.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1146/annurev-biochem-060614-033910',
            locator: 'Abstract',
          },
        ],
      },
      {
        id: 'g-protein-empty',
        text: 'Here the G protein is caught in between: GDP has left and GTP has not come yet.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/nature10361',
            locator: 'Abstract: "nucleotide-free Gs heterotrimer"',
          },
        ],
        look: {
          height: 70,
          at: [14, -7, 0],
          mark: [14, -7, 20],
        },
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'The two gray lines stand for the faces of the membrane. They are drawn, not measured',
      'Two helper proteins used to make the crystal are left out',
    ],
  },
]
