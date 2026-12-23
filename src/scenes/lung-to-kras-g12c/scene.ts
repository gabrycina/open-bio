import type { Citations } from '../../content/citations'
import { defineScene } from '../../content/scene'
import citations from './citations.json'

export default defineScene({
  slug: 'lung-to-kras-g12c',
  title: 'From a lung tumor to the drug that stops it',
  chapter: 'cancer',
  summary:
    'Fall from a lung into one cancer cell, find the protein that is stuck on, and watch a drug lock it off.',
  keywords: [
    'KRAS',
    'G12C',
    'sotorasib',
    'lung cancer',
    'RAS',
    'GTP',
    'GDP',
    'oncogene',
    'covalent drug',
    '6OIM',
  ],
  stops: [0, 0.25, 0.4433, 0.6233, 0.7833, 0.96],
  citations: citations as Citations,
})
