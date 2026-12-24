// Ideas about molecules that rest on numbers. Each has a chart, given here as plain data.
import type { Chart, View } from '../types'

/** Entries in the Protein Data Bank first released by the end of each year, from 1976 on. */
const ENTRIES = [
  13, 36, 42, 53, 69, 85, 117, 153, 175, 195, 213, 238, 291, 365, 507, 694, 886, 1582, 2871, 3812, 4984, 6548,
  8603, 10959, 13583, 16393, 19387, 23530, 28679, 34013, 40418, 47552, 54454, 61742, 69484, 77408, 86158,
  95496, 105047, 114289, 125092, 136153, 147322, 158801, 172801, 185385, 199669, 214167, 229620, 247217,
  265176,
]
/** A smooth path over a barrier, from 0 down to -30. Only the height of the top is measured. */
const hill = (top: number) =>
  Array.from({ length: 81 }, (_, i): [number, number] => {
    const x = i / 80,
      ease = (from: number, to: number) => {
        const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
        return t * t * (3 - 2 * t)
      }
    return [x, top * ease(0.16, 0.5) - (top + 30) * ease(0.5, 0.84)]
  })

const structures: Chart = {
  form: 'lines',
  title: 'Structures in the Protein Data Bank',
  says: 'A curve that rises ever faster: 13 structures by 1976, 13,583 by 2000, 69,484 by 2010 and 265,176 in December 2026.',
  across: [1976, 2026],
  up: [0, 300000],
  ticks: {
    across: [
      [1980, '1980'],
      [1990, '1990'],
      [2000, '2000'],
      [2010, '2010'],
      [2020, '2020'],
    ],
    up: [
      [0, '0'],
      [100000, '100K'],
      [200000, '200K'],
      [300000, '300K'],
    ],
  },
  lines: [{ points: ENTRIES.map((n, i) => [1976 + i, n]) }],
  labels: [
    { at: [2000, 13583], text: '13,583', d: [-4, -14], dot: true },
    { at: [2010, 69484], text: '69,484', d: [-28, -10], dot: true },
    { at: [2026, 265176], text: '265,176', d: [-40, 0], dot: true },
  ],
  foot: 'Counted with the search service of the data bank on 23 December 2026, by year of first release.',
}

export const chartsMolecules: View[] = [
  {
    id: 'shapes-anyone-can-use',
    topic: 'amino-acids-peptides-and-proteins',
    idea: 'Solved structures are shared in the Protein Data Bank',
    kind: 'data',
    title: 'The Protein Data Bank',
    caption:
      'When scientists work out the shape of a molecule, they put it in one public library. This hemoglobin comes from there, and so do most molecules on this map.',
    place: 'hemoglobin',
    board: structures,
    claims: [
      {
        id: 'pdb-start',
        text: 'The library opened in 1971 with seven protein structures. By 2024 it held more than 210,000.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1107/S2052252524002604', locator: 'Abstract, first and second sentence' },
        ],
      },
      {
        id: 'pdb-this-one',
        text: 'The hemoglobin shown here is entry 1GZX.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1GZX', locator: 'Title and coordinates of the entry' }],
      },
    ],
    simplified: ['The curve counts entries, and many proteins have more than one'],
  },
  {
    id: 'a-lower-hill',
    topic: 'enzymes-and-hemoglobin',
    idea: 'Enzymes lower the activation barrier but leave the equilibrium alone',
    kind: 'data',
    title: 'Activation energy and enzyme catalysis',
    caption:
      'Every reaction has a hill to climb. An enzyme makes the hill lower, so the reaction runs sooner. Where it starts and where it ends stay the same.',
    place: 'lysozyme',
    notes: [
      { text: 'Enzyme', sub: 'lysozyme', at: [-12, -4, 4], d: [-150, 60] },
      { text: 'Sugar chain', sub: 'in the groove that cuts it', at: [0, 0, 13.6], d: [60, 300] },
    ],
    board: {
      form: 'lines',
      title: 'Energy on the way from start to end, for one very slow reaction',
      says: 'Two paths with the same start and the same end. Alone the hill is 162 kilojoules per mole high. With the enzyme it is 65.',
      across: [0, 1],
      up: [-38, 186],
      key: [
        ['Alone', 'brick'],
        ['With its enzyme', 'blue'],
      ],
      lines: [
        { points: hill(162), of: 0 },
        { points: hill(65), of: 1 },
      ],
      labels: [
        { at: [0.5, 162], text: '162 kJ per mole', d: [0, -9] },
        { at: [0.5, 65], text: '65 kJ per mole', d: [0, -9] },
        { at: [0.06, 0], text: 'Start', d: [0, -9] },
        { at: [0.94, -30], text: 'End', d: [0, -9] },
      ],
      foot: 'The enzyme is orotidine phosphate decarboxylase, which helps make the letters of RNA. Heights worked out from its rates.',
    },
    claims: [
      {
        id: 'enzyme-half-time',
        text: 'Without its enzyme, half of this reaction would take 78 million years. The enzyme makes it 100,000,000,000,000,000 times faster.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.7809611',
            locator: 'Abstract: half-time of 78 million years; rate enhanced by a factor of 10 to the 17th',
          },
        ],
      },
      {
        id: 'enzyme-barrier',
        text: 'Those rates mean the enzyme takes about 97 of 162 kilojoules per mole off the hill.',
        basis: 'modelled',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.7809611',
            locator: 'Abstract: the two rates, turned into heights with the Eyring equation at 25 °C',
          },
        ],
      },
      {
        id: 'enzyme-equilibrium',
        text: 'More enzyme does not move the end point. It was tested with another enzyme, a lipase.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1007/s00449-005-0006-3',
            locator:
              'Abstract: "Initial enzyme concentration does not affect the equilibrium of the reaction"',
          },
        ],
      },
    ],
    simplified: [
      'The curves are a sketch: only the heights of the two hills come from measurements',
      'How far the end lies below the start is not to scale',
      'The enzyme on the map is lysozyme, not the one in the chart',
    ],
  },
  {
    id: 'heat-and-disorder',
    topic: 'enzymes-and-hemoglobin',
    idea: 'Free energy decides whether a reaction can run; enthalpy and entropy both count',
    kind: 'data',
    title: 'Free energy, enthalpy and entropy',
    caption:
      'A drug stays in a protein if the sum of two pushes favors it: heat given off, and disorder gained. That sum is the free energy.',
    place: 'hiv-protease',
    notes: [
      { text: 'Drug', sub: 'indinavir', at: [-0.4, 5.3, -0.1], d: [150, -150] },
      { text: 'HIV protease', at: [-21.7, 2.1, -0.3], d: [-60, 130] },
    ],
    board: {
      form: 'bars',
      title: 'What holds the drug KNI-764 in HIV protease, in kcal per mole',
      rows: [
        { name: 'Heat given off (enthalpy)', value: 7.6 },
        { name: 'Disorder gained (entropy)', value: 6.7 },
        { name: 'Both together (free energy)', value: 14.3 },
      ],
      foot: 'Heat was measured. The sum was worked out from how tightly the drug binds, and disorder is the rest.',
    },
    claims: [
      {
        id: 'binding-both',
        text: 'The drug KNI-764 binds this protein very tightly, and both heat and disorder help.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1006/abbi.2001.2333',
            locator:
              'Abstract: 3.1 x 10^10 per molar, enthalpy of -7.6 kcal/mol, both contributions favorable',
          },
        ],
      },
      {
        id: 'binding-indinavir',
        text: 'For indinavir, the drug in the picture, heat works against it. It binds because disorder wins.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1021/bi001013s',
            locator:
              'Abstract: enthalpy unfavorable for all but ritonavir, entropy is the main driving force',
          },
        ],
        look: { height: 26, at: [0, 5, 0], mark: [-0.4, 5.3, -0.1] },
      },
    ],
    simplified: [
      'The sum was worked out for 25 °C',
      'The drug on the map is indinavir, the one in the chart is KNI-764',
    ],
  },
  {
    id: 'a-shield-against-malaria',
    topic: 'enzymes-and-hemoglobin',
    idea: 'Sickle trait persists where malaria is common',
    kind: 'data',
    title: 'Sickle cell trait and malaria protection',
    caption:
      'Two copies of the sickle gene cause disease. One copy protects against malaria, which is why the gene stays common where malaria is.',
    place: 'sickle-hemoglobin',
    notes: [{ text: 'The one change', sub: 'it makes hemoglobin stick', at: [-0.4, 4.9, -2], d: [0, -235] }],
    board: {
      form: 'bars',
      title: 'How much less often children with one copy had malaria',
      full: 100,
      rows: [
        { name: 'Mild malaria', value: 50, show: '50%' },
        { name: 'Malaria that needs a hospital', value: 75, show: '75%' },
        { name: 'Severe malaria', value: 90, show: 'almost 90%' },
      ],
      foot: 'Two groups of children on the coast of Kenya.',
    },
    claims: [
      {
        id: 'sickle-shield',
        text: 'One copy cut mild malaria by 50%, hospital stays for malaria by 75%, and severe malaria by almost 90%.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1086/430744', locator: 'Abstract, results' }],
      },
      {
        id: 'sickle-only-malaria',
        text: 'It made no clear difference to any other childhood disease in the study.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1086/430744', locator: 'Abstract: "remarkably specific"' }],
      },
      {
        id: 'sickle-map',
        text: 'Where malaria used to be common, the gene tends to be common too. The link is strong in Africa, and still open in Asia and the Americas.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/ncomms1104', locator: 'Abstract, last sentence' }],
      },
    ],
    simplified: ['The chart leaves out how uncertain each number is'],
  },
]
