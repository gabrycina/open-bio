import type { View } from '../types'

export const invasionAndNewTherapies: View[] = [
  {
    id: 'an-antibody-against-her2',
    topic: 'invasion-and-new-therapies',
    idea: 'Some tumors depend on HER2, and an antibody can target it',
    kind: 'place',
    title: 'An antibody grips a growth receptor',
    caption:
      'HER2 stands on the cell surface and tells the cell to grow. Some breast cancers carry far too much of it. The drug trastuzumab grabs it near its foot.',
    place: 'her2',
    notes: [
      { text: 'HER2', sub: 'the part outside the cell', at: [-30, 35, 0], d: [-190, -30], tone: '#a8475a' },
      { text: 'Trastuzumab', sub: 'one gripping arm', at: [40, -28, 0], d: [120, -190], tone: '#23675b' },
      { text: 'The cell surface is below', at: [-14, -52, 0], d: [-150, -35], tone: '#8a3a60' },
    ],
    claims: [
      {
        id: 'her2-share',
        text: 'About 20 to 30% of human breast cancers make too much HER2.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/nature01392', locator: 'Abstract, third sentence' }],
      },
      {
        id: 'her2-site',
        text: 'Trastuzumab binds the part of HER2 that is closest to the cell membrane.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1038/nature01392', locator: 'Abstract: binds to the juxtamembrane region' },
          {
            type: 'pdb',
            id: '1N8Z',
            locator: 'Contacts of chains A and B with residues 557 to 605 of chain C',
          },
        ],
        look: { height: 80, at: [0, -32, 0], mark: [-9, -36, 0] },
      },
      {
        id: 'her2-trial',
        text: 'In a trial with 469 women, adding trastuzumab to chemotherapy raised the median survival from 20.3 to 25.1 months.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1056/NEJM200103153441101',
            locator: 'Abstract. Metastatic breast cancer with too much HER2',
          },
        ],
      },
    ],
    simplified: [
      'Only one arm of the antibody is shown. The whole one has two arms and a stem',
      'The membrane and the part of HER2 inside the cell are not shown',
    ],
  },
  {
    id: 'the-brake-is-covered',
    topic: 'invasion-and-new-therapies',
    idea: 'Releasing brakes on immune cells can fight tumors',
    kind: 'place',
    title: 'Cover the brake, free the T cell',
    caption:
      'PD-1 is a brake on T cells, and PD-L1 pushes it. The antibody nivolumab sits on PD-1 first. The pale shape shows where PD-L1 would need to be.',
    place: 'pd1-and-nivolumab',
    notes: [
      { text: 'PD-1', sub: 'the brake', at: [-8, 48, 0], d: [-180, -20], tone: '#23675b' },
      { text: 'No room for PD-L1', at: [24, 20, 0], d: [170, -30], tone: '#8a3a60' },
      { text: 'Nivolumab', sub: 'one gripping arm', at: [15, -25, 6], d: [190, 40], tone: '#9a5a2a' },
    ],
    claims: [
      {
        id: 'nivolumab-overlap',
        text: 'With both laid on the same PD-1, half of the atoms of PD-L1 would crash into the antibody.',
        basis: 'modelled',
        sources: [
          { type: 'pdb', id: '5GGR', locator: 'Chains H, L and Z' },
          {
            type: 'pdb',
            id: '4ZQK',
            locator: 'Laid on 5GGR by the core of PD-1. 449 of 874 atoms of chain A come closer than 3 Å',
          },
        ],
        look: { height: 80, at: [8, 20, 0], mark: [11, 16, 0] },
      },
      {
        id: 'nivolumab-patients',
        text: 'In an early trial of an antibody that blocks PD-1, tumors shrank in 28% of patients with melanoma.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1056/NEJMoa1200690',
            locator: 'Abstract: complete or partial responses in 26 of 94 patients',
          },
        ],
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'Only one arm of the antibody is shown',
      'PD-L1 is placed by computer. It was not in this crystal',
    ],
  },
]
