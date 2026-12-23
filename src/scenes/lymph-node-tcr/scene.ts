import type { Citations } from '../../content/citations'
import { defineScene } from '../../content/scene'
import citations from './citations.json'

export default defineScene({
  slug: 'lymph-node-tcr',
  title: 'How a T cell recognizes a threat',
  chapter: 'immunity',
  summary:
    'Dive through a lymph node to the moment a T cell reads a peptide on another cell and decides to act.',
  keywords: [
    'T cell receptor',
    'TCR',
    'MHC',
    'CD4',
    'CD3',
    'antigen',
    'immune synapse',
    'dendritic cell',
    '7PHR',
    '3T0E',
  ],
  stops: [0, 0.36, 0.57, 0.725, 0.97],
  citations: citations as Citations,
})
