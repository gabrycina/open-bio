import type { Plugin } from 'vite'
import { places } from '../src/atlas/places.ts'
import { slug } from '../src/atlas/topics.ts'
import { views } from '../src/atlas/views/index.ts'

/**
 * Asks for the map's engine, the typeface and the first drawing as soon as the page starts to
 * arrive, instead of one after the other. The front page shows itself first and asks later. All are cached for good, so nothing loads twice.
 */
export function headStart(): Plugin {
  return {
    name: 'open-bio-head-start',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_, { bundle }) {
        const files = Object.values(bundle ?? {}),
          // the smallest drawings travel inside the engine and have no file of their own
          pack = (name: string) =>
            files.find((f) => new RegExp(`/${name}-[\\w-]{8}\\.bin$`).test(f.fileName))?.fileName,
          engine = files.find(
            (f) =>
              /worker-[^/]+\.js$/.test(f.fileName) &&
              String(f.type === 'asset' ? f.source : f.code).includes('chromatin-0'),
          )?.fileName,
          font = files.find((f) => /mona-sans-latin-standard[^/]*\.woff2$/.test(f.fileName))?.fileName,
          // which drawing opens at which address
          first: Record<string, string | undefined> = {}
        for (const p of places) if (p.levels.length) first['place/' + p.id] = pack(p.levels[0].pack)
        for (const v of views)
          for (const at of [v.id, slug(v.title)]) first['idea/' + at] = first['place/' + v.place]
        if (!first['place/cell'] || !engine || !font)
          throw new Error('The first files of the map were not found in the build.')
        const packs = [...new Set(Object.values(first).filter((f) => !!f))],
          at = Object.fromEntries(Object.entries(first).map(([k, f]) => [k, f ? packs.indexOf(f) : -1]))
        return [
          {
            tag: 'script',
            children: `{const p=location.pathname.slice(1).replace(/\\/$/,''),a=${JSON.stringify(at)},f=${JSON.stringify(packs)};/^(scene|reviewers|contribute)/.test(p)||(g=>{const s=()=>{g('${engine}');const k=a[p]??a['place/cell'];k<0||g(f[k])};p||/review/.test(location.search)?s():addEventListener('load',()=>setTimeout(s,2500))})(u=>fetch('/'+u).then(r=>r.arrayBuffer()).catch(()=>{}))}`,
            injectTo: 'head-prepend',
          },
          {
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: '/' + font, crossorigin: true },
            injectTo: 'head-prepend',
          },
        ]
      },
    },
  }
}
