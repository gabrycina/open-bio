import type { View } from '../types'

export const hivAndItsDrugs: View[] = [
  {
    id: 'hiv-takes-hold',
    topic: 'hiv-and-its-drugs',
    idea: 'HIV uses gp120 to bind CD4 and a coreceptor',
    kind: 'place',
    title: 'HIV entry: gp120 and CD4',
    caption:
      'gp120 sits on the outside of HIV. It grips CD4, a protein on some immune cells. Then it needs a second protein on the cell before the virus can enter.',
    place: 'gp120-and-cd4',
    notes: [
      { text: 'gp120', sub: 'on the virus', at: [-28, 22, 0], d: [-90, -90], tone: '#b0452b' },
      { text: 'CD4', sub: 'on the immune cell', at: [40, 2, 0], d: [60, 160], tone: '#2b56a0' },
      { text: 'One amino acid plugs a pocket', at: [-4.7, 7.4, -0.7], d: [190, -190] },
    ],
    claims: [
      {
        id: 'hiv-two-steps',
        text: 'To enter a cell, gp120 must meet CD4 first and then a second receptor.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1038/31405', locator: 'Abstract, first sentence' }],
      },
      {
        id: 'hiv-coreceptors',
        text: 'The second receptor is usually CCR5 or CXCR4.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1016/s0952-7915(97)80110-0', locator: 'Abstract' }],
      },
      {
        id: 'hiv-phe43',
        text: 'Phenylalanine 43 of CD4 reaches into gp120 and touches seven of its amino acids.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1GC1',
            locator: 'Coordinates: residues of chain G within 4.5 Å of residue 43 in chain C',
          },
        ],
        look: { height: 44, at: [-4, 5, 0], mark: [-4.7, 7.4, -0.7] },
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'Only the core of gp120 and half of the outer part of CD4 are shown',
      'The second receptor, the sugars on gp120 and an antibody from the crystal are left out',
    ],
  },
  {
    id: 'a-copy-that-can-be-stopped',
    topic: 'hiv-and-its-drugs',
    idea: 'Reverse transcriptase copies viral RNA to DNA; chain-ending drugs stop it',
    kind: 'place',
    title: 'HIV reverse transcriptase and chain terminators',
    caption:
      'Reverse transcriptase writes DNA along the genes of HIV. Some drugs are building blocks with no place to attach the next one. Copying stops there.',
    place: 'reverse-transcriptase',
    notes: [
      {
        text: 'Next building block',
        sub: 'waits at the growing end',
        at: [27.4, -18, -1],
        d: [150, 130],
        tone: '#98322f',
      },
      { text: 'New DNA strand', at: [-9, 15, 14], d: [50, -170], tone: '#2c3f86' },
      { text: 'Strand being copied', at: [-20, 27, 14], d: [-210, -40], tone: '#a85c1c' },
    ],
    claims: [
      {
        id: 'rt-dead-end',
        text: 'The new strand here ends in a stopper: its last building block lacks the oxygen that the next one attaches to.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.282.5394.1669',
            locator: "Abstract: a dideoxynucleotide at the 3'-primer terminus",
          },
          { type: 'pdb', id: '1RTD', locator: "Chain F: residue 22 has no O3', residue 21 has one" },
        ],
        look: { height: 50, at: [20, -14, 0], mark: [21.4, -16.5, -2.8] },
      },
      {
        id: 'rt-azt',
        text: 'The drug AZT binds this enzyme about 100 times better than one of our own DNA copying enzymes.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.83.21.8333',
            locator: 'Abstract, on its active form. It also says that AZT should end the growing strand',
          },
        ],
      },
    ],
    simplified: [
      'One moment of the process, not the whole motion',
      'In this crystal the strand being copied is DNA. It stands in for the RNA of the virus',
      'The enzyme was locked to the DNA to hold it still',
    ],
  },
  {
    id: 'a-drug-in-the-scissors',
    topic: 'hiv-and-its-drugs',
    idea: 'Protease cuts the polyprotein, and inhibitors fill its active site',
    kind: 'place',
    title: 'HIV protease inhibitors',
    caption:
      'HIV makes its proteins as one long chain, and protease cuts it into working parts. The drug indinavir fills the tunnel where the chain would lie.',
    place: 'hiv-protease',
    notes: [
      { text: 'Indinavir', sub: 'the drug', at: [-7, 5.5, 0], d: [-330, -110], tone: '#2f6e49' },
      { text: 'Flaps', sub: 'close over the tunnel', at: [8, 12.5, 0], d: [130, -110], tone: '#a85c1c' },
      { text: 'Cutting site', at: [0, -1, 0], d: [150, 270], tone: '#98322f' },
    ],
    claims: [
      {
        id: 'protease-asp25',
        text: 'The drug holds on to the two amino acids that do the cutting, one from each half.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1HSG',
            locator: 'Coordinates: O2 of indinavir is 2.6 to 3.0 Å from Asp 25 in chains A and B',
          },
        ],
        look: { height: 26, at: [0, 3, 0], mark: [0, 1.5, 0] },
      },
      {
        id: 'protease-essential',
        text: 'Virus particles with a broken protease could not infect cells.',
        basis: 'measured',
        sources: [
          { type: 'doi', id: '10.1073/pnas.85.13.4686', locator: 'Abstract: aspartic acid 25 was replaced' },
        ],
      },
      {
        id: 'protease-flaps',
        text: 'In the protease of the related virus HIV-2, the flaps close when this drug binds.',
        basis: 'measured',
        sources: [{ type: 'pubmed', id: '7929352', locator: 'Abstract, on L-735,524, now called indinavir' }],
      },
    ],
    simplified: ['The proteins of the virus that get cut are not shown', 'Water is left out'],
  },
]
