import type { View } from '../types'

const doi = (id: string, locator: string) => ({ type: 'doi' as const, id, locator }),
  pdb = (id: string, locator: string) => ({ type: 'pdb' as const, id, locator }),
  uni = (id: string, locator: string) => ({ type: 'uniprot' as const, id, locator }),
  book = (id: string, locator: string) => ({ type: 'bionumbers' as const, id, locator })
const LINED = 'Sequence, lined up with the human one at the two cysteines that hold the heme'

/** What holds for all of life. */
export const lifeAtAGlance: View[] = [
  {
    id: 'one-protein-many-cousins',
    topic: 'life-at-a-glance',
    idea: 'Life shares one chemistry and one ancestry, so model organisms teach us about ourselves',
    kind: 'data',
    title: 'Cytochrome c conservation across species',
    caption:
      'Four species make the same small protein, with the same shape. Red marks each building block that differs from the human one.',
    place: 'cytochrome-c',
    notes: [
      { text: 'Human', at: [-22, 34, 0], d: [0, -12] },
      { text: 'Tuna', sub: '21 of 104 differ', at: [22, 35, 0], d: [0, -12], tone: '#98322f' },
      { text: 'Rice', sub: '37 differ', at: [-22, -33, 0], d: [0, 14], tone: '#98322f' },
      { text: 'Yeast', sub: '39 differ', at: [22, -33, 0], d: [0, 14], tone: '#98322f' },
    ],
    board: {
      form: 'bars',
      title: 'Building blocks of cytochrome c that differ from ours, of 104',
      rows: [
        { name: 'Chimpanzee', value: 0 },
        { name: 'Horse', value: 12 },
        { name: 'Chicken', value: 13 },
        { name: 'Tuna', value: 21 },
        { name: 'Fruit fly', value: 24 },
        { name: 'Rice', value: 37 },
        { name: 'Yeast', value: 39 },
      ],
      foot: 'Counted by us from the known sequences.',
    },
    claims: [
      {
        id: 'cousins-count',
        text: 'Human and chimpanzee cytochrome c are the same. The one of yeast differs in 39 of 104 places.',
        basis: 'measured',
        sources: [
          uni('P99999', 'Sequence, positions 2 to 105'),
          uni('P99998', LINED),
          uni('P00004', LINED),
          uni('P67881', LINED),
          uni('P84029', LINED),
          pdb('5CYT', LINED),
          pdb('1CCR', LINED),
          pdb('1YCC', LINED),
        ],
        look: { height: 40, at: [22, -18, 0], mark: [22, -18, 8] },
      },
      {
        id: 'cousins-ancestor',
        text: 'A formal test on proteins that all life shares strongly favored one common ancestor.',
        basis: 'measured',
        sources: [doi('10.1038/nature09014', 'Abstract, last two sentences')],
      },
      {
        id: 'cousins-swap',
        text: 'Of 414 genes that yeast cannot live without, 47% could be swapped for the human version.',
        basis: 'measured',
        sources: [doi('10.1126/science.aaa0769', 'Abstract, first two sentences')],
      },
    ],
    simplified: [
      'Only the fold is drawn, not every atom. The dark flat part is the heme, which carries an iron atom',
      'A few extra building blocks at the ends of the rice and yeast proteins are red too, but not counted',
    ],
  },
  {
    id: 'from-sugar-to-person',
    topic: 'life-at-a-glance',
    idea: 'Biology spans sizes from molecules to cells to whole organisms',
    kind: 'zoom',
    title: 'Scales of life, from molecule to organism',
    caption:
      'A person is over a billion times longer than a sugar molecule. Here each thing is much larger than the one before, yet drawn as if they were alike.',
    place: 'sizes-of-life',
    notes: [
      { text: 'Sugar', sub: '1 nm', at: [-41, -7, 0], d: [0, 60] },
      { text: 'HIV', sub: '145 nm', at: [-22, -8, 0], d: [0, 54], tone: '#5b3d78' },
      { text: 'Red blood cell', sub: '8 µm', at: [-2, -9, 0], d: [0, 48], tone: '#98322f' },
      { text: 'Worm', sub: '1 mm', at: [21, -6, 0], d: [0, 66], tone: '#8a6410' },
      { text: 'Person', sub: 'about 1.7 m', at: [43, -13, 0], d: [0, 24], tone: '#a85c1c' },
    ],
    board: {
      form: 'ladder',
      as: 'map',
      log: true,
      title: 'Sizes in life. Each equal step is an equal factor',
      scale: [2, 1e-9],
      rows: [
        { at: 1.7, show: '1.7 m', name: 'Person' },
        { at: 1e-3, show: '1 mm', name: 'Worm C. elegans' },
        { at: 7.8e-6, show: '8 µm', name: 'Red blood cell' },
        { at: 2e-6, show: '2 µm', name: 'Bacterium E. coli' },
        { at: 1.45e-7, show: '145 nm', name: 'HIV' },
        { at: 1e-9, show: '1 nm', name: 'Sugar (glucose)' },
      ],
    },
    claims: [
      {
        id: 'sizes-hiv',
        text: 'An HIV particle is about 145 nm across, so about 50 of them side by side would span a red blood cell.',
        basis: 'measured',
        sources: [
          doi('10.1093/emboj/cdg143', 'Abstract: average size of the virion'),
          book('100509', 'Red blood cell diameter'),
        ],
        look: { height: 34, at: [-12, 0, 0], mark: [-22, 0, 7] },
      },
      {
        id: 'sizes-worm',
        text: 'The worm C. elegans is about 1 mm long.',
        basis: 'measured',
        sources: [book('100579', 'Length of a C. elegans nematode')],
        look: { height: 30, at: [21, 0, 0], mark: [21, 0, 2] },
      },
      {
        id: 'sizes-person',
        text: 'The average height of adults differs between countries and times. It goes from about 1.4 to 1.8 meters.',
        basis: 'measured',
        sources: [doi('10.7554/eLife.13410', 'Abstract: 140.3 cm and 182.5 cm')],
        look: { height: 36, at: [38, 0, 0], mark: [43, 5, 2] },
      },
    ],
    simplified: [
      'The five things are not at the same scale. That is the point: at one scale you would see only the person',
      'Only the shape of the sugar is measured. The rest is drawn by hand',
    ],
  },
  {
    id: 'many-weak-pulls',
    topic: 'life-at-a-glance',
    idea: 'Non-covalent forces hold biological structures together',
    kind: 'place',
    title: 'Non-covalent interactions between proteins',
    caption:
      'These two proteins share no chemical bond. Dotted lines mark 14 weak pulls between them. Together they hold tight, and can still let go.',
    place: 'barnase-barstar',
    notes: [
      { text: 'Barnase', sub: 'an enzyme that cuts RNA', at: [-17, 9, 2], d: [-150, -60], tone: '#2b628a' },
      { text: 'Barstar', sub: 'blocks it', at: [17, 9, 2], d: [110, -90], tone: '#a85c1c' },
      { text: 'Plus meets minus', at: [0, -6, 3], d: [50, 230] },
    ],
    claims: [
      {
        id: 'grip-fourteen',
        text: '14 hydrogen bonds link the two proteins. In almost half of them, both partners carry a charge.',
        basis: 'measured',
        sources: [
          doi('10.1021/bi00196a004', 'Abstract, third sentence'),
          pdb('1BRS', 'Chains A and D: 14 pairs of N and O atoms closer than 3.3 Å'),
        ],
        look: { height: 24, at: [0, 0, 0], mark: [-1.7, -3, 2] },
      },
      {
        id: 'grip-no-bond',
        text: 'No atoms of the two proteins are bonded. Even the closest pair is 2.5 Å apart, too far for a chemical bond.',
        basis: 'measured',
        sources: [pdb('1BRS', 'Arg 83 NH2 in chain A to Asp 39 OD1 in chain D')],
        look: { height: 20, at: [-1.7, -3, 0], mark: [-1.7, -3, 2] },
      },
      {
        id: 'grip-shape',
        text: 'The two surfaces also match in shape and in charge, though not perfectly.',
        basis: 'measured',
        sources: [doi('10.1021/bi00196a004', 'Abstract: complementarity of shape and charge')],
      },
    ],
    simplified: [
      'Water in the gap helps to hold the two together. It is left out',
      'Only the building blocks that touch are drawn with all their atoms',
      'Two amino acids of barstar were changed for the study',
    ],
  },
  {
    id: 'genomes-read-and-written',
    topic: 'life-at-a-glance',
    idea: 'Genomes can be read, compared and engineered',
    kind: 'data',
    title: 'Natural and synthetic genomes',
    caption:
      'Three bacterial genomes, all at one scale. The large one was read in 1997. The two small ones were designed on a computer and built in a lab.',
    place: 'three-genomes',
    notes: [
      { text: 'E. coli', sub: 'read letter by letter', at: [-178, 178, 0], d: [-110, -20], tone: '#2c3f86' },
      {
        text: 'Written in a lab',
        sub: 'and running a living cell',
        at: [-62, 62, 0],
        d: [0, -34],
        tone: '#98322f',
      },
      { text: 'Cut down', sub: 'to what the cell needs', at: [118, 32, 0], d: [0, -34], tone: '#8a6410' },
    ],
    board: {
      form: 'bars',
      title: 'Length of the genome, in millions of letters',
      rows: [
        { name: 'E. coli', value: 4.64 },
        { name: 'JCVI-syn1.0, written', value: 1.08 },
        { name: 'JCVI-syn3.0, cut down', value: 0.53 },
      ],
    },
    claims: [
      {
        id: 'genome-read',
        text: 'All 4,639,221 letters of an E. coli genome were read, and compared with five other microbes.',
        basis: 'measured',
        sources: [doi('10.1126/science.277.5331.1453', 'Abstract, first three sentences')],
        look: { mark: [0, 251, 5] },
      },
      {
        id: 'genome-compared',
        text: 'Comparing the genomes of humans and chimpanzees showed about 35 million single letters that changed.',
        basis: 'measured',
        sources: [doi('10.1038/nature04072', 'Abstract, second sentence')],
      },
      {
        id: 'genome-written',
        text: 'A genome built from chemicals was put into a bacterium. The new cells ran on it alone and kept dividing.',
        basis: 'measured',
        sources: [doi('10.1126/science.1190719', 'Abstract')],
        look: { height: 200, at: [-62, 0, 0], mark: [-62, 58, 5] },
      },
      {
        id: 'genome-minimal',
        text: 'A smaller version works with 473 genes. What 149 of them do was not known.',
        basis: 'measured',
        sources: [doi('10.1126/science.aad6253', 'Abstract: 473 genes, 149 with unknown functions')],
        look: { height: 160, at: [118, 0, 0], mark: [118, 29, 5] },
      },
    ],
    simplified: [
      'The rings have true lengths, but the thread is drawn thousands of times too thick',
      'In a cell the ring is folded up. A real E. coli is far smaller than its stretched genome',
    ],
  },
]
