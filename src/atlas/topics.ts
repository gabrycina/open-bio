// What the atlas covers, in reading order. The ideas inside each topic are in
// curriculum/mit-7016-map.json; build/catalog-plugin.ts hands them to the page by topic.
export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const AREAS: [name: string, topics: string[]][] = [
  ['The big picture', ['Life at a glance']],
  [
    'Molecules',
    [
      'Chemical bonds, lipids and membranes',
      'Amino acids, peptides and proteins',
      'Enzymes and hemoglobin',
      'Carbohydrates and metabolism',
      'Nucleic acids',
    ],
  ],
  [
    'From DNA to protein',
    ['DNA replication', 'DNA repair and transcription', 'Chromatin and RNA processing', 'Translation'],
  ],
  [
    'Cells',
    [
      'Cells and their parts',
      'Protein traffic',
      'Protein quality and signaling basics',
      'Signaling pathways',
      'Neurons and action potentials',
      'Cell division',
      'The cell cycle',
      'Stem cells',
      'Reprogramming cells',
    ],
  ],
  [
    'Genes and inheritance',
    [
      'Mendel and inheritance',
      'Linkage and gene maps',
      'Genetic screens and development',
      'Cloning and gene editing',
      'PCR, sequencing and markers',
      'Finding human genes',
    ],
  ],
  ['Cancer', ['Cancer genes', 'Invasion and new therapies']],
  [
    'Infection and immunity',
    [
      'Innate and adaptive immunity',
      'T cells and antibodies',
      'Bacteria and cell walls',
      'Viruses and efflux pumps',
      'HIV and its drugs',
    ],
  ],
  ['Seeing cells', ['Fluorescence', 'Fluorescent proteins', 'Microscopy']],
]
