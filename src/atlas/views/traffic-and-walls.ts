import type { Source } from '../../content/citations'
import type { View } from '../types'

const pdb = (id: string, locator: string): Source => ({ type: 'pdb', id, locator }),
  doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })

export const trafficAndWalls: View[] = [
  {
    id: 'the-gate-of-the-nucleus',
    topic: 'protein-traffic',
    idea: 'Proteins with a nuclear localization sequence pass the nuclear pore',
    kind: 'process',
    title: 'Nuclear import through the nuclear pore',
    caption:
      'Two copies of one protein, in blue. One carries the address, in red. Importin takes hold of it and brings it through the pore. The other one stays out.',
    place: 'nuclear-pore',
    story: { seconds: 12 },
    notes: [
      { text: 'With an address', at: [-190, 560, 120], d: [-60, -60], tone: '#a02c2a', when: [-1, 0.14] },
      { text: 'Importin', at: [-532, 474, 160], d: [-60, 0], tone: '#1f6f60', when: [-1, 0.03] },
      { text: 'Without', at: [380, 520, 130], d: [60, -50], tone: '#2b56a0', when: [0.9, 2] },
      { text: 'In the nucleus', at: [130, -475, 110], d: [150, 10], tone: '#a02c2a', when: [0.95, 2] },
      {
        text: 'Two membranes',
        sub: 'the wall of the nucleus',
        at: [-800, -135, 0],
        d: [30, 170],
        tone: '#a5432c',
      },
    ],
    claims: [
      {
        id: 'pore-needs-address',
        text: 'Pyruvate kinase normally stays outside the nucleus. With the address added to it, it gathers inside.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/0092-8674(84)90457-4',
            'Abstract, on pyruvate kinase, "normally a cytoplasmic protein"',
          ),
        ],
        look: { story: 1, mark: [130, -475, 110] },
      },
      {
        id: 'pore-thousand',
        text: 'The human pore is built from about 1000 proteins of some 30 kinds. Loose threads reach into its channel and touch what passes.',
        basis: 'measured',
        sources: [doi('10.1126/science.abm9506', 'Abstract, introduction')],
        look: { story: 0, mark: [0, 0, -200] },
      },
      {
        id: 'pore-lets-through',
        text: 'Cargo up to about 39 nanometers wide can be carried through.',
        basis: 'measured',
        sources: [doi('10.1091/mbc.01-06-0308', 'Abstract: "diameter close to 39 nm could be translocated"')],
        look: { story: 0.45, mark: [0, 60, 60] },
      },
    ],
    simplified: [
      'The proteins have measured shapes. The membranes, the loose threads and all ways are drawn',
      'The front three of eight parts are cut away. There are far more threads than shown, and they never hold still',
      'Importin and cargo are drawn a third too large. Importin beta and Ran, which help, are left out',
    ],
  },
  {
    id: 'tagged-and-taken-apart',
    topic: 'protein-quality-and-signaling-basics',
    idea: 'Ubiquitin tags misfolded proteins for the proteasome',
    kind: 'process',
    title: 'Ubiquitin-proteasome system',
    caption:
      'A chain of ubiquitin, in yellow, marks a protein as waste. The proteasome holds the chain, pulls the protein in like a thread and cuts it into short pieces.',
    place: 'proteasome',
    story: { seconds: 13 },
    notes: [
      { text: 'Ubiquitin', sub: 'the tag', at: [104, 137, 0], d: [90, 60], tone: '#96700a', when: [0.17, 2] },
      { text: 'Motors', sub: 'they pull', at: [-30, 48, 0], d: [-190, 0], tone: '#b86a08' },
      { text: 'Room with the cutters', at: [-14, -62, 0], d: [-210, 30], tone: '#1f6f60' },
      { text: 'Pieces', at: [40, -178, 20], d: [130, 0], tone: '#8a2f5c', when: [0.96, 2] },
    ],
    claims: [
      {
        id: 'tag-four',
        text: 'Four ubiquitins in a row are the shortest tag that works well.',
        basis: 'measured',
        sources: [doi('10.1093/emboj/19.1.94', 'Abstract: "tetraubiquitin is the minimum signal"')],
        look: { story: 0.25, height: 200, at: [60, 110, 0], mark: [104, 137, 0] },
      },
      {
        id: 'motors-pull',
        text: 'Six motors burn ATP to unfold the protein and pull it through. The ubiquitin is taken off on the way.',
        basis: 'measured',
        sources: [
          doi('10.1126/science.aav0725', 'Abstract: "unfolds and translocates targeted protein substrates"'),
          pdb('6MSE', 'Chains A to F, with the thread as chain v'),
        ],
        look: { story: 0.45, height: 200, at: [0, 50, 0], mark: [0, 48, 6] },
      },
      {
        id: 'cutters-inside',
        text: 'The cutters sit inside a closed barrel of four rings, so they do not harm the rest of the cell.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/386463a0',
            'Abstract: the interior "harbours the active sites" and is reached only by narrow entrances',
          ),
        ],
        look: { story: 0.6, height: 220, at: [0, -66, 0], mark: [0, -62, 4] },
      },
    ],
    simplified: [
      'The machine, the first ubiquitin and the thread between the motors are measured. The rest of the way is drawn',
      'The front is cut away. Many proteasomes have a second cap at the other end',
      'The protein is drawn as a string of beads. In truth the parts of the machine move with every pull',
    ],
  },
  {
    id: 'a-signal-makes-a-pair',
    topic: 'signaling-pathways',
    idea: 'Receptor tyrosine kinases pair up and phosphorylate each other',
    kind: 'process',
    title: 'Receptor tyrosine kinase dimerization',
    caption:
      'A growth signal, in yellow, lands on two receptors and brings them together. Inside the cell, each one now puts phosphate, in red, on the tail of the other.',
    place: 'egf-receptor',
    story: { seconds: 11 },
    notes: [
      {
        text: 'Growth signal',
        sub: 'EGF',
        at: [-139, 141, 14],
        d: [-10, 80],
        tone: '#96700a',
        when: [-1, 0.03],
      },
      {
        text: 'Growth signal',
        sub: 'EGF',
        at: [46, 106, 24],
        d: [150, -20],
        tone: '#96700a',
        when: [0.5, 2],
      },
      {
        text: 'Kinases',
        sub: 'switched on as a pair',
        at: [30, -70, 10],
        d: [190, -30],
        tone: '#2b56a0',
        when: [0.5, 2],
      },
      { text: 'Phosphate', at: [-106.5, -103.9, 10.7], d: [-60, -90], tone: '#a02c2a', when: [0.95, 2] },
    ],
    claims: [
      {
        id: 'egf-makes-pair',
        text: 'EGF brings two receptors together. They touch each other outside the cell; the two signals do not touch.',
        basis: 'measured',
        sources: [
          doi('10.1128/MCB.00742-10', 'Abstract: "dimerized by epidermal growth factor"'),
          pdb('3NJP', 'Chains A and B touch; chains C and D sit on opposite sides'),
        ],
        look: { story: 0.5, height: 190, at: [0, 90, 0], mark: [0, 95, 20] },
      },
      {
        id: 'kinase-leans',
        text: 'Inside, one kinase leans on the other and switches it on.',
        basis: 'measured',
        sources: [doi('10.1016/j.cell.2006.05.013', 'Abstract: "formation of an asymmetric dimer"')],
        look: { story: 0.55, height: 130, at: [0, -80, 0], mark: [0, -80, 20] },
      },
      {
        id: 'receptors-mark-each-other',
        text: 'In living cells, one receptor puts phosphate on another.',
        basis: 'measured',
        sources: [
          doi(
            '10.1128/mcb.10.8.4035-4044.1990',
            'Abstract: "EGF receptor cross-phosphorylation in living cells"',
          ),
        ],
        look: { story: 1, height: 150, at: [0, -90, 0], mark: [-81.2, -97.3, 13.8] },
      },
    ],
    simplified: [
      'The outer parts, the crossings and the kinases are measured, each as a pair. The threads, the tails and the meeting are drawn',
      'Before the signal comes, the outer part is folded up. That is not shown',
      'Sugars on the outer part, and ATP, which gives the phosphate, are left out',
    ],
  },
  {
    id: 'two-ways-to-stop-a-wall',
    topic: 'bacteria-and-cell-walls',
    idea: 'Penicillin and vancomycin block wall cross-links in different ways',
    kind: 'comparison',
    title: 'Cell wall inhibition by penicillin and vancomycin',
    caption:
      'Bacteria tie their wall together with cross-links. Penicillin, left, jams the enzyme that ties them. Vancomycin, right, wraps the piece to be tied.',
    place: 'penicillin-and-vancomycin',
    notes: [
      {
        text: 'Penicillin',
        sub: 'stuck to the enzyme for good',
        at: [-33.8, -5.7, 5.7],
        d: [-20, 225],
        tone: '#a5432c',
      },
      { text: 'Enzyme', sub: 'ties the wall together', at: [-46, 14, 14], d: [-30, -165], tone: '#5b3a7a' },
      { text: 'Vancomycin', at: [48, -13, 6], d: [30, 130], tone: '#a5432c' },
      { text: 'End of a wall piece', at: [33, 24, 0], d: [-20, -100], tone: '#1f6f60' },
    ],
    claims: [
      {
        id: 'penicillin-looks-alike',
        text: 'Penicillin resembles the end of a wall piece, D-alanyl-D-alanine. So the enzyme takes it for the real thing.',
        basis: 'measured',
        sources: [doi('10.1016/j.jmb.2004.10.076', 'Abstract: "they mimic the D-alanyl-D-alanine motif"')],
        look: { height: 46, at: [-34, -4, 0], mark: [-33.8, -5.7, 5.7] },
      },
      {
        id: 'penicillin-bond',
        text: 'Then it stays: a chemical bond, 1.4 Å long, ties penicillin to one serine of the enzyme.',
        basis: 'measured',
        sources: [pdb('1PWC', 'OG of Ser 62 to the nearest atom of PNM 400')],
        look: { height: 30, at: [-34, -5, 4], mark: [-33.8, -5.7, 5.7] },
      },
      {
        id: 'vancomycin-wraps',
        text: 'Vancomycin leaves the enzyme alone. It holds the two D-alanines at the end of the wall piece, so they cannot be tied.',
        basis: 'measured',
        sources: [
          doi(
            '10.3389/fmicb.2018.01175',
            'Abstract: "inhibits transpeptidation during cell wall synthesis by binding to the D-Ala-D-Ala termini"',
          ),
          pdb('1FVM', 'Chains A and G'),
        ],
        look: { height: 56, at: [38, 4, 0], mark: [39, 4, 6] },
      },
    ],
    simplified: [
      'The right side is drawn 2.6 times larger than the left. Vancomycin is much smaller than an enzyme',
      'Vancomycin is shown without its sugars, and as one of the two that sit back to back in the crystal',
      'The enzyme is from a soil bacterium. Of the wall, only a short end piece is shown',
    ],
  },
  {
    id: 'thrown-out-again',
    topic: 'viruses-and-efflux-pumps',
    idea: 'Efflux pumps throw antibiotics back out',
    kind: 'process',
    title: 'Antibiotic efflux pumps',
    caption:
      'This pump of E. coli reaches through both of its membranes. It catches antibiotics, in red, and pushes them out before they can do harm.',
    place: 'efflux-pump',
    story: { seconds: 11 },
    notes: [
      { text: 'Outer membrane', at: [-120, 190, 0], d: [-20, 90] },
      { text: 'Inner membrane', at: [-120, -93, 0], d: [-20, -90] },
      { text: 'The pump grips the drug here', at: [25.7, -39.5, 4], d: [230, -80], tone: '#1f6f60' },
      { text: 'Channel to the outside', at: [10, 120, 0], d: [190, -20], tone: '#2b56a0' },
    ],
    claims: [
      {
        id: 'pump-spans-both',
        text: 'Three proteins make one machine across both membranes. It is 34 nanometers long.',
        basis: 'measured',
        sources: [
          doi('10.1038/nature13205', 'Abstract: "span both inner and outer membranes"'),
          pdb('5O66', 'Extent of the CA atoms along the axis: 339 Å'),
        ],
        look: { story: 0, mark: [0, 40, 0] },
      },
      {
        id: 'pump-many-drugs',
        text: 'It takes many antibiotics that look nothing alike, so one pump gives resistance to several drugs.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/nature13205',
            'Abstract: "a diverse array of compounds with little chemical similarity"',
          ),
        ],
        look: { story: 0.5, height: 200, at: [20, -30, 0], mark: [25.7, -39.5, 4] },
      },
      {
        id: 'pump-three-turns',
        text: 'The green part is three equal proteins that take turns: one takes a drug in, one holds it, one lets it go upwards.',
        basis: 'measured',
        sources: [
          doi(
            '10.1038/nature05076',
            'Abstract: "drugs are exported by a three-step functionally rotating mechanism"',
          ),
        ],
        look: { story: 0.3, height: 170, at: [0, -60, 0], mark: [0, -50, 0] },
      },
    ],
    simplified: [
      'The pump is measured. The membranes and the ways of the drugs are drawn, and the pump’s own movement is not shown',
      'The front half is cut away',
      'The drug is minocycline, drawn a quarter too large. Its seat comes from a second structure of the same part',
      'The wall between the two membranes is left out',
    ],
  },
]
