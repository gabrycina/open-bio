import type { View } from '../types'

export const lecture06: View[] = [
  {
    id: 'one-link-of-dna',
    lecture: 6,
    idea: 'A nucleotide is a sugar, a phosphate and a base',
    kind: 'place',
    title: 'One link of the chain',
    caption:
      'DNA is a chain of links like this one. Sugar and phosphate make the chain. The base carries the message.',
    place: 'nucleotide',
    claims: [
      {
        id: 'nucleotide-parts',
        text: 'A nucleotide has three parts: a phosphate, a sugar and a base.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1BNA', locator: 'Atoms of residue A5' }],
      },
    ],
    notes: [
      { text: 'Phosphate', at: [-2.6, 3.4, 0], d: [-100, -40], tone: '#b86a08' },
      { text: 'Sugar', at: [-2, -1, 0], d: [-110, 60], tone: '#3a4fc4' },
      { text: 'Base', sub: 'adenine, the letter A', at: [2.6, -1.4, 0], d: [90, -80], tone: '#187a48' },
    ],
    simplified: ['Hydrogen atoms are left out'],
  },
  {
    id: 'two-strands-two-directions',
    lecture: 6,
    idea: "Strands run antiparallel, 5' to 3'",
    kind: 'place',
    title: 'Two strands, two directions',
    caption:
      'Each strand has a start, called 5′, and an end, called 3′. In a double helix one runs up and the other runs down.',
    place: 'dna',
    notes: [],
    claims: [
      {
        id: 'antiparallel',
        text: 'The two strands of DNA run in opposite directions.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1BNA',
            locator: 'Residue numbers rise upwards in chain A and downwards in chain B',
          },
          {
            type: 'doi',
            id: '10.1038/171737a0',
            locator: 'Page 737: the two chains run in opposite directions',
          },
        ],
      },
      {
        id: 'helix-turn',
        text: 'In the middle of this piece, one full turn takes about 10 base pairs.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1073/pnas.78.4.2179', locator: 'Abstract: "9.8 base pairs per turn"' },
        ],
        look: { height: 48 },
      },
    ],
    simplified: ['A smooth ribbon was added along each strand', 'Water around the DNA is left out'],
  },
  {
    id: 'a-with-t-g-with-c',
    lecture: 6,
    idea: "A pairs with T and G pairs with C, which explains Chargaff's ratios",
    kind: 'comparison',
    title: 'A with T, G with C',
    caption:
      'Both pairs have the same width, so they stack neatly inside the helix. A and T share two hydrogen bonds, G and C share three.',
    place: 'base-pairs',
    notes: [
      { text: 'A', at: [-11, 0.3, 0], d: [-26, -86], tone: '#187a48' },
      { text: 'T', at: [-5.6, 0.3, 0], d: [16, -86], tone: '#b3252a' },
      { text: 'G', at: [6, 0.3, 0], d: [-26, -86], tone: '#96700a' },
      { text: 'C', at: [11.4, 0.3, 0], d: [16, -86], tone: '#2467bd' },
    ],
    claims: [
      {
        id: 'pairs-at',
        text: 'A and T are joined by two hydrogen bonds.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '1BNA', locator: 'A5 with B20: N6 to O4 is 2.91 Å, N1 to N3 is 2.70 Å' },
        ],
        look: { height: 12, at: [-8.5, 0, 0] },
      },
      {
        id: 'pairs-gc',
        text: 'G and C are joined by three.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1BNA', locator: 'A4 with B21: 2.61, 2.72 and 2.74 Å' }],
        look: { height: 12, at: [8.5, 0, 0] },
      },
      {
        id: 'pairs-chargaff',
        text: 'Because the letters pair, DNA holds as much A as T, and as much G as C. Chargaff had measured this before the helix was known.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1007/bf02173653', locator: 'Tables of base ratios in different species' },
          {
            type: 'doi',
            id: '10.1038/171737a0',
            locator: 'Page 737: ratio of adenine to thymine and guanine to cytosine',
          },
        ],
      },
    ],
    simplified: ['The pairs were taken out of the helix and laid flat'],
  },
  {
    id: 'how-x-rays-showed-the-helix',
    lecture: 6,
    idea: 'X-ray diffraction data revealed the double helix',
    kind: 'data',
    title: 'How X-rays showed the helix',
    caption:
      'X-rays scatter off DNA into a cross. Only a helix does that, and the spacing of the spots gives its size.',
    place: 'dna',
    shot: { height: 50 },
    board: 'diffraction',
    claims: [
      {
        id: 'xray-spacing',
        text: 'The pattern showed a repeat of 34 Å along the helix, with bases 3.4 Å apart.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1038/171740a0', locator: 'Pages 740 to 741: layer lines and the 3.4 Å arc' },
        ],
      },
    ],
    simplified: [
      'The pattern is calculated for an ideal double helix of points; it is not the original photograph',
    ],
  },
  {
    id: 'dna-next-to-rna',
    lecture: 6,
    idea: 'RNA uses ribose and uracil and can fold on itself',
    kind: 'comparison',
    title: 'RNA differs in two small places',
    caption:
      'RNA has one more oxygen on its sugar, and uses the letter U where DNA uses T. Both changes are circled.',
    place: 'dna-and-rna',
    notes: [
      { text: 'DNA', at: [-6.5, 5.4, 0], d: [-20, -60] },
      { text: 'RNA', at: [6.5, 5.4, 0], d: [-20, -60] },
    ],
    claims: [
      {
        id: 'rna-sugar',
        text: 'The sugar of RNA carries an oxygen that the sugar of DNA lacks.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '1EHZ', locator: "Residue 7 has an O2' atom" },
          { type: 'pdb', id: '1BNA', locator: 'Residue A8 has none' },
        ],
      },
      {
        id: 'rna-uracil',
        text: 'Uracil is thymine without one methyl group.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '1BNA', locator: 'Residue A8 (thymine) has the methyl carbon C7' },
          { type: 'pdb', id: '1EHZ', locator: 'Residue 7 (uracil) has none' },
        ],
      },
    ],
    simplified: ['Hydrogen atoms are left out'],
  },
  {
    id: 'rna-folds',
    lecture: 6,
    idea: 'RNA uses ribose and uracil and can fold on itself',
    kind: 'process',
    title: 'RNA folds on itself',
    caption:
      'RNA is usually a single strand. Letters on the same strand pair up, and the thread folds into a shape that can do a job.',
    place: 'transfer-rna',
    story: { seconds: 8 },
    notes: [
      { text: 'Reads the message', at: [0, -36, 0], d: [100, 40], when: [0.93, 2] },
      { text: 'Carries an amino acid', at: [0, 36, 0], d: [-110, -50], when: [0.93, 2] },
    ],
    claims: [
      {
        id: 'trna-shape',
        text: 'Transfer RNA folds into an L. One end reads the message, the other carries an amino acid.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '1EHZ', locator: 'Coordinates of yeast transfer RNA for phenylalanine' },
        ],
        look: { story: 1 },
      },
    ],
    simplified: [
      'The folded shape is measured; the way it gets there is drawn',
      'Each link is drawn as one bead and one rod',
    ],
  },
]
