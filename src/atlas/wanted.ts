// Ideas that are not on the map yet and that we would love to see there. They show up in their
// topic and in the search as "not drawn yet", and lead to the issue where people talk about them.
// To propose one, add a line. When it is drawn, its line stays: the view repeats the sentence.
import type { Kind } from './types'

export interface Wanted {
  /** the name of a topic in topics.ts */
  topic: string
  /** what people should understand, in one sentence */
  text: string
  kind: Kind
  /** other words people search for */
  also?: string[]
  issue?: number
}
export const wanted: Wanted[] = [
  {
    topic: 'Bacteria and cell walls',
    text: 'A ring of proteins spins the tail of a bacterium',
    kind: 'process',
    also: ['flagellum', 'flagellar motor', 'swimming'],
    issue: 59,
  },
  {
    topic: 'Protein traffic',
    text: 'Dynein carries cargo back toward the middle of the cell',
    kind: 'process',
    also: ['dynein', 'motor protein'],
    issue: 60,
  },
  {
    topic: 'Carbohydrates and metabolism',
    text: 'A flow of protons turns a motor that makes ATP',
    kind: 'process',
    also: ['ATP synthase', 'energy', 'mitochondria'],
    issue: 61,
  },
  {
    topic: 'Carbohydrates and metabolism',
    text: 'Plants build sugar from the carbon in the air',
    kind: 'place',
    also: ['photosynthesis', 'Rubisco', 'plants', 'carbon dioxide'],
    issue: 62,
  },
  {
    topic: 'Cells and their parts',
    text: 'Muscle shortens because myosin pulls on actin',
    kind: 'process',
    also: ['muscle', 'actin', 'myosin', 'contraction'],
    issue: 63,
  },
  {
    topic: 'Signaling pathways',
    text: 'Insulin changes the shape of its receptor and the cell takes in sugar',
    kind: 'comparison',
    also: ['insulin', 'diabetes', 'receptor'],
    issue: 64,
  },
  {
    topic: 'Neurons and action potentials',
    text: 'Touch opens a channel in the membrane',
    kind: 'process',
    also: ['touch', 'Piezo1', 'pressure'],
    issue: 65,
  },
  {
    topic: 'Neurons and action potentials',
    text: 'Heat and chili open the same channel',
    kind: 'comparison',
    also: ['chili', 'capsaicin', 'TRPV1', 'pain', 'heat'],
    issue: 66,
  },
  {
    topic: 'Cloning and gene editing',
    text: 'A virus without its own genes can deliver a new one',
    kind: 'process',
    also: ['gene therapy', 'AAV', 'vector'],
    issue: 67,
  },
  {
    topic: 'Cloning and gene editing',
    text: 'A base editor rewrites one letter of DNA',
    kind: 'process',
    also: ['base editor', 'ABE8e', 'gene editing'],
    issue: 68,
  },
  {
    topic: 'Signaling pathways',
    text: 'Seeing begins when light bends one small molecule',
    kind: 'place',
    also: ['eye', 'vision', 'rhodopsin', 'retinal', 'light'],
    issue: 84,
  },
  {
    topic: 'Viruses and efflux pumps',
    text: 'The coronavirus holds on to a receptor of our own cells',
    kind: 'place',
    also: ['covid', 'coronavirus', 'SARS-CoV-2', 'spike', 'ACE2', 'mRNA vaccine'],
    issue: 85,
  },
  {
    topic: 'Signaling pathways',
    text: 'Semaglutide copies a signal that the gut sends after a meal',
    kind: 'place',
    also: ['Ozempic', 'Wegovy', 'semaglutide', 'GLP-1', 'diabetes'],
    issue: 86,
  },
  {
    topic: 'Cancer genes',
    text: 'p53 holds on to DNA and stops damaged cells from dividing',
    kind: 'place',
    also: ['p53', 'TP53', 'tumor suppressor'],
    issue: 89,
  },
]
