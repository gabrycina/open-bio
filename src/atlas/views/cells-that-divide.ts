import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  number = (id: string, locator: string): Source => ({ type: 'bionumbers', id, locator })
const RED = '#a03a62',
  BLUE = '#2b56a0',
  GREEN = '#1f6f60'

export const cellsThatDivide: View[] = [
  {
    id: 'one-cell-becomes-two',
    topic: 'cell-division',
    idea: 'Mitosis separates sister chromatids into identical daughters',
    kind: 'process',
    title: 'One cell becomes two',
    caption:
      'The DNA is already copied: each chromosome is two equal threads, held together. The threads part, and each new cell gets a full set.',
    place: 'mitosis',
    story: { seconds: 14 },
    notes: [
      {
        text: 'Nucleus',
        sub: 'its wall is about to fall apart',
        at: [2.4, 3.7, 0],
        d: [190, -110],
        when: [-1, 0.14],
      },
      {
        text: 'One chromosome',
        sub: 'two equal copies',
        at: [1, 6.6, 0.4],
        d: [230, -60],
        tone: RED,
        when: [0.38, 0.5],
      },
      {
        text: 'Threads',
        sub: 'pull from both sides',
        at: [-4.2, 2.4, 0],
        d: [-190, -150],
        tone: GREEN,
        when: [0.38, 0.62],
      },
      {
        text: 'Two new cells',
        sub: 'the same chromosomes in both',
        at: [3.4, 5.2, 0],
        d: [60, -90],
        when: [0.94, 2],
      },
    ],
    claims: [
      {
        id: 'mitosis-cohesin',
        text: 'A protein called cohesin holds the two copies together. An enzyme cuts it, and the copies move apart.',
        basis: 'measured',
        sources: [
          doi(
            '10.3390/ijms24054604',
            'Abstract: cohesin holds sister chromatids together until separase cuts it',
          ),
          doi('10.1038/21831', 'Abstract, on the protein Scc1 in yeast'),
        ],
        look: { story: 0.56, mark: [0, 0, 0] },
      },
      {
        id: 'mitosis-nucleus',
        text: 'In animals the nucleus breaks down when a cell divides. A new one forms around each set of chromosomes.',
        basis: 'measured',
        sources: [doi('10.7554/eLife.104233', 'Abstract, sentences 1 and 2')],
        look: { story: 0.2, mark: [0, 4.4, 0] },
      },
      {
        id: 'mitosis-minutes',
        text: 'In a common human lab cell, HeLa, this takes about 50 minutes.',
        basis: 'measured',
        sources: [number('109226', 'Mean duration of M phase in HeLa cells')],
      },
    ],
    simplified: [
      'Only 4 chromosomes are drawn. A human cell has 46',
      'Drawn by hand. The width of the cell follows the measured volume of HeLa cells. The sizes inside are estimates',
      'Everything else in the cell is left out',
    ],
  },
  {
    id: 'lined-up-in-the-middle',
    topic: 'cell-division',
    idea: 'Chromosomes line up at the metaphase plate',
    kind: 'place',
    title: 'Lined up in the middle',
    caption:
      'Before anything parts, all chromosomes stand in one plane, halfway between two poles. Each is held from both sides, like a rope in a tug of war.',
    place: 'mitosis',
    shot: { height: 21.5, wide: 1.2, yaw: 0.42, pitch: 0.16 },
    notes: [
      {
        text: 'The middle plane',
        sub: 'all chromosomes wait here',
        at: [0.6, 7.2, 0.4],
        d: [190, -70],
        tone: RED,
      },
      { text: 'Pole', sub: 'the threads start here', at: [-7, 0, 0], d: [-190, -120], tone: GREEN },
      { text: 'Held from both sides', at: [0.6, -2.0, 0.6], d: [290, 200], tone: BLUE },
    ],
    claims: [
      {
        id: 'plate-needed',
        text: 'All chromosomes must be held by threads and lined up in the middle for the split to go right.',
        basis: 'measured',
        sources: [doi('10.1016/j.semcdb.2021.06.004', 'Abstract, first sentence')],
        look: { mark: [0, 7.2, 0.4] },
      },
      {
        id: 'plate-tension',
        text: 'The threads pull so hard that the two copies would part at once if nothing held them together.',
        basis: 'measured',
        sources: [doi('10.1038/21831', 'Abstract: forces that would immediately split sister chromatids')],
        look: { height: 9, at: [0, -2, 0], mark: [0.4, -2, 0.6] },
      },
      {
        id: 'plate-checks',
        text: 'Threads often grab the wrong side at first. The cell notices most of these errors and corrects them before the split.',
        basis: 'measured',
        sources: [doi('10.1016/j.semcdb.2021.06.004', 'Abstract: error correction mechanisms')],
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'Only 4 chromosomes are drawn. A human cell has 46, and they fill the plane like a plate',
      'Real threads are thinner and far more numerous',
      'Drawn by hand. The sizes of the chromosomes are estimates',
    ],
  },
  {
    id: 'two-divisions-one-set',
    topic: 'cell-division',
    idea: 'Meiosis separates homologs first, then sisters',
    kind: 'process',
    title: 'Two divisions, one set',
    caption:
      'First, the matching chromosomes from mother and father part. Then the two copies of each part. Four cells form, each with half the chromosomes.',
    place: 'meiosis',
    story: { seconds: 17 },
    notes: [
      { text: 'From the mother', at: [-1.4, 5, 0], d: [-190, -90], tone: RED, when: [0.31, 0.42] },
      { text: 'From the father', at: [1.4, 5, 0], d: [190, -90], tone: BLUE, when: [0.31, 0.42] },
      { text: 'First, pairs part', at: [0, 0, 0], d: [30, -260], when: [0.45, 0.55] },
      { text: 'Then, copies part', at: [6.85, 0, 0], d: [230, -20], when: [0.79, 0.9] },
      { text: 'Four cells', sub: 'no two are the same', at: [9.4, 8.2, 0], d: [60, -50], when: [0.97, 2] },
    ],
    claims: [
      {
        id: 'meiosis-order',
        text: 'In the first division the matching chromosomes part. In the second, the two copies of each part.',
        basis: 'measured',
        sources: [doi('10.1159/000528141', 'Abstract, sentences 2 and 3')],
        look: { story: 0.49, mark: [-5, 0, 0] },
      },
      {
        id: 'meiosis-four',
        text: 'When sperm are made, one cell gives four cells with half the chromosomes.',
        basis: 'measured',
        sources: [doi('10.1017/S1751731118000435', 'Abstract: "yield four haploid round spermatids"')],
        look: { story: 1, mark: [5.3, 5.3, 0] },
      },
      {
        id: 'meiosis-swaps',
        text: 'Before they part, the pairs trade pieces, at about 51 places in a cell that makes human sperm.',
        basis: 'measured',
        sources: [doi('10.1038/sj.ejhg.5200200', 'Abstract: a mean of 50.9 sites, not counting X and Y')],
        look: { height: 12, story: 0.26, mark: [0, 3, 0] },
      },
    ],
    simplified: [
      'Only 3 of the 23 pairs are drawn',
      'Four equal cells form when sperm are made. When an egg is made, the split is uneven, which is not shown',
      'Drawn by hand. The sizes of the cells and the chromosomes are estimates',
    ],
  },
  {
    id: 'two-sets-and-one-set',
    topic: 'cell-division',
    idea: 'Diploid cells hold two homologs; gametes hold one',
    kind: 'comparison',
    title: 'Two sets and one set',
    caption:
      'A body cell has 46 chromosomes in 23 pairs: one of each from the mother, one from the father. An egg or a sperm has 23, one of each.',
    place: 'chromosome-sets',
    notes: [
      { text: 'Body cell', sub: '23 pairs, 46 in all', at: [-15.5, 7.6, 0], d: [-60, -80] },
      { text: 'Egg or sperm', sub: '23, one of each', at: [16.8, 6, 0], d: [40, -90] },
      { text: 'Each is a mix of both parents', at: [10.2, -5.7, 0.4], d: [30, 170], tone: RED },
    ],
    claims: [
      {
        id: 'sets-counts',
        text: 'Every normal human sperm that was checked had 23 chromosomes. A body cell has 46.',
        basis: 'measured',
        sources: [doi('10.1007/s10815-018-1340-0', 'Abstract: a normal haploid 23-chromosome profile')],
        look: { height: 21, at: [11.4, 0, 0], mark: [11.4, 0, 0.5] },
      },
      {
        id: 'sets-mixed',
        text: 'The chromosomes of a sperm are patchworks. The pairs traded pieces before they parted, at about 51 places in each cell.',
        basis: 'measured',
        sources: [doi('10.1038/sj.ejhg.5200200', 'Abstract: a mean of 50.9 sites of crossing over')],
        look: { height: 8, at: [11.4, 5, 0], mark: [10.2, 5, 0.5] },
      },
    ],
    simplified: [
      'In a living cell they are not sorted. Here they stand in rows, from large to small',
      'The body cell is from a woman, with two X chromosomes. A man has one X and one Y',
      'The two cells are only outlines, not to scale. The sizes of the chromosomes are estimates, and where the patches lie is made up',
    ],
  },
  {
    id: 'chromosomes-trade-ends',
    topic: 'linkage-and-gene-maps',
    idea: 'Homologs swap segments by crossing over',
    kind: 'process',
    title: 'Chromosomes trade ends',
    caption:
      'Matching chromosomes from mother and father lie side by side. Two of the threads break at the same spot and swap ends. New mixes of genes are the result.',
    place: 'crossing-over',
    story: { seconds: 10 },
    notes: [
      {
        text: 'From the mother',
        sub: 'already copied',
        at: [-3.6, 3.4, 0.4],
        d: [-10, -90],
        tone: RED,
        when: [-1, 0.22],
      },
      {
        text: 'From the father',
        sub: 'already copied',
        at: [3.6, 3.4, 0.4],
        d: [10, -90],
        tone: BLUE,
        when: [-1, 0.22],
      },
      { text: 'Both break here', at: [0.45, 1.5, 0.3], d: [260, 40], when: [0.34, 0.62] },

      { text: 'Two new mixes', at: [-1.75, 2.9, 0.4], d: [70, -120], when: [0.9, 2] },
    ],
    claims: [
      {
        id: 'crossing-both-ways',
        text: 'The swap goes both ways: what one chromosome gives, the other gives back.',
        basis: 'measured',
        sources: [doi('10.1105/tpc.112.102483', 'Abstract: "reciprocal exchange", studied in barley')],
        look: { story: 0.54, mark: [0, 2.9, 0.4] },
      },
      {
        id: 'crossing-breaks',
        text: 'It begins with a cut through both strands of the DNA.',
        basis: 'measured',
        sources: [
          doi('10.1016/S0092-8674(00)81876-0', 'Abstract: double-strand breaks start recombination in yeast'),
        ],
        look: { height: 5, at: [0, 1.6, 0], story: 0.38, mark: [0.45, 1.5, 0.3] },
      },
      {
        id: 'crossing-counts',
        text: 'A human egg cell in the making has about 70 such places, spread over its 23 pairs.',
        basis: 'measured',
        sources: [doi('10.1086/340734', 'Abstract: a mean of 70.3 sites, from 48 to 102')],
      },
    ],
    simplified: [
      'The cutting and mending of the DNA is a long repair process. Only its result is shown',
      'Real chromosomes are longer and looser at this moment',
      'Drawn by hand at an estimated size, with one swap. A long chromosome often has several',
    ],
  },
  {
    id: 'four-steps-around-the-clock',
    topic: 'the-cell-cycle',
    idea: 'The cycle runs G1, S, G2, M in order',
    kind: 'process',
    title: 'Four steps, always in this order',
    caption:
      'G1: the cell grows. S: it copies its DNA. G2: it gets ready. M: it divides. Then both new cells start again at G1.',
    place: 'cell-cycle',
    story: { seconds: 18 },
    notes: [
      { text: 'G1', sub: 'grows, 7 hours', at: [12.6, 5.2, 0], d: [70, -40], tone: '#2c7396' },
      { text: 'S', sub: 'copies its DNA, 9 hours', at: [-4.9, -11.6, 0], d: [70, -60], tone: '#8a6508' },
      { text: 'G2', sub: 'gets ready, 3 hours', at: [-11.4, 7.2, 0], d: [-60, -50], tone: '#2f6a45' },
      { text: 'M', sub: 'divides, 50 minutes', at: [-1.75, 13.4, 0], d: [-130, -30], tone: '#a33c3a' },
    ],
    claims: [
      {
        id: 'cycle-hours',
        text: 'A HeLa cell, a common human lab cell, spends about 400, 530, 190 and 50 minutes in G1, S, G2 and M.',
        basis: 'measured',
        sources: [
          number('108483', 'G1, read from a figure'),
          number('108485', 'S, read from a figure'),
          number('109225', 'G2, read from a figure'),
          number('109226', 'M, read from a figure'),
        ],
        look: { story: 1, mark: [0, 13, 0] },
      },
      {
        id: 'cycle-copy-once',
        text: 'S is the step in which the DNA is copied. All of it must be copied exactly once.',
        basis: 'measured',
        sources: [doi('10.1038/sj.onc.1208616', 'Abstract, sentences 1 and 2')],
        look: { height: 12, story: 0.4, mark: [0, 0, 2.8] },
      },
    ],
    simplified: [
      'The arcs follow real hours, but the story does not: M is slowed down so that it can be seen',
      'HeLa cells are cancer cells and divide often. Many cells of the body rest for months or years',
      'Drawn by hand, with only two chromosomes. The sizes of the cell and its nucleus are estimates',
    ],
  },
  {
    id: 'two-meters-in-a-nucleus',
    topic: 'dna-replication',
    idea: 'Meters of DNA fit in a nucleus by wrapping on proteins',
    kind: 'zoom',
    title: 'Two meters in a nucleus',
    caption:
      'Each nucleus holds over two meters of DNA. It fits because the thread winds around protein spools, and the row of spools folds up.',
    place: 'dna-on-spools',
    notes: [
      { text: 'Bare DNA', sub: 'this piece is 218 nm long', at: [-62, 40, 0], d: [20, 70], tone: BLUE },
      { text: 'The same piece on spools', sub: '90 nm', at: [45, 4, 0], d: [90, -30], tone: BLUE },
      { text: 'Spool', sub: 'made of eight proteins', at: [-25, 3, 3], d: [-170, 60], tone: '#8a6508' },
      { text: 'And folded up', at: [9, -30, 2], d: [170, 20], tone: BLUE },
    ],
    claims: [
      {
        id: 'packing-two-meters',
        text: 'More than two meters of DNA are packed into each nucleus of the human body.',
        basis: 'measured',
        sources: [doi('10.1038/nrg2270', 'Abstract, sentences 1 and 2')],
      },
      {
        id: 'packing-ten-microns',
        text: 'The nucleus is only about 10 µm wide, 200,000 times less.',
        basis: 'measured',
        sources: [doi('10.1016/j.csbj.2022.06.063', 'Abstract, first sentence')],
        look: { place: 'nucleus' },
      },
      {
        id: 'packing-147',
        text: 'Each spool carries 147 pairs of letters. Stretched out, that is about 50 nm of DNA.',
        basis: 'modelled',
        sources: [
          doi('10.1016/S0022-2836(02)00386-8', 'Abstract: 147 base pairs. The length is 147 times 0.34 nm'),
        ],
        look: { height: 34, at: [-25, 3, 0], mark: [-25, 3, 4] },
      },
    ],
    simplified: [
      'Spools and DNA are drawn by hand at their true size. The measured shape is at the place "Nucleosome"',
      'The gaps between spools vary in life. Here each is 50 letters long',
      'How the row of spools folds up is not regular, and not fully known',
    ],
  },
]
