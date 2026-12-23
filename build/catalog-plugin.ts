// Gives the site two small lists worked out from the repository, so nobody has to keep
// them up to date by hand:
//   virtual:open-lessons  the front matter of every prompt in prompts/intro-to-bio/open
//   virtual:pictures      a fingerprint of each scene's drawing code and data
//   virtual:packs         a fingerprint of each drawing in the atlas
//   virtual:topics        what the atlas covers, and the ideas in each topic
import { AREAS, slug } from '../src/atlas/topics.ts'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import type { Plugin } from 'vite'
import { fingerprint } from '../src/content/citations.ts'

const SCENES = 'src/scenes',
  OPEN = 'prompts/intro-to-bio/open'

/** Front matter lines are `key: value`, where value is JSON or plain text. */
export function frontMatter(text: string): Record<string, unknown> {
  const block = text.match(/^---\n([\s\S]*?)\n---\n/)
  if (!block) throw new Error('missing front matter')
  return Object.fromEntries(
    block[1].split('\n').map((line) => {
      const i = line.indexOf(':'),
        raw = line.slice(i + 1).trim()
      return [line.slice(0, i).trim(), /^[[{\d]/.test(raw) ? JSON.parse(raw) : raw]
    }),
  )
}
export const openLessons = () =>
  readdirSync(OPEN)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      try {
        return frontMatter(readFileSync(join(OPEN, f), 'utf8'))
      } catch (e) {
        throw new Error(`${OPEN}/${f}: ${(e as Error).message}`)
      }
    })

/** Folders that start with an underscore are templates, not scenes. */
export const sceneSlugs = () =>
  readdirSync(SCENES).filter((d) => !d.startsWith('_') && statSync(join(SCENES, d)).isDirectory())
/** Everything that affects the picture. Text, citations and the poster have their own checks. */
export const pictureOf = (slug: string) =>
  fingerprint(
    readdirSync(join(SCENES, slug))
      .filter(
        (f) =>
          !['citations.json', 'scene.ts', 'poster.webp', 'start.webp', 'README.md'].includes(f) &&
          !f.startsWith('.'),
      )
      .sort()
      .map((f) => f + '\n' + readFileSync(join(SCENES, slug, f), 'utf8'))
      .join('\n'),
  )
export const pictures = () => Object.fromEntries(sceneSlugs().map((s) => [s, pictureOf(s)]))

const PACKS = 'src/atlas/packs'
/** Taken after unzipping, so a new version of the zip program changes nothing. */
export const packPrints = () =>
  Object.fromEntries(
    readdirSync(PACKS)
      .filter((f) => f.endsWith('.bin'))
      .sort()
      .map((f) => [
        f.slice(0, -4),
        createHash('sha256')
          .update(gunzipSync(readFileSync(join(PACKS, f))))
          .digest('hex')
          .slice(0, 14),
      ]),
  )
export const topics = () => {
  const { lectures } = JSON.parse(readFileSync('curriculum/mit-7016-map.json', 'utf8')) as {
    lectures: { topic: string; concepts: { text: string; kind: string }[] }[]
  }
  return AREAS.flatMap(([area, names]) =>
    names.map((name) => {
      const found = lectures.find((l) => l.topic === name)
      if (!found) throw new Error(`No ideas are listed for the topic ${name}.`)
      return { id: slug(name), name, area, ideas: found.concepts.map(({ text, kind }) => ({ text, kind })) }
    }),
  )
}

export function catalog(): Plugin {
  const make: Record<string, () => unknown> = {
    'virtual:open-lessons': openLessons,
    'virtual:pictures': pictures,
    'virtual:packs': packPrints,
    'virtual:topics': topics,
  }
  return {
    name: 'open-bio-catalog',
    resolveId: (id) => (id in make ? '\0' + id : undefined),
    load(id) {
      const name = id.slice(1)
      if (id[0] === '\0' && name in make) return `export default ${JSON.stringify(make[name]())}`
    },
    handleHotUpdate({ file, server }) {
      if (![OPEN, SCENES, PACKS, 'curriculum'].some((d) => file.includes(d))) return
      for (const name in make) {
        const m = server.moduleGraph.getModuleById('\0' + name)
        if (m) server.moduleGraph.invalidateModule(m)
      }
    },
  }
}

/**
 * Asks for the map's engine and its first drawing as soon as the page starts to arrive,
 * instead of one after the other. Both are cached for good, so nothing loads twice.
 */
export function headStart(): Plugin {
  return {
    name: 'open-bio-head-start',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_, { bundle }) {
        const files = Object.values(bundle ?? {}),
          pack = files.find((f) => /cell-0-[^/]+\.bin$/.test(f.fileName)),
          engine = files.find(
            (f) =>
              /worker-[^/]+\.js$/.test(f.fileName) &&
              String(f.type === 'asset' ? f.source : f.code).includes('chromatin-0'),
          )
        if (!pack || !engine) throw new Error('The first files of the map were not found in the build.')
        return [
          {
            tag: 'script',
            children: `/^\\/(scene|reviewers|contribute)/.test(location.pathname)||(fetch('/${engine.fileName}'),location.pathname==='/'&&fetch('/${pack.fileName}'))`,
            injectTo: 'head-prepend',
          },
        ]
      },
    },
  }
}
