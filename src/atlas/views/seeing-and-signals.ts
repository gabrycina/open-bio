// Ideas about seeing small things, signals between cells, and how an antibody gene is made.
import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  pdb = (id: string, locator: string): Source => ({ type: 'pdb', id, locator })

export const seeingAndSignals: View[] = [
  {
    id: 'the-limit-of-light',
    topic: 'microscopy',
    idea: 'Diffraction limits a light microscope to about 200 nm',
    kind: 'comparison',
    title: 'Diffraction limit of light microscopy',
    caption:
      'Light spreads out, so every point becomes a smear about 200 nanometers wide. Two thin tubes closer together than that melt into one.',
    place: 'limit-of-light',
    notes: [
      {
        text: 'Light microscope',
        sub: 'two tubes look like one',
        at: [-790, 430, 0],
        d: [-60, -110],
        tone: '#2f6b48',
      },
      {
        text: 'What is really there',
        sub: 'two tubes, side by side',
        at: [850, 500, 0],
        d: [-60, -110],
        tone: '#24665a',
      },
      { text: '200 nm', at: [870, -400, 160], d: [40, 110] },
    ],
    claims: [
      {
        id: 'light-limit-200',
        text: 'A usual light microscope cannot tell apart things closer than about 200 nm side by side, or 600 to 800 nm in depth.',
        basis: 'measured',
        sources: [
          doi('10.1007/978-1-4939-7265-4_8', 'Abstract: "around 200 nm laterally and 600-800 nm axially"'),
        ],
      },
      {
        id: 'light-tube-25',
        text: 'The tubes are microtubules, 25 nm wide. In the blurred picture they look about ten times wider.',
        basis: 'measured',
        sources: [doi('10.1006/jsbi.1997.3854', 'Abstract: "an overall diameter of 25 nm"')],
        look: { height: 420, at: [600, 0, 0], mark: [585, 0, 0] },
      },
    ],
    simplified: [
      'The two tubes are drawn 110 nm apart. Their position is made up, their width is true',
      'The smear is drawn 250 nm wide with a soft edge. Its exact size depends on the color of the light and the lens',
    ],
  },
  {
    id: 'one-dot-at-a-time',
    topic: 'microscopy',
    idea: 'Super-resolution finds single molecules one at a time',
    kind: 'process',
    title: 'Single-molecule super-resolution microscopy',
    caption:
      'If only a few molecules glow at once, each makes a smear of its own. Its middle can be found very exactly. Mark it, let others glow, and a sharp picture grows.',
    place: 'one-molecule-at-a-time',
    story: { seconds: 14 },
    notes: [
      { text: 'All at once', sub: 'a blur', at: [-790, 430, 0], d: [-60, -110], tone: '#2f6b48' },
      {
        text: 'A few at a time',
        sub: 'each smear gives one dot',
        at: [690, 530, 0],
        d: [90, -80],
        tone: '#2f6b48',
      },
    ],
    claims: [
      {
        id: 'storm-twenty',
        text: 'The first pictures made this way reached 20 nm, about ten times sharper than a usual light microscope.',
        basis: 'measured',
        sources: [doi('10.1038/nmeth929', 'Abstract: "We demonstrated an imaging resolution of 20 nm"')],
        look: { height: 500, at: [640, 100, 0], story: 1, mark: [640, 100, 0] },
      },
      {
        id: 'storm-how',
        text: 'In each round only a fraction of the molecules is turned on. The final picture is put together from many rounds.',
        basis: 'measured',
        sources: [
          doi('10.1038/nmeth929', 'Abstract, second and third sentence'),
          doi('10.1126/science.1127344', 'Abstract: "numerous sparse subsets"'),
        ],
      },
    ],
    simplified: [
      'Here 324 molecules light up in 36 rounds. A real picture takes many thousands',
      'The tubes and the order of the dots are made up. The sizes of tubes and smears are about right',
      'In a real picture the dots are a computer’s best guess, each with a small error',
    ],
  },
  {
    id: 'electrons-see-the-wall',
    topic: 'microscopy',
    idea: 'Electron microscopy sees finer detail in fixed samples',
    kind: 'comparison',
    title: 'Light and electron microscopy compared',
    caption:
      'Both circles are 180 nanometers wide. Light shows one even glow. Electrons show two tubes and the proteins in their walls. But the cell must be fixed or frozen first.',
    place: 'light-and-electrons',
    notes: [
      { text: 'Light', sub: 'smaller than its smear', at: [-112, 93, 0], d: [0, -50], tone: '#2f6b48' },
      { text: 'Electrons', sub: 'single proteins, 4 nm apart', at: [112, 93, 0], d: [0, -50] },
    ],
    claims: [
      {
        id: 'em-atoms',
        text: 'With frozen proteins, electron microscopes have reached 1.25 Å. That is fine enough to see where single atoms are.',
        basis: 'measured',
        sources: [doi('10.1038/s41586-020-2833-4', 'Abstract: a 1.25 Å structure of apoferritin')],
      },
      {
        id: 'em-not-alive',
        text: 'The sample sits in a vacuum, which makes it very hard to look at living cells.',
        basis: 'measured',
        sources: [
          doi('10.1016/j.bpc.2024.107287', 'Abstract: "high vacuum environment (electron microscopy)"'),
        ],
      },
      {
        id: 'em-found-tubes',
        text: 'Microtubules were discovered with electron microscopes, in the 1950s.',
        basis: 'measured',
        sources: [
          doi(
            '10.1006/jsbi.1997.3854',
            'Abstract: "discovered by transmission electron microscopy in the late 1950s"',
          ),
        ],
        look: { height: 110, at: [66, 0, 0], mark: [66, 0, 12] },
      },
    ],
    simplified: [
      'Each ball stands for one protein. A real electron picture is gray and grainy, and shows this only after much averaging',
      'The position of the tubes is made up. Their width and their pattern are true',
    ],
  },
  {
    id: 'antibodies-carry-the-light',
    topic: 'fluorescence',
    idea: 'Labeled antibodies show where a protein is',
    kind: 'place',
    title: 'Immunofluorescence staining',
    caption:
      'A first antibody, in light blue, holds only the protein you look for. A second one, in violet, holds the first and carries a dye. Where it glows, there is the protein.',
    place: 'two-kinds-of-label',
    shot: { height: 122, wide: 0.9, at: [-62, 4, 0] },
    notes: [
      { text: 'First antibody', at: [-43.6, 27, 2.2], d: [60, -130], tone: '#2a6a94' },
      { text: 'Second antibody', sub: 'with a dye', at: [-29.5, 25, 4], d: [80, 110], tone: '#4a4580' },
      { text: 'Protein', sub: 'here a microtubule', at: [-66, -36, 12], d: [-190, 70], tone: '#24665a' },
    ],
    claims: [
      {
        id: 'antibody-actin',
        text: 'In 1974 an antibody against actin showed its threads running through whole cells.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.71.6.2268', 'Abstract: indirect immunofluorescence of actin filaments')],
      },
      {
        id: 'antibody-label-far',
        text: 'The dye does not sit on the protein itself. In this drawing it is up to 22 nm away, almost the width of the tube.',
        basis: 'modelled',
        sources: [
          pdb('1IGT', 'Size of one antibody, two of them end to end'),
          pdb('1JFF', 'Size of tubulin'),
        ],
        look: { height: 40, at: [-40, 26, 0], mark: [-28.7, 27.6, 3.8] },
      },
    ],
    simplified: [
      'The shapes are measured, but how they sit on the tube is placed by hand',
      'Only four pairs are shown. The cell must be opened first, so that antibodies can get in, and this kills it',
      'In the simple picture the dye is drawn as orange balls, larger than life',
    ],
  },
  {
    id: 'a-lamp-grown-onto-a-protein',
    topic: 'fluorescent-proteins',
    idea: 'Fusing GFP to a protein shows it in living cells',
    kind: 'place',
    title: 'GFP fusion proteins',
    caption:
      'Join the gene for GFP to the gene of your protein, and the cell builds both as one piece. The protein now glows by itself, while the cell lives on.',
    place: 'two-kinds-of-label',
    shot: { height: 122, wide: 0.9, at: [62, 4, 0] },
    notes: [
      { text: 'GFP', sub: 'the fluorescent part', at: [77, 20, 0], d: [90, -40], tone: '#2f6b48' },
      { text: 'Protein', sub: 'here a microtubule', at: [59, -36, 12], d: [-190, 60], tone: '#24665a' },
    ],
    claims: [
      {
        id: 'gfp-no-helper',
        text: 'GFP needs nothing else to glow, so it works in many kinds of living cells.',
        basis: 'measured',
        sources: [
          doi('10.1126/science.8303295', 'Abstract: no outside substrates or cofactors are required'),
        ],
      },
      {
        id: 'gfp-fusion-works',
        text: 'An early test in flies: a protein joined to GFP glowed, went to its usual place and still did its job.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/369400a0',
            'Abstract: the fusion "rescues an exu null allele" and has the usual pattern',
          ),
        ],
      },
      {
        id: 'gfp-tubulin-live',
        text: 'Living plant cells with GFP on their tubulin showed how microtubules rearrange after a cell divides.',
        basis: 'measured',
        sources: [doi('10.1093/pcp/pce091', 'Abstract: BY-2 cells stably expressing GFP-tubulin')],
      },
    ],
    simplified: [
      'The shapes are measured. The thin link and the places of the GFPs are drawn by hand',
      'Usually only some of the proteins carry GFP, because the cell also makes its own without one',
    ],
  },
  {
    id: 'near-and-far-signals',
    topic: 'protein-quality-and-signaling-basics',
    idea: 'Signals can act on the same cell, a neighbor or a distant organ',
    kind: 'comparison',
    title: 'Autocrine, paracrine and endocrine signaling',
    caption:
      'A cell sends out signal molecules, in red. They can land on the cell that sent them, on the cell next door, or travel with the blood to an organ far away.',
    place: 'reach-of-a-signal',
    notes: [
      { text: 'The same cell', at: [-60, -10.5, 0], d: [0, 100] },
      { text: 'A neighbor', at: [-13, -10, 0], d: [0, 100] },
      { text: 'A distant organ', sub: 'through the blood', at: [67, -22, 0], d: [-150, 60] },
      { text: 'Receptor', at: [-6.5, 8.5, 0], d: [-30, -110], tone: '#2f3f7c' },
    ],
    claims: [
      {
        id: 'signal-three-names',
        text: 'The three ways have names: autocrine for the same cell, paracrine for neighbors, endocrine for far away.',
        basis: 'measured',
        sources: [doi('10.1016/bs.ctdb.2026.04.009', 'Abstract, second sentence')],
      },
      {
        id: 'signal-insulin',
        text: 'Insulin is made in the pancreas. Through the blood it tells liver, muscle and fat to store sugar.',
        basis: 'measured',
        sources: [doi('10.3390/ijms22126403', 'Abstract, first and third sentence')],
        look: { height: 60, at: [56, 0, 0], mark: [56, 0, 2] },
      },
      {
        id: 'signal-itself',
        text: 'Some T cells answer to a signal they make themselves, called interleukin 2.',
        basis: 'measured',
        sources: [doi('10.1038/s43018-023-00612-0', 'Abstract: "autocrine IL-2-CD25 signaling"')],
        look: { height: 40, at: [-60, 3, 0], mark: [-60, 14, 0] },
      },
    ],
    simplified: [
      'Drawn by hand. The signals and receptors are drawn hundreds of times too large',
      'The way through the blood is really far longer than shown',
      'A single kind of signal can act in more than one of these ways',
    ],
  },
  {
    id: 'a-gene-cut-from-a-kit',
    topic: 'innate-and-adaptive-immunity',
    idea: 'Shuffled gene segments make huge antibody diversity',
    kind: 'process',
    title: 'V(D)J recombination',
    caption:
      'No one is born with a gene for every antibody. Each young B cell picks one V, one D and one J piece at random, joins them, and throws away the DNA in between.',
    place: 'antibody-gene',
    story: { seconds: 12 },
    notes: [
      { text: 'V pieces', at: [-46, -13, 0], d: [0, -90], tone: '#2f5f9c', when: [-0.2, 0.1] },
      { text: 'D pieces', at: [14, -13, 0], d: [0, -90], tone: '#a03c3a', when: [-0.2, 0.1] },
      { text: 'J pieces', at: [41, -13, 0], d: [0, -90], tone: '#2f6b48', when: [-0.2, 0.1] },
      { text: 'Cut out as a ring', at: [-16, 21, 0], d: [-130, -50], when: [0.92, 1.2] },
      { text: 'V, D and J in one gene', at: [-8, -17, 0], d: [-60, 110], when: [0.92, 1.2] },
    ],
    claims: [
      {
        id: 'vdj-order',
        text: 'D is joined to J first. Then V is joined to that pair, and the DNA in between is lost.',
        basis: 'measured',
        sources: [
          doi(
            '10.1002/j.1460-2075.1984.tb01955.x',
            'Abstract: "D-to-JH rearrangements generally occur first"',
          ),
        ],
      },
      {
        id: 'vdj-count',
        text: 'The human V region is 957,000 letters long. It holds 123 V pieces, and 39 of them are known to end up in antibodies.',
        basis: 'measured',
        sources: [doi('10.1084/jem.188.11.2151', 'Abstract')],
      },
      {
        id: 'vdj-trillion',
        text: 'Together with random letters at the seams and a second chain, people could make at least a trillion different antibodies.',
        basis: 'measured',
        sources: [doi('10.1038/s41586-019-0879-y', 'Abstract: "at least 10 to the 12 unique antibodies"')],
      },
      {
        id: 'vdj-rings',
        text: 'The DNA that is thrown away has been found in young immune cells of mice, closed into small rings.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/327242a0',
            'Abstract. Shown for T cell receptor genes, which are shuffled in the same way',
          ),
        ],
        look: { height: 40, at: [-16, 11, 0], story: 1, mark: [-16, 19, 0] },
      },
    ],
    simplified: [
      'Not to scale. There are far more pieces, and the DNA between them is much longer',
      'The cutting enzyme and the random letters added at the seams are left out',
      'Only the heavy chain is shown. The light chain is built in the same way, without D pieces',
    ],
  },
]
