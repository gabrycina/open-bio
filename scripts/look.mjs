// npm run look -- <view or place>[@story] ...
// Saves a picture of each to shots/atlas/. With no names, all views at rest.
// Add --detail for the detailed style.
// npm run thumbs
// Saves the small pictures the panel shows, for every idea and place.
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { webp } from './capture.mjs'

const server = await createServer({ server: { port: 0 }, logLevel: 'error' })
await server.listen()
const { views, viewById } = await server.ssrLoadModule('/src/atlas/views/index.ts'),
  { placeById } = await server.ssrLoadModule('/src/atlas/places.ts'),
  { places } = await server.ssrLoadModule('/src/atlas/places.ts'),
  thumbs = process.argv.includes('--thumbs'),
  names = process.argv.slice(2).filter((n) => !n.startsWith('--')),
  wanted = names.length
    ? names
    : [...views.map((v) => v.id), ...(thumbs ? places.filter((p) => p.levels.length).map((p) => p.id) : [])]
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : 'chrome',
  args: [
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
await mkdir(thumbs ? 'src/atlas/thumbs' : 'shots/atlas', { recursive: true })
try {
  const url = `http://localhost:${server.httpServer.address().port}/lab.html${process.argv.includes('--detail') ? '?detail' : ''}`,
    queue = [...wanted]
  // three pages at once: enough to be quick, few enough not to starve the graphics chip
  await Promise.all(
    Array.from({ length: Math.min(3, queue.length) }, async () => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
      page.on('pageerror', (e) => console.error(e.message))
      page.on(
        'console',
        (m) => ['error', 'warning'].includes(m.type()) && console.error(m.text().slice(0, 900)),
      )
      await page.goto(url)
      await page.waitForSelector('body[data-ready], body[data-failed]', {
        timeout: 60_000,
        state: 'attached',
      })
      for (let name; (name = queue.shift());) {
        const [id, story] = name.split('@'),
          view = viewById.get(id),
          goal = view ? { place: view.place, view: id, shot: view.shot } : { place: id }
        if (!view && !placeById.has(id)) throw new Error(`There is no view or place called ${id}.`)
        if (story !== undefined) goal.story = Number(story)
        else if (view?.story) goal.story = placeById.get(view.place).rest ?? 1
        await page.evaluate((g) => window.show(g), goal)
        if (thumbs)
          await writeFile(
            `src/atlas/thumbs/${id}.webp`,
            await webp(page, { width: 800, height: 500, crop: [0, 0, 1280] }),
          )
        else await page.screenshot({ path: `shots/atlas/${name}.png` })
      }
    }),
  )
} finally {
  await browser.close()
  await server.close()
}
