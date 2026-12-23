// Gives the site two small lists worked out from the repository, so nobody has to keep
// them up to date by hand:
//   virtual:open-lessons  the front matter of every prompt in prompts/intro-to-bio/open
//   virtual:pictures      a fingerprint of each scene's drawing code and data
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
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

export function catalog(): Plugin {
  const make: Record<string, () => unknown> = {
    'virtual:open-lessons': openLessons,
    'virtual:pictures': pictures,
  }
  return {
    name: 'open-bio-catalog',
    resolveId: (id) => (id in make ? '\0' + id : undefined),
    load(id) {
      const name = id.slice(1)
      if (id[0] === '\0' && name in make) return `export default ${JSON.stringify(make[name]())}`
    },
    handleHotUpdate({ file, server }) {
      if (!file.includes(OPEN) && !file.includes(SCENES)) return
      for (const name in make) {
        const m = server.moduleGraph.getModuleById('\0' + name)
        if (m) server.moduleGraph.invalidateModule(m)
      }
    },
  }
}
