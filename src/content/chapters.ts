export interface Chapter {
  id: string
  title: string
  /** the question the chapter answers */
  question: string
  /** teaching order; a new scene that is not listed goes last */
  order: string[]
}
export const CHAPTERS: Chapter[] = [
  {
    id: 'molecules',
    title: 'Molecules of life',
    question: 'What are living things made of?',
    order: ['cell-membrane-ion-channels', 'dna-double-helix-chromatin', 'hemoglobin-sickle-cell'],
  },
  {
    id: 'cells',
    title: 'Inside the cell',
    question: 'How does a cell keep its rooms in order?',
    order: ['animal-cell-organelles', 'protein-trafficking-nuclear-pore'],
  },
  {
    id: 'energy',
    title: 'Energy',
    question: 'How do cells get power and spend it?',
    order: ['liver-enzymes-metabolism', 'mitochondria-atp-synthase', 'photosynthesis-chloroplast'],
  },
  {
    id: 'genes',
    title: 'From gene to protein',
    question: 'How does DNA turn into something that works?',
    order: [
      'dna-replication-fork',
      'dna-damage-repair',
      'transcription-splicing',
      'ribosome-translation',
      'proteasome-quality-control',
    ],
  },
  {
    id: 'heredity',
    title: 'Division and heredity',
    question: 'How are genes copied, shuffled and passed on?',
    order: [
      'cell-cycle-cyclin-cdk',
      'mitosis-spindle',
      'meiosis-crossing-over',
      'mendel-pea-genetics',
      'pax6-eye-genetics',
    ],
  },
  {
    id: 'signals',
    title: 'Cells that talk',
    question: 'How does a message get into a cell?',
    order: ['gpcr-adrenaline', 'insulin-signaling-glut4'],
  },
  {
    id: 'nerves',
    title: 'Nerves, muscle and heart',
    question: 'How does a thought become a movement?',
    order: [
      'neuron-action-potential',
      'synapse-neurotransmitters',
      'sarcomere-muscle',
      'cardiac-action-potential',
    ],
  },
  {
    id: 'organs',
    title: 'Organs at work',
    question: 'How do lungs, kidneys, bone and gut do their jobs?',
    order: ['alveolar-gas-exchange', 'nephron-filtration', 'collagen-bone', 'intestinal-crypt-wnt'],
  },
  {
    id: 'cancer',
    title: 'Cancer and cell fate',
    question: 'What decides if a cell grows, changes or dies?',
    order: [
      'lung-to-kras-g12c',
      'tumor-invasion-her2',
      'bcr-abl-imatinib',
      'apoptosis-worm',
      'ips-cell-reprogramming',
    ],
  },
  {
    id: 'immunity',
    title: 'Immunity',
    question: 'How does the body tell friend from threat?',
    order: ['lymph-node-tcr', 'antibody-antigen', 'complement-attack'],
  },
  {
    id: 'microbes',
    title: 'Microbes and viruses',
    question: 'How do the smallest invaders work, and how do drugs stop them?',
    order: [
      'virus-entry-endocytosis',
      'bacteriophage-infection',
      'hiv-drug-targets',
      'penicillin-cell-wall',
      'bacterial-flagellum',
    ],
  },
  {
    id: 'tools',
    title: 'Tools of discovery',
    question: 'How do we know any of this?',
    order: ['dna-sequencing-pcr', 'crispr-gene-editing', 'gfp-fluorescence-imaging'],
  },
]
