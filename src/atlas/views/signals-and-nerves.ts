import type { Source } from '../../content/citations'
import type { View } from '../types'

const pdb = (id: string, locator: string): Source => ({ type: 'pdb', id, locator }),
  doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator }),
  STILL = 'One moment of the process, not the whole motion',
  LIPIDS = 'The membrane is drawn by hand, and only where it does not hide the proteins'

export const signalsAndNerves: View[] = [
  {
    id: 'an-address-in-seven-letters',
    topic: 'protein-traffic',
    idea: 'Short sequences in a protein act as its address label',
    kind: 'place',
    title: 'Nuclear localization signal',
    caption:
      'In red: seven amino acids of a virus protein. They mean "to the nucleus". Importin reads them in a groove made for them.',
    place: 'nuclear-address',
    notes: [
      {
        text: 'The address',
        sub: 'Pro Lys Lys Lys Arg Lys Val',
        at: [10.2, -4.2, 9.9],
        d: [20, 250],
        tone: '#a02c2a',
      },
      { text: 'Importin alpha', sub: 'the reader', at: [-36, 4, 10], d: [-20, -215], tone: '#1f6f60' },
      { text: 'Where they touch', at: [16, -11, 10], d: [260, 170], tone: '#2f7d6d' },
    ],
    claims: [
      {
        id: 'address-is-enough',
        text: 'These seven amino acids, added to a protein that normally stays outside, send it into the nucleus.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/0092-8674(84)90457-4',
            'Abstract: Pro-Lys-Lys-Lys-Arg-Lys-Val, added to pyruvate kinase',
          ),
        ],
        look: { height: 40, at: [10, -4, 10], mark: [10.2, -4.2, 9.9] },
      },
      {
        id: 'address-one-change',
        text: 'One changed amino acid in it, a lysine turned into a threonine, and the address no longer works.',
        basis: 'measured',
        sources: [
          doi('10.1016/0092-8674(84)90457-4', 'Abstract: no effect "when Lys-128 was replaced by Thr"'),
        ],
      },
      {
        id: 'address-touch',
        text: 'Twenty-four amino acids of importin touch the address.',
        basis: 'measured',
        sources: [pdb('1EJL', 'Residues of chain I with an atom within 4 Å of chain A')],
        look: { height: 40, at: [10, -4, 10], mark: [16, -11, 10] },
      },
    ],
    simplified: [
      'Only the address is shown, not the protein that carries it',
      'A second copy of the address, on a weaker site, is left out',
      'Importin is from a mouse, and its flexible front end is missing',
    ],
  },
  {
    id: 'one-protein-two-shapes',
    topic: 'protein-quality-and-signaling-basics',
    idea: 'Misfolded proteins that spread cause disease such as prion disorders',
    kind: 'place',
    title: 'Prion protein misfolding',
    caption:
      'Left, the prion protein as it should be. Right, the same protein misfolded and stacked. The end of the stack gives its shape to the next copy.',
    place: 'prion',
    notes: [
      { text: 'Normal', sub: 'mostly helices, in red', at: [-58, 8, 0], d: [0, -110], tone: '#a5432c' },
      {
        text: 'Misfolded',
        sub: 'the same parts, now flat',
        at: [-6, 13, 10],
        d: [-60, -130],
        tone: '#a5432c',
      },
      { text: 'One copy, one layer', at: [-6, -30, 20], d: [-120, 90], tone: '#2f6a94' },
    ],
    claims: [
      {
        id: 'prion-helix-to-sheet',
        text: 'In the normal fold 62 of 104 amino acids sit in helices. In the stack none do: flat strands took their place.',
        basis: 'measured',
        sources: [
          pdb('1QLX', 'HELIX records, residues 125 to 228'),
          pdb('7LNA', 'SHEET records of chain A; the entry has no HELIX records'),
        ],
        look: { mark: [-58, 0, 0] },
      },
      {
        id: 'prion-grows-at-ends',
        text: 'Each copy is one layer. The copy at the end of the stack is the mold for the next one.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.molcel.2021.08.011',
            'Abstract: "single monomers form the templating surface for incoming monomers"',
          ),
        ],
        look: { height: 80, at: [26, 6, 0], mark: [10, 26, 0] },
      },
      {
        id: 'prion-diseases',
        text: 'Prions cause mad cow disease, scrapie in sheep and Creutzfeldt-Jakob disease in people.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.95.23.13363', 'Abstract, on the prion diseases')],
      },
    ],
    simplified: [
      STILL,
      'The normal protein is human, the misfolded one is from a hamster',
      'Three layers were measured. The same step is repeated here to show eight; real stacks are far longer',
    ],
  },
  {
    id: 'two-hormones-two-ways',
    topic: 'protein-quality-and-signaling-basics',
    idea: 'Steroids pass the membrane; most signals bind surface receptors',
    kind: 'comparison',
    title: 'Intracellular and cell-surface receptors',
    caption:
      'Cortisol, a steroid, slips through the membrane to a receptor inside the cell. Adrenaline cannot: its receptor waits at the surface.',
    place: 'two-ways-in',
    story: { seconds: 9 },
    notes: [
      { text: 'Cortisol', at: [-52.7, 49, 14], d: [-120, 6], tone: '#a5432c', when: [-1, 0.05] },
      { text: 'Cortisol', at: [-46.7, -67.8, 8], d: [-120, 6], tone: '#a5432c', when: [0.85, 2] },
      { text: 'Adrenaline', at: [25.7, 49, 14], d: [150, -50], tone: '#96700a', when: [-1, 0.1] },
      { text: 'Adrenaline', at: [47.7, 9.3, 3.1], d: [150, -50], tone: '#96700a', when: [0.55, 2] },
      { text: 'Receptor inside the cell', at: [-24, -62, 0], d: [150, 20], tone: '#1f6f60' },
      { text: 'Receptor in the membrane', at: [60, -30, 0], d: [-10, 90], tone: '#2b56a0' },
    ],
    claims: [
      {
        id: 'steroid-passes',
        text: 'Steroid hormones can cross the oily membrane by themselves. In the cell they act on receptors that control genes.',
        basis: 'measured',
        sources: [
          doi(
            '10.1529/biophysj.103.035527',
            'Abstract: "regulating transcription of target genes involves transbilayer transfer by free diffusion"',
          ),
        ],
        look: { story: 0.45, mark: [-49, 0, 14] },
      },
      {
        id: 'cortisol-seat',
        text: 'Here cortisol sits deep inside its receptor.',
        basis: 'measured',
        sources: [
          doi('10.1038/cr.2014.52', 'Abstract: the receptor bound to cortisol'),
          pdb('4P6X', 'Residue HCY 900 of chain A'),
        ],
        look: { height: 60, at: [-46, -62, 0], story: 1, mark: [-46.7, -67.8, 8] },
      },
      {
        id: 'adrenaline-seat',
        text: 'Adrenaline binds a receptor that spans the membrane, from the outside. The receptor then acts on proteins inside.',
        basis: 'measured',
        sources: [
          doi('10.1038/nature12572', 'Abstract, on the beta2 receptor with adrenaline'),
          pdb('4LDO', 'Residue ALE 1402'),
        ],
        look: { height: 60, at: [47, 4, 0], story: 1, mark: [47.7, 9.3, 3.1] },
      },
    ],
    simplified: [
      'Receptors and hormones have measured shapes and one scale. Their ways are drawn, and so is the membrane',
      'Only the part of the cortisol receptor that holds the hormone is shown',
      'Some steroids are also helped in by carriers, for example in flies',
    ],
  },
  {
    id: 'phosphate-on-phosphate-off',
    topic: 'signaling-pathways',
    idea: 'Kinases add phosphate, phosphatases remove it',
    kind: 'comparison',
    title: 'Kinases and phosphatases',
    caption:
      'The insulin receptor is a kinase. It put three phosphates, in red, on its own loop. The phosphatase PTP1B grips that loop to take them off.',
    place: 'kinase-and-phosphatase',
    notes: [
      { text: 'Phosphates', sub: 'the kinase is on', at: [-51, -9.1, 9.2], d: [-60, 160], tone: '#a02c2a' },
      {
        text: 'ATP',
        sub: 'phosphate comes from here',
        at: [-28.6, 8.5, -5.5],
        d: [190, -190],
        tone: '#3a4fc4',
      },
      { text: 'Kinase', at: [-44, 27, 6], d: [-60, -50], tone: '#b86a08' },
      {
        text: 'Phosphatase',
        sub: 'holding a piece of the loop',
        at: [22, -19, 8],
        d: [10, 80],
        tone: '#1f6f60',
      },
    ],
    claims: [
      {
        id: 'kinase-loop-on',
        text: 'Phosphate on three tyrosines moves the loop away and frees the way into the kinase.',
        basis: 'measured',
        sources: [
          doi('10.1093/emboj/16.18.5572', 'Abstract, on autophosphorylation of Tyr1158, Tyr1162 and Tyr1163'),
        ],
        look: { height: 50, at: [-42, -2, 6], mark: [-51, -9.1, 9.2] },
      },
      {
        id: 'phosphatase-turns-off',
        text: 'PTP1B turns the insulin signal down by taking phosphate off this very loop.',
        basis: 'measured',
        sources: [doi('10.1016/S1097-2765(00)00137-4', 'Abstract, first sentence')],
        look: { height: 50, at: [27, 2, 6], mark: [28, -1.8, 9.1] },
      },
      {
        id: 'phosphatase-which-first',
        text: 'One phosphate sits right at the cutting spot, 3.4 Å from it. The one next to it is held aside.',
        basis: 'measured',
        sources: [
          pdb('1G1H', 'Phosphate of PTR 1162 to CB of residue 215'),
          doi('10.1016/S1097-2765(00)00137-4', 'Abstract: "pTyr-1162 is selected at the catalytic site"'),
        ],
        look: { height: 34, at: [28, 0, 8], mark: [28, -1.8, 9.1] },
      },
    ],
    simplified: [
      'The phosphates are drawn larger than the other atoms',
      'Only the inner part of the insulin receptor is shown, and one copy of two',
      'The phosphatase was changed at its cutting spot, so that it holds the loop without cutting',
    ],
  },
  {
    id: 'a-messenger-is-made',
    topic: 'signaling-pathways',
    idea: 'Adenylate cyclase makes cyclic AMP, which spreads the signal',
    kind: 'process',
    title: 'Cyclic AMP production by adenylate cyclase',
    caption:
      'A G protein, in orange, docks on adenylate cyclase. The enzyme turns ATP into cyclic AMP, a small messenger that spreads through the cell.',
    place: 'adenylate-cyclase',
    story: { seconds: 11 },
    notes: [
      { text: 'Adenylate cyclase', at: [0, 68, 0], d: [-230, -14], tone: '#5b3a7a' },
      { text: 'G protein, alpha part', at: [58, -30, 10], d: [40, -90], when: [0.24, 2], tone: '#b86a08' },
      { text: 'ATP', at: [-92, -77, 26], d: [-20, 70], when: [-1, 0.12], tone: '#3a4fc4' },
      {
        text: 'Cyclic AMP',
        sub: 'the messenger',
        at: [-94, -55.7, 37.7],
        d: [-10, -70],
        when: [0.75, 2],
        tone: '#96700a',
      },
    ],
    claims: [
      {
        id: 'cyclase-carries-on',
        text: 'Receptors pass their signal to the cyclase through G proteins. This changes how much cyclic AMP the cell has.',
        basis: 'measured',
        sources: [doi('10.1126/science.aav0778', 'Abstract, second sentence')],
        look: { story: 0.3, mark: [45, -42.4, 20] },
      },
      {
        id: 'cyclase-shape',
        text: 'The enzyme has a part in the membrane, a working part inside the cell, and long helices that join them.',
        basis: 'measured',
        sources: [
          doi('10.1126/science.aav0778', 'Abstract: "helical domain that spans between"'),
          pdb('6R3Q', 'Chain A'),
        ],
        look: { story: 0, height: 150, at: [0, 0, 0], mark: [0, 0, 6] },
      },
      {
        id: 'camp-targets',
        text: 'Cyclic AMP switches on protein kinase A, which puts phosphate on many enzymes. It also opens some channels.',
        basis: 'measured',
        sources: [doi('10.1101/cshperspect.a011148', 'Abstract: the "three main effectors"')],
        look: { story: 1, mark: [-94, -55.7, 37.7] },
      },
    ],
    simplified: [
      'Both proteins have a measured shape. How they meet, and the ways of ATP and cyclic AMP, are drawn',
      'ATP and cyclic AMP are drawn one and a half times too large. The leftover of ATP is not shown',
      LIPIDS,
    ],
  },
  {
    id: 'pump-and-leak',
    topic: 'neurons-and-action-potentials',
    idea: 'Pumps and channels keep the inside of a resting neuron negative',
    kind: 'process',
    title: 'Resting membrane potential',
    caption:
      'The pump throws three sodium out and takes two potassium in. Potassium leaks back out through a channel. So the inside loses plus charge and stays negative.',
    place: 'pump-and-leak',
    story: { seconds: 12 },
    notes: [
      { text: 'Sodium pump', at: [-86, 60, 0], d: [-60, -50], tone: '#1f6f60' },
      { text: 'Potassium channel', sub: 'a constant leak', at: [64, 78, 0], d: [130, -30], tone: '#8a2f5c' },
      {
        text: 'Sodium',
        at: [-72, -36, 24],
        d: [-70, 40],
        tone: '#4a4590',
        when: [-1, 0.04],
      },
      { text: 'Potassium', at: [76, -46, 10], d: [40, 90], tone: '#b86a08' },
    ],
    claims: [
      {
        id: 'pump-three-two',
        text: 'For each ATP it uses, the pump moves three sodium ions out and two potassium ions in.',
        basis: 'measured',
        sources: [doi('10.1038/nature12578', 'Abstract, first sentence')],
        look: { story: 0.2, height: 90, at: [-44, 14, 0], mark: [-44.3, 12.9, 1.5] },
      },
      {
        id: 'pump-shapes',
        text: 'The pump holds sodium in one shape and potassium in another. Parts of it shift by up to 45 Å in between.',
        basis: 'measured',
        sources: [
          pdb('3WGU', 'Chains A and B, CA atoms'),
          pdb('3KDP', 'Chains A and B, laid over 3WGU on helices 7 to 10'),
        ],
        look: { story: 0.55, mark: [0, -45, 10] },
      },
      {
        id: 'leak-sets-rest',
        text: 'Channels of this kind, found mostly in nerves, let potassium through and control the resting voltage.',
        basis: 'measured',
        sources: [doi('10.1126/science.1213808', 'Abstract: "control the resting membrane potential"')],
        look: { height: 110, at: [54, 45, 0], mark: [52.7, 46.7, 0.7] },
      },
    ],
    simplified: [
      'The two shapes of the pump are measured. The way between them, and the ways of the ions, are drawn',
      'Ions are drawn too large and far too few. A channel passes many more ions than a pump',
      'ATP and the small third part of the pump are left out. In the crystal, rubidium stood in for potassium',
      LIPIDS,
    ],
  },
  {
    id: 'a-gate-that-feels-voltage',
    topic: 'neurons-and-action-potentials',
    idea: 'Voltage-gated sodium channels open at threshold and depolarize the membrane',
    kind: 'process',
    title: 'Voltage-gated sodium channels',
    caption:
      'At rest, the negative inside pulls the charged red helices down, and the gate is shut. When the voltage drops, they rise, the gate opens and sodium rushes in.',
    place: 'sodium-channel',
    story: { seconds: 9 },
    notes: [
      {
        text: 'Sensor',
        sub: 'its plus charges are blue',
        at: [26, -20, 20],
        to: [27, -14, 16],
        d: [170, 150],
        tone: '#a02c2a',
      },
      { text: 'Gate', sub: 'shut', at: [2, -28, 4], d: [-60, 100], tone: '#1f6f60', when: [-1, 0.2] },
      { text: 'Gate', sub: 'open', at: [2, -30, 4], d: [-60, 100], tone: '#1f6f60', when: [0.46, 2] },
      { text: 'Sodium', at: [-48.7, 31.5, 0], d: [-130, 0], tone: '#4a4590' },
    ],
    claims: [
      {
        id: 'sensor-slides',
        text: 'At rest the sensor helix is drawn towards the inside. When the voltage changes, it slides outwards by about 10 Å.',
        basis: 'measured',
        sources: [
          doi('10.1016/j.cell.2019.06.031', 'Abstract: "The S4 segment of the VS is drawn intracellularly"'),
          pdb('6P6W', 'Charged residues 1099 to 1108'),
          pdb('5VB8', 'The same residues, laid over 6P6W on the pore'),
        ],
        look: { height: 60, at: [22, -14, 10], story: 0.2, mark: [22.8, -17.1, 20.6] },
      },
      {
        id: 'gate-ten-wide',
        text: 'The open gate leaves a hole about 10 Å wide, enough for sodium with its coat of water.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.1700761114', 'Abstract: "an orifice of ∼10 Å"')],
        look: { height: 60, at: [0, -20, 0], story: 0.6, mark: [2, -28, 4] },
      },
      {
        id: 'sodium-starts-signal',
        text: 'Channels like this one start the electric signals of nerves and muscles.',
        basis: 'measured',
        sources: [doi('10.1016/j.cell.2019.06.031', 'Abstract, first sentence')],
      },
    ],
    simplified: [
      'The shut and the open shape are measured. The way between them, and the ways of the ions, are drawn',
      'This channel is from a bacterium. Ours work alike but also shut themselves within a few thousandths of a second',
      'One of its four equal parts, the one in front, is left out',
      LIPIDS,
    ],
  },
  {
    id: 'a-channel-that-opens-for-light',
    topic: 'neurons-and-action-potentials',
    idea: 'Light-gated channels let researchers trigger neurons',
    kind: 'place',
    title: 'Channelrhodopsin and optogenetics',
    caption:
      'This channel comes from a green alga. Light hits the yellow molecule inside, and the channel opens. Put into a neuron, it lets light trigger a signal.',
    place: 'light-gated-channel',
    notes: [
      { text: 'Retinal', sub: 'catches the light', at: [-2.5, 3.6, 5.1], d: [-290, 215], tone: '#96700a' },
      { text: 'Channel', sub: 'seven helices', at: [16, 24, 0], d: [130, -110], tone: '#a5432c' },
      { text: 'Outside the cell', at: [-50, 24, 0], d: [10, -70] },
      { text: 'Inside the cell', at: [40, -24, 0], d: [20, 90] },
    ],
    claims: [
      {
        id: 'light-opens',
        text: 'The channel opens within moments of catching light and lets positive ions through. Light alone can excite a cell that has it.',
        basis: 'measured',
        sources: [doi('10.1073/pnas.1936192100', 'Abstract: "opens rapidly after absorption of a photon"')],
        look: { height: 50, at: [0, 2, 0], mark: [-2.5, 3.6, 5.1] },
      },
      {
        id: 'light-neurons',
        text: 'In neurons it lets researchers set off single signals with flashes of light, exact to a thousandth of a second.',
        basis: 'measured',
        sources: [doi('10.1038/nn1525', 'Abstract: "millisecond-timescale control of neuronal spiking"')],
      },
      {
        id: 'light-gates',
        text: 'The place where retinal is attached controls three gates inside the channel.',
        basis: 'measured',
        sources: [doi('10.1126/science.aan8862', 'Abstract, on the retinal Schiff base')],
        look: { height: 40, at: [0, 2, 0], mark: [-2.5, 3.6, 5.1] },
      },
    ],
    simplified: [
      STILL,
      'This is the closed channel, in the dark. In nature two of them sit side by side',
      LIPIDS,
    ],
  },
]
