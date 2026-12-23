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
    title: 'Made straight through a membrane',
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
    title: 'Small tags, new places',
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
]
