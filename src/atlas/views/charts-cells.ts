// Ideas about dyes, drugs and dying cells that rest on measurements.
import type { View } from '../types'

export const chartsCells: View[] = [
  {
    id: 'one-in-eight-must-die',
    topic: 'genetic-screens-and-development',
    idea: 'Worm mutants revealed the genes for programmed cell death',
    kind: 'data',
    title: 'Programmed cell death in C. elegans',
    caption:
      'A tiny worm makes the same cells every time, and the same ones die on schedule. In worms with a broken ced-3 or ced-4 gene, those cells live on.',
    place: 'cell',
    board: {
      form: 'dots',
      title: 'Every body cell a worm makes as it grows: 1,090',
      key: [
        ['Live: 959', 'blue'],
        ['Die on schedule: 131', 'brick'],
      ],
      counts: [959, 131],
      foot: 'The dots are only a count. Their order means nothing.',
    },
    claims: [
      {
        id: 'worm-count',
        text: 'A worm makes 1,090 body cells, and 131 of them die, the same ones each time.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.17912/micropub.biology.001126', locator: 'Abstract, first sentence' },
        ],
      },
      {
        id: 'worm-genes',
        text: 'Without a working ced-3 or ced-4 gene, cells that should die survive and take up a job. The worm looks almost normal.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1016/0092-8674(86)90004-8', locator: 'Abstract' }],
      },
    ],
    simplified: ['The cell on the map is an animal cell in general, not one of this worm'],
  },
  {
    id: 'blue-in-green-out',
    topic: 'fluorescence',
    idea: 'Fluorescent dyes absorb short wavelengths and emit longer ones',
    kind: 'data',
    title: 'Fluorescence excitation and emission',
    caption:
      'A glowing molecule takes in light and gives back light of a longer wavelength. The shift lets a microscope block the lamp and see only the glow.',
    place: 'green-fluorescent-protein',
    notes: [{ text: 'Glowing center', at: [1.7, 0.5, -1.1], d: [190, -110] }],
    board: {
      form: 'spans',
      title: 'Light taken in and light given back, by wavelength',
      key: [
        ['Takes in', 'blue'],
        ['Gives back', 'brick'],
      ],
      scale: [340, 640],
      ticks: [350, 400, 450, 500, 550, 600],
      unit: 'nm',
      rows: [
        { name: 'DAPI on DNA', from: 358, to: 461 },
        { name: 'Green protein (EGFP)', from: 488, to: 507 },
        { name: 'Fluorescein (FITC)', from: 494, to: 518 },
        { name: 'Red protein (mCherry)', from: 587, to: 610 },
      ],
      foot: 'Each dot is where that dye works best. Colors mark in and out, not the color of the light.',
    },
    claims: [
      {
        id: 'dye-dapi',
        text: 'DAPI on DNA takes in ultraviolet light at 358 nm and gives back blue light at 461 nm.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1007/s00412-017-0654-5', locator: 'Abstract' }],
      },
      {
        id: 'dye-egfp',
        text: 'The green protein EGFP takes in most at 488 nm and gives back most at 507 nm.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1042/BJ20031900', locator: 'Abstract: maxima at 488 and 507 nm' }],
        look: { mark: [1.7, 0.5, -1.1] },
      },
      {
        id: 'dye-others',
        text: 'Fluorescein shifts light from 494 to 518 nm.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1023/B:JOFL.0000016292.00622.25', locator: 'Abstract' }],
      },
      {
        id: 'dye-mcherry',
        text: 'The red protein mCherry shifts light from 587 to 610 nm.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1016/j.bbrc.2007.12.101', locator: 'Abstract: 587/610 nm' }],
      },
    ],
    simplified: [
      'Each dye takes in and gives back a range of wavelengths. Only the peaks are shown',
      'The protein on the map is a close relative of EGFP',
    ],
  },
  {
    id: 'three-drugs-at-once',
    topic: 'hiv-and-its-drugs',
    idea: 'Combining drugs slows resistance',
    kind: 'data',
    title: 'Combination antiretroviral therapy',
    caption:
      'HIV changes fast and can escape a single drug. Escaping three at the same time is much harder, so the virus stays down for longer.',
    place: 'hiv-protease',
    notes: [{ text: 'Indinavir', sub: 'one of the three drugs', at: [-0.4, 5.3, -0.1], d: [150, -150] }],
    board: {
      form: 'bars',
      title: 'Patients with very little virus left after 24 weeks',
      full: 100,
      rows: [
        { name: 'All three drugs', value: 90, show: '28 of 31' },
        { name: 'Indinavir alone', value: 43, show: '12 of 28' },
        { name: 'The two other drugs', value: 0, show: '0 of 30' },
      ],
      foot: 'The two others are zidovudine and lamivudine. Very little: under 500 copies in a milliliter of blood.',
    },
    claims: [
      {
        id: 'hiv-three-drugs',
        text: 'After 24 weeks, 90% of patients on three drugs had very little virus left, against 43% on indinavir alone.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1056/NEJM199709113371102', locator: 'Abstract, results' }],
      },
      {
        id: 'hiv-same-time',
        text: 'Timing matters. After 100 weeks it held in 78% of those who began all three at once, and in 30 to 45% of those who added drugs later.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1001/jama.280.1.35', locator: 'Abstract, results' }],
      },
      {
        id: 'hiv-one-drug',
        text: 'After six months or more on zidovudine alone, most virus samples had become less sensitive to it.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1126/science.2467383', locator: 'Abstract' }],
      },
    ],
    simplified: [
      'The chart shows how well the virus was held down, not resistance itself',
      'All patients had taken zidovudine before, so that drug was already weaker for them',
    ],
  },
]
