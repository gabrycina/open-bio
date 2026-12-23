// The smallest complete scene: three stages and the two hops between them. Every stage is
// an ordinary three.js scene in its own unit. The engine flies one camera through them.
// This runs in a web worker, so there is no document or window here.
import type { SceneContext } from '../../engine/types'
import { createZoomRuntime } from '../../engine/zoom'
import { buildDrop } from './drop'
import { buildCrowd, buildMolecule } from './water'

export default async function load(ctx: SceneContext) {
  const drop = buildDrop()
  await ctx.report(0.2)
  const crowd = buildCrowd(ctx.quality)
  await ctx.report(0.4)

  return createZoomRuntime(ctx, [drop, crowd, buildMolecule()], {
    hops: [
      // `compressed` draws less magnification than the true 660,000 times. The ruler still
      // shows true size, and citations.json says so under simplifications.
      { arrive: 7.5, window: [0.4, 0.8], compressed: 2 },
      { arrive: 14.4, window: [0.35, 0.8] },
    ],
  })
}
