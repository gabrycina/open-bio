import type { View } from '../types'

export const enzymes: View[] = [
  {
    id: 'a-groove-for-sugar',
    topic: 'enzymes-and-hemoglobin',
    idea: 'A substrate fits an active site and is held by weak forces',
    kind: 'place',
    title: 'Enzyme active site and substrate binding',
    caption:
      'Lysozyme is an enzyme that cuts sugar chains. Three sugars lie in its groove here. Many weak bonds, none of them permanent, hold them in place.',
    place: 'lysozyme',
    notes: [
      {
        text: 'Sugar chain',
        sub: 'three units long',
        at: [-1.3, -9.2, 9.9],
        d: [-250, 40],
        tone: '#96700a',
      },
      {
        text: 'Groove',
        sub: 'the part that touches',
        at: [8, -17, 9],
        d: [110, 20],
        tone: '#5b3a7a',
      },
      {
        text: 'Enzyme',
        at: [-14, 8, 4],
        d: [-140, -60],
        tone: '#2c3570',
      },
    ],
    claims: [
      {
        id: 'lysozyme-hydrogen-bonds',
        text: 'Six pairs of atoms are close enough for hydrogen bonds between the enzyme and the sugars.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1HEW',
            locator: 'N and O atoms of chain A within 3.25 Å of N and O atoms of the three NAG units',
          },
        ],
        look: {
          height: 30,
          at: [-1, -8, 8],
          mark: [-1.3, -9.2, 9.9],
        },
      },
      {
        id: 'lysozyme-specific',
        text: 'The enzyme recognizes the sugar mainly through a network of hydrogen bonds.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1016/0022-2836(92)90548-X',
            locator: 'Abstract: specificity "generated primarily by an extensive network of hydrogen bonds"',
          },
        ],
      },
      {
        id: 'lysozyme-first-enzyme',
        text: 'This enzyme, from hen egg white, was the first whose shape was solved with X-rays.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1038/35090602',
            locator: 'Abstract, first sentence',
          },
        ],
      },
    ],
    simplified: [
      'The sugars fill only a part of the groove and are not cut in this position',
      'Hydrogen atoms and water are left out',
    ],
  },
  {
    id: 'four-chains-four-irons',
    topic: 'enzymes-and-hemoglobin',
    idea: 'Hemoglobin is a tetramer that carries oxygen in red cells',
    kind: 'place',
    title: 'Hemoglobin structure and oxygen binding',
    caption:
      'Hemoglobin is a team of four chains. Each holds a flat red ring, the heme, with an iron atom in its center. That is where oxygen, in black, sits.',
    place: 'hemoglobin',
    notes: [
      {
        text: 'Heme',
        sub: 'with iron in its center',
        at: [18.4, 9.2, 9.4],
        d: [120, -150],
        tone: '#b3252a',
      },
      {
        text: 'Oxygen',
        at: [-0.5, 18.6, -4.6],
        d: [-230, -70],
      },
      {
        text: 'One of four chains',
        at: [-31, 3, 7],
        d: [-30, 200],
        tone: '#3a4fc4',
      },
    ],
    claims: [
      {
        id: 'hemoglobin-four-hemes',
        text: 'There are four chains, and each one holds one heme.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1GZX',
            locator: 'Chains A, B, C and D and their HEM groups',
          },
        ],
      },
      {
        id: 'oxygen-on-iron',
        text: 'In this structure all four irons carry an oxygen molecule, 1.6 to 1.9 Å away.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1GZX',
            locator: 'Distances from FE of HEM to the nearest atom of OXY',
          },
        ],
        look: {
          height: 24,
          at: [18.4, 9.2, 9.4],
          mark: [18.4, 9.2, 9.4],
        },
      },
      {
        id: 'hemoglobin-teamwork',
        text: 'The four seats help each other: oxygen on one makes it easier for the others to bind.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1006/JMBI.1996.0124',
            locator: 'Abstract, on cooperative binding',
          },
        ],
      },
    ],
    simplified: [
      'The chains are drawn as ribbons, without their side chains',
      'Hemoglobin changes its shape as it takes up oxygen. This is one of its shapes',
    ],
  },
  {
    id: 'one-change-one-sticky-patch',
    topic: 'enzymes-and-hemoglobin',
    idea: 'A single glutamic acid to valine change makes a sticky patch and sickles cells',
    kind: 'zoom',
    title: 'Sickle cell hemoglobin',
    caption:
      'In sickle hemoglobin one amino acid is different: a valine, in black. It slots into a pocket of the next molecule, in red. Molecule by molecule, long fibers grow.',
    place: 'sickle-hemoglobin',
    notes: [
      {
        text: 'Changed amino acid',
        sub: 'valine 6',
        at: [0.1, -3, -3.3],
        d: [14, 250],
      },
      {
        text: 'Pocket',
        sub: 'on the next molecule',
        at: [3, -1.2, -1.9],
        d: [-20, -190],
        tone: '#b3252a',
      },
      {
        text: 'One hemoglobin',
        at: [-30, -26, 0],
        d: [-60, 50],
        tone: '#3a4fc4',
      },
      {
        text: 'The next one',
        at: [32, -24, 0],
        d: [20, 60],
        tone: '#b86a08',
      },
    ],
    claims: [
      {
        id: 'sickle-one-change',
        text: 'Sickle hemoglobin has valine in the place of glutamic acid, at position 6 of its beta chains.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1006/jmbi.1997.1253',
            locator: 'Abstract, on the change from beta Glu6 to Val',
          },
          {
            type: 'pdb',
            id: '2HBS',
            locator: 'Residue 6 of chains B, D, F and H',
          },
        ],
        look: {
          height: 30,
          at: [0.1, -3, -3.3],
          mark: [0.1, -3, -3.3],
        },
      },
      {
        id: 'sickle-pocket',
        text: 'The valine sits in a pocket between two helices of the other molecule. Oily contacts help to hold it there.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1006/jmbi.1997.1253',
            locator: 'Abstract: "a pocket between the E and F helices on another tetramer"',
          },
        ],
        look: {
          height: 30,
          at: [3, -1.2, -1.9],
          mark: [3, -1.2, -1.9],
        },
      },
      {
        id: 'sickle-fibers',
        text: 'Double rows of such molecules are the building block of the fibers in sickle cells.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1006/jmbi.1997.1253',
            locator: 'Abstract: "the fundamental building block of the intracellular sickle cell fiber"',
          },
        ],
      },
    ],
    simplified: [
      'Only two molecules of a long fiber are shown, and not the cell',
      'The four hemes of each molecule are left out',
    ],
  },
]
