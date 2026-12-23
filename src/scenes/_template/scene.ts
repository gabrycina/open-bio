import type { Citations } from '../../content/citations'
import { defineScene } from '../../content/scene'
import citations from './citations.json'

export default defineScene({
  slug: '_template',
  title: 'What a drop of water is made of',
  chapter: 'molecules',
  summary: 'Zoom from a falling drop to the molecules inside it.',
  keywords: ['water', 'hydrogen bond'],
  // where each scale is in full view: second of arrival divided by 15 (see runtime.ts)
  stops: [0, 0.5, 0.96],
  citations: citations as Citations,
})
