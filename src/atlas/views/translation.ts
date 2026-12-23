import type { View } from '../types'

export const translation: View[] = [
  {
    id: 'one-end-reads-one-end-carries',
    topic: 'translation',
    idea: 'Transfer RNAs match an anticodon to an amino acid',
    kind: 'place',
    title: 'One end reads, one end carries',
    caption:
      'Transfer RNA is an adapter. Three letters at one end pair with the message. The other end holds the amino acid that those letters stand for.',
    place: 'transfer-rna',
    notes: [
      { text: 'Anticodon', sub: 'reads three letters', at: [-15.9, -37, 5], d: [130, 20] },
      { text: 'Amino acid goes here', at: [-25.3, 40.6, -17], d: [-70, -40] },
    ],
    claims: [
      {
        id: 'anticodon-letters',
        text: 'The three letters of this anticodon are G, A and A.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1EHZ', locator: 'Residues 34 to 36. The G carries a methyl group' }],
        look: { mark: [-15.9, -37, 5] },
      },
      {
        id: 'trna-reach',
        text: 'The end that reads and the end that carries are more than 70 Å apart.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '1EHZ', locator: "Distance between the C1' atoms of residues 35 and 76" },
        ],
      },
      {
        id: 'trna-phe',
        text: 'This one carries phenylalanine. It comes from yeast.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1EHZ', locator: 'Title of the entry' }],
        look: { mark: [-25.3, 40.6, -17] },
      },
    ],
    simplified: [
      'The amino acid is not attached in this structure',
      'Each link is drawn as one bead and one rod',
    ],
  },
  {
    id: 'mostly-rna',
    topic: 'translation',
    idea: 'The ribosome is two subunits built mostly of RNA',
    kind: 'place',
    title: 'A machine made mostly of RNA',
    caption:
      'The ribosome has a small part that holds the message and a large part that joins amino acids. Both are built from RNA and protein, but mostly from RNA.',
    place: 'ribosome',
    notes: [
      { text: 'Small subunit', sub: 'RNA', at: [96, 77, 46], d: [130, -60], tone: '#b86a08' },
      { text: 'Small subunit', sub: 'protein', at: [16, 67, 90], d: [-150, -40], tone: '#b23a30' },
      { text: 'Large subunit', sub: 'RNA', at: [48, -5, 77], d: [-230, 90], tone: '#3a4fc4' },
      { text: 'Large subunit', sub: 'protein', at: [77, -10, 61], d: [190, 60], tone: '#2c3570' },
    ],
    claims: [
      {
        id: 'ribosome-mostly-rna',
        text: 'About 60% of the weight of a human ribosome is RNA, and the rest is protein.',
        basis: 'modelled',
        sources: [{ type: 'pdb', id: '4UG0', locator: 'Weights of the RNA and protein chains, added up' }],
      },
      {
        id: 'ribosome-active-site',
        text: 'The place where amino acids are joined is made only of RNA. No protein comes closer than about 18 Å.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.289.5481.920',
            locator: 'Abstract. Measured in the large subunit of a salt-loving microbe',
          },
        ],
      },
    ],
    simplified: [
      'Atoms are merged into one smooth surface',
      'The message, the transfer RNA and the growing protein are not shown',
    ],
  },
]
