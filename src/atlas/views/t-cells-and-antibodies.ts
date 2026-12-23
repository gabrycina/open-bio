import type { View } from '../types'

export const tCellsAndAntibodies: View[] = [
  {
    id: 'a-piece-on-display',
    topic: 't-cells-and-antibodies',
    idea: 'MHC molecules display peptides to T cells',
    kind: 'place',
    title: 'A small piece of a virus on display',
    caption:
      'MHC molecules stand on the cell surface and hold up short pieces of protein. A T cell looks from this side. A foreign piece tells it that something is wrong.',
    place: 'mhc-and-peptide',
    notes: [
      {
        text: 'Piece of a virus protein',
        sub: 'nine amino acids',
        at: [3, 11, 21],
        d: [150, -170],
        tone: '#b0452b',
      },
      { text: 'MHC', sub: 'holds it in a groove', at: [-22, 2, 10], d: [-150, 0], tone: '#2b56a0' },
      { text: 'Stem, towards the cell', at: [-3, -29, -8], d: [170, 20], tone: '#1f6a9c' },
    ],
    claims: [
      {
        id: 'mhc-nine',
        text: 'The piece is nine amino acids long: LLFGYPVYV, from the virus HTLV-1.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '1HHK', locator: 'Chain C, residues 11 to 19 of the Tax protein' },
          { type: 'doi', id: '10.1016/0092-8674(93)90490-H', locator: 'Abstract' },
        ],
        look: { height: 70, at: [1, 4, 0], mark: [0.6, 10.5, 20.9] },
      },
      {
        id: 'mhc-ends',
        text: 'Its two ends are held in much the same way as other pieces. The middle takes a different shape each time, and T cells can feel that.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1016/0092-8674(93)90490-H',
            locator: 'Abstract: five viral peptides compared',
          },
        ],
        look: { height: 70, at: [1, 4, 0], mark: [0.6, 10.5, 20.9] },
      },
      {
        id: 'mhc-groove',
        text: 'The groove lies on the side that points away from the membrane.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/329506a0', locator: 'Abstract' }],
      },
    ],
    simplified: [
      'The T cell and the cell membrane are not shown',
      'This is one of two kinds of MHC molecule, called class I',
    ],
  },
  {
    id: 'pushing-the-brake',
    topic: 't-cells-and-antibodies',
    idea: 'Tumors can exploit inhibitory receptors',
    kind: 'place',
    title: 'Some tumors push the brake of T cells',
    caption:
      'T cells carry a brake called PD-1. Some tumor cells show PD-L1, which fits onto it and pushes it. The T cell holds back, and the tumor is spared.',
    place: 'pd1-and-pdl1',
    notes: [
      { text: 'PD-1', sub: 'on the T cell', at: [12, 20, 0], d: [170, -40], tone: '#23675b' },
      { text: 'PD-L1', sub: 'on the tumor cell', at: [-14, -14, 0], d: [-170, 40], tone: '#8a3a60' },
    ],
    claims: [
      {
        id: 'pdl1-shields',
        text: 'In mice, tumor cells that were given PD-L1 were harder for T cells to kill and grew more tumors.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1073/pnas.192461099', locator: 'Abstract: P815 tumor cells carrying PD-L1' },
        ],
      },
      {
        id: 'pdl1-contact',
        text: 'About 21 amino acids of PD-1 touch PD-L1 here.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '4ZQK',
            locator: 'Coordinates: residues of chain B within 4.5 Å of chain A',
          },
        ],
        look: { height: 50, mark: [0, 2, 8] },
      },
      {
        id: 'pd1-brake',
        text: 'PD-1 weakens the signal that a T cell gets when it finds a target.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1073/pnas.192461099', locator: 'Abstract, first sentence' }],
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'Only the outer parts of both proteins are shown, without the two cells',
    ],
  },
]
