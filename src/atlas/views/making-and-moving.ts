import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  pdb = (id: string, locator: string): Source => ({ type: 'pdb', id, locator })

export const makingAndMoving: View[] = [
  {
    id: 'made-through-the-membrane',
    topic: 'protein-traffic',
    idea: 'Secreted and membrane proteins are made at the endoplasmic reticulum',
    kind: 'process',
    title: 'Protein synthesis at the endoplasmic reticulum',
    caption:
      'A new protein starts with a signal, in yellow. It brings the ribosome to a channel in the ER membrane. The chain goes through while it is still being made.',
    place: 'ribosome-on-the-er',
    story: { seconds: 14 },
    notes: [
      { text: 'Ribosome', sub: 'cut open', at: [86, 160, 0], d: [90, -60], when: [0.2, 2], tone: '#2b56a0' },
      {
        text: 'Signal',
        sub: 'the start of the chain',
        at: [0, 70, 6],
        to: [-10, 40, 6],
        d: [-250, 0],
        when: [-1, 0.16],
        tone: '#96700a',
      },
      {
        text: 'Signal',
        sub: 'stays in the membrane',
        at: [-34, 0, 8],
        d: [-150, 80],
        when: [0.45, 2],
        tone: '#96700a',
      },
      {
        text: 'Channel',
        sub: 'through the ER membrane',
        at: [28, -4, 4],
        d: [170, 60],
        when: [-1, 0.6],
        tone: '#1f6f60',
      },
      {
        text: 'New protein',
        sub: 'inside the ER',
        at: [54, -84, 10],
        d: [130, 0],
        when: [0.7, 2],
        tone: '#8a2f5c',
      },
    ],
    claims: [
      {
        id: 'third-of-proteins-signal',
        text: 'Up to a third of all kinds of proteins are secreted or sit in membranes. Their signals lead them to this channel.',
        basis: 'measured',
        sources: [doi('10.1126/science.aad4992', 'Abstract, first two sentences')],
        look: { story: 0.1, height: 220, at: [0, 50, 0], mark: [0, 44, 6] },
      },
      {
        id: 'tunnel-meets-channel',
        text: 'The tunnel in the ribosome ends right above the channel. The growing chain was seen in the tunnel.',
        basis: 'measured',
        sources: [
          doi('10.1016/j.cell.2014.05.024', 'Abstract, on the "nascent polypeptide in the exit tunnel"'),
          pdb('3J7R', 'Coordinates of the ribosome with its channel'),
        ],
        look: { story: 0.5, height: 220, at: [0, 50, 0], mark: [0, 60, 6] },
      },
      {
        id: 'only-while-made',
        text: 'In the test tube, a protein got into the membrane bags only while it was being made, never after it was finished.',
        basis: 'measured',
        sources: [
          doi(
            '10.1083/jcb.67.3.852',
            'Abstract: "only during ongoing translation but not after completion of translation"',
          ),
        ],
      },
    ],
    simplified: [
      'The ribosome and its channel are measured, and so is the way through the tunnel. The chain and the membrane are drawn',
      'The helper that finds the signal and brings the ribosome here is left out',
      'A protein meant for the membrane does not go all the way through: parts of it stay, as the signal does here',
    ],
  },
  {
    id: 'three-tags-three-places',
    topic: 'protein-traffic',
    idea: 'Lipid tags, phosphates and ubiquitin change where a protein goes',
    kind: 'process',
    title: 'Lipidation, phosphorylation and ubiquitination of K-Ras',
    caption:
      'Three copies of the protein K-Ras. A lipid tail ties each one to the membrane. Then one gets a phosphate and one a ubiquitin, and both let go.',
    place: 'three-tags',
    story: { seconds: 14 },
    notes: [
      {
        text: 'Lipid tail',
        sub: 'holds on to the membrane',
        at: [-98, 34, 26],
        d: [-60, -120],
        when: [0.36, 2],
        tone: '#a5432c',
      },
      { text: 'Lipid tails', at: [-28, -80, 26], d: [-70, 90], when: [-1, 0.03], tone: '#a5432c' },
      {
        text: 'Phosphate',
        sub: 'loosens the tail',
        at: [-24, -62, 36],
        d: [-110, 90],
        when: [0.72, 2],
        tone: '#a02c2a',
      },
      {
        text: 'Ubiquitin',
        sub: 'a small protein as a tag',
        at: [112, -62, 24],
        d: [70, -120],
        when: [0.95, 2],
        tone: '#96700a',
      },
      { text: 'Membrane', sub: 'of the cell', at: [100, 52, 2], d: [30, -90], tone: '#5b6070' },
    ],
    claims: [
      {
        id: 'lipid-holds-ras',
        text: 'K-Ras sits on the cell membrane with the help of a lipid, tied to the very end of its chain.',
        basis: 'measured',
        sources: [
          doi('10.1016/j.molcel.2006.01.012', 'Abstract, first sentence'),
          pdb('2MSC', 'Coordinates of K-Ras tethered to a membrane'),
        ],
        look: { story: 0.4, height: 110, at: [-82, 14, 0], mark: [-98, 34, 26] },
      },
      {
        id: 'phosphate-frees-ras',
        text: 'One phosphate, next to the lipid, makes K-Ras leave the cell membrane fast and go to membranes inside.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.molcel.2006.01.012',
            'Abstract: phosphorylation of S181 "promotes rapid dissociation of K-Ras from the PM"',
          ),
        ],
        look: { story: 0.74, mark: [-24, -62, 36] },
      },
      {
        id: 'ubiquitin-weakens-ras',
        text: 'Ubiquitin on Ras loosens it from the membrane too. Its signals get weaker.',
        basis: 'measured',
        sources: [
          doi(
            '10.1126/science.aap7607',
            'Abstract: ubiquitination "inhibited RAS signaling by attenuating its association with the membrane"',
          ),
        ],
        look: { story: 1, mark: [100, -62, 24] },
      },
    ],
    simplified: [
      'The protein and the way it lies on the membrane are measured. The tags, the membrane and the ways are drawn',
      'Inside the cell the lipid tail does not stick out into water: helpers or other membranes take it in',
      'Not every protein lets go. On other proteins the same tags can send it to the nucleus or to be destroyed',
    ],
  },
  {
    id: 'cyclin-is-destroyed',
    topic: 'the-cell-cycle',
    idea: 'Destroying cyclin through ubiquitin drives the cycle forward',
    kind: 'process',
    title: 'Cyclin degradation and mitotic exit',
    caption:
      'CDK1 drives the cell into division, but only with cyclin. APC/C marks cyclin with ubiquitin, and the proteasome cuts it up. CDK1 stops, and the cycle can go on.',
    place: 'end-of-cyclin',
    story: { seconds: 14 },
    notes: [
      {
        text: 'Cyclin with CDK1',
        sub: 'they work as a pair',
        at: [-86, -96, 80],
        d: [130, 40],
        when: [-1, 0.03],
        tone: '#8a2f5c',
      },
      { text: 'APC/C', sub: 'adds ubiquitin', at: [-230, 130, 0], d: [-20, -70], tone: '#5b3a7a' },
      {
        text: 'Ubiquitin',
        sub: 'the mark',
        at: [-60, 60, 70],
        d: [60, -120],
        when: [0.24, 0.45],
        tone: '#96700a',
      },
      {
        text: 'Proteasome',
        sub: 'cuts cyclin up',
        at: [122, -20, 0],
        d: [-110, -60],
        when: [0.44, 2],
        tone: '#1f6f60',
      },
      { text: 'CDK1', sub: 'stopped', at: [-20, -125, 60], d: [-110, 60], when: [0.72, 2], tone: '#5b6070' },
      { text: 'Pieces of cyclin', at: [150, -172, 14], d: [-150, 10], when: [0.93, 2], tone: '#8a2f5c' },
    ],
    claims: [
      {
        id: 'cyclin-key-step',
        text: 'Cyclin gets ubiquitin and is destroyed. This is the key step out of division and into the next round.',
        basis: 'measured',
        sources: [doi('10.1038/349132a0', 'Abstract, first sentence')],
        look: { story: 0.42, height: 260, at: [-110, 20, 0], mark: [-60, 60, 70] },
      },
      {
        id: 'cyclin-every-division',
        text: 'Cyclin was found in sea urchin eggs, as a protein that is destroyed every time the cells divide.',
        basis: 'measured',
        sources: [doi('10.1016/0092-8674(83)90420-8', 'Abstract: "destroyed every time the cells divide"')],
      },
      {
        id: 'cdk1-alone-off',
        text: 'CDK1 alone has the shape of a kinase at rest. Cyclin has to change its shape to switch it on.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/ncomms7769',
            'Abstract: "the inactive monomeric CDK fold and its ability to be remodelled by cyclin binding"',
          ),
        ],
        look: { story: 1, mark: [-20, -110, 60] },
      },
    ],
    simplified: [
      'All shapes are measured and at one scale. Where they stand and how they move is drawn',
      'The structure of APC/C holds a piece of cyclin A. Here a whole cyclin B is placed at the same spot',
      'Cyclin is not yet unfolded as it goes in. The marks are cut off first and used again',
    ],
  },
  {
    id: 'adrenaline-frees-glucose',
    topic: 'signaling-pathways',
    idea: 'Adrenaline ends in glucose release from glycogen',
    kind: 'zoom',
    title: 'Adrenaline signaling and glycogen breakdown',
    caption:
      'Adrenaline lands outside the cell. Inside, each protein switches on the next one, from gray to color. The last one cuts glucose off glycogen, the store of sugar.',
    place: 'adrenaline-to-glucose',
    story: { seconds: 16 },
    notes: [
      { text: 'Adrenaline', at: [-344, 236, 16], d: [90, -40], when: [0.08, 2], tone: '#96700a' },
      {
        text: 'Cyclic AMP',
        sub: 'the messenger inside',
        at: [-300, -90, 30],
        d: [10, 100],
        when: [0.36, 0.54],
        tone: '#96700a',
      },
      { text: 'Kinase 1', sub: 'PKA', at: [-300, -56, 20], d: [10, 130], when: [0.54, 2], tone: '#a5432c' },
      {
        text: 'Kinase 2',
        sub: 'phosphorylase kinase',
        at: [-110, -112, 20],
        d: [20, 90],
        when: [0.57, 2],
        tone: '#7a3f75',
      },
      {
        text: 'Cutter',
        sub: 'glycogen phosphorylase',
        at: [180, 80, 10],
        d: [44, -44],
        when: [0.7, 2],
        tone: '#1f6f60',
      },
      {
        text: 'Glycogen',
        sub: 'a ball of glucose',
        at: [390, 60, 20],
        d: [10, -80],
        when: [-1, 0.68],
        tone: '#2f6b48',
      },
      { text: 'Glucose', at: [280, -150, 30], d: [120, 40], when: [0.95, 2], tone: '#2f6b48' },
    ],
    claims: [
      {
        id: 'cascade-rebuilt',
        text: 'Scientists put these proteins into artificial cells. A drug like adrenaline, given outside, made them break down glycogen.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/s41467-026-68503-3',
            'Abstract, on isoproterenol, cAMP, protein kinase A, phosphorylase kinase and glycogen phosphorylase',
          ),
        ],
      },
      {
        id: 'cascade-amplifies',
        text: 'The signal grows on its way. In these artificial cells, cyclic AMP rose up to 22 times.',
        basis: 'measured',
        sources: [
          doi('10.1038/s41467-026-68503-3', 'Abstract: "maximum amplification fold of 22.45 ± 2.14"'),
        ],
        look: { story: 0.38, height: 300, at: [-270, 80, 0], mark: [-250, 40, 30] },
      },
      {
        id: 'phk-giant',
        text: 'The second kinase is a giant: 16 protein chains that weigh as much as 1.3 million hydrogen atoms.',
        basis: 'measured',
        sources: [
          doi('10.1038/s41467-024-47049-2', 'Abstract: "The 1.3-megadalton PhK α4β4γ4δ4 hexadecamer"'),
        ],
        look: { story: 0.66, height: 320, at: [-40, -20, 0], mark: [-40, -20, 60] },
      },
    ],
    simplified: [
      'All proteins are measured and at one scale. Their places are drawn, far closer than in a cell',
      'Glycogen is drawn by hand, at the size of a large particle in a liver cell. Real ones hold far more glucose',
      'PKA is shown without the partner that holds it back. The cut piece still has a phosphate, which is removed later',
    ],
  },
  {
    id: 'wnt-lets-it-build-up',
    topic: 'stem-cells',
    idea: 'Wnt stops the destruction complex, so beta-catenin builds up',
    kind: 'process',
    title: 'Wnt signaling and beta-catenin',
    caption:
      'The cell keeps making beta-catenin, and destroys it at once. Then the signal Wnt arrives. The destruction stops, and beta-catenin fills the cell and reaches the DNA.',
    place: 'wnt-and-beta-catenin',
    story: { seconds: 16 },
    notes: [
      {
        text: 'Destruction complex',
        sub: 'at work',
        at: [170, 60, 0],
        d: [130, -40],
        when: [-1, 0.42],
        tone: '#5b3a7a',
      },
      {
        text: 'Destruction complex',
        sub: 'full and stopped',
        at: [170, 60, 0],
        d: [130, -40],
        when: [0.46, 2],
        tone: '#5b6070',
      },
      {
        text: 'Beta-catenin',
        sub: 'tagged and destroyed',
        at: [40, -20, 30],
        d: [-60, 74],
        when: [0.02, 0.36],
        tone: '#1f6f60',
      },
      { text: 'Wnt', at: [-190, 290, 10], d: [110, 10], when: [0.4, 2], tone: '#96700a' },
      {
        text: 'Beta-catenin',
        sub: 'builds up',
        at: [300, -54, 20],
        d: [40, 52],
        when: [0.85, 2],
        tone: '#1f6f60',
      },
      { text: 'DNA', sub: 'in the nucleus', at: [-250, -262, 0], d: [-60, -50], tone: '#2f3f7a' },
    ],
    claims: [
      {
        id: 'catenin-destroyed-inside',
        text: 'Without Wnt, beta-catenin gets phosphates and ubiquitin inside the complex, and is destroyed right there.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.cell.2012.05.002',
            'Abstract: phosphorylated, "ubiquinated and degraded via the proteasome, all within an intact Axin1 complex"',
          ),
        ],
        look: { story: 0.13, height: 320, at: [40, 10, 0], mark: [40, -10, 40] },
      },
      {
        id: 'complex-fills-up',
        text: 'With Wnt, the complex does not fall apart. It stops adding ubiquitin and fills up. New beta-catenin stays free.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.cell.2012.05.002',
            'Abstract, on "complex saturation by accumulated phospho-β-catenin"',
          ),
        ],
        look: { story: 0.62, height: 320, at: [40, 30, 0], mark: [90, 112, 40] },
      },
      {
        id: 'catenin-in-the-gut',
        text: 'The same was seen in the lining of the gut and in cells of bowel cancer.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.cell.2012.05.002',
            'Abstract: "primary intestinal epithelium" and "colorectal cancer cell lines"',
          ),
        ],
      },
    ],
    simplified: [
      'Beta-catenin, Wnt, ubiquitin, one kinase and the outer end of the receptor are measured. All else is drawn',
      'The complex has more proteins than shown, and the cell is far larger: everything is moved close together',
      'On the DNA, beta-catenin sits on a partner protein, which is left out',
    ],
  },
]
