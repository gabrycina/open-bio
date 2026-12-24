// Ideas about DNA and the code that rest on counts and measurements.
import type { View } from '../types'

export const chartsDna: View[] = [
  {
    id: 'genes-are-dna',
    topic: 'dna-replication',
    idea: 'Radioactive labels showed that DNA, not protein, is the genetic material',
    kind: 'data',
    title: 'DNA as genetic material (Hershey-Chase)',
    caption:
      'A virus was marked twice: its protein with sulfur, its DNA with phosphorus. The protein stayed outside the cell. The DNA went in and was passed on.',
    place: 'dna',
    notes: [{ text: 'Phosphorus', sub: 'the mark for DNA', at: [-6, 4.7, 6.7], d: [-200, -60] }],
    board: {
      form: 'bars',
      title: 'Where the radioactive marks of a virus went',
      full: 100,
      key: [
        ['Protein (sulfur)', 'blue'],
        ['DNA (phosphorus)', 'brick'],
      ],
      rows: [
        { name: 'Protein', value: 75, show: '75%', of: 0, group: 'Shaken off the outside of the cells' },
        { name: 'DNA', value: 15, show: '15%', of: 1 },
        { name: 'Protein', value: 1, show: 'less than 1%', of: 0, group: 'Found again in the new viruses' },
        { name: 'DNA', value: 30, show: '30% or more', of: 1 },
      ],
      foot: 'Counted by Alfred Hershey and Martha Chase, 1952.',
    },
    claims: [
      {
        id: 'hershey-blender',
        text: 'A kitchen blender shook off 75% of the sulfur but only 15% of the phosphorus. The cells still made new viruses.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1085/jgp.36.1.39', locator: 'Summary, point 4' }],
      },
      {
        id: 'hershey-offspring',
        text: 'New viruses held less than 1% of the sulfur, and 30% or more of the phosphorus.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1085/jgp.36.1.39', locator: 'Summary, point 6' }],
      },
    ],
    simplified: [
      'The DNA on the map is a short piece made in the lab, not the DNA of that virus',
      'The authors were careful: they said DNA has some function in making new viruses, and drew no further chemical conclusion',
    ],
  },
  {
    id: 'sixty-four-words',
    topic: 'translation',
    idea: 'Three-base codons spell amino acids, and the code is redundant',
    kind: 'data',
    title: 'The genetic code',
    caption:
      'Three letters make a word. Four letters give 64 words, but there are only 20 amino acids. So most amino acids have several words.',
    place: 'transfer-rna',
    notes: [
      { text: 'Anticodon', sub: 'reads one word of three letters', at: [-15.9, -37, 5], d: [130, 20] },
      { text: 'Carries phenylalanine', at: [-25.3, 40.6, -17], d: [-70, -40] },
    ],
    board: 'code',
    claims: [
      {
        id: 'code-words',
        text: 'There are 64 words for 20 amino acids and a stop sign, so most amino acids have more than one.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1186/1745-6150-2-24',
            locator: 'Background, first two paragraphs, and Figure 1',
          },
        ],
      },
      {
        id: 'code-single-words',
        text: 'Only methionine and tryptophan have a single word: AUG and UGG.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1186/1745-6150-2-24',
            locator: 'Background: "the two exceptions", and Figure 1',
          },
        ],
      },
      {
        id: 'code-anticodon',
        text: 'The transfer RNA in the picture reads with the letters G, A and A, and carries phenylalanine.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1EHZ', locator: 'Title of the entry, and residues 34 to 36' }],
        look: { mark: [-15.9, -37, 5] },
      },
    ],
    simplified: [
      'This is the standard code. A few living things and mitochondria change some of the words',
      'The amino acid is not attached in this structure',
    ],
  },
  {
    id: 'sorted-by-length',
    topic: 'pcr-sequencing-and-markers',
    idea: 'Gels sort DNA fragments by length',
    kind: 'data',
    title: 'Gel electrophoresis',
    caption:
      'An enzyme like this one cuts DNA into pieces. Pulled through a gel, short pieces slip along faster than long ones, so they sort themselves by length.',
    place: 'ecori',
    board: {
      form: 'ladder',
      as: 'gel',
      log: true,
      title: 'DNA of the virus lambda, cut by EcoRI: six bands',
      scale: [21226, 3530],
      rows: [
        { at: 21226, show: '21,226', name: 'letters long' },
        { at: 7421, show: '7,421' },
        { at: 5804, show: '5,804' },
        { at: 5643, show: '5,643' },
        { at: 4878, show: '4,878' },
        { at: 3530, show: '3,530' },
      ],
      foot: 'The pieces start at the top and run down. Lengths counted in the known sequence.',
    },
    claims: [
      {
        id: 'gel-fragments',
        text: 'EcoRI cuts at the letters GAATTC. They occur five times in the 48,502 letters of lambda DNA, which gives six pieces.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1016/0022-2836(82)90546-0',
            locator: 'The sequence, GenBank entry J02459.1: GAATTC at 21226, 26104, 31747, 39168 and 44972',
          },
        ],
      },
      {
        id: 'gel-virus-dna',
        text: 'EcoRI pieces of virus DNA were separated in such gels in 1974, and their sizes worked out.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1128/JVI.14.5.1235-1244.1974', locator: 'Abstract' }],
      },
      {
        id: 'gel-speed',
        text: 'How fast a piece runs depends on its length. This was measured from 118 to 169,200 base pairs.',
        basis: 'measured',
        sources: [{ type: 'pubmed', id: '3154955', locator: 'Abstract' }],
      },
    ],
    simplified: [
      'The place of each band is a sketch: equal steps mean equal ratios of length. In a real gel, long pieces crowd together near the top',
    ],
  },
  {
    id: 'landmarks-in-the-genome',
    topic: 'pcr-sequencing-and-markers',
    idea: 'Repeats and single-base differences act as markers along the genome',
    kind: 'data',
    title: 'Genetic markers: SNPs and repeats',
    caption:
      'People differ at millions of known spots in their DNA. Most are a single letter. Each spot is a landmark that can be followed through a family.',
    place: 'base-pairs',
    notes: [
      { text: 'One pair', sub: 'say, A and T in some people', at: [-8.1, 1.95, 0], d: [-60, -120] },
      { text: 'Another', sub: 'G and C in others', at: [8.5, 0.6, 0], d: [30, 130] },
    ],
    board: {
      form: 'bars',
      title: 'Kinds of differences found in 2,504 people',
      rows: [
        { name: 'One letter changed', value: 84.7, show: '84.7 million' },
        { name: 'A few letters more or fewer', value: 3.6, show: '3.6 million' },
        { name: 'Large stretches changed', value: 0.06, show: '60,000' },
      ],
      foot: 'The 1000 Genomes Project, 26 populations, 2015.',
    },
    claims: [
      {
        id: 'markers-variants',
        text: 'Reading the genomes of 2,504 people turned up more than 88 million places where they differ.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/nature15393', locator: 'Abstract' }],
      },
      {
        id: 'markers-repeats',
        text: 'Short repeats work too: 5,136 of them, followed through 146 families, gave a detailed map of the human genome.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/ng917', locator: 'Abstract: 5,136 microsatellite markers' }],
      },
    ],
    simplified: [
      'The two pairs only show what a change of one letter looks like. They are not a known spot in the genome',
    ],
  },
]
