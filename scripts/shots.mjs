// npm run shots -- <scene-slug> [progress ...]
// Saves exact frames of a scene to shots/<slug>/ so you can look at them and put them in
// your pull request. With no progress values it captures every scale and every hand-over.
import { mkdir } from 'node:fs/promises'
import { stopsOf, withScene } from './capture.mjs'

const [slug, ...rest] = process.argv.slice(2)
if (!slug) {
  console.error('Usage: npm run shots -- <scene-slug> [progress ...]')
  process.exit(1)
}
const stops = await stopsOf(slug),
  between = stops.slice(1).flatMap((s, i) => [0.4, 0.7].map((u) => stops[i] + (s - stops[i]) * u)),
  moments = rest.length ? rest.map(Number) : [...stops, ...between, 1].sort((a, b) => a - b),
  folder = `shots/${slug}`
await mkdir(folder, { recursive: true })
await withScene(slug, async ({ page, draw }) => {
  for (const at of moments) {
    await draw(at)
    const path = `${folder}/${at.toFixed(3)}.png`
    await page.screenshot({ path })
    console.log(path)
  }
})
