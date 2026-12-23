import { V } from '../../engine/geometry'
import type { SceneContext } from '../../engine/types'
import { createZoomRuntime } from '../../engine/zoom'
import { buildCell } from './cell'
import { buildLung } from './lung'
import { buildMembrane, KRAS_Y, paint, tether } from './membrane'
import { buildPocket } from './pocket'
import { buildProtein, skinOf, surfaceOf } from './protein'
import { orient, parseKras } from './structure'
import { buildTissue } from './tissue'

export default async function load(ctx: SceneContext) {
  const lung = buildLung()
  await ctx.report(0.35)
  const tissue = buildTissue()
  await ctx.report(0.5)
  const cell = buildCell(tissue.neighbours)
  await ctx.report(0.6)

  const kras = orient(parseKras()),
    surface = surfaceOf(kras),
    membrane = buildMembrane(kras)
  await ctx.report(0.7)

  // the tail that ties KRAS to the membrane, carried over in the protein's own unit
  const end = kras.protein.find((a) => a.i === 169 && a.name === 'CA')!.p,
    tail = tether(
      end
        .clone()
        .multiplyScalar(0.1)
        .add(V(0, KRAS_Y, 0)),
      false,
    )
      .build()
      .translate(0, -KRAS_Y, 0)
      .scale(10, 10, 10)
  const stages = [
    lung,
    tissue,
    cell,
    membrane,
    buildProtein(kras, surface, skinOf(kras, paint), tail),
    buildPocket(kras, surface),
  ]
  await ctx.report(0.8)

  // Two hops draw less magnification than the true value (e^4.5 and e^2.7), because the
  // full step would show nothing recognisable on the way. The ruler always shows true size.
  return createZoomRuntime({ ...ctx, report: (p) => ctx.report(0.8 + 0.2 * p) }, stages, {
    hops: [
      { arrive: 3.75, window: [0.78, 0.98], compressed: 4.5, veil: [0.01, 0.003] },
      { arrive: 6.65, window: [0.42, 0.8] },
      { arrive: 9.35, window: [0.56, 0.96], compressed: 2.7, veil: [0.034, 0.006], whole: true },
      { arrive: 11.75, window: [0.46, 0.9] },
      { arrive: 14.4, window: [0.3, 0.8] },
    ],
  })
}
