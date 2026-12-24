import type { View } from '../types'

export const cells: View[] = [
  {
    id: 'cells-of-every-size',
    topic: 'cells-and-their-parts',
    idea: 'Cells vary enormously in size and shape',
    kind: 'comparison',
    title: 'Cell size and shape',
    caption: 'All of these are single cells, drawn to the same scale. The shape of each one fits its job.',
    place: 'sizes',
    notes: [
      { text: 'Egg cell', at: [0, 40, 60], d: [70, -120] },
      {
        text: 'Nerve cell',
        sub: 'its fiber runs on for up to a meter',
        at: [-128, 8, 10],
        d: [-40, 150],
        tone: '#5140b0',
      },
      { text: 'Red blood cell', sub: '7 to 8 µm', at: [98, 5, 4], d: [-10, -110], tone: '#b3252a' },
      { text: 'Bacteria', sub: '2 µm long', at: [124, 3, 7], d: [30, 80], tone: '#187563' },
    ],
    claims: [
      {
        id: 'sizes-red-cell',
        text: 'A human red blood cell is 7 to 8 µm across.',
        basis: 'measured',
        sources: [{ type: 'bionumbers', id: '100509', locator: 'Red blood cell diameter' }],
        look: { height: 34, at: [98, 4, 0], mark: [98, 5, 4] },
      },
      {
        id: 'sizes-bacterium',
        text: 'An E. coli bacterium is about 2 µm long and 1 µm wide.',
        basis: 'measured',
        sources: [{ type: 'bionumbers', id: '101788', locator: 'Rule of thumb for size and volume' }],
        look: { height: 14, at: [124, 3, 6], mark: [124, 3, 7] },
      },
      {
        id: 'sizes-nerve',
        text: 'A nerve cell can be over a meter long and still only about 10 µm wide.',
        basis: 'measured',
        sources: [{ type: 'bionumbers', id: '104901', locator: 'Length of the longest human nerve fibers' }],
        look: { height: 130, at: [-105, -20, 0], mark: [-128, 8, 10] },
      },
    ],
    simplified: ['The nerve fiber is cut off at the edge of the picture', 'Colors are not real'],
  },
  {
    id: 'rooms-of-a-cell',
    topic: 'cells-and-their-parts',
    idea: 'Membranes divide a eukaryotic cell into compartments',
    kind: 'place',
    title: 'Compartments of a eukaryotic cell',
    caption:
      'Membranes divide the cell into compartments, so different reactions can run side by side. Click any name to go in.',
    place: 'cell',
    claims: [
      {
        id: 'rooms-compartments',
        text: 'Animal cells keep separate jobs in separate compartments, each closed off by its own membrane.',
        basis: 'illustrated',
        sources: [{ type: 'openstax', id: '4-3-eukaryotic-cells', locator: 'Opening paragraphs' }],
      },
      {
        id: 'rooms-er',
        text: 'The blue folded sheets around the nucleus are the endoplasmic reticulum, where many proteins are made.',
        basis: 'illustrated',
        sources: [
          {
            type: 'openstax',
            id: '4-4-the-endomembrane-system-and-proteins',
            locator: 'Section "The Endoplasmic Reticulum"',
          },
        ],
        look: { height: 11, at: [1.5, 0.5, 2], mark: [4.2, 1, 2.6] },
      },
    ],
    simplified: [
      'A real cell is far more crowded',
      'Colors are not real',
      'Small things such as vesicles are drawn a little too large',
    ],
  },
  {
    id: 'mitochondria-meet-and-part',
    topic: 'cells-and-their-parts',
    idea: 'Mitochondria have their own DNA, fuse and divide, and pass from the mother',
    kind: 'process',
    title: 'Mitochondrial fusion and fission',
    caption:
      'Two mitochondria join, mix what is inside them, and split again. The large dots are their own small rings of DNA.',
    place: 'mitochondria',
    story: { seconds: 10 },
    notes: [
      { text: 'Two mitochondria', at: [-0.9, 0.35, 0], d: [-60, -80], when: [-1, 0.14] },
      { text: 'Joined', sub: 'contents mix', at: [0, 0.32, 0], d: [90, -90], when: [0.38, 0.66] },
      { text: 'Parted', sub: 'each now has some of both', at: [0.9, 0.4, 0], d: [70, -80], when: [0.9, 2] },
    ],
    claims: [
      {
        id: 'mito-fuse',
        text: 'Joining lets a damaged mitochondrion share the parts of a healthy one. Splitting makes new ones and helps remove bad ones.',
        basis: 'illustrated',
        sources: [{ type: 'doi', id: '10.1126/science.1219855', locator: 'Abstract, sentences 2 and 3' }],
        look: { story: 0.5, mark: [0, 0.32, 0] },
      },
      {
        id: 'mito-dna',
        text: 'Human mitochondria have their own DNA, 16,569 base pairs long.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/290457a0', locator: 'Abstract, first sentence' }],
        look: { place: 'mitochondrion', height: 1, at: [-0.4, 0.1, 0], mark: [-0.57, 0.08, 0.03] },
      },
      {
        id: 'mito-mother',
        text: 'People inherit mitochondrial DNA from their mother.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.77.11.6715',
            locator: 'Abstract: "human mitochondrial DNA is maternally inherited"',
          },
        ],
      },
    ],
    simplified: ['Only one of the two membranes is drawn', 'DNA is drawn larger than it is'],
  },
  {
    id: 'a-tube-that-grows-and-shrinks',
    topic: 'cells-and-their-parts',
    idea: 'Microtubules grow and shrink and can pull loads',
    kind: 'process',
    title: 'Microtubule dynamic instability',
    caption:
      'A microtubule grows as protein pairs land on its end. Then, without warning, it peels apart. Cells use this to search and to pull.',
    place: 'microtubule',
    story: { seconds: 11 },
    notes: [
      { text: 'Tubulin pair', sub: '8 nm long', at: [11, -80, 0], d: [100, 30], tone: '#187563' },
      { text: 'Growing end', at: [0, 60, 0], d: [90, -60], when: [0.3, 0.55] },
      { text: 'Falling apart', at: [16, 40, 0], d: [90, -60], when: [0.72, 0.9] },
    ],
    claims: [
      {
        id: 'tube-instability',
        text: 'Growing and shrinking microtubules exist side by side, and each one can switch.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/312237a0', locator: 'Abstract' }],
        look: { story: 0.8 },
      },
      {
        id: 'tube-structure',
        text: 'The building block is a pair of two similar proteins, alpha and beta tubulin.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1JFF', locator: 'Chains A and B' }],
        look: { height: 42, at: [0, -78, 11], story: 0.58, mark: [11, -80, 0] },
      },
    ],
    simplified: [
      'Speed is far higher than in life',
      'In life, strands peel off in curls; here the pairs come off one by one',
    ],
  },
  {
    id: 'a-motor-that-walks',
    topic: 'cells-and-their-parts',
    idea: 'Microtubules grow and shrink and can pull loads',
    kind: 'process',
    title: 'Kinesin transport along microtubules',
    caption:
      'Kinesin has two feet. One holds on while the other swings forward, and the load follows, 8 nm at a time.',
    place: 'motor',
    story: { seconds: 9 },
    notes: [
      {
        text: 'Kinesin',
        sub: 'two heads, one stalk',
        at: [-60, 22, 3],
        to: [52, 22, 3],
        d: [130, 20],
        tone: '#a11f54',
      },
      {
        text: 'Load',
        sub: 'a small sac of membrane',
        at: [-68, 70, 14],
        to: [44, 70, 14],
        d: [-130, -30],
        tone: '#96700a',
      },
    ],
    claims: [
      {
        id: 'motor-step',
        text: 'Kinesin moves in steps of 8 nm.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/365721a0', locator: 'Abstract, last sentence' }],
        look: { height: 70, at: [0, 22, 0], story: 0.535, mark: [4, 17, 4] },
      },
      {
        id: 'motor-heads',
        text: 'Kinesin has two heads.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '3KIN', locator: 'Two copies, forming the dimer' }],
        look: { height: 40, at: [0, 18, 0], story: 0.5, mark: [-4, 21, 4] },
      },
    ],
    simplified: [
      'The heads have a measured shape; the stalk and the load are drawn',
      'The real stalk is longer and thinner, and the load wobbles far more',
    ],
  },
  {
    id: 'the-cell-swallows',
    topic: 'cells-and-their-parts',
    idea: 'Endocytosis brings outside material into the cell',
    kind: 'process',
    title: 'Receptor-mediated endocytosis',
    caption:
      'Receptors catch LDL particles outside. The membrane folds in around them, pinches off, and carries them inside.',
    place: 'endocytosis',
    story: { seconds: 11 },
    notes: [
      { text: 'Outside the cell', at: [-120, 40, 0], d: [-20, -30], when: [-1, 0.4] },
      { text: 'Receptor', at: [16, 6, 10], d: [150, -60], tone: '#3a4fc4', when: [0.12, 0.34] },
      { text: 'Clathrin coat', at: [55, -52, 0], d: [110, 50], tone: '#187563', when: [0.44, 0.72] },
      { text: 'Vesicle', sub: 'now inside', at: [40, -110, 0], d: [120, -10], when: [0.95, 2] },
    ],
    claims: [
      {
        id: 'swallow-pits',
        text: 'LDL binds to receptors that sit in special regions of the membrane called coated pits.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.76.7.3330',
            locator: 'Abstract: "receptor binding and internalization are coupled in specialized regions"',
          },
        ],
        look: { story: 0.3, mark: [0, -20, 0] },
      },
      {
        id: 'swallow-one-receptor',
        text: 'The same receptor both catches the particle and brings it in.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1073/pnas.76.7.3330', locator: 'Abstract: "a single receptor molecule"' },
        ],
        look: { story: 0.55, mark: [-46, -50, 0] },
      },
    ],
    simplified: [
      'Receptors and the clathrin cage are drawn as rods',
      'Other proteins that help the membrane bend and pinch are left out',
    ],
  },
]
