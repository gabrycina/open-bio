import type { View } from '../types'

const doi = (id: string, locator: string) => ({ type: 'doi' as const, id, locator }),
  pdb = (id: string, locator: string) => ({ type: 'pdb' as const, id, locator })
const MOMENT = 'One moment of the process, not the whole motion',
  FORK = [
    'The path and the timing are drawn by hand. The shapes of the proteins are measured',
    'The proteins come from bacteria, except the topoisomerase, which is human',
  ]

/** Copying, mending and reading DNA. */
export const machinesOfDna: View[] = [
  {
    id: 'opening-the-helix',
    topic: 'dna-replication',
    idea: 'Helicase opens the helix and topoisomerase relieves the twist',
    kind: 'process',
    title: 'One opens the helix, one lets it untwist',
    caption:
      'Helicase pulls the two strands apart. That winds the DNA ahead too tight. Topoisomerase cuts it for a moment, lets it turn, and closes it again.',
    place: 'replication-fork',
    shot: { height: 44, at: [6, -1, 0], wide: 1.75 },
    story: { seconds: 14 },
    notes: [
      {
        text: 'Helicase',
        sub: 'a ring of six proteins',
        at: [-23, -8, 5],
        to: [19, -8, 5],
        d: [170, 150],
        tone: '#2f6e49',
      },
      { text: 'Topoisomerase', at: [-3, 4, 2], to: [38, 4, 2], d: [30, -110], tone: '#4d4790' },
      { text: 'Wound too tight', at: [3, -1, 1], d: [60, 110], when: [0.33, 0.55] },
    ],
    claims: [
      {
        id: 'fork-helicase',
        text: 'In bacteria, the helicase DnaB opens the double helix. Its six parts sit around one strand like a ring.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.cell.2012.09.014',
            'Abstract: DnaB unwinds the parental duplex; hexamer around single-stranded DNA',
          ),
          pdb('4ESV', 'Chains A to F: each comes within 4.5 Å of the DNA, chain V'),
        ],
        look: { height: 30, at: [2, -2, 0], story: 0.55, mark: [0, -3, 6] },
      },
      {
        id: 'fork-topoisomerase',
        text: 'Topoisomerases make short-lived cuts in DNA. This keeps it from getting too twisted.',
        basis: 'measured',
        sources: [doi('10.1146/annurev.biochem.70.1.369', 'Abstract, first two sentences')],
        look: { height: 26, at: [17, 0, 0], story: 0.5, mark: [17, 2, 4] },
      },
    ],
    simplified: [
      ...FORK,
      'Many other proteins of the fork are left out',
      'How far the DNA gets overwound before each release is a guess',
    ],
  },
  {
    id: 'a-primer-first',
    topic: 'dna-replication',
    idea: "Primase lays a primer; polymerase extends only 5' to 3'",
    kind: 'process',
    title: 'It needs a start, and knows one direction',
    caption:
      "DNA polymerase cannot start from nothing. Primase lays a short primer, in yellow. Polymerase then adds letters to one end only, called 3'.",
    place: 'replication-fork',
    shot: { height: 38, at: [-6, -5, 0], wide: 1.5 },
    story: { seconds: 14 },
    notes: [
      {
        text: 'Primase',
        sub: 'lays the primer',
        at: [-3.5, -11, 5],
        d: [170, 100],
        when: [0.5, 0.66],
        tone: '#a85c1c',
      },
      { text: 'Primer', at: [-5, -10, 1], d: [-10, -90], when: [0.7, 2], tone: '#8a6410' },
      {
        text: 'DNA polymerase',
        sub: 'writes from right to left here',
        at: [-10, -15, 3],
        to: [-17, -15, 3],
        d: [-60, 90],
        when: [0.7, 0.93],
        tone: '#5b4f8f',
      },
      {
        text: "Grows at its 3' end",
        sub: 'from left to right',
        at: [-32, 12, 1],
        to: [5, 12, 1],
        d: [-150, -70],
        when: [-1, 0.5],
        tone: '#b0452b',
      },
    ],
    claims: [
      {
        id: 'primase-primer',
        text: 'Primers are short pieces of RNA, 4 to 15 letters long, that DNA polymerase starts from.',
        basis: 'measured',
        sources: [doi('10.1146/annurev.biochem.70.1.39', 'Abstract, second and third sentences')],
        look: { height: 22, at: [-6, -11, 0], story: 0.75, mark: [-5, -10.5, 1] },
      },
      {
        id: 'polymerase-direction',
        text: "DNA and RNA polymerases build in one direction, 5' to 3'. One odd enzyme in yeast can go the other way.",
        basis: 'measured',
        sources: [
          doi(
            '10.1073/pnas.0603068103',
            'Abstract: Thg1 acts in the reverse direction of that of canonical DNA and RNA polymerases',
          ),
        ],
      },
    ],
    simplified: [
      ...FORK,
      'The primer is drawn about 6 letters long, and the pieces are far shorter than real ones',
    ],
  },
  {
    id: 'one-smooth-one-in-pieces',
    topic: 'dna-replication',
    idea: 'One strand is copied continuously, the other in fragments',
    kind: 'process',
    title: 'One copy in one go, one copy in pieces',
    caption:
      'The two old strands run in opposite directions. The upper copy follows the fork without a break. The lower one is made backwards, piece by piece.',
    place: 'replication-fork',
    story: { seconds: 14 },
    notes: [
      { text: 'Copied in one go', at: [-36, 12, 1], d: [30, -80], tone: '#b0452b' },
      { text: 'Copied in pieces', at: [-36, -12.4, 1], d: [30, 90], when: [0.34, 2], tone: '#b0452b' },
      { text: 'Old strands', at: [40, -1, 1], d: [-30, 90], when: [-1, 0.8], tone: '#2c3f86' },
      { text: 'Next piece', at: [-10, -12.4, 1], d: [60, 90], when: [0.76, 2], tone: '#b0452b' },
    ],
    claims: [
      {
        id: 'fork-two-ways',
        text: 'One strand is copied continuously in the direction in which the fork opens. The other is copied in pieces, the opposite way.',
        basis: 'measured',
        sources: [doi('10.1101/cshperspect.a010173', 'Abstract, second and third sentences')],
        look: { story: 0.8, mark: [-24, -11, 1] },
      },
      {
        id: 'fork-piece-length',
        text: 'The pieces are about 1,200 letters long in bacteria and much shorter in animals, plants and yeast.',
        basis: 'measured',
        sources: [
          doi('10.1101/cshperspect.a010173', 'Abstract: length of prokaryotic and eukaryotic fragments'),
        ],
        look: { height: 24, at: [-14, -11, 0], story: 1, mark: [-14, -11, 1] },
      },
    ],
    simplified: [
      ...FORK,
      'Pieces are drawn about 60 letters long, so that two of them fit',
      'In truth the lower strand loops back, and both polymerases travel together',
      'The proteins that later swap the primers for DNA and join the pieces are not shown',
    ],
  },
  {
    id: 'longer-ends',
    topic: 'dna-repair-and-transcription',
    idea: 'Telomerase extends chromosome ends',
    kind: 'place',
    title: 'It brings its own pattern',
    caption:
      'Telomerase makes the ends of chromosomes longer. It carries a short piece of RNA inside and copies it into DNA, again and again.',
    place: 'telomerase',
    notes: [
      { text: 'RNA pattern', sub: 'part of the enzyme', at: [-13, -6, 18], d: [-230, -60], tone: '#a85c1c' },
      { text: 'End of the chromosome', at: [-14, -16, 18], d: [-190, 110], tone: '#2c3f86' },
      { text: 'New letters are added here', at: [12.2, -7.1, 1.3], d: [250, 150] },
    ],
    claims: [
      {
        id: 'telomerase-pairs',
        text: 'Here eight letters of the RNA are paired with the end of the DNA. Two more are free, ready to be copied.',
        basis: 'measured',
        sources: [
          pdb('3KYL', 'Chain E: residues 3 to 10 pair with 22 to 15; residues 1 and 2 have no partner'),
          doi('10.1038/nsmb.1777', 'Abstract: solvent-accessible RNA bases close to the active site'),
        ],
        look: { height: 50, at: [0, -8, 0], mark: [5.8, -12.8, 6] },
      },
      {
        id: 'telomere-repeat',
        text: 'All human chromosomes end in many copies of the same six letters: TTAGGG.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.85.18.6622', 'Title and abstract')],
      },
      {
        id: 'telomerase-more-divisions',
        text: 'Human cells that were given telomerase in the lab kept dividing at least 20 times more than usual.',
        basis: 'measured',
        sources: [doi('10.1126/science.279.5349.349', 'Abstract')],
      },
    ],
    simplified: [
      MOMENT,
      'This enzyme comes from a beetle. Only its protein ring and a short stand-in for its RNA were measured',
      'In this crystal the RNA and the DNA are joined at one end to hold them still',
    ],
  },
  {
    id: 'writes-and-erases',
    topic: 'dna-repair-and-transcription',
    idea: 'Polymerase proofreads its own mistakes',
    kind: 'place',
    title: 'A pen and an eraser in one enzyme',
    caption:
      'DNA polymerase has one site that adds letters and one that removes them. After a mistake, the end of the new strand moves over and gets trimmed.',
    place: 'dna-polymerase',
    notes: [
      { text: 'Adds letters', sub: 'the pen', at: [-0.7, 12.9, 0], d: [-300, -60] },
      { text: 'Removes letters', sub: 'the eraser', at: [-16, -24, 12], d: [-170, -60], tone: '#8a6410' },
      { text: 'New strand', at: [14, -16, 26], d: [190, 90], tone: '#b0452b' },
      { text: 'Old strand', at: [24, 2, 18], d: [150, -90], tone: '#2c3f86' },
    ],
    claims: [
      {
        id: 'proofreading-two-sites',
        text: 'The two sites are about 34 Å apart, on different parts of one protein.',
        basis: 'measured',
        sources: [
          pdb('1KLN', 'Chain A: middle of residues 705 and 882 to middle of 355, 357, 424 and 501, CA atoms'),
        ],
        look: { mark: [-0.7, 12.9, 0] },
      },
      {
        id: 'proofreading-caught',
        text: 'In this crystal the end of the new strand has come loose and lies in the site that removes letters.',
        basis: 'measured',
        sources: [
          doi(
            '10.1126/science.8469987',
            "Abstract: a single-stranded 3' extension bound to the exonuclease active site",
          ),
        ],
        look: { height: 46, at: [4, -14, 0], mark: [6, -18.9, 6] },
      },
      {
        id: 'proofreading-mice',
        text: 'Mice whose copying enzyme cannot erase its mistakes get cancer more often.',
        basis: 'measured',
        sources: [doi('10.1038/88963', 'Title')],
      },
    ],
    simplified: [
      MOMENT,
      'This polymerase comes from a bacterium. One amino acid was changed so that it could not cut',
      'A window is cut into the enzyme so that the DNA can be seen',
    ],
  },
  {
    id: 'two-letters-fused',
    topic: 'dna-repair-and-transcription',
    idea: 'Sunlight and chemicals damage bases',
    kind: 'comparison',
    title: 'Sunlight can weld two letters together',
    caption:
      'Left: two neighboring T in healthy DNA, stacked but free. Right: ultraviolet light has joined them with two new bonds, and the helix bends.',
    place: 'thymine-dimer',
    notes: [
      { text: 'Healthy', sub: 'no bond between them', at: [-15, 2, 6], d: [-70, -270] },
      { text: 'Damaged', sub: 'two new bonds, in black', at: [12, 0, 6], d: [-30, -230] },
    ],
    claims: [
      {
        id: 'dimer-distance',
        text: 'The two letters are more than 4 Å apart in healthy DNA. In the damaged DNA they are 1.5 Å apart, the length of a bond.',
        basis: 'measured',
        sources: [
          pdb('1BNA', 'Residues B19 and B20: C5 to C5 is 4.2 Å, C6 to C6 is 4.6 Å'),
          pdb('1N4E', 'Residues B15 and B16: both distances are 1.5 Å'),
        ],
        look: { height: 20, at: [13, 0, 0], mark: [12, 0, 6] },
      },
      {
        id: 'dimer-bend',
        text: 'The damage bends the helix by about 30 degrees.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.242422699', 'Abstract')],
      },
      {
        id: 'damage-smoke',
        text: 'Chemicals do harm too. One from cigarette smoke sticks to G, at the very spots of a gene that are often changed in lung cancer.',
        basis: 'measured',
        sources: [doi('10.1126/science.274.5286.430', 'Abstract: benzo[a]pyrene and the gene P53')],
      },
    ],
    simplified: [
      'Only six pairs of each helix are shown',
      'The damage by smoke is not drawn',
      'The dashes on the left are not bonds. They mark where the new bonds would form',
    ],
  },
  {
    id: 'flipped-out-and-cut',
    topic: 'dna-repair-and-transcription',
    idea: 'Base and nucleotide excision repair cut out damage and fill the gap',
    kind: 'place',
    title: 'The bad letter is flipped out and cut off',
    caption:
      'This human enzyme found a damaged G. It bends the DNA, swings the bad letter out of the helix into a pocket, and cuts it off. Others fill the gap.',
    place: 'repair-enzyme',
    notes: [
      {
        text: 'Damaged letter',
        sub: 'swung into the pocket',
        at: [0.6, 0.8, 0],
        d: [290, -150],
        tone: '#98322f',
      },
      { text: 'Repair enzyme', at: [-24, 16, 10], d: [-150, -50], tone: '#2f6e49' },
      { text: 'DNA', sub: 'bent at the damage', at: [-20, -22, 5], d: [-160, 40], tone: '#2c3f86' },
    ],
    claims: [
      {
        id: 'repair-flipped',
        text: 'The damaged letter is about 18 Å away from its partner. In healthy DNA the two would touch.',
        basis: 'measured',
        sources: [
          pdb(
            '1EBM',
            'N1 of residue 25 in chain C to N3 of residue 9 in chain D is 18 Å; in the pairs beside it 2.8 to 2.9 Å',
          ),
        ],
        look: { height: 40, at: [0, -8, 0], mark: [0.6, 0.8, 4] },
      },
      {
        id: 'repair-oxog',
        text: 'The damage is a G that has reacted with oxygen. If it stays, copying can turn a G into a T.',
        basis: 'measured',
        sources: [doi('10.1038/35002510', 'Abstract, first two sentences')],
      },
      {
        id: 'repair-patch',
        text: 'Bulky damage, such as two fused T, is mended another way: a piece of 27 to 29 letters is cut out and written again.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.89.8.3664', 'Abstract, last sentence')],
      },
    ],
    simplified: [
      MOMENT,
      'Only the way of repair that removes a single letter is drawn',
      'The enzyme was changed so that it holds the DNA but does not cut it',
    ],
  },
  {
    id: 'a-cap-and-a-tail',
    topic: 'chromatin-and-rna-processing',
    idea: "New RNA gets a 5' cap and a tail that protect it",
    kind: 'place',
    title: 'Both ends of a message are covered',
    caption:
      'A finished message starts with a cap, in red, and ends in a long tail of A. Proteins hold both ends. Bare ends would soon be eaten away.',
    place: 'cap-and-tail',
    notes: [
      { text: 'Cap', sub: 'a changed G', at: [-49.6, 1.4, 20], d: [-120, -230], tone: '#98322f' },
      { text: 'Tail', sub: 'only the letter A', at: [48, 2, 14], d: [60, -200], tone: '#a85c1c' },
      { text: 'The message', at: [-2, -12, 22], d: [30, 100] },
    ],
    claims: [
      {
        id: 'cap-sandwich',
        text: 'The cap is held between two flat amino acids, like a slice in a sandwich.',
        basis: 'measured',
        sources: [pdb('1L8B', 'Chain A: tryptophans 56 and 102 lie 3.6 and 3.7 Å from the ring of the cap')],
        look: { height: 34, at: [-48, 0, 0], mark: [-49.6, 1.4, 20] },
      },
      {
        id: 'cap-protects',
        text: 'Messages with a cap last longer, because enzymes cannot eat them from that end.',
        basis: 'measured',
        sources: [doi('10.1038/266235a0', 'Abstract')],
      },
      {
        id: 'tail-protects',
        text: 'Without the protein on the tail, messages broke down 3 to 10 times faster in a test tube.',
        basis: 'measured',
        sources: [doi('10.1128/mcb.9.2.659-670.1989', 'Abstract')],
        look: { height: 50, at: [38, 0, 0], mark: [36, 2, 14] },
      },
    ],
    simplified: [
      MOMENT,
      'The thread between the two proteins is drawn by hand. A real message is far longer',
      'Nine letters of the tail are shown',
    ],
  },
  {
    id: 'loaded-and-checked',
    topic: 'translation',
    idea: 'Synthetases load the right amino acid and check their work',
    kind: 'place',
    title: 'One site loads, another checks',
    caption:
      'This enzyme puts the amino acid isoleucine on its transfer RNA. A second site, in yellow, takes off wrong ones. Here the RNA reaches in to be checked.',
    place: 'trna-synthetase',
    notes: [
      { text: 'Checks and removes', at: [-6, 44, 36], d: [-250, -30], tone: '#8a6410' },
      { text: 'Loads', sub: 'a drug sits here now, in black', at: [10, 3, 10], d: [250, 30] },
      { text: 'Transfer RNA', at: [-26, 0, 20], d: [-100, 100], tone: '#7f4a7b' },
    ],
    claims: [
      {
        id: 'synthetase-two-sites',
        text: 'The end of the transfer RNA lies in the checking site, more than 20 Å from the site that loads it.',
        basis: 'measured',
        sources: [
          pdb('1FFY', "Middle of the drug MRC to C1' of residue 74 in chain T: 22 Å"),
          {
            type: 'pubmed',
            id: '10446055',
            locator: "Abstract: the 3' terminal nucleotide in the editing active site",
          },
        ],
        look: { height: 60, at: [4, 12, 0], mark: [3.5, 19.5, 24] },
      },
      {
        id: 'synthetase-valine',
        text: 'The first site sometimes takes valine, which is almost the same shape as isoleucine. The second site cuts it off again.',
        basis: 'measured',
        sources: [doi('10.1126/science.280.5363.578', 'Abstract')],
      },
    ],
    simplified: [
      MOMENT,
      'This enzyme comes from a bacterium. Each of the other amino acids has its own',
      'A window is cut into the enzyme, and no amino acid is attached',
    ],
  },
  {
    id: 'joined-for-good',
    topic: 'hiv-and-its-drugs',
    idea: 'Integrase puts the viral copy into the genome',
    kind: 'place',
    title: 'The virus joins our DNA',
    caption:
      'Integrase of HIV holds both ends of the viral DNA, in red, against a piece of host DNA, in blue. At the black dots they have become one strand.',
    place: 'hiv-integrase',
    notes: [
      { text: 'Host DNA', at: [-22, 34, 4], d: [-150, -50], tone: '#2c3f86' },
      { text: 'Viral DNA', sub: 'both ends of the copy', at: [6, -34, 12], d: [150, 60], tone: '#b0452b' },
      { text: 'Joined here', at: [12.6, 8.5, 2], d: [330, -190] },
      { text: 'Integrase', at: [-50, 6, 6], d: [-90, -110], tone: '#4b4f63' },
    ],
    claims: [
      {
        id: 'integrase-joined',
        text: 'At each dot the last letter of the virus is bonded to the first letter of the host.',
        basis: 'measured',
        sources: [
          pdb('5U1C', "Chains F and J: O3' of residue 21 to P of residue 22 is 1.6 Å"),
          doi('10.1126/science.aah5163', 'Abstract: catalytically joined viral and target DNA'),
        ],
        look: { height: 50, at: [0, 10, 0], mark: [12.6, 8.5, 4] },
      },
      {
        id: 'integrase-stays',
        text: 'The step cannot be undone: the genes of the virus stay in the genome of the cell.',
        basis: 'measured',
        sources: [doi('10.1126/science.aah5163', 'Abstract, first sentence: irreversibly inserts')],
      },
      {
        id: 'integrase-active-genes',
        text: 'Researchers mapped 524 places where HIV had gone in. It strongly favors genes, above all busy ones.',
        basis: 'measured',
        sources: [
          doi('10.1016/s0092-8674(02)00864-4', 'Abstract: genes strongly favored, active genes preferred'),
        ],
      },
    ],
    simplified: [
      MOMENT,
      'Only the two tips of the viral DNA are shown. In truth thousands of letters lie between them',
      'Two outer copies of integrase and the parts that moved too much to measure are missing',
    ],
  },
  {
    id: 'one-becomes-eight',
    topic: 'pcr-sequencing-and-markers',
    idea: 'PCR copies a chosen stretch with two primers and repeated heating',
    kind: 'process',
    title: 'One, two, four, eight',
    caption:
      'Heat parts the strands. Two short primers, in yellow, land on both sides of the chosen stretch, and an enzyme copies from there. Each round doubles it.',
    place: 'pcr',
    story: { seconds: 15 },
    notes: [
      { text: 'Chosen stretch', at: [0, 1, 1], d: [40, -90], when: [-1, 0.03], tone: '#2c3f86' },
      { text: 'Heat parts the strands', at: [4, 9, 1], d: [40, 90], when: [0.13, 0.17] },
      { text: 'Primer', at: [6.6, 10, 1], d: [60, -80], when: [0.22, 0.32], tone: '#8a6410' },
      { text: 'Two copies', at: [0, -10.2, 1], d: [50, 80], when: [0.3, 0.35], tone: '#b0452b' },
      { text: 'Four copies', at: [0, -12.4, 1], d: [40, 70], when: [0.62, 0.66], tone: '#b0452b' },
      {
        text: 'Eight copies',
        sub: 'after three rounds',
        at: [9, 2, 1],
        d: [90, 10],
        when: [0.95, 2],
        tone: '#b0452b',
      },
    ],
    claims: [
      {
        id: 'pcr-heatproof',
        text: 'The copying enzyme comes from a bacterium that lives in heat, so it survives every hot step.',
        basis: 'measured',
        sources: [doi('10.1126/science.2448875', 'Abstract: a thermostable enzyme from Thermus aquaticus')],
      },
      {
        id: 'pcr-ten-million',
        text: 'It has turned single stretches of human DNA into more than 10 million copies.',
        basis: 'measured',
        sources: [doi('10.1126/science.2448875', 'Abstract: single-copy genomic sequences')],
      },
      {
        id: 'pcr-exact-length',
        text: 'Copies that hold only the chosen stretch first appear in the third round. Here they are two of the eight.',
        basis: 'modelled',
        sources: [
          doi(
            '10.1126/science.2999980',
            'Abstract: primer-mediated amplification with exponential increase. The rows follow from copying each strand from its primer',
          ),
        ],
        look: { story: 1, mark: [0, 6.8, 1] },
      },
    ],
    simplified: [
      'The enzymes and the loose building blocks are left out',
      'The chosen stretch is drawn about 50 letters long. It is often hundreds or thousands',
      'The copies float in a tube and do not line up in rows',
    ],
  },
  {
    id: 'the-middle-is-cut-out',
    topic: 'chromatin-and-rna-processing',
    idea: 'Splicing removes introns and joins exons',
    kind: 'process',
    title: 'The middle is cut out, the ends are joined',
    caption:
      'Fresh RNA has stretches that are not needed, called introns. One end of the intron is tied into a loop. Then the outer pieces, the exons, are joined.',
    place: 'splicing',
    story: { seconds: 11 },
    notes: [
      { text: 'Exon', at: [-36, 1, 1], d: [-10, 90], when: [-1, 0.08], tone: '#2f6e49' },
      { text: 'Exon', at: [36, 1, 1], d: [0, 90], when: [-1, 0.08], tone: '#2b56a0' },
      { text: 'Intron', sub: 'not needed', at: [0, 26, 1], d: [60, -70], when: [-1, 0.1] },
      { text: 'Tied into a loop here', at: [-3.6, 0, 1], d: [-190, -60], when: [0.42, 0.56] },
      { text: 'Joined', at: [0, -0.6, 1], d: [60, 100], when: [0.8, 2] },
      { text: 'The loop leaves', at: [8, 25, 1], d: [120, -40], when: [0.88, 2] },
    ],
    claims: [
      {
        id: 'splicing-loop',
        text: 'The front end of the intron is tied to a single A near its back end. The loop with a short tail is called a lariat.',
        basis: 'measured',
        sources: [doi('10.1126/science.6206566', 'Abstract')],
        look: { height: 30, at: [-2, 8, 0], story: 0.5, mark: [-3.6, 0, 1] },
      },
      {
        id: 'splicing-one-piece',
        text: 'In human beta-globin RNA, the intron comes out in one piece, at the moment the exons are joined.',
        basis: 'measured',
        sources: [
          doi('10.1016/0092-8674(84)90553-1', 'Abstract: spliced RNA and the intact intron appear together'),
        ],
        look: { story: 0.8, mark: [0, 0, 1] },
      },
    ],
    simplified: [
      'The path and the timing are drawn by hand',
      'The spliceosome, the large machine that does all this, is left out so that the RNA can be seen',
      'Real introns are often far longer than exons. Here both are short',
    ],
  },
  {
    id: 'same-gene-other-protein',
    topic: 'chromatin-and-rna-processing',
    idea: 'One gene can give different proteins in different tissues',
    kind: 'comparison',
    title: 'One gene, two hormones',
    caption:
      'The thyroid keeps the red piece of this RNA and makes calcitonin. Nerve cells skip it, keep the green ones, and make another small protein, CGRP.',
    place: 'one-gene-two-messages',
    notes: [
      { text: 'First RNA', sub: 'six pieces, the same in both', at: [0, 29, 2], d: [30, -60] },
      { text: 'Thyroid', at: [-27, 6, 2], d: [-60, -50] },
      { text: 'Nerve cells', at: [27, 6, 2], d: [20, -50] },
      { text: 'Calcitonin', at: [-27, -24, 2], d: [-30, 70], tone: '#98322f' },
      { text: 'CGRP', at: [27, -24, 2], d: [20, 70], tone: '#2f6e49' },
    ],
    claims: [
      {
        id: 'calcitonin-two-tissues',
        text: 'The message for calcitonin is the main one in the thyroid. In a part of the brain the message for CGRP leads.',
        basis: 'measured',
        sources: [doi('10.1038/298240a0', 'Abstract: thyroid and hypothalamus')],
      },
      {
        id: 'calcitonin-exons',
        text: 'The thyroid uses pieces 1 to 4. Nerve cells use 1 to 3, then 5 and 6.',
        basis: 'measured',
        sources: [doi('10.1021/bi026753a', 'Abstract, second sentence')],
        look: { height: 34, at: [0, 6, 0], mark: [0, 4, 2] },
      },
      {
        id: 'splicing-most-genes',
        text: 'More than 9 in 10 human genes are cut and joined in more than one way.',
        basis: 'measured',
        sources: [doi('10.1038/nature07509', 'Abstract: 92 to 94% of human genes')],
      },
    ],
    simplified: [
      'The pieces are drawn at similar lengths, and the parts between them are much longer in truth',
      'The shapes of the two small proteins are measured, but they are enlarged against the RNA',
      'Each protein is first made longer and then trimmed, which is not shown',
    ],
  },
  {
    id: 'from-start-to-stop',
    topic: 'translation',
    idea: 'Translation starts at AUG and ends at a stop codon',
    kind: 'process',
    title: 'It looks for the start and lets go at the stop',
    caption:
      'The small part of the ribosome slides to the first AUG, in green. The large part joins, and a protein grows until a stop codon, in red, is reached.',
    place: 'ribosome-at-work',
    story: { seconds: 14 },
    notes: [
      { text: 'Start: AUG', at: [-21.4, 1, 1], d: [-30, -110], when: [-1, 0.2], tone: '#2f6e49' },
      { text: 'Stop', at: [23.2, 1, 1], d: [40, -110], when: [-1, 0.66], tone: '#98322f' },
      { text: 'Small part searches', at: [-22, -9, 8], d: [130, 90], when: [0.13, 0.27], tone: '#a85c1c' },
      {
        text: 'New protein',
        sub: 'one amino acid for every three letters',
        at: [-57, 9, 1],
        to: [44, 23, 1],
        d: [150, -60],
        when: [0.46, 0.66],
        tone: '#8a6410',
      },
      { text: 'Finished protein', at: [8, 30, 1], d: [-190, -20], when: [0.95, 2], tone: '#8a6410' },
    ],
    claims: [
      {
        id: 'reading-first-aug',
        text: 'The small part of the ribosome is thought to land at the front end of the message and slide to the first AUG.',
        basis: 'modelled',
        sources: [doi('10.1083/jcb.108.2.229', 'Abstract, first sentence. A few exceptions are known')],
        look: { height: 46, at: [-20, 0, 0], story: 0.25, mark: [-21.4, 1, 2] },
      },
      {
        id: 'reading-stop',
        text: 'Three codons mean stop: UAA, UAG and UGA. They make the ribosome release the protein.',
        basis: 'measured',
        sources: [doi('10.1016/bs.apcsb.2022.06.001', 'Abstract, first sentence')],
        look: { height: 40, at: [23, 0, 0], story: 0.1, mark: [23.2, 1, 2] },
      },
      {
        id: 'reading-release-factor',
        text: 'It takes a helper to let go: a protein called a release factor.',
        basis: 'measured',
        sources: [doi('10.1038/372701a0', 'Abstract, first sentence: stop codons and release factors')],
      },
    ],
    simplified: [
      'The path and the timing are drawn by hand. The shape of the ribosome is measured',
      'Transfer RNAs and all helper proteins are left out',
      'This message spells 24 amino acids. Most proteins have hundreds, and their beads are drawn too large',
    ],
  },
  {
    id: 'one-letter-matters',
    topic: 'translation',
    idea: 'Missense and nonsense mutations change or cut short a protein',
    kind: 'comparison',
    title: 'One wrong letter: a swap or a full stop',
    caption:
      'The start of beta-globin, part of hemoglobin. One changed letter can swap one amino acid, in red, or say stop too early, so the rest is never made.',
    place: 'changed-messages',
    notes: [
      { text: 'Usual', at: [-41, 26, 1], d: [40, -34] },
      { text: 'Missense: one amino acid swapped', at: [-22.8, 5.6, 2], d: [60, -34], tone: '#98322f' },
      { text: 'Nonsense: stops here', at: [22.8, -16.4, 1], d: [-10, -40], tone: '#98322f' },
    ],
    claims: [
      {
        id: 'missense-sickle',
        text: 'The middle row is sickle cell disease: valine takes the place of glutamate, the sixth amino acid.',
        basis: 'measured',
        sources: [
          {
            type: 'uniprot',
            id: 'P68871',
            locator:
              'Natural variant at position 7, E to V, Hb S. The entry counts the first M, which is later removed',
          },
        ],
        look: { height: 30, at: [-20, 0, 0], mark: [-22.8, 3.4, 2] },
      },
      {
        id: 'nonsense-thalassemia',
        text: 'The bottom row was found in a patient with thalassemia, an inherited blood disease: the codon for amino acid 17 changed from AAG to UAG, which means stop.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.76.6.2886', 'Abstract')],
        look: { height: 30, at: [18, -20, 0], mark: [19, -26, 1] },
      },
    ],
    simplified: [
      'Only the first 23 of 146 amino acids are shown',
      'The chain is drawn as straight beads. In truth it folds as it grows',
      'Cells often destroy a message with an early stop, which is not shown',
    ],
  },
]
