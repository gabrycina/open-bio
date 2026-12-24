import type { View } from '../types'

export const chromatin: View[] = [
  {
    id: 'opposite-charges-hold-dna',
    topic: 'chromatin-and-rna-processing',
    idea: 'Histone charge and modification control how open chromatin is',
    kind: 'comparison',
    title: 'Histone charge and modification',
    caption:
      'Red is negative, blue is positive. DNA wraps tightly around the blue spots of the histones. Cells can cover a blue spot with a small tag, and the DNA packs more loosely.',
    place: 'histone-charge',
    notes: [
      {
        text: 'DNA',
        sub: 'negative',
        at: [58, 10, 10],
        d: [70, 120],
        tone: '#b3252a',
      },
      {
        text: 'Histone tail',
        sub: 'loose, with many plus charges',
        at: [-33.7, 78.3, 24.3],
        d: [-150, 30],
        tone: '#3a4fc4',
      },
      {
        text: 'Lysine 16 of histone H4',
        sub: 'a spot for a tag',
        at: [26.8, 20.4, 22.5],
        d: [180, -250],
        tone: '#3a4fc4',
      },
    ],
    claims: [
      {
        id: 'histone-plus-minus',
        text: 'The eight histones here have 220 lysines and arginines, which are positive, and 72 negative amino acids. The DNA has 292 phosphates.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1KX5',
            locator: 'Residues LYS and ARG, and ASP and GLU, of chains A to H. P atoms of chains I and J',
          },
        ],
      },
      {
        id: 'acetyl-covers-charge',
        text: 'The acetyl tag takes away the positive charge of a lysine.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1021/acs.jpcb.5c08630',
            locator: 'Abstract: "N-lysine acetylation, which neutralizes charge"',
          },
        ],
      },
      {
        id: 'h4k16-opens',
        text: 'An acetyl tag on lysine 16 of histone H4 keeps chromatin from folding into compact fibers.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.1124000',
            locator: 'Abstract. Tested on nucleosome arrays',
          },
        ],
        look: {
          height: 70,
          at: [26.8, 20.4, 22.5],
          mark: [26.8, 20.4, 22.5],
        },
      },
    ],
    simplified: [
      'No tag is drawn. The picture shows where the charges are before a change',
      'Real tails keep moving. This is the shape they took in one crystal',
      'The DNA is drawn as its two backbones, without the bases',
    ],
  },
]
