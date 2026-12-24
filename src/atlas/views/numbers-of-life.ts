// Ideas that rest on a count or a measurement: each has a chart, most have a place of their own.
import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  pdb = (id: string, locator: string): Source => ({ type: 'pdb', id, locator })

const MEIOSIS = '10.1038/nature07135',
  SCREEN = '10.1007/BF00848156',
  RAS = '10.1158/0008-5472.CAN-19-3682',
  TWO_HITS = '10.1073/pnas.68.4.820',
  APC = '10.1038/359235a0',
  MORBIDOSTAT = '10.1038/ng.1034',
  MEGAPLATE = '10.1126/science.aag0822',
  BREAST = '10.1126/science.2270482',
  FIBROSIS = '10.1126/science.2997931',
  YEAST = '10.1126/science.278.5338.680',
  SMA = '10.1038/nature07677',
  CYCLE = '10.1107/S2059798326005802',
  QUENCH = '10.1073/pnas.83.5.1174'

/** The first letters of the virus Sanger read, GenBank NC_001422, after a primer of 20 letters. */
const READ = 'GAGTTTTATCGC'
/** Energy of making oxaloacetate, in kJ/mol at 25 °C, with 10^x of it for each malate. */
const energy = (x: number) => 30 + 5.708 * x

export const numbersOfLifeViews: View[] = [
  {
    id: 'pulled-over-the-hill',
    topic: 'carbohydrates-and-metabolism',
    idea: 'Pulling product away drives an unfavorable reaction forward',
    kind: 'data',
    title: 'Reactions driven by product removal',
    caption:
      'The green enzyme has to work uphill. It moves forward only because the orange enzyme at once takes away what it makes, shown in red.',
    place: 'push-and-pull',
    notes: [
      { text: 'Makes it', sub: 'malate dehydrogenase', at: [-55, -26, 0], d: [0, 90], tone: '#2f6b62' },
      { text: 'Uses it up', sub: 'citrate synthase', at: [53, -34, 0], d: [30, 80], tone: '#a85a14' },
      { text: 'The product', at: [-7, 8, 14], d: [30, -190], tone: '#a03c3a' },
    ],
    board: {
      form: 'lines',
      title: 'Energy the first step needs, in kJ per mole',
      says: 'With as much product as starting material the step needs 30 kilojoules per mole. The less product is left, the less it needs. Below about one in 180,000 it runs by itself.',
      across: [0, 7],
      up: [-12, 34],
      ticks: {
        across: [
          [0, '1 to 1'],
          [3, '1 to 1,000'],
          [6, '1 to a million'],
        ],
        up: [
          [0, '0'],
          [15, '15'],
          [30, '30'],
        ],
      },
      lines: [
        {
          points: [
            [0, energy(0)],
            [7, energy(-7)],
          ],
        },
      ],
      labels: [
        { at: [2.9, 22], text: 'uphill', d: [22, 4] },
        { at: [5.256, 0], text: 'runs by itself', sub: 'from here on', d: [-52, 24], dot: true },
      ],
      foot: 'Across: how much product is left for each molecule of starting material. Worked out from the 30 kJ.',
    },
    claims: [
      {
        id: 'pull-uphill',
        text: 'On its own, making oxaloacetate from malate costs about 30 kJ per mole, so the balance lies far on the side of malate.',
        basis: 'measured',
        sources: [doi(CYCLE, 'Introduction: "approximately +30 kJ" per mole')],
        look: { height: 80, at: [-53, 0, 0], mark: [-53, 0, 20] },
      },
      {
        id: 'pull-consumed',
        text: 'Citrate synthase uses up oxaloacetate quickly and for good. That pulls the first reaction forward.',
        basis: 'measured',
        sources: [doi(CYCLE, 'Introduction: "effectively pulls the MDH reaction forward by depleting OAA"')],
        look: { height: 90, at: [53, 0, 0], mark: [53, 0, 25] },
      },
      {
        id: 'pull-ratio',
        text: 'By the laws of energy, the step runs forward by itself once there is less than about 1 product for 180,000 malate.',
        basis: 'modelled',
        sources: [doi(CYCLE, 'Worked out from +30 kJ per mole at 25 °C')],
      },
    ],
    simplified: [
      'The line assumes equal amounts of the helper molecules NAD and NADH. Real mitochondria hold more NAD, which also helps',
      'The enzymes come from pigs. The red dots are not to scale, and the path between the two is drawn by hand',
    ],
  },
  {
    id: 'one-letter-lost-no-enzyme',
    topic: 'mendel-and-inheritance',
    idea: 'Many recessive alleles code for a broken enzyme',
    kind: 'data',
    title: 'Recessive loss-of-function alleles',
    caption:
      'The gene for blood group A makes an enzyme that adds the blue sugar. The O gene lacks one letter, so its enzyme is broken. One good copy is enough: O stays hidden.',
    place: 'blood-groups',
    shot: { height: 17.5, wide: 1.45, at: [-6.6, 0.8, 0] },
    notes: [
      { text: 'Group O', sub: 'nothing added', at: [-12.4, -2.8, 0], d: [0, 110] },
      { text: 'Group A', sub: 'enzyme at work', at: [0, -2.8, 0], d: [0, 110] },
      { text: 'Added sugar', at: [-0.4, 3.8, 0.5], d: [-250, -70], tone: '#2f5f9c' },
    ],
    board: {
      form: 'bars',
      title: 'Amino acids in the right order',
      rows: [
        { name: 'Enzyme from the A gene', value: 354 },
        { name: 'What the common O gene makes', value: 87 },
      ],
      foot: 'After the lost letter the O gene is read out of step, and it stops early.',
    },
    claims: [
      {
        id: 'broken-o-gene',
        text: 'The O gene has lost a single letter. What it makes is a different, inactive protein that cannot add a sugar.',
        basis: 'measured',
        sources: [
          doi('10.1038/345229a0', 'Abstract: "A critical single-base deletion was found in the O gene"'),
        ],
        look: { height: 12, at: [-13.5, 0, 0], mark: [-13.5, 0, 0] },
      },
      {
        id: 'broken-o-length',
        text: 'The full enzyme has 354 amino acids. In the common O form, everything from number 88 on is wrong.',
        basis: 'measured',
        sources: [
          { type: 'uniprot', id: 'P16442', locator: 'Length, and the note on polymorphism: p.Thr88Profs*31' },
        ],
      },
      {
        id: 'broken-wrinkled-pea',
        text: 'Mendel’s wrinkled peas are the same story. Their gene for a starch enzyme is interrupted, and one good copy keeps a pea round.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/0092-8674(90)90721-P',
            'Abstract: wrinkled (rr) seeds lack an enzyme present in round (RR or Rr) seeds',
          ),
        ],
      },
    ],
    simplified: [
      'The picture shows the sugars, not the enzyme that adds them',
      'O is recessive to A and to B. A and B together show both. A few rare O genes are broken in other ways',
    ],
  },
  {
    id: 'four-spores-one-meiosis',
    topic: 'linkage-and-gene-maps',
    idea: 'All four products of one meiosis can be read in yeast spores',
    kind: 'data',
    title: 'Tetrad analysis in yeast',
    caption:
      'Yeast keeps the four products of one meiosis in a sac. Laid side by side, they show every swap: where one changes from blue to red, another changes back.',
    place: 'four-spores',
    notes: [
      { text: 'Four spores in a sac', at: [-6.2, 3.6, 0], d: [0, -70] },
      { text: 'A swap', at: [5.2, 2.5, 0.5], d: [0, -205] },
    ],
    board: {
      form: 'bars',
      title: 'Found in one meiosis, on average',
      rows: [
        { name: 'Swaps between two chromosomes', value: 90.5, show: '90.5' },
        { name: 'Short patches copied one way', value: 46.2, show: '46.2' },
      ],
      foot: 'Counted over all 16 chromosomes, in 51 meioses with about 52,000 markers.',
    },
    claims: [
      {
        id: 'spores-all-four',
        text: 'About 52,000 markers were read in all four spores of 51 meioses: 204 spores in total.',
        basis: 'measured',
        sources: [doi(MEIOSIS, 'Section "High-resolution mapping of recombination" and Figure 1')],
        look: { height: 9, at: [-6.2, 0, 0], mark: [-6.2, 1.8, 0.5] },
      },
      {
        id: 'spores-swaps',
        text: 'One meiosis holds 90.5 swaps on average. Another 46.2 times, a short patch is copied without a swap.',
        basis: 'measured',
        sources: [doi(MEIOSIS, 'Text on 4,163 crossovers and 2,126 non-crossovers')],
        look: { height: 11, at: [4, 0, 0], mark: [4.1, 2.5, 0.5] },
      },
    ],
    simplified: [
      'The sac and one chromosome are drawn by hand. The three swaps are an example, not a real spore',
      'Real chromosomes are not stiff rods, and each spore holds 16 of them',
      'The short patches copied one way are not drawn',
    ],
  },
  {
    id: 'break-first-ask-later',
    topic: 'genetic-screens-and-development',
    idea: 'A forward genetic screen makes random mutants, then finds the gene',
    kind: 'data',
    title: 'Forward genetic screens',
    caption:
      'Damage the DNA of many flies at random. Keep the few whose young look wrong. Only then look for the gene that broke. The chart shows how a famous search narrowed down.',
    place: 'dna',
    notes: [{ text: 'Change one letter', sub: 'and a gene can break', at: [2, 1, 6], d: [230, -60] }],
    board: {
      form: 'bars',
      title: 'From treated flies to genes, on one chromosome',
      rows: [
        { name: 'Fly families started', value: 5764 },
        { name: 'With a new deadly mutation', value: 4217 },
        { name: 'Looked at under the microscope', value: 2843 },
        { name: 'With a changed body pattern', value: 272 },
        { name: 'Genes behind them', value: 61 },
      ],
      foot: 'The search of Nüsslein-Volhard, Wieschaus and Kluding on the second chromosome of the fly.',
    },
    claims: [
      {
        id: 'screen-lines',
        text: 'The search began with 5,764 families of flies. In the end, 272 mutants had a clearly changed pattern.',
        basis: 'measured',
        sources: [doi(SCREEN, 'Abstract, first four sentences')],
      },
      {
        id: 'screen-genes',
        text: 'Crossing the mutants with each other sorted them into 61 genes. 48 of these were hit more than once, 5.4 times on average.',
        basis: 'measured',
        sources: [doi(SCREEN, 'Abstract: 48 loci with several alleles, 61 loci in all')],
      },
      {
        id: 'screen-most',
        text: 'Hitting the same genes again and again is a sign that few are left. The authors judged that they had found most of them.',
        basis: 'measured',
        sources: [doi(SCREEN, 'Abstract, last sentence')],
      },
    ],
    simplified: [
      'The DNA on the map is a short piece made in a lab, not one of these fly genes',
      'The damage was done with a chemical, ethyl methanesulfonate. It is not shown',
    ],
  },
  {
    id: 'spelled-by-stopping',
    topic: 'pcr-sequencing-and-markers',
    idea: 'Dideoxynucleotides stop synthesis, so fragment lengths spell the sequence',
    kind: 'data',
    title: 'Sanger sequencing',
    caption:
      'The black letter lacks the hook for the next one, so the copy ends here. Stop copies at every A, C, G or T, sort them by length, and the gel spells the sequence.',
    place: 'stopped-copy',
    shot: { height: 58, wide: 0.9, at: [6, 3, 0] },
    notes: [
      { text: 'Letter without a hook', at: [5.4, -3, 4.9], d: [-300, 60] },
      { text: 'Next letter', sub: 'cannot join', at: [9.5, -8.5, 6.1], d: [190, 90], tone: '#8a6410' },
      { text: 'New copy', at: [-6.5, 23.5, 0], d: [-90, 20], tone: '#a85a14' },
    ],
    board: {
      form: 'ladder',
      as: 'gel',
      title: 'Read from the bottom up: GAGTTTTATCGC',
      scale: [20 + READ.length, 21],
      lanes: [
        ['A', 'leaf'],
        ['C', 'blue'],
        ['G', 'honey'],
        ['T', 'brick'],
      ],
      rows: [...READ]
        .map((name, k) => ({
          at: 21 + k,
          show: `${21 + k} letters long`,
          name,
          lane: 'ACGT'.indexOf(name),
        }))
        .reverse(),
      foot: 'Each lane holds copies that stop at one letter. The shortest run to the bottom.',
    },
    claims: [
      {
        id: 'stop-method',
        text: 'Frederick Sanger and his team used such letters to stop a DNA polymerase, and read DNA of the virus phiX174 this way.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.74.12.5463', 'Abstract')],
      },
      {
        id: 'stop-gap',
        text: 'The next letter is already in place, but the gap stays open: 3.2 Å from the end of the copy to its first phosphorus.',
        basis: 'measured',
        sources: [pdb('1QSS', 'Atom C3 prime of residue 112 in chain B to atom PA of DG3')],
        look: { height: 26, at: [6, -5, 5], mark: [3.6, -4.3, 6.7] },
      },
      {
        id: 'stop-letters',
        text: 'The twelve letters of the chart are the true start of the phiX174 sequence.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.74.12.5463', 'Method; letters 1 to 12 of GenBank entry NC_001422')],
      },
    ],
    simplified: [
      'The gel is drawn from the known sequence. It is not a photograph, and real bands lie closer together at the top',
      'The start piece of 20 letters is an example',
      'The enzyme in front of the letters is left out. It comes from a heat-loving bacterium, not the one Sanger used',
    ],
  },
  {
    id: 'a-signpost-next-to-the-gene',
    topic: 'pcr-sequencing-and-markers',
    idea: 'Linkage to markers locates disease genes',
    kind: 'data',
    title: 'Linkage mapping of disease genes',
    caption:
      'Nobody knew the gene behind Huntington’s disease. But in large families one marker was passed on together with the illness. So the gene had to be close by.',
    place: 'nucleus',
    board: {
      form: 'ladder',
      as: 'map',
      title: 'The tip of chromosome 4, in centimorgans',
      scale: [0, 6],
      rows: [
        { at: 0, show: '0', name: 'marker D4S90, near the tip' },
        { at: 2, show: '2', name: 'Huntington’s disease' },
        { at: 6, show: '6', name: 'marker G8, found first' },
      ],
      foot: 'One centimorgan: split up in about one of 100 children. Distances as known in 1989.',
    },
    claims: [
      {
        id: 'signpost-first',
        text: 'In 1983, family studies linked the disease to a marker on chromosome 4, ten years before the gene itself was found.',
        basis: 'measured',
        sources: [
          doi('10.1038/306234a0', 'Abstract'),
          doi('10.1016/0092-8674(93)90585-E', 'Abstract: the gene IT15, found in 4p16.3 in 1993'),
        ],
      },
      {
        id: 'signpost-british',
        text: 'In 16 British families, marker and illness were split up only twice.',
        basis: 'measured',
        sources: [doi('10.1007/BF00279096', 'Abstract: two recombinants')],
      },
      {
        id: 'signpost-distance',
        text: 'The disease gene lies about 4 centimorgans from the first marker, G8. The marker D4S90 lies 6 from G8, at the very end.',
        basis: 'measured',
        sources: [doi('10.1016/0888-7543(89)90122-5', 'Abstract')],
      },
    ],
    simplified: [
      'The map shows a whole nucleus. The tip of chromosome 4 is far too small to be marked in it',
      'The place of the disease between the two markers was still uncertain in 1989',
    ],
  },
  {
    id: 'the-piece-they-all-share',
    topic: 'finding-human-genes',
    idea: 'A family tree and markers narrow a trait to a chromosome region',
    kind: 'data',
    title: 'Pedigree analysis and gene mapping',
    caption:
      'Black: ill. Pink: what is left of the grandmother’s chromosome. Swaps cut it in different places, but all who are ill still have the red piece. The gene is in there.',
    place: 'family-tree',
    notes: [
      { text: 'Ill', at: [-3.6, 9, 0], d: [-110, -15] },
      { text: 'Healthy', at: [4.6, 8, 0], d: [105, 0] },
      { text: 'Shared by all who are ill', at: [7.9, -11.62, 0.4], d: [-130, 0], tone: '#a03c3a' },
    ],
    board: {
      form: 'bars',
      title: 'Where to look for the cystic fibrosis gene, in million letters of DNA',
      rows: [
        { name: 'Before: the whole genome', value: 3000 },
        { name: 'After one linked marker in 39 families', value: 30 },
      ],
      foot: 'As estimated in 1985. The marker was about 15 centimorgans away from the gene.',
    },
    claims: [
      {
        id: 'tree-fibrosis',
        text: 'One marker, followed through 39 families, narrowed the search for the cystic fibrosis gene to about 1% of the genome.',
        basis: 'measured',
        sources: [doi(FIBROSIS, 'Abstract: "about 1 percent of the human genome"')],
      },
      {
        id: 'tree-breast',
        text: 'In families with early breast cancer, the illness went with a marker on chromosome 17. The odds that this was no accident: almost a million to one.',
        basis: 'measured',
        sources: [doi(BREAST, 'Abstract: lod score 5.98, which stands for odds of 10 to the power 5.98')],
      },
      {
        id: 'tree-brca1',
        text: 'Four years later the gene was found there: BRCA1.',
        basis: 'measured',
        sources: [doi('10.1126/science.7545954', 'Abstract: the 17q-linked BRCA1 gene')],
      },
    ],
    simplified: [
      'The family is made up. The chart is about a different, real search',
      'One pair of chromosomes is drawn for each person, of 23. Circles are women, squares are men',
      'Here everyone with the red piece falls ill. With many illnesses, some do not',
    ],
  },
  {
    id: 'on-loud-and-off-again',
    topic: 'protein-quality-and-signaling-basics',
    idea: 'Good signaling is specific, amplified and switched off by feedback',
    kind: 'data',
    title: 'Receptor activation and desensitization',
    caption:
      'Left, a receptor, in blue, passes a signal to its partner. Right, a relative that has done its work: it got tags, in red, and a plug sits in the partner’s place.',
    place: 'signal-on-and-off',
    notes: [
      { text: 'Partner', sub: 'signal goes on', at: [-60, -48, 20], d: [90, 70], tone: '#a85a14' },
      { text: 'Plug', sub: 'signal ends', at: [64, -30, 8], d: [20, 95], tone: '#4c3670' },
      { text: 'Tags', at: [33, -20, 9], d: [-95, 150], tone: '#a03c3a' },
      { text: 'Receptor', at: [-50, 52, 0], d: [110, -60], tone: '#2f5f9c' },
    ],
    board: {
      form: 'bars',
      title: 'How much signal a lit receptor of the eye still sends',
      full: 100,
      rows: [
        { name: 'Fresh', value: 100, show: '100%' },
        { name: 'With tags', value: 20, show: 'down to 20%' },
        { name: 'With tags and plug', value: 2, show: 'down to 2%' },
      ],
      foot: 'The strongest effects seen. The tags are phosphates, the plug is the protein arrestin.',
    },
    claims: [
      {
        id: 'signal-loud',
        text: 'It is loud: in rods of a mouse eye, one receptor hit by light sets off about 12 to 14 partners.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.1817781116', 'Abstract: "only ∼12-14"')],
        look: { height: 110, at: [-60, 0, 0], mark: [-60, -15, 40] },
      },
      {
        id: 'signal-off',
        text: 'It ends: tags cut the signal up to five times. With the plug on top, up to 98% was gone.',
        basis: 'measured',
        sources: [doi(QUENCH, 'Abstract: a factor of 5 or less, and "as high as 98%"')],
        look: { height: 110, at: [58, 0, 0], mark: [33, -19, 9] },
      },
      {
        id: 'signal-specific',
        text: 'It is specific: the plug strongly prefers a receptor that is both lit and tagged over any other form of it.',
        basis: 'measured',
        sources: [doi('10.3390/ijms24108903', 'Abstract: "exquisite selectivity" of arrestin-1')],
      },
    ],
    simplified: [
      'Two relatives are shown: the adrenaline receptor on the left, the light receptor of the eye on the right',
      'The gray lines mark the two faces of the membrane. Helper proteins used to make the crystals are left out',
    ],
  },
  {
    id: 'as-many-die-as-are-born',
    topic: 'stem-cells',
    idea: 'Cell death balances cell birth',
    kind: 'data',
    title: 'Cell turnover in the human body',
    caption:
      'Every day your body replaces about 330 billion cells, most of them blood cells. If none died, you would have twice as many cells in three months.',
    place: 'sizes',
    shot: { height: 30, wide: 0.8, at: [98, 4, 0] },
    notes: [
      {
        text: 'Red blood cells',
        sub: 'replaced all the time',
        at: [98.5, 11, 1],
        d: [0, -110],
        tone: '#a03c3a',
      },
    ],
    board: {
      form: 'lines',
      title: 'Cells in a human body, in trillions',
      says: 'With birth and death in balance the number stays at 30 trillion. Without death it would grow to 60 trillion in 91 days.',
      across: [0, 95],
      up: [0, 66],
      ticks: {
        across: [
          [0, 'today'],
          [30, '30 days'],
          [60, '60 days'],
          [90, '90 days'],
        ],
        up: [
          [0, '0'],
          [30, '30'],
          [60, '60'],
        ],
      },
      key: [
        ['Birth and death in balance', 'blue'],
        ['If no cell died', 'brick'],
      ],
      lines: [
        {
          points: [
            [0, 30],
            [95, 30],
          ],
          of: 0,
        },
        {
          points: [
            [0, 30],
            [95, 30 + 95 * 0.33],
          ],
          of: 1,
        },
      ],
      foot: 'Worked out from 30 trillion cells and 0.33 trillion new ones each day.',
    },
    claims: [
      {
        id: 'turnover-billions',
        text: 'About 330 billion cells are replaced each day. Close to 90% of them are blood cells.',
        basis: 'measured',
        sources: [doi('10.1038/s41591-020-01182-9', 'Abstract: 0.33 times 10 to the 12 cells per day')],
      },
      {
        id: 'turnover-total',
        text: 'A body has about 30 trillion human cells.',
        basis: 'measured',
        sources: [doi('10.1371/journal.pbio.1002533', 'Abstract: 3.0 times 10 to the 13 human cells')],
      },
      {
        id: 'turnover-opposite',
        text: 'Cells have an orderly way to die. It was described in 1972 as the opposite of cell division, and the two together set the numbers.',
        basis: 'measured',
        sources: [doi('10.1038/bjc.1972.33', 'Abstract, first sentence')],
      },
    ],
    simplified: [
      'The red line is a thought experiment. It assumes that cells would go on being made at the same pace',
      'The picture shows five red blood cells, not how many there are. Other blood cells are replaced too',
    ],
  },
  {
    id: 'stuck-in-the-on-position',
    topic: 'cancer-genes',
    idea: 'Oncogenes push growth when switched on',
    kind: 'comparison',
    title: 'Oncogenic Ras mutations',
    caption:
      'Ras tells cells to grow while it holds GTP, and stops when it cuts off the red part. In many cancers one changed letter breaks that cut, and Ras stays on.',
    place: 'ras',
    notes: [{ text: 'Cut here to switch off', at: [-7.8, 3.4, 8.7], d: [-170, 200], tone: '#a03c3a' }],
    board: {
      form: 'bars',
      title: 'Tumors with a changed KRAS gene, in percent',
      full: 100,
      rows: [
        { name: 'Pancreas', value: 88, show: '88%' },
        { name: 'Colon', value: 50, show: '50%' },
        { name: 'Lung, adenocarcinoma', value: 32, show: '32%' },
        { name: 'Bile duct', value: 23, show: '23%' },
        { name: 'Womb lining', value: 17, show: '17%' },
        { name: 'Breast', value: 1.3, show: '1.3%' },
      ],
      foot: 'KRAS is one of three Ras genes in humans.',
    },
    claims: [
      {
        id: 'onco-share',
        text: 'About 19% of all patients with cancer have a change in one of the three Ras genes.',
        basis: 'measured',
        sources: [doi(RAS, 'Abstract, and Table 1 for each cancer')],
      },
      {
        id: 'onco-stuck',
        text: 'A helper protein makes normal Ras switch off more than 200 times faster. It has no effect on two cancer forms, which stay loaded with GTP.',
        basis: 'measured',
        sources: [doi('10.1126/science.2821624', 'Abstract: Gly12 against Asp12 and Val12')],
      },
    ],
    simplified: [
      'The picture shows normal Ras in its on state. The change that causes cancer is not drawn',
      'The helper protein is not shown',
    ],
  },
  {
    id: 'two-hits-to-lose-a-brake',
    topic: 'cancer-genes',
    idea: 'Tumor suppressors must usually lose both copies',
    kind: 'comparison',
    title: 'Tumor suppressors and the two-hit hypothesis',
    caption:
      'One working copy of this brake is enough. A child born with one broken copy is a single accident away from a tumor of the eye, and most get several.',
    place: 'retinoblastoma-protein',
    notes: [
      { text: 'The brake', sub: 'retinoblastoma protein', at: [-18.1, 0.4, 5], d: [-60, 260] },
      { text: 'What it holds back', at: [3, 7.8, 9.2], d: [60, -200], tone: '#a03c3a' },
    ],
    board: {
      form: 'bars',
      title: 'Tumors in a child born with one broken copy, in percent',
      rows: [
        { name: 'None', value: 5, show: '5%' },
        { name: 'One', value: 15, show: '15%' },
        { name: 'Two', value: 22, show: '22%' },
        { name: 'Three', value: 22, show: '22%' },
        { name: 'Four', value: 17, show: '17%' },
        { name: 'Five or more', value: 18, show: '18%' },
      ],
      foot: 'Worked out by chance alone, for the average of three tumors that Alfred Knudson found.',
    },
    claims: [
      {
        id: 'hits-two',
        text: 'From 48 patients, Knudson concluded in 1971 that this cancer needs two mutations. In families, the first one is inherited.',
        basis: 'measured',
        sources: [doi(TWO_HITS, 'Abstract, first two sentences')],
      },
      {
        id: 'hits-three',
        text: 'A child with one broken copy gets three tumors on average. By chance a few get none.',
        basis: 'modelled',
        sources: [doi(TWO_HITS, 'Abstract: an average of three, and Poisson statistics')],
      },
      {
        id: 'hits-rare',
        text: 'Among all children this tumor is rare: about 1 in 18,000.',
        basis: 'measured',
        sources: [doi('10.1186/s12964-023-01223-z', 'Abstract: "1 in every 18,000 live births"')],
      },
    ],
    simplified: [
      'The chart shows what chance predicts, not a count of patients',
      'The picture shows a working brake, with a piece of the protein it holds back',
    ],
  },
  {
    id: 'the-first-step-to-a-polyp',
    topic: 'cancer-genes',
    idea: 'Losing APC starts most colon polyps',
    kind: 'comparison',
    title: 'APC loss in colon polyps',
    caption:
      'APC, in red, holds on to a growth signal called beta-catenin, in green, so that it can be destroyed. Most polyps of the colon have already lost it.',
    place: 'apc-and-catenin',
    notes: [
      { text: 'A piece of APC', at: [-28, 10, 14], d: [-40, -190], tone: '#a03c3a' },
      { text: 'Beta-catenin', at: [30, -10, 15], d: [60, 200], tone: '#2f6b48' },
    ],
    board: {
      form: 'bars',
      title: 'Colon tumors with a changed APC gene, in percent',
      full: 100,
      rows: [
        { name: 'Polyps, still harmless', value: 63, show: '63%' },
        { name: 'Cancers', value: 60, show: '60%' },
      ],
      foot: '41 tumors of the colon and rectum, read in 1992.',
    },
    claims: [
      {
        id: 'apc-early',
        text: 'The change is as common in harmless polyps as in cancers, and even found in polyps of half a centimeter. So it comes early.',
        basis: 'measured',
        sources: [doi(APC, 'Abstract: 63% of adenomas and 60% of carcinomas')],
      },
      {
        id: 'apc-today',
        text: 'A later study found APC changed in 81% of common colon cancers, and in 51% of a rarer kind with very many mutations.',
        basis: 'measured',
        sources: [doi('10.1038/nature11252', 'Section on significantly mutated genes: 81% versus 51%')],
      },
      {
        id: 'apc-grip',
        text: 'The third of seven similar stretches of APC holds beta-catenin tightest. Most changes found in colon cancer cut it off.',
        basis: 'measured',
        sources: [doi('10.1016/j.jmb.2006.04.064', 'Abstract')],
        look: { height: 60, at: [-22, 0, 0], mark: [-17, 3, 20] },
      },
    ],
    simplified: [
      'Only 56 amino acids of APC are shown, a tiny part of it. Its floppy parts could not be seen in the crystal',
      'The other proteins that help to destroy beta-catenin are not shown',
    ],
  },
  {
    id: 'the-colors-of-hunger',
    topic: 'fluorescent-proteins',
    idea: 'Arrays compare which genes are on in two samples',
    kind: 'data',
    title: 'Gene expression microarrays',
    caption:
      'Each spot is one gene of yeast. Blue: more active after the sugar ran out. Red: less active. Gray: the same. One look compares two samples, gene by gene.',
    place: 'gene-array',
    notes: [
      { text: 'More active', at: [-4.5, 7.5, 0.3], d: [-40, -80], tone: '#2f5f9c' },
      { text: 'Less active', at: [6.5, 6.5, 0.3], d: [30, -118], tone: '#a03c3a' },
    ],
    board: {
      form: 'bars',
      title: 'Genes that changed at least twofold',
      key: [
        ['More active', 'blue'],
        ['Less active', 'brick'],
      ],
      rows: [
        { name: 'More', value: 35, of: 0, group: 'After 9.5 hours, sugar left: 18.7 grams per liter' },
        { name: 'Less', value: 87, of: 1 },
        { name: 'More', value: 182, of: 0, group: 'After 15.5 hours, 7.5 grams' },
        { name: 'Less', value: 155, of: 1 },
        { name: 'More', value: 841, of: 0, group: 'After 20.5 hours, none' },
        { name: 'Less', value: 533, of: 1 },
      ],
      foot: 'Counted among about 6,000 spots of the published measurements.',
    },
    claims: [
      {
        id: 'array-whole-genome',
        text: 'Arrays with virtually every gene of yeast showed how it changes its work when the sugar runs out.',
        basis: 'measured',
        sources: [doi(YEAST, 'Abstract. The values are kept as GEO dataset GDS37')],
      },
      {
        id: 'array-two-colors',
        text: 'The two samples get two different dyes and are put on the same slide. The first such array, in 1995, compared 45 plant genes.',
        basis: 'measured',
        sources: [
          doi(
            '10.1126/science.270.5235.467',
            'Abstract: "simultaneous, two-color fluorescence hybridization"',
          ),
        ],
      },
    ],
    simplified: [
      '320 genes are shown, picked evenly from the whole list. Their colors are measured, their places on the slide are not',
      'Real arrays glow in other colors. Blue and red are used here because they are easy to tell apart',
      'The two dyes are a different kind of dye from fluorescent proteins',
    ],
  },
  {
    id: 'fast-guard-slow-guard',
    topic: 'innate-and-adaptive-immunity',
    idea: 'Innate immunity is immediate; adaptive immunity learns and remembers',
    kind: 'comparison',
    title: 'Innate and adaptive immune recognition',
    caption:
      'Left, a sensor everyone is born with: it knows one sign of many bacteria, in red. Right, an antibody: its dark tips are made to measure. That takes longer, but lasts.',
    place: 'two-kinds-of-guard',
    notes: [
      { text: 'Born with it', sub: 'sensor TLR4', at: [-66, -36, 5], d: [10, 90], tone: '#2f6b48' },
      { text: 'Piece of a bacterium', at: [-90, 34, 10], d: [0, -120], tone: '#a03c3a' },
      { text: 'Made to measure', sub: 'antibody', at: [38, 25, 10], d: [40, -130], tone: '#3a4c83' },
    ],
    board: {
      form: 'spans',
      title: 'After a yellow fever vaccine, in days',
      key: [
        ['First seen', 'blue'],
        ['At its peak', 'brick'],
      ],
      scale: [0, 16],
      ticks: [0, 2, 4, 6, 8, 10, 12, 14],
      unit: 'days',
      rows: [
        { name: 'Alarm genes, inborn', from: 1, to: 7 },
        { name: 'Killer T cells, learned', from: 7, to: 14 },
      ],
      foot: 'Blood was taken only on some days, so the days are rough.',
    },
    claims: [
      {
        id: 'guard-alarm',
        text: 'After the vaccine, some alarm genes change within one to three days. Most peak on day 7.',
        basis: 'measured',
        sources: [doi('10.1038/ni.1688', 'Results: change "as early as days 1 and 3", peak on day 7')],
      },
      {
        id: 'guard-t-cells',
        text: 'T cells made for this virus appear after 7 to 9 days and peak after about two weeks. They could still be found after 54 months.',
        basis: 'measured',
        sources: [doi('10.1111/j.1365-2567.2009.03070.x', 'Abstract')],
      },
      {
        id: 'guard-memory',
        text: 'Antibodies against measles fade so slowly that it would take more than 200 years to lose half of them.',
        basis: 'measured',
        sources: [doi('10.1056/NEJMoa066092', 'Abstract: estimated half-lives')],
        look: { height: 170, at: [98, -8, 0], mark: [98, 0, 30] },
      },
      {
        id: 'guard-pattern',
        text: 'The sensor recognizes a pattern that differs little between bacteria: a fat with sugars from their outer wall.',
        basis: 'measured',
        sources: [doi('10.1038/nature07830', 'Abstract: "a common pattern in structurally diverse LPS"')],
        look: { height: 150, at: [-88, 0, 0], mark: [-88, 30, 20] },
      },
    ],
    simplified: [
      'The sensor senses bacteria. The chart is about a virus, which sets off other sensors',
      'Only the outer part of the sensor is shown. The rest passes through the membrane',
    ],
  },
  {
    id: 'a-cow-disease-against-smallpox',
    topic: 'innate-and-adaptive-immunity',
    idea: 'Vaccination began with cowpox against smallpox',
    kind: 'data',
    title: 'Smallpox vaccination and cross-reactive antibodies',
    caption:
      'The vaccine virus is a close cousin of smallpox. This protein of its coat, in orange, is almost the same in both. So an antibody made against one can fit the other.',
    place: 'pox-virus-protein',
    notes: [
      { text: 'Antibody', at: [16, 25, 0], d: [150, -20], tone: '#2f5f9c' },
      { text: 'Coat of the virus', at: [18, -40, 0], d: [160, 20], tone: '#a85a14' },
    ],
    board: {
      form: 'bars',
      title: 'Same amino acids as in the vaccine virus, of 250',
      full: 250,
      rows: [
        { name: 'Smallpox virus', value: 248 },
        { name: 'Mpox virus', value: 246 },
      ],
      foot: 'The protein is called L1. Compared letter by letter in UniProt.',
    },
    claims: [
      {
        id: 'pox-jenner',
        text: 'In 1796 Edward Jenner gave a boy, James Phipps, material from a cowpox sore. Later smallpox did not make him ill.',
        basis: 'measured',
        sources: [{ type: 'pubmed', id: '17021593', locator: 'Abstract' }],
      },
      {
        id: 'pox-same',
        text: 'Of the 250 amino acids of this protein, 248 are the same in smallpox. The two that differ, 177 and 248, lie outside the part shown.',
        basis: 'measured',
        sources: [
          { type: 'uniprot', id: 'P07612', locator: 'Vaccinia virus, compared with P0DOT7' },
          { type: 'uniprot', id: 'P0DOT7', locator: 'Variola virus, India 1967' },
        ],
        look: { height: 64, at: [0, -36, 0], mark: [0, -38, 20] },
      },
      {
        id: 'pox-gone',
        text: 'A vaccination campaign over ten years ended smallpox in 1977. In that century it had killed an estimated 300 to 500 million people.',
        basis: 'measured',
        sources: [doi('10.1016/j.lpm.2022.104117', 'Abstract')],
      },
    ],
    simplified: [
      'The virus shown is vaccinia, used in later vaccines. It is a relative of cowpox, not cowpox itself',
      'Only one arm of the antibody is shown. It comes from a mouse, and the body makes many different ones',
    ],
  },
  {
    id: 'twenty-days-to-resistance',
    topic: 'bacteria-and-cell-walls',
    idea: 'Resistance evolves quickly under treatment',
    kind: 'place',
    title: 'Evolution of antibiotic resistance',
    caption:
      'An antibiotic, in black, blocks an enzyme that bacteria need. Under steady pressure they changed at the red spots around it, and soon the drug hardly worked.',
    place: 'escape-from-a-drug',
    notes: [
      { text: 'Antibiotic', sub: 'trimethoprim', at: [1, 5, 6], d: [230, -170] },
      { text: 'Changed spots', at: [-13, 4, 7], d: [-190, 20], tone: '#a03c3a' },
    ],
    board: {
      form: 'bars',
      title: 'How many times more drug it took after about 20 days',
      rows: [
        { name: 'Trimethoprim', value: 1680, show: '1,680 times' },
        { name: 'Chloramphenicol', value: 870, show: '870 times' },
        { name: 'Doxycycline', value: 10, show: '10 times' },
      ],
      foot: 'To slow the growth of E. coli to half. A machine raised the dose as the bacteria adapted.',
    },
    claims: [
      {
        id: 'escape-days',
        text: 'In about 20 days, E. coli came to stand about 1,680 times more trimethoprim than before.',
        basis: 'measured',
        sources: [doi(MORBIDOSTAT, 'Abstract, and Figure 2: increase of the IC50')],
      },
      {
        id: 'escape-spots',
        text: 'The changes in the enzyme were at five spots: 21, 26, 28, 30 and 94. Three of them are within 4.5 Å of the drug.',
        basis: 'measured',
        sources: [
          doi(MORBIDOSTAT, 'Results: P21L, A26T, L28R, W30G, I94L and others'),
          pdb('6XG5', 'Shortest distances from residues 28, 30 and 94 to TOP: 3.8, 4.3 and 2.9 Å'),
        ],
        look: { height: 34, at: [-4, 3, 5], mark: [-5.9, 2.7, 8.5] },
      },
      {
        id: 'escape-plate',
        text: 'On a plate over a meter long, bacteria needed 10 days to grow from no drug into 3,000 times the dose that normally stops them.',
        basis: 'measured',
        sources: [doi(MEGAPLATE, 'Text on Figure 1: adaptation in 10 days, steps up to 3000 times the MIC')],
      },
    ],
    simplified: [
      'The enzyme is shown before it changed. The red spots mark where changes were found, not what they look like',
      'One moment of the process, not the whole motion',
      'This is an experiment in the lab. In patients, resistance can be faster, slower or absent',
    ],
  },
  {
    id: 'a-patient-in-a-dish',
    topic: 'reprogramming-cells',
    idea: 'Reprogrammed cells can be made from a patient',
    kind: 'data',
    title: 'Disease modeling with patient-derived neurons',
    caption:
      'Skin cells of a sick child were turned into stem cells, then into nerve cells. Soon far fewer were left than in cells from the healthy mother.',
    place: 'cells-of-a-patient',
    notes: [
      { text: 'Skin cell', at: [-112, -36, 0], d: [50, 90], tone: '#a85a14' },
      { text: 'Stem cells', at: [-22, -39, 0], d: [0, 50], tone: '#2f6b48' },
      { text: 'Nerve cell', at: [73, -76, 0], d: [0, 25], tone: '#2f5f9c' },
    ],
    board: {
      form: 'lines',
      title: 'Nerve cells that move muscles, in percent of the dish',
      says: 'After four weeks both dishes hold about ten percent. After six weeks it is 24 percent for the healthy mother and 4 percent for the child.',
      across: [3.8, 6.3],
      up: [0, 27],
      ticks: {
        across: [
          [4, '4 weeks'],
          [6, '6 weeks'],
        ],
        up: [
          [0, '0'],
          [10, '10%'],
          [20, '20%'],
        ],
      },
      key: [
        ['Healthy mother', 'blue'],
        ['Sick child', 'brick'],
      ],
      lines: [
        {
          points: [
            [4, 9.5],
            [6, 24.2],
          ],
          of: 0,
        },
        {
          points: [
            [4, 12.6],
            [6, 4.3],
          ],
          of: 1,
        },
      ],
      labels: [
        { at: [6, 24.2], text: '24%', d: [-26, 0], dot: true },
        { at: [6, 4.3], text: '4%', d: [-6, 18], dot: true },
      ],
      foot: 'The difference after four weeks is within the error of the count.',
    },
    claims: [
      {
        id: 'patient-dish',
        text: 'The child has spinal muscular atrophy. After six weeks 4.3% of the cells were motor neurons, against 24.2% from the healthy mother.',
        basis: 'measured',
        sources: [doi(SMA, 'Text on Figure 3: motor neurons after 4 and 6 weeks')],
        look: { height: 110, at: [78, 10, 0], mark: [78, 22, 14] },
      },
      {
        id: 'patient-old',
        text: 'It also works late in life. Stem cells were made from an 82-year-old woman with the nerve disease ALS, and grown into motor neurons.',
        basis: 'measured',
        sources: [doi('10.1126/science.1158799', 'Abstract')],
      },
      {
        id: 'patient-ten',
        text: 'In the same year, such cells were made from people with Down syndrome, Parkinson’s, type 1 diabetes and other diseases.',
        basis: 'measured',
        sources: [doi('10.1016/j.cell.2008.07.041', 'Abstract')],
      },
    ],
    simplified: [
      'The cells are drawn by hand. The body of the nerve cell has its measured size, the rest is approximate',
      'Between the two arrows lie weeks of growth with changing signals',
    ],
  },
]
