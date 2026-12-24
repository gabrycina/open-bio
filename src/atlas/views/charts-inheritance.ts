// Ideas about inheritance, with the counts of the people who found them.
import type { View } from '../types'

const MENDEL = '10.1534/genetics.116.195198',
  MORGAN = '10.1126/science.32.812.120',
  STURTEVANT = '10.1002/jez.1400140104'

export const chartsInheritance: View[] = [
  {
    id: 'pairs-that-separate',
    topic: 'mendel-and-inheritance',
    idea: 'Mendel found that traits come from paired factors that separate',
    kind: 'data',
    title: 'Law of segregation',
    caption:
      'A pea has two copies of each factor and passes on one. So a plant can carry a trait it does not show. Mendel found them by growing one more generation.',
    place: 'chromatin',
    board: {
      form: 'split',
      title: 'Plants that all looked alike, sorted by their offspring',
      key: [
        ['Hid the other trait', 'brick'],
        ['Did not', 'blue'],
      ],
      mark: { at: 2 / 3, text: 'What two separating copies predict: 2 to 1' },
      rows: [
        { name: 'Round seeds', parts: [372, 193] },
        { name: 'Yellow seeds', parts: [353, 166] },
        { name: 'Gray-brown seed coats', parts: [64, 36] },
        { name: 'Smooth pods', parts: [71, 29] },
        { name: 'Green pods', parts: [60, 40] },
        { name: 'Flowers along the stem', parts: [67, 33] },
        { name: 'Long stems', parts: [72, 28] },
      ],
    },
    claims: [
      {
        id: 'mendel-hidden',
        text: 'Of 565 plants grown from round seeds, 372 had wrinkled seeds among their offspring and 193 had only round ones.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: MENDEL, locator: 'The Second Generation of the Hybrids, first experiment' },
        ],
      },
      {
        id: 'mendel-two-to-one',
        text: 'Over all seven traits, about two plants in three carried the hidden trait.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: MENDEL, locator: 'The Second Generation of the Hybrids, all seven experiments' },
        ],
      },
    ],
    simplified: [
      'The map shows DNA of a human cell. Mendel worked with peas, and did not know about DNA',
      'Green pods were counted twice. The chart shows the first count, the second gave 65 to 35',
    ],
  },
  {
    id: 'three-to-one',
    topic: 'mendel-and-inheritance',
    idea: 'Dominant alleles hide recessive ones in the 3 to 1 ratio',
    kind: 'data',
    title: 'Dominance and the 3 to 1 ratio',
    caption:
      'One copy of the stronger form is enough to show it. So three in four offspring look like one grandparent, and one in four like the other.',
    place: 'nucleus',
    board: {
      form: 'split',
      title: 'What Mendel counted in the second generation',
      key: [
        ['Dominant form', 'blue'],
        ['Recessive form', 'brick'],
      ],
      mark: { at: 0.75, text: 'Exactly 3 to 1' },
      rows: [
        { name: 'Round or wrinkled seeds', parts: [5474, 1850] },
        { name: 'Yellow or green seeds', parts: [6022, 2001] },
        { name: 'Colored or white flowers', parts: [705, 224] },
        { name: 'Smooth or pinched pods', parts: [882, 299] },
        { name: 'Green or yellow pods', parts: [428, 152] },
        { name: 'Flowers along the stem or on top', parts: [651, 207] },
        { name: 'Long or short stems', parts: [787, 277] },
      ],
    },
    claims: [
      {
        id: 'mendel-seeds',
        text: 'Of 7,324 seeds, 5,474 were round and 1,850 were wrinkled: 2.96 to 1.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: MENDEL, locator: 'The First Generation from the Hybrids, first experiment' },
        ],
      },
      {
        id: 'mendel-average',
        text: 'Over all seven traits the average was 2.98 to 1.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: MENDEL,
            locator: 'The First Generation from the Hybrids, summary of all experiments',
          },
        ],
      },
    ],
    simplified: ['The map shows the nucleus of a human cell. Mendel worked with peas'],
  },
  {
    id: 'two-traits-at-once',
    topic: 'mendel-and-inheritance',
    idea: 'Independent assortment: probabilities of separate traits multiply',
    kind: 'data',
    title: 'Law of independent assortment',
    caption:
      'Three in four seeds are round. Three in four are yellow. If the two do not affect each other, 9 in 16 are both. Mendel counted, and it fits.',
    place: 'nucleus',
    board: {
      form: 'bars',
      title: 'Mendel’s 556 seeds from plants with both traits mixed',
      expected: 'Expected if chances multiply: 9, 3, 3 and 1 of every 16',
      rows: [
        { name: 'Round and yellow', value: 315, expect: 312.75 },
        { name: 'Round and green', value: 108, expect: 104.25 },
        { name: 'Wrinkled and yellow', value: 101, expect: 104.25 },
        { name: 'Wrinkled and green', value: 32, expect: 34.75 },
      ],
    },
    claims: [
      {
        id: 'mendel-two-traits',
        text: 'Fifteen plants gave 556 seeds: 315 round yellow, 108 round green, 101 wrinkled yellow and 32 wrinkled green.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: MENDEL,
            locator: 'First experiment with two characters: 556 seeds from 15 plants',
          },
        ],
      },
      {
        id: 'mendel-multiply',
        text: 'Multiplying the chances predicts 313, 104, 104 and 35. No count is off by more than 4.',
        basis: 'modelled',
        sources: [
          { type: 'doi', id: MENDEL, locator: 'The same counts, against 9, 3, 3 and 1 sixteenths of 556' },
        ],
      },
    ],
    simplified: [
      'It works because these two genes are not close neighbors. Genes that are travel together',
      'The map shows the nucleus of a human cell. Mendel worked with peas',
    ],
  },
  {
    id: 'white-eyes-follow-the-x',
    topic: 'mendel-and-inheritance',
    idea: 'Sex-linked traits such as white eyes follow the X chromosome',
    kind: 'data',
    title: 'X-linked inheritance',
    caption:
      'In one family of flies, every grandchild with white eyes was male. A male has a single X chromosome, so nothing hides the trait on it.',
    place: 'nucleus',
    board: {
      form: 'bars',
      title: 'Grandchildren of one white-eyed male fly',
      key: [
        ['Red eyes', 'brick'],
        ['White eyes', 'stone'],
      ],
      rows: [
        { name: 'Females', value: 2459, of: 0, group: 'Red eyes' },
        { name: 'Males', value: 1011, of: 0 },
        { name: 'Females', value: 0, of: 1, group: 'White eyes' },
        { name: 'Males', value: 782, of: 1 },
      ],
    },
    claims: [
      {
        id: 'morgan-grandchildren',
        text: 'Morgan counted 2,459 red-eyed females, 1,011 red-eyed males, 782 white-eyed males, and no white-eyed female.',
        basis: 'measured',
        sources: [{ type: 'doi', id: MORGAN, locator: 'Page 120: offspring of the F1 hybrids' }],
      },
      {
        id: 'morgan-females',
        text: 'Females can have white eyes too, if both parents pass the trait on. A second cross gave 88 of them.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: MORGAN, locator: 'Page 120: the white-eyed male crossed with his daughters' },
        ],
      },
    ],
    simplified: ['The map shows the nucleus of a human cell. Morgan worked with fruit flies'],
  },
  {
    id: 'neighbors-travel-together',
    topic: 'linkage-and-gene-maps',
    idea: 'Genes close together on a chromosome are inherited together',
    kind: 'data',
    title: 'Genetic linkage',
    caption:
      'Before a chromosome is passed on, the two copies swap pieces. Two genes that sit close are rarely split. Two that sit far apart often are.',
    place: 'chromatin',
    board: {
      form: 'bars',
      title: 'How often two traits of a fly were split up',
      rows: [
        { name: 'Yellow body and white eyes', value: 1.0, show: '1.0%' },
        { name: 'Vermilion eyes and miniature wings', value: 3.0, show: '3.0%' },
        { name: 'Vermilion eyes and rudimentary wings', value: 26.9, show: '26.9%' },
        { name: 'White eyes and vermilion eyes', value: 29.7, show: '29.7%' },
        { name: 'White eyes and miniature wings', value: 33.7, show: '33.7%' },
      ],
      foot: 'Counts brought together by Alfred Sturtevant, 1913.',
    },
    claims: [
      {
        id: 'linkage-close',
        text: 'Yellow body and white eyes were split in only 214 of 21,736 flies.',
        basis: 'measured',
        sources: [{ type: 'doi', id: STURTEVANT, locator: 'Table 2, row B(C, O): 1.0 percent' }],
      },
      {
        id: 'linkage-far',
        text: 'White eyes and miniature wings were split in 2,062 of 6,116 flies.',
        basis: 'measured',
        sources: [{ type: 'doi', id: STURTEVANT, locator: 'Table 2, row (C, O) R: 33.7 percent' }],
      },
    ],
    simplified: [
      'The map shows DNA of a human cell. These counts are from fruit flies',
      'Eye color was scored as white or as eosin, a pale color. Both sit at the same point',
    ],
  },
  {
    id: 'the-first-gene-map',
    topic: 'linkage-and-gene-maps',
    idea: 'Recombination frequency measures map distance in centimorgans',
    kind: 'data',
    title: 'Recombination frequency and gene mapping',
    caption:
      'If far apart means split more often, then counting splits measures distance. One split in 100 is one centimorgan. In 1913 this gave the first gene map.',
    place: 'chromatin',
    board: {
      form: 'ladder',
      as: 'map',
      title: 'Genes on the X chromosome of a fly, in centimorgans',
      scale: [0, 57.6],
      rows: [
        { at: 0, show: '0.0', name: 'yellow body' },
        { at: 1, show: '1.0', name: 'white eyes' },
        { at: 30.7, show: '30.7', name: 'vermilion eyes' },
        { at: 33.7, show: '33.7', name: 'miniature wings' },
        { at: 57.6, show: '57.6', name: 'rudimentary wings' },
      ],
      foot: 'Distances as Alfred Sturtevant drew them in 1913. The unit got its name later.',
    },
    claims: [
      {
        id: 'map-distances',
        text: 'Adding up the short steps puts these genes at 0, 1.0, 30.7, 33.7 and 57.6 on one line.',
        basis: 'measured',
        sources: [{ type: 'doi', id: STURTEVANT, locator: 'Diagram 1' }],
      },
      {
        id: 'map-far-genes',
        text: 'Over long distances counting falls short: the two ends were split in 37.6%, not 57.6%. Two swaps undo each other.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: STURTEVANT, locator: 'Table 3, row BM, and the text on double crossing over' },
        ],
      },
    ],
    simplified: [
      'The map shows DNA of a human cell. The chart is a chromosome of a fruit fly',
      'Distance here means how often genes are split, not a length in meters',
    ],
  },
]
