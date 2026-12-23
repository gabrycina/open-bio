import type { View } from '../types'

export const fluorescentProteins: View[] = [
  {
    id: 'three-amino-acids-that-glow',
    topic: 'fluorescent-proteins',
    idea: 'GFP builds its own glowing center from three of its amino acids',
    kind: 'place',
    title: 'A lamp made from three amino acids',
    caption:
      'A barrel of eleven strands protects a small lamp. The protein makes the lamp itself: three amino acids in a row join into rings that glow green.',
    place: 'green-fluorescent-protein',
    notes: [
      {
        text: 'Glowing center',
        sub: 'three joined amino acids',
        at: [4, -0.3, 0.2],
        d: [170, -30],
        tone: '#96700a',
      },
      {
        text: 'Barrel',
        sub: 'eleven strands',
        at: [-12, -10, 4],
        d: [-150, 40],
        tone: '#187a48',
      },
    ],
    claims: [
      {
        id: 'gfp-three-amino-acids',
        text: 'The glowing center forms from amino acids 65 to 67, which stand next to each other in the chain.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.273.5280.1392',
            locator: 'Abstract, on the sequence of residues 65 to 67',
          },
          {
            type: 'pdb',
            id: '1EMA',
            locator: 'Group CRO',
          },
        ],
        look: {
          height: 24,
          at: [1.8, -0.7, -0.9],
          mark: [1.8, -0.7, -0.9],
        },
      },
      {
        id: 'gfp-needs-oxygen',
        text: 'The last step needs oxygen from the air and takes about 4 hours. No other protein seems to be needed.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.91.26.12501',
            locator: 'Abstract. At 22 °C',
          },
        ],
      },
      {
        id: 'gfp-barrel',
        text: 'The barrel has eleven strands, and both the making of the center and its glow need the folded barrel.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.273.5280.1392',
            locator: 'Abstract',
          },
        ],
      },
    ],
    simplified: [
      'The strands in front are drawn like glass, so the center can be seen',
      'The three amino acids have three colors here. The real center glows green as a whole',
      'Side chains of the barrel are left out',
    ],
  },
]
