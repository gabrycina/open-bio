import type { View } from '../types'

export const cancerGenes: View[] = [
  {
    id: 'the-brake-holds-e2f',
    topic: 'cancer-genes',
    idea: 'Retinoblastoma protein holds back E2F until cyclin-CDK acts',
    kind: 'place',
    title: 'Retinoblastoma protein and E2F',
    caption:
      'E2F switches on genes for cell division. The retinoblastoma protein grips the part it needs for that, in red, and hides it.',
    place: 'retinoblastoma-protein',
    notes: [
      {
        text: 'Piece of E2F',
        sub: 'held in a groove',
        at: [3, 7.8, 9.2],
        d: [-20, -215],
        tone: '#b3252a',
      },
      {
        text: 'Retinoblastoma protein',
        sub: 'the brake',
        at: [26, -14, 10],
        d: [30, 130],
        tone: '#3a4fc4',
      },
    ],
    claims: [
      {
        id: 'rb-hides-e2f',
        text: 'The retinoblastoma protein covers parts of E2F that it needs to switch genes on.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1101/gad.1046102',
            locator:
              'Abstract: the binding "conceals several conserved residues that are crucial for transcription activation"',
          },
        ],
        look: {
          height: 40,
          at: [3, 7.8, 9.2],
          mark: [3, 7.8, 9.2],
        },
      },
      {
        id: 'rb-released-by-cdk',
        text: 'Phosphates on the retinoblastoma protein end the grip, and the genes for division switch on.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/s41418-022-00988-z',
            locator: 'Abstract: repression "is released through phosphorylation of RB"',
          },
        ],
      },
      {
        id: 'rb-cancer',
        text: 'When this grip fails, cells can divide too much, and cancer can follow.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1101/gad.1046102',
            locator: 'Abstract, on deregulation of the Rb-E2F interaction',
          },
        ],
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'Only 18 amino acids of E2F are shown, and only the middle part of the retinoblastoma protein',
      'The kinase that adds the phosphates is not shown',
    ],
  },
  {
    id: 'a-drug-in-the-kinase',
    topic: 'cancer-genes',
    idea: 'BCR-ABL is a stuck-on kinase that imatinib blocks',
    kind: 'place',
    title: 'Imatinib inhibition of BCR-ABL',
    caption:
      'In one kind of leukemia the kinase ABL is always on. The drug imatinib, in red, sits deep between its two halves and holds it in a shape that cannot work.',
    place: 'abl-and-imatinib',
    notes: [
      {
        text: 'Imatinib',
        sub: 'the drug',
        at: [0.7, 8.9, 0.6],
        d: [190, -20],
        tone: '#b8482c',
      },
      {
        text: 'Loop',
        sub: 'held in its idle shape',
        at: [-8.3, -2.4, 11],
        d: [-150, 20],
        tone: '#5b3a7a',
      },
      {
        text: 'ABL',
        sub: 'the kinase',
        at: [14, -17, 0],
        d: [110, 60],
        tone: '#3a4fc4',
      },
    ],
    claims: [
      {
        id: 'bcr-abl-always-on',
        text: 'BCR-ABL is a kinase that is always active, and it causes chronic myeloid leukemia.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1056/NEJM200104053441401',
            locator: 'Abstract, first sentence',
          },
        ],
      },
      {
        id: 'imatinib-idle-shape',
        text: 'To bind, the drug needs the kinase in an idle shape, with this loop out of its working position.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.289.5486.1938',
            locator: 'Abstract. Solved with a close relative of the drug',
          },
        ],
        look: {
          height: 40,
          at: [-8.3, -2.4, 11],
          mark: [-8.3, -2.4, 11],
        },
      },
      {
        id: 'imatinib-deep',
        text: 'The drug is about 21 Å long and touches 23 amino acids of the kinase.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '2HYY',
            locator: 'STI of chain A: its longest distance, and residues with an atom within 4 Å',
          },
        ],
        look: {
          height: 36,
          at: [0.7, 8.9, 0.6],
          mark: [0.7, 8.9, 0.6],
        },
      },
    ],
    simplified: [
      'Only the kinase part of ABL is shown. BCR, the other half of the joined protein, is missing',
      'Side chains are left out',
    ],
  },
]
