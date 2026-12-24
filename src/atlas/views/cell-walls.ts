import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  pdb = (id: string, locator: string): Source => ({ type: 'pdb', id, locator })

export const cellWalls: View[] = [
  {
    id: 'a-net-against-bursting',
    topic: 'bacteria-and-cell-walls',
    idea: 'A mesh of peptidoglycan stops bacteria from bursting',
    kind: 'place',
    title: 'Peptidoglycan cell wall',
    caption:
      'The inside of a bacterium pushes outwards. A net around the cell, made of peptidoglycan, holds it. On the right the net is torn: the cell bulges out and will burst.',
    place: 'peptidoglycan-net',
    notes: [
      {
        text: 'Strands of sugar',
        sub: 'run around like hoops',
        at: [-1.42, 0.5, 0.4],
        d: [-90, -210],
        tone: '#1f6f60',
      },
      {
        text: 'Short links',
        sub: 'join strand to strand',
        at: [-1.2, -0.55, 0.52],
        d: [-150, 110],
        tone: '#96700a',
      },
      {
        text: 'The cell bulges out',
        sub: 'where the net is torn',
        at: [1.5, 0.3, 0.9],
        d: [60, -170],
        tone: '#a5432c',
      },
    ],
    claims: [
      {
        id: 'hoops-one-layer',
        text: 'In bacteria like E. coli the net is a single layer. Its strands run around the cell like untidy hoops.',
        basis: 'measured',
        sources: [
          doi(
            '10.1073/pnas.0808035105',
            'Abstract: "encircling the cell in a disorganized hoop-like fashion"',
          ),
        ],
        look: { height: 1.3, at: [-1.05, 0.1, 0], mark: [-1.05, 0.1, 0.56] },
      },
      {
        id: 'ecoli-pressure',
        text: 'The inside of an E. coli cell pushes on its wall with 29 kilopascals, almost a third of the pressure of the air around us.',
        basis: 'measured',
        sources: [
          doi(
            '10.1103/PhysRevLett.107.158101',
            'Abstract: "the turgor pressure in living cells E. coli is 29±3 kPa"',
          ),
        ],
      },
      {
        id: 'bulge-then-burst',
        text: 'Drugs like penicillin stop the building of the net. The cells grow long, form a bulge, and burst.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.molcel.2012.09.016',
            'Abstract: "elongation, bulge formation, bulge stagnation, and lysis"',
          ),
        ],
        look: { height: 1.5, at: [1.2, 0.15, 0], mark: [1.5, 0.3, 0.9] },
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion. Drawn by hand',
      'The net is drawn far too coarse and too thick. In a real cell it is far too fine to see at this size',
      'The outer membrane, which lies over the net in E. coli, is left out',
    ],
  },
  {
    id: 'thick-or-thin-wall',
    topic: 'bacteria-and-cell-walls',
    idea: 'Gram stain tells thick walls from thin double-membrane ones',
    kind: 'comparison',
    title: 'Gram-positive and Gram-negative cell walls',
    caption:
      'Both kinds of bacteria take up a purple dye. Then comes a wash with alcohol. The thick wall on the left keeps the dye in. The thin one on the right lets it go.',
    place: 'gram-stain',
    story: { seconds: 13 },
    notes: [
      {
        text: 'Thick wall',
        sub: 'Gram-positive',
        at: [-430, 575, 0],
        d: [0, -70],
        when: [0.22, 2],
        tone: '#1f6f60',
      },
      {
        text: 'Thin wall',
        sub: 'Gram-negative',
        at: [230, 180, 0],
        d: [0, -170],
        when: [0.22, 0.45],
        tone: '#1f6f60',
      },
      {
        text: 'Thin wall',
        sub: 'Gram-negative',
        at: [230, 180, 0],
        d: [0, -110],
        when: [0.86, 2],
        tone: '#1f6f60',
      },
      {
        text: 'Second membrane',
        sub: 'only here',
        at: [560, 306, 0],
        d: [0, -84],
        when: [0.22, 0.45],
        tone: '#5b6070',
      },
      { text: 'Dye stays', at: [-430, -230, 0], d: [0, 80], when: [0.9, 2], tone: '#5b3a7a' },
      { text: 'Dye is washed out', at: [430, -30, 0], d: [0, 110], when: [0.97, 2], tone: '#5b3a7a' },
    ],
    claims: [
      {
        id: 'stain-kept-or-lost',
        text: 'In a microscope the dye stayed inside the thick-walled B. subtilis. From E. coli the alcohol took it out, and the outer membrane came off.',
        basis: 'measured',
        sources: [doi('10.1128/jb.156.2.846-858.1983', 'Abstract, on the ethanol decolorization step')],
        look: { story: 0.64 },
      },
      {
        id: 'subtilis-wall-33',
        text: 'The wall of B. subtilis is 33 nanometers thick, with a gap of 22 nanometers below it.',
        basis: 'measured',
        sources: [
          doi(
            '10.1111/j.1365-2958.2005.04535.x',
            'Abstract: "a low-density 22 nm region above which a higher-density 33 nm region"',
          ),
        ],
        look: { story: 0.42, height: 760, at: [-430, 300, 0], mark: [-430, 400, 0] },
      },
      {
        id: 'two-groups-of-walls',
        text: 'Most bacteria belong to one of these two groups: a thick wall alone, or a thin wall under a second membrane.',
        basis: 'measured',
        sources: [
          doi('10.1101/cshperspect.a000414', 'Abstract, first half'),
          pdb('5O66', 'Coordinates of a pump that spans both membranes of E. coli'),
        ],
        look: { story: 0.42, height: 560, at: [430, 130, 0], mark: [430, 178, 0] },
      },
    ],
    simplified: [
      'Drawn by hand at one scale, from measured distances. The dye is drawn far too large',
      'The real wall is a finer and less tidy net. Long acid threads that run through the thick wall are left out',
      'Two steps are left out: iodine, which makes the dye clump, and a pink dye that colors the washed cells at the end',
    ],
  },
]
