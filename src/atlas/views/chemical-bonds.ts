import type { View } from '../types'

export const chemicalBonds: View[] = [
  {
    id: 'elements-of-life',
    topic: 'chemical-bonds-lipids-and-membranes',
    idea: 'A few elements (C, H, N, O, P, S) make up most of a cell',
    kind: 'data',
    title: 'Elemental composition of cells',
    caption:
      'Take the water out of a cell, and almost every atom left is hydrogen, carbon, oxygen or nitrogen.',
    place: 'phospholipid',
    board: {
      form: 'bars',
      title: 'Of every 100 of these atoms in a dried bacterium',
      // atoms for each carbon atom, printed as a share of all four
      rows: [
        { name: 'Hydrogen', value: 1.77, show: '51' },
        { name: 'Carbon', value: 1, show: '29' },
        { name: 'Oxygen', value: 0.49, show: '14' },
        { name: 'Nitrogen', value: 0.24, show: '7' },
      ],
      foot: 'Phosphorus and sulfur are also there, in amounts too small for this count.',
    },
    notes: [
      {
        text: 'Phosphorus',
        sub: 'one atom in this lipid',
        at: [0.55, 11.1, -0.67],
        d: [120, -30],
        tone: '#b86a08',
      },
      { text: 'Nitrogen', sub: 'one atom', at: [-0.57, 15.94, -0.36], d: [-110, 20], tone: '#2b56c4' },
      { text: 'Carbon', at: [3.36, 0.18, 1.14], d: [110, 40], tone: '#96700a' },
    ],
    claims: [
      {
        id: 'elements-ratio',
        text: 'For every nitrogen atom, a dried E. coli cell holds about 4 carbon, 7 hydrogen and 2 oxygen atoms.',
        basis: 'measured',
        sources: [{ type: 'bionumbers', id: '101800', locator: 'Empirical composition C:H1.77:O0.49:N0.24' }],
      },
      {
        id: 'elements-lipid',
        text: 'A membrane lipid holds carbon, hydrogen, oxygen, one nitrogen and one phosphorus.',
        basis: 'measured',
        sources: [{ type: 'ligand', id: 'POV', locator: 'Chemical formula C42 H82 N O8 P' }],
        look: { mark: [0.55, 11.1, -0.67] },
      },
    ],
    simplified: ['Atoms are drawn smaller than they are, so the bonds can be seen'],
  },
  {
    id: 'strong-and-weak-bonds',
    topic: 'chemical-bonds-lipids-and-membranes',
    idea: 'Covalent bonds are strong; hydrogen bonds, charge and packing forces are weak but add up',
    kind: 'comparison',
    title: 'Covalent and hydrogen bonds',
    caption:
      'Solid rods are covalent bonds, which hold a molecule together. Dashes are hydrogen bonds: longer, weaker, easy to open.',
    place: 'base-pairs',
    notes: [
      { text: 'Covalent bond', sub: 'about 1.5 Å', at: [-4.38, 1.91, -0.31], d: [60, -110] },
      { text: 'Hydrogen bond', sub: 'about 2.9 Å', at: [-8.1, 1.95, 0], d: [-40, -110], tone: '#d42f70' },
    ],
    claims: [
      {
        id: 'bonds-covalent-length',
        text: 'Neighboring carbon atoms joined by a covalent bond are about 1.5 Å apart.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1BNA', locator: 'Coordinates: residue B20, C5 to C7 is 1.50 Å' }],
        look: { height: 11, at: [-6, 0.4, 0], mark: [-4.38, 1.91, -0.31] },
      },
      {
        id: 'bonds-hydrogen-length',
        text: 'The atoms joined by a hydrogen bond between A and T are about 2.7 to 2.9 Å apart.',
        basis: 'measured',
        sources: [
          { type: 'pdb', id: '1BNA', locator: 'Coordinates: A5 N6 to B20 O4 is 2.91 Å; N1 to N3 is 2.70 Å' },
        ],
        look: { height: 11, at: [-8.5, 0, 0], mark: [-8.1, 1.95, 0] },
      },
      {
        id: 'bonds-weak',
        text: 'Hydrogen bonds are weak one at a time, but many together hold a structure firmly.',
        basis: 'illustrated',
        sources: [
          {
            type: 'openstax',
            id: '2-1-atoms-isotopes-ions-and-molecules-the-building-blocks',
            locator: 'Section "Hydrogen Bonds"',
          },
        ],
      },
    ],
    simplified: ['Hydrogen atoms are left out, because this crystal does not show them'],
  },
  {
    id: 'oil-hides-from-water',
    topic: 'chemical-bonds-lipids-and-membranes',
    idea: 'Hydrophobic parts cluster away from water',
    kind: 'process',
    title: 'Hydrophobic effect and micelles',
    caption:
      'Oily tails drift in water until they meet. Together they touch less water, so they stay together, heads on the outside.',
    place: 'micelle',
    story: { seconds: 7 },
    notes: [
      {
        text: 'Head',
        sub: 'likes water',
        at: [1.7, 1.6, 0.8],
        d: [110, -60],
        tone: '#2467bd',
        when: [0.86, 1.1],
      },
      { text: 'Tails', sub: 'avoid water', at: [0, 0, 1], d: [-120, 70], tone: '#96700a', when: [0.86, 1.1] },
    ],
    claims: [
      {
        id: 'oil-effect',
        text: 'Oily molecules gather because water pushes them together, not because they attract each other strongly.',
        basis: 'illustrated',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.653353',
            locator: 'Abstract: "based on repulsion by the solvent instead of attractive forces"',
          },
        ],
        look: { story: 1, mark: [0, 0, 1] },
      },
    ],
    simplified: [
      'Shapes and motion are drawn, not simulated',
      'Only a small part of the water is shown',
      'Real drops keep changing their members',
    ],
  },
  {
    id: 'membranes-build-themselves',
    topic: 'chemical-bonds-lipids-and-membranes',
    idea: 'Phospholipids assemble into bilayers on their own',
    kind: 'process',
    title: 'Lipid bilayer self-assembly',
    caption:
      'Loose lipids clump, spread into a bilayer, a sheet two layers thick, and close into a vesicle. Nothing directs them.',
    place: 'assembly',
    story: { seconds: 12 },
    notes: [
      { text: 'Loose lipids', at: [-14, 8, 6], d: [-60, -70], when: [-1, 0.12] },
      { text: 'Bilayer', at: [15, 0, 6], d: [90, -90], when: [0.52, 0.64] },
      {
        text: 'Closed vesicle',
        sub: 'water inside and outside',
        at: [7, 8, 6],
        d: [110, -70],
        when: [0.94, 2],
      },
    ],
    claims: [
      {
        id: 'bilayer-spontaneous',
        text: 'The same effect that gathers oil also assembles cell membranes, and keeps them fluid.',
        basis: 'illustrated',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.653353',
            locator: 'Abstract: "responsible for assembly of membranes of cells"',
          },
        ],
        look: { story: 0.56, mark: [15, 0, 6] },
      },
      {
        id: 'bilayer-vesicles',
        text: 'Phospholipids in water form closed membranes that hold ions inside.',
        basis: 'illustrated',
        sources: [
          {
            type: 'doi',
            id: '10.1016/S0022-2836(65)80093-6',
            locator: 'Title: diffusion of ions across the layers of swollen phospholipids',
          },
        ],
        look: { story: 1, mark: [7, 8, 6] },
      },
    ],
    simplified: [
      'The path from loose lipids to a vesicle is drawn, not simulated',
      'Lipids are drawn more thinly spread than in a real membrane, so their tails can be seen',
    ],
  },
  {
    id: 'straight-and-bent-fats',
    topic: 'chemical-bonds-lipids-and-membranes',
    idea: 'Saturated, cis and trans fatty acids pack differently',
    kind: 'comparison',
    title: 'Saturated, trans and cis fatty acids',
    caption:
      'One double bond makes the difference. In a trans fat the chain stays straight; in a cis fat it bends, and neighbors cannot come close.',
    place: 'fatty-acids',
    notes: [
      { text: 'Saturated', sub: 'stearic acid', at: [-26, 10, 0], d: [-30, -56], tone: '#96700a' },
      { text: 'Trans', sub: 'elaidic acid', at: [-4.6, 10, 0], d: [-30, -56], tone: '#a4541a' },
      { text: 'Cis', sub: 'oleic acid', at: [18, 10, 0], d: [-10, -66], tone: '#b12c50' },
    ],
    claims: [
      {
        id: 'fats-same-length',
        text: 'All three have 18 carbon atoms. Stearic acid has no double bond; the other two have one, in the same place.',
        basis: 'measured',
        sources: [
          { type: 'ligand', id: 'STE', locator: 'Formula C18 H36 O2' },
          { type: 'ligand', id: 'ELA', locator: 'Formula C18 H34 O2, name 9-octadecenoic acid' },
          { type: 'ligand', id: 'OLA', locator: 'Formula C18 H34 O2' },
        ],
        look: { mark: [-25.85, 0, 0.8] },
      },
      {
        id: 'fats-bend',
        text: 'The cis double bond of oleic acid puts a bend in the chain; the trans double bond of elaidic acid does not.',
        basis: 'modelled',
        sources: [
          { type: 'ligand', id: 'OLA', locator: 'Ideal coordinates' },
          { type: 'ligand', id: 'ELA', locator: 'Ideal coordinates' },
        ],
        look: { height: 34, at: [12, 0, 4], mark: [17.2, -0.5, 6.1] },
      },
    ],
    simplified: [
      'The single molecules are real shapes; the way they are stacked is drawn',
      'In a warm membrane the chains also wriggle',
    ],
  },
  {
    id: 'how-fat-travels',
    topic: 'chemical-bonds-lipids-and-membranes',
    idea: 'Cholesterol and lipoproteins carry fats through blood',
    kind: 'place',
    title: 'LDL and lipid transport in blood',
    caption:
      'Fat does not dissolve in blood, so it rides inside particles like this one. It is cut open here to show its oily core.',
    place: 'ldl',
    notes: [
      { text: 'Oily core', sub: 'cholesterol, stored', at: [3, 2.5, 3], d: [300, -190], tone: '#96700a' },
      { text: 'One long protein', sub: 'apoB-100', at: [-8.5, 4, 7], d: [-110, -60], tone: '#187563' },
      { text: 'Lipid coat', sub: 'a single layer', at: [-4, -8, 7.4], d: [-110, 60], tone: '#2467bd' },
    ],
    claims: [
      {
        id: 'ldl-job',
        text: 'LDL particles carry cholesterol from the blood into cells, which catch them with the LDL receptor.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1073/pnas.0908004107', locator: 'Abstract, first sentence' }],
        look: { mark: [3, 2.5, 3] },
      },
      {
        id: 'ldl-one-protein',
        text: 'One very large protein, apoB-100, lies on the surface of each particle.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.0908004107',
            locator: 'Abstract: "a single apolipoprotein (apo B-100, 500 kDa)"',
          },
        ],
        look: { mark: [-8.5, 4, 7] },
      },
    ],
    simplified: ['The path of the protein is drawn, not measured', 'The core is drawn as beads'],
  },
]
