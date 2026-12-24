import type { View } from '../types'

export const aminoAcids: View[] = [
  {
    id: 'same-backbone-twenty-side-chains',
    topic: 'amino-acids-peptides-and-proteins',
    idea: 'Side chains give each of the 20 amino acids its character',
    kind: 'comparison',
    title: 'The 20 amino acids and their side chains',
    caption:
      'All twenty share the gray part. The colored part is different: yellow mostly avoids water, green mixes with it, blue can carry a plus charge and red a minus charge.',
    place: 'amino-acids',
    claims: [
      {
        id: 'side-chain-sizes',
        text: 'Side chains go from a single hydrogen in glycine to ten larger atoms in tryptophan.',
        basis: 'measured',
        sources: [
          {
            type: 'ligand',
            id: 'GLY',
            locator: 'Atoms of the ideal coordinates: no carbon beyond the backbone',
          },
          {
            type: 'ligand',
            id: 'TRP',
            locator: 'Atoms of the ideal coordinates: nine carbons and one nitrogen beyond the backbone',
          },
        ],
        look: {
          height: 16,
          at: [-19, 3, 0],
          mark: [-15.2, -1, 0],
        },
      },
      {
        id: 'side-chain-charges',
        text: 'Near neutral pH, lysine is almost always positive, and aspartate and glutamate are almost always negative.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1002/pro.19',
            locator: 'Abstract. Average pK values: Asp 3.5, Glu 4.2, Lys 10.5',
          },
        ],
        look: {
          height: 18,
          at: [5, -12, 0],
          mark: [-3.8, -13, 0],
        },
      },
      {
        id: 'arginine-loves-water',
        text: 'Arginine is drawn to water much more strongly than any other common side chain.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1021/bi00507a030',
            locator:
              'Abstract: arginine is "much more hydrophilic than those of the other common amino acids"',
          },
        ],
        look: {
          height: 16,
          at: [3.8, -12, 0],
          mark: [3.8, -12, 0],
        },
      },
    ],
    simplified: [
      'Hydrogen atoms are left out, so the side chain of glycine cannot be seen',
      'The four groups are a rule of thumb. Some amino acids fit more than one',
    ],
  },
  {
    id: 'four-levels-of-a-protein',
    topic: 'amino-acids-peptides-and-proteins',
    idea: 'Structure builds from primary to secondary, tertiary and quaternary',
    kind: 'zoom',
    title: 'Four levels of protein structure',
    caption:
      'A protein is a string of amino acids. Parts of it coil up, the whole string folds, and folded chains can team up. The red stretch is the same piece in all four.',
    place: 'four-levels',
    notes: [
      {
        text: '1. String',
        sub: 'primary structure',
        at: [-34, 30, 0],
        d: [-60, 34],
        tone: '#b8482c',
      },
      {
        text: '2. Helix',
        sub: 'secondary structure',
        at: [36, 28, 0],
        d: [-50, 34],
        tone: '#b8482c',
      },
      {
        text: '3. Folded chain',
        sub: 'tertiary structure',
        at: [-34, -37, 0],
        d: [-60, 34],
        tone: '#3a4fc4',
      },
      {
        text: '4. Team of four',
        sub: 'quaternary structure',
        at: [35, -41, 0],
        d: [-60, 20],
        tone: '#2c3570',
      },
    ],
    claims: [
      {
        id: 'globin-chain-lengths',
        text: 'The blue chain has 146 amino acids. The team has two chains of 146 and two of 141.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1GZX',
            locator: 'Residues with coordinates in chains A, B, C and D',
          },
        ],
      },
      {
        id: 'globin-helix-e',
        text: 'The red stretch is 19 amino acids long and forms one helix of the folded chain.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1GZX',
            locator: 'Chain B, residues 201 to 219 in the numbering of the entry',
          },
        ],
        look: {
          height: 52,
          at: [-34, -16, 0],
          mark: [-32.3, -18.2, 7.4],
        },
      },
    ],
    simplified: [
      'The string is drawn as beads in a line. A real chain is never this straight',
      'The helix is drawn 1.7 times larger than the folded chains',
      'Side chains and the four hemes are left out',
    ],
  },
  {
    id: 'held-by-backbone-bonds',
    topic: 'amino-acids-peptides-and-proteins',
    idea: 'Helices and sheets are held by backbone hydrogen bonds',
    kind: 'place',
    title: 'Alpha helices and beta sheets',
    caption:
      'Black dashes are hydrogen bonds. In a helix they run along the coil. In a sheet they tie neighboring strands. The side chains are not needed for them.',
    place: 'helix-and-sheet',
    notes: [
      {
        text: 'Helix',
        sub: 'bonds run along the coil',
        at: [-13.6, -6.8, 0],
        d: [-30, 90],
        tone: '#b8482c',
      },
      {
        text: 'Sheet',
        sub: 'bonds tie strand to strand',
        at: [10.6, -3.4, 0],
        d: [70, 110],
        tone: '#3a4fc4',
      },
      {
        text: 'Hydrogen bond',
        sub: 'from N to O',
        at: [5.2, 4.7, 3.5],
        d: [-40, -150],
      },
    ],
    claims: [
      {
        id: 'helix-every-fourth',
        text: 'In this helix, each hydrogen bond joins an amino acid to the one four places before it. The nine bonds are 2.7 to 3.1 Å long.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1UBQ',
            locator: 'Distances from N of residues 27 to 35 to O of residues 23 to 31',
          },
        ],
        look: {
          height: 20,
          at: [-13.5, 0, 0],
          mark: [-14.6, -0.3, 0.8],
        },
      },
      {
        id: 'ubiquitin-mostly-bonded',
        text: 'About 87% of the chain of ubiquitin is in parts held by hydrogen bonds.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1016/0022-2836(87)90679-6',
            locator: 'Abstract',
          },
        ],
      },
      {
        id: 'ubiquitin-five-strands',
        text: 'The whole sheet of ubiquitin has five strands. Four of them are shown.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1016/0022-2836(87)90679-6',
            locator: 'Abstract: "a mixed beta-sheet that contains five strands"',
          },
          {
            type: 'pdb',
            id: '1UBQ',
            locator: 'SHEET records',
          },
        ],
        look: {
          height: 26,
          at: [8.6, 0, 0],
          mark: [8.6, 0, 0],
        },
      },
    ],
    simplified: [
      'The two pieces are cut out of one protein, moved apart and turned to face you',
      'Side chains, hydrogen atoms, the loops and one short strand are left out',
    ],
  },
  {
    id: 'glycine-in-the-middle',
    topic: 'amino-acids-peptides-and-proteins',
    idea: 'Collagen is a triple helix that needs a glycine at every third position',
    kind: 'place',
    title: 'Collagen triple helix',
    caption:
      'Three chains wind into a rope. Every third bead, in black, is glycine, the smallest amino acid. Seen from the end, the glycines sit where the chains meet.',
    place: 'collagen',
    notes: [
      {
        text: 'Three chains, one rope',
        at: [-20, 17, 0],
        d: [-30, -48],
      },
      {
        text: 'Glycine',
        sub: 'every third bead',
        at: [6.1, 14.5, -0.8],
        d: [40, -70],
      },
      {
        text: 'Seen from the end',
        sub: 'black is glycine',
        at: [-0.2, -9.1, -1.1],
        d: [130, 20],
      },
    ],
    claims: [
      {
        id: 'collagen-every-third',
        text: 'In each chain of this rope, every third amino acid is glycine.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1K6F',
            locator: 'Sequence of chains A, B and C',
          },
        ],
        look: {
          height: 26,
          at: [0, 13, 0],
          mark: [6.1, 14.5, -0.8],
        },
      },
      {
        id: 'glycine-near-the-axis',
        text: 'Glycine lies closest to the center: 1.9 Å from the axis, against 3.1 and 4.1 Å for the two amino acids between.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1K6F',
            locator: 'Distances of CA atoms from the axis of the rope, residues 6 to 25',
          },
        ],
        look: {
          height: 26,
          at: [0, -9, 0],
          mark: [-0.2, -9.1, -1.1],
        },
      },
      {
        id: 'collagen-chains-bonded',
        text: 'Hydrogen bonds between the chains hold the rope together.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1126/science.7695699',
            locator: 'Abstract: "interchain hydrogen bonding". Seen in a sister structure, 1CAG',
          },
        ],
      },
    ],
    simplified: [
      'This is a short model rope of proline and glycine, not a whole collagen',
      'In the rope, each amino acid is one bead',
      'The end view is drawn 1.75 times larger. Hydrogen atoms are left out',
    ],
  },
  {
    id: 'one-glycine-changed',
    topic: 'amino-acids-peptides-and-proteins',
    idea: 'One glycine change in collagen makes bones brittle',
    kind: 'comparison',
    title: 'Glycine substitution in collagen',
    caption:
      'Above, a normal rope. Below, one glycine in every chain is an alanine, in red. Its extra carbon needs room in the middle, so the chains are pushed apart.',
    place: 'collagen-changed',
    notes: [
      {
        text: 'Normal',
        sub: 'glycine in the middle',
        at: [-13, 17, 0],
        d: [-150, -40],
      },
      {
        text: 'Changed',
        sub: 'alanine in the middle',
        at: [-13, -18, 0],
        d: [-150, 46],
        tone: '#b3252a',
      },
      {
        text: 'Extra carbon',
        at: [25.2, -13.8, 6.7],
        d: [60, 86],
        tone: '#b3252a',
      },
    ],
    claims: [
      {
        id: 'alanine-pushes-chains',
        text: 'At the alanines the chains are about 5.1 Å apart. At the glycines of the same rope it is about 4 Å.',
        basis: 'measured',
        sources: [
          {
            type: 'pdb',
            id: '1CAG',
            locator:
              'Mean distance of the closest CA atoms of neighboring chains, at residues 15, 45 and 75 and at the glycines',
          },
        ],
        look: {
          height: 26,
          at: [24, -12, 0],
          mark: [23.9, -11.8, -0.3],
        },
      },
      {
        id: 'alanine-loosens-rope',
        text: 'In a test tube, one such change in each chain lowered the temperature at which a short rope comes apart from 45 °C to about 10 °C.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.070050097',
            locator: 'Abstract. Tm of the peptides with Gly and with Ala',
          },
        ],
      },
      {
        id: 'glycine-brittle-bones',
        text: 'Changes of one glycine in type I collagen are the main cause of brittle bone disease.',
        basis: 'measured',
        sources: [
          {
            type: 'doi',
            id: '10.1073/pnas.070050097',
            locator: 'Abstract, first sentence',
          },
        ],
      },
    ],
    simplified: [
      'Both ropes are short models made in the lab',
      'The two ropes also differ in other places: the lower one contains hydroxyproline',
      'In a patient the glycine is often replaced by another amino acid than alanine, and not in every chain',
    ],
  },
]
