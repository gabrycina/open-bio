// Ideas shown on the benches in places-sugars-genes-immunity.ts: things side by side, and two
// short films.
import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  pdb = (id: string, locator: string): Source => ({ type: 'pdb', id, locator })

export const sugarsGenesImmunityViews: View[] = [
  {
    id: 'a-bond-that-is-flat',
    topic: 'amino-acids-peptides-and-proteins',
    idea: 'A peptide bond is flat and forms by losing water',
    kind: 'process',
    title: 'Two become one, and water leaves',
    caption:
      'One amino acid gives up OH, the other an H. Together they leave as water. The new bond, in black, cannot turn freely: it holds six atoms in one flat sheet.',
    place: 'peptide-bond',
    story: { seconds: 8 },
    notes: [
      { text: 'First amino acid', at: [-3.6, -1, 1.5], d: [-50, 170], when: [-0.2, 0.3] },
      { text: 'Second amino acid', at: [4, 0.1, -2.5], d: [40, 130], when: [-0.2, 0.3] },
      { text: 'Water', at: [0, 4.3, -1.2], d: [130, -10], tone: '#2f5f9c', when: [0.84, 1.2] },
      { text: 'Peptide bond', at: [0, 0, 0], d: [40, 200], when: [0.84, 1.2] },
      { text: 'Flat sheet', at: [2.9, 1.4, -1], d: [130, -60], tone: '#2f5f9c', when: [0.88, 1.2] },
    ],
    claims: [
      {
        id: 'peptide-angle',
        text: 'In the protein ubiquitin, all 75 of these bonds are within 8 degrees of flat. On average they are off by 2.4 degrees.',
        basis: 'measured',
        sources: [pdb('1UBQ', 'Torsion angle CA, C, N, CA for residues 1 to 76, against 180 degrees')],
        look: { height: 7, at: [0, 0, 0], story: 1, mark: [0, 0, 0] },
      },
      {
        id: 'peptide-not-perfect',
        text: 'Flat is a good rule, not a law. In very sharp structures some peptide bonds are bent by more than 25 degrees.',
        basis: 'measured',
        sources: [
          doi('10.1073/pnas.1107115108', 'Abstract: trans peptide groups can vary by more than 25 degrees'),
        ],
      },
    ],
    simplified: [
      'In a cell a ribosome does this, and the first amino acid sits on a transfer RNA. There no free water forms at that step',
      'The path of the atoms is drawn by hand. The finished shape is measured',
      'Hydrogens are shown only where they matter. The oxygen of the water is blue, so it can be followed',
    ],
  },
  {
    id: 'a-sugar-bites-its-tail',
    topic: 'carbohydrates-and-metabolism',
    idea: 'Sugars switch between open-chain and ring forms',
    kind: 'process',
    title: 'A sugar bites its own tail',
    caption:
      'Glucose is a chain of six carbons. The oxygen near one end, in orange, can reach the carbon at the other end, in black. They join, and the chain becomes a ring.',
    place: 'sugar-ring',
    story: { seconds: 8 },
    notes: [
      { text: 'First carbon', at: [-2.5, -1.2, 1.4], d: [-20, 110], when: [-0.2, 0.16] },
      {
        text: 'Oxygen on carbon five',
        at: [1.9, 1.3, 1.1],
        d: [-60, -110],
        tone: '#a85a14',
        when: [-0.2, 0.16],
      },
      { text: 'New bond', at: [-1.2, 0.5, -0.1], d: [-190, -90], tone: '#a85a14', when: [0.9, 1.2] },
    ],
    claims: [
      {
        id: 'sugar-five-angstrom',
        text: 'Stretched out, the two atoms are 5.2 Å apart. In the ring they are 1.4 Å apart, the length of one bond.',
        basis: 'modelled',
        sources: [
          {
            type: 'ligand',
            id: 'BGC',
            locator: 'Atoms C1 and O5, in the ideal ring and with the chain turned straight',
          },
        ],
        look: { height: 5, at: [-1.2, 0.5, 0], story: 1, mark: [-1.2, 0.5, -0.1] },
      },
      {
        id: 'sugar-ring-stable',
        text: 'The ring of glucose is very stable. That may be one reason why life uses it as its main fuel: open sugars stick to proteins.',
        basis: 'measured',
        sources: [doi('10.1126/science.12192669', 'Abstract: "the high stability of its ring structure"')],
      },
    ],
    simplified: [
      'All hydrogens are left out. One of them moves from the orange oxygen to the end of the chain',
      'Bond lengths and angles are measured, the way the chain turns is worked out. In water it wiggles at random',
      'The ring can close in two ways. Only one of them, called beta, is shown',
    ],
  },
  {
    id: 'same-sugar-different-link',
    topic: 'carbohydrates-and-metabolism',
    idea: 'The linkage decides the polymer: glycogen stores energy, cellulose builds walls',
    kind: 'comparison',
    title: 'Same sugar, different link',
    caption:
      'Both chains are seven glucose units long. Linked one way, they make a straight rod for plant walls. Linked the other way, they curl up: that is how fuel is stored.',
    place: 'glucose-chains',
    notes: [
      { text: 'Cellulose', sub: 'straight', at: [-12, 10.5, 0], d: [-10, -120], tone: '#2f6b48' },
      { text: 'Starch and glycogen', sub: 'curled', at: [6.5, -6, 0], d: [190, 10], tone: '#a85a14' },
      { text: 'Oxygen that links two units', at: [2.6, -3.3, -3], d: [200, -90] },
    ],
    claims: [
      {
        id: 'chains-length',
        text: 'From the first to the seventh unit it is 30 Å in the straight chain. In the curled one it is only 8 Å.',
        basis: 'measured',
        sources: [
          pdb('4HG6', 'Chain C: distance between atoms C4 of sugars 8 and 14'),
          pdb('1C58', 'Chain A: distance between atoms C4 of sugars 1 and 7'),
        ],
      },
      {
        id: 'chains-cellulose-wall',
        text: 'Cellulose is a straight, unbranched chain of glucose, and an essential part of plant cell walls.',
        basis: 'measured',
        sources: [doi('10.1038/nature11744', 'Abstract, first two sentences')],
        look: { height: 20, at: [0, 8.6, 0], mark: [0, 8.6, 0] },
      },
      {
        id: 'chains-coil',
        text: 'The other chain winds into a left-handed coil with a channel in the middle.',
        basis: 'measured',
        sources: [
          doi(
            '10.1073/pnas.96.8.4246',
            'Abstract: "short left-handed V-amylose helices" and "channel-like central cavity"',
          ),
        ],
        look: { height: 20, at: [0, -6.2, 0], mark: [0, -6.2, 0] },
      },
    ],
    simplified: [
      'The curled chain is a starch chain. Glycogen, the store of animals, has the same links and also many branches',
      'Each picture is a short piece. Real chains are far longer, and cellulose chains lie side by side in bundles',
      'The two shades of each chain only help to count the units. Hydrogens are left out',
    ],
  },
  {
    id: 'one-sugar-decides-the-blood-group',
    topic: 'carbohydrates-and-metabolism',
    idea: 'Blood groups are small sugar differences on red cell surfaces',
    kind: 'comparison',
    title: 'One sugar makes the blood group',
    caption:
      'Group O carries two sugars at this tip. Group A adds a third, in blue. Group B adds a different one, in green. A and B differ only by the few atoms in black.',
    place: 'blood-groups',
    notes: [
      { text: 'Group O', at: [-12.4, -2.8, 0], d: [0, 120] },
      { text: 'Group A', at: [0, -2.8, 0], d: [0, 120], tone: '#2f5f9c' },
      { text: 'Group B', at: [13.2, -2.8, 0], d: [0, 120], tone: '#2f6b48' },
      { text: 'The difference', at: [-2.6, 5.7, -0.5], d: [-150, -50] },
    ],
    claims: [
      {
        id: 'blood-same-base',
        text: 'All three share the same two sugars, galactose and fucose. A adds N-acetylgalactosamine, B adds galactose.',
        basis: 'measured',
        sources: [
          doi('10.1093/glycob/cwx053', 'Abstract: the A and B structures written out'),
          pdb('5TJK', 'Sugars of chain B'),
          pdb('5TJN', 'Sugars of chain B'),
        ],
      },
      {
        id: 'blood-one-enzyme',
        text: 'The genes for A and B make two enzymes that differ in just four amino acids. In group O, one missing DNA letter leaves the enzyme broken.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/345229a0',
            'Abstract: "changing four amino-acid residues" and "a critical single-base deletion"',
          ),
        ],
      },
      {
        id: 'blood-atoms',
        text: 'The black part is a small group of four heavier atoms. In group B a single oxygen sits there instead.',
        basis: 'measured',
        sources: [pdb('5TJK', 'Atoms N2, C7, C8 and O7 of A2G'), pdb('5TJN', 'Atom O2 of GLA')],
        look: { height: 12, at: [-1, 3.5, 0], mark: [-2, 5.4, -0.5] },
      },
    ],
    simplified: [
      'Only the tip is shown. It sits at the end of a longer chain of sugars on fats and proteins of the cell',
      'The three shapes come from sugars held by other proteins, not from blood cells',
      'Hydrogens are left out',
    ],
  },
  {
    id: 'an-enzyme-that-protects-the-brain',
    topic: 'carbohydrates-and-metabolism',
    idea: 'Phenylalanine hydroxylase turns phenylalanine into tyrosine; losing it causes PKU',
    kind: 'place',
    title: 'The enzyme behind PKU',
    caption:
      'This enzyme adds one oxygen to phenylalanine, with the help of an iron atom. If it is broken, phenylalanine piles up in the blood and harms the brain: that is PKU.',
    place: 'phenylalanine-hydroxylase',
    notes: [
      { text: 'Seat of phenylalanine', at: [-6.1, -4.4, 4], d: [-330, 60], tone: '#a85a14' },
      { text: 'Iron', at: [-1.3, -0.7, 2.4], d: [-330, -190], tone: '#a03c3a' },
      { text: 'Helper molecule', at: [2.9, -2, 4.3], d: [330, 110], tone: '#2f6b48' },
      { text: 'A common PKU change', sub: 'arginine 408', at: [16.7, 14.2, 9.7], d: [70, -120] },
    ],
    claims: [
      {
        id: 'pah-iron-near',
        text: 'The molecule in the seat is 4.2 Å from the iron.',
        basis: 'measured',
        sources: [pdb('1KW0', 'Shortest distance from FE2 to an atom of TIH')],
        look: { height: 24, at: [-2, -2, 3], mark: [-3.7, -2.5, 3.2] },
      },
      {
        id: 'pah-pku',
        text: 'About 1 in 24,000 people worldwide has PKU. A diet with little phenylalanine, begun soon after birth, prevents most of the harm.',
        basis: 'measured',
        sources: [
          doi('10.1186/s40246-022-00398-9', 'Abstract: "approximately 1 in 24,000 individuals worldwide"'),
          doi(
            '10.1016/S0140-6736(10)60961-0',
            'Abstract: the diet "prevents most of the neuropsychological complications"',
          ),
        ],
      },
      {
        id: 'pah-far-change',
        text: 'A common change in Europe swaps arginine 408 for tryptophan. It sits 24 Å away from the iron, not in the seat.',
        basis: 'measured',
        sources: [
          pdb('1KW0', 'Distance from the middle of residue 408 to FE2'),
          doi('10.1159/000472217', 'Abstract: R408W on 84% of PKU chromosomes in Estonia'),
        ],
        look: { height: 30, at: [12, 10, 8], mark: [16.7, 14.2, 9.7] },
      },
    ],
    simplified: [
      'The seat holds a stand-in that looks like phenylalanine but has a sulfur in its ring. No tyrosine is shown',
      'Only the working part of the enzyme is drawn. In the body, four copies work together',
      'One moment of the process, not the whole motion',
    ],
  },
  {
    id: 'two-ways-to-stain-dna',
    topic: 'fluorescence',
    idea: 'DAPI and ethidium bind DNA in different ways',
    kind: 'comparison',
    title: 'In the groove, or between the steps',
    caption:
      'Both kinds of dye light up DNA. DAPI, in blue, lies along the narrow groove. Flat dyes such as ethidium, in orange, push in between two steps of the ladder.',
    place: 'dna-dyes',
    notes: [
      { text: 'DAPI', sub: 'along the groove', at: [-19, 6, 5.2], d: [170, -120], tone: '#2f5f9c' },
      { text: 'Flat dye', sub: 'between two steps', at: [15, -8.6, 1.1], d: [10, 170], tone: '#a85a14' },
    ],
    claims: [
      {
        id: 'dye-gap',
        text: 'Where a flat dye sits, the steps of DNA are 6.7 Å apart. Next to it they are about 4 Å apart.',
        basis: 'measured',
        sources: [
          pdb('3FT6', 'Distances between the middles of neighboring base pairs, from atoms C1 prime'),
        ],
        look: { height: 20, at: [14, -8, 0], mark: [12.4, -8.4, 1.3] },
      },
      {
        id: 'dye-dapi-groove',
        text: 'Here DAPI comes closest to three base pairs in the middle, where the letters are A and T.',
        basis: 'measured',
        sources: [
          pdb(
            '1D30',
            'DNA residues within 3 Å of DAP: A6, T7 and T8 of one strand, A18 and T19 of the other',
          ),
        ],
        look: { height: 24, at: [-21, 1, 4], mark: [-22.4, 1, 5.2] },
      },
      {
        id: 'dye-ethidium',
        text: 'Ethidium is a well-known example of a dye that binds between base pairs. Each one unwinds the helix by 26 degrees.',
        basis: 'measured',
        sources: [
          doi('10.1016/j.tibtech.2007.08.003', 'Abstract: ethidium as a familiar intercalating dye'),
          { type: 'pubmed', id: '1148245', locator: 'Abstract: "agreement with the value 26 degree"' },
        ],
      },
    ],
    simplified: [
      'The orange dye is proflavine, a flat dye that binds as ethidium does. No open structure of ethidium in plain DNA was at hand',
      'Two short pieces of DNA are shown. The bases are drawn as rods',
      'The colors tell the dyes apart. They are not the colors of their light',
    ],
  },
  {
    id: 'two-readers-two-displays',
    topic: 't-cells-and-antibodies',
    idea: 'CD4 cells help and CD8 cells kill',
    kind: 'comparison',
    title: 'Two grips for two kinds of T cell',
    caption:
      'Cells show scraps of protein, in black, on a display. CD4, on helper T cells, grips one kind of display. CD8, on killer T cells, grips the other kind.',
    place: 'cd4-and-cd8',
    notes: [
      { text: 'CD4', sub: 'on cells that help', at: [-14, 40, 0], d: [-230, -40], tone: '#2f5f9c' },
      { text: 'CD8', sub: 'on cells that kill', at: [78, 10, 0], d: [30, -210], tone: '#a03c3a' },
      { text: 'Display, class II', at: [-68, -40, 0], d: [-60, 80], tone: '#a85a14' },
      { text: 'Display, class I', at: [44, -34, 0], d: [10, 90], tone: '#8a6a2a' },
    ],
    claims: [
      {
        id: 'cd8-class-one',
        text: 'CD8 is a pair of chains. It clamps a loop of the class I display between them.',
        basis: 'measured',
        sources: [doi('10.1038/42523', 'Abstract: "a flexible loop of the alpha3 domain is clamped"')],
        look: { height: 80, at: [52, 0, 0], mark: [55, -7.3, 2.8] },
      },
      {
        id: 'cd4-class-two',
        text: 'CD4 touches the class II display far from the scrap, near the cell that shows it. So a T cell receptor can read the scrap at the same time.',
        basis: 'measured',
        sources: [
          pdb('3T0E', 'Atoms of chain E within 4 Å of chains A and B'),
          doi('10.1073/pnas.1118801109', 'Abstract: the arch of receptor, display and CD4'),
        ],
        look: { height: 100, at: [-55, -10, 0], mark: [-60.2, -27.2, -5.7] },
      },
      {
        id: 'cd4-cd8-jobs',
        text: 'Cells that meet class I in the thymus become killers with CD8. Those that meet class II become helpers or regulators with CD4.',
        basis: 'measured',
        sources: [doi('10.3389/fimmu.2017.00291', 'Abstract, second sentence')],
      },
    ],
    simplified: [
      'The T cell receptor, which reads the scrap, is left out. So are the two cells and their membranes',
      'Only the outer parts of the proteins are shown',
      'Some CD4 cells can kill too. The two jobs are the rule, not a law',
    ],
  },
  {
    id: 'one-gene-for-many-eyes',
    topic: 'finding-human-genes',
    idea: 'Losing one copy of PAX6 causes aniridia; its fly relative is eyeless',
    kind: 'comparison',
    title: 'The eye gene of people and flies',
    caption:
      'PAX6 holds DNA and helps to build eyes. People with one working copy lack an iris. The fly has almost the same protein: only the parts in red are different.',
    place: 'pax6',
    board: {
      form: 'dots',
      title: 'This part of the protein, human against fly',
      key: [
        ['Same amino acid', 'leaf'],
        ['Different', 'brick'],
      ],
      counts: [121, 7],
      foot: 'Counted from the two sequences in UniProt, 128 amino acids each.',
    },
    notes: [
      { text: 'PAX6', at: [-18, 11, -6], d: [-60, -110], tone: '#2f6b48' },
      { text: 'Different in the fly', at: [16, 14, -5], d: [-110, -110], tone: '#a03c3a' },
      { text: 'DNA', at: [-38, -6, 0], d: [-10, 110] },
    ],
    claims: [
      {
        id: 'pax6-same',
        text: 'Of 128 amino acids in this part, 121 are the same in people and in fruit flies.',
        basis: 'measured',
        sources: [
          { type: 'uniprot', id: 'P26367', locator: 'Human PAX6, positions 7 to 134' },
          { type: 'uniprot', id: 'O18381', locator: 'Fly eyeless, positions 59 to 186' },
        ],
      },
      {
        id: 'pax6-aniridia',
        text: 'Aniridia, eyes without an iris, comes from changes in one of the two copies of PAX6. One good copy is not enough.',
        basis: 'measured',
        sources: [
          doi(
            '10.1136/mp.56.3.180',
            'Abstract: heterozygous changes, "haploinsufficiency of PAX6 in aniridia"',
          ),
        ],
      },
      {
        id: 'eyeless-extra-eyes',
        text: 'When the fly gene was switched on in other places, eyes grew on wings, legs and antennae.',
        basis: 'measured',
        sources: [doi('10.1126/science.7892602', 'Abstract: "ectopic eye structures were induced"')],
      },
    ],
    simplified: [
      'The picture shows the human protein, and only one of its two parts that hold DNA',
      'The fly protein has not been drawn. Red marks the places where its sequence differs',
    ],
  },
  {
    id: 'an-antibody-in-training',
    topic: 't-cells-and-antibodies',
    idea: 'Affinity maturation and class switching improve the response',
    kind: 'place',
    title: 'Nine small changes, 30,000 times better',
    caption:
      'B cells change their antibody at random, and those that hold best survive. Here nine changes, in purple, made one antibody grip its target 30,000 times more tightly.',
    place: 'matured-antibody',
    notes: [
      { text: 'Target', at: [0, 31, 0], d: [-10, -110] },
      { text: 'Changed amino acids', at: [15, 32, 4], d: [170, -30], tone: '#5b3a7a' },
      { text: 'Light chain', at: [-12, -14, 3], d: [-170, 40], tone: '#a85a14' },
      { text: 'Heavy chain', at: [13, -10, -3], d: [150, 60], tone: '#2f5f9c' },
    ],
    claims: [
      {
        id: 'matured-thirty-thousand',
        text: 'With nine changed amino acids, the antibody holds its target 30,000 times more tightly than the form it started from.',
        basis: 'measured',
        sources: [
          doi(
            '10.1126/science.276.5319.1665',
            'Abstract: "30,000 times higher affinity" and "nine replacement somatic mutations"',
          ),
        ],
      },
      {
        id: 'matured-not-touching',
        text: 'Most of the changes do not touch the target. The farthest one is 20 Å away.',
        basis: 'measured',
        sources: [
          pdb(
            '1GAF',
            'Shortest distances from NPE to the nine residues that differ from 1AJ7: 3.8 to 19.9 Å',
          ),
        ],
        look: { height: 50, at: [2, 24, 0], mark: [-0.2, 1.1, 5.1] },
      },
    ],
    simplified: [
      'Only one arm of the antibody is shown. The steps in between are not known from this structure',
      'The target is a small molecule made in a lab, and the antibody comes from a mouse',
      'Class switching changes the stem of the antibody, which is not in this picture',
    ],
  },
]
