// npm run poster -- <scene-slug> <progress>
// Saves the picture at that moment as the scene's poster.webp, and its first frame as
// start.webp, which the site shows while the 3D scene builds.
import { writeFile } from 'node:fs/promises'
import { stopsOf, webp, withScene } from './capture.mjs'

const [slug, at] = process.argv.slice(2)
if (!slug) {
  console.error('Usage: npm run poster -- <scene-slug> <progress from 0 to 1>')
  process.exit(1)
}
const best = at ? Number(at) : (await stopsOf(slug)).at(-1)
await withScene(
  slug,
  async ({ page, draw }) => {
    for (const [name, progress] of [
      ['poster', best],
      ['start', 0],
    ]) {
      await draw(progress)
      const file = `src/scenes/${slug}/${name}.webp`
      await writeFile(file, await webp(page))
      console.log(file)
    }
  },
  { ratio: 2 },
)
