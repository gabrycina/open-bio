// npm run look -- <view or place>[@story] ...
// Saves a picture of each to shots/atlas/. With no names, all views at rest.
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server = await createServer({ server: { port: 0 }, logLevel: 'error' })
await server.listen()
const { views, viewById } = await server.ssrLoadModule('/src/atlas/views/index.ts'),
  { placeById } = await server.ssrLoadModule('/src/atlas/places.ts'),
  names = process.argv.slice(2),
  wanted = names.length ? names : views.map((v) => v.id)
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : 'chrome',
  args: [
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
})
await mkdir('shots/atlas', { recursive: true })
try {
  const url = `http://localhost:${server.httpServer.address().port}/lab.html`,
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
      await page.waitForSelector('body[data-ready], body[data-failed]', { timeout: 60_000, state: 'attached' })
      for (let name; (name = queue.shift()); ) {
        const [id, story] = name.split('@'),
          view = viewById.get(id),
          goal = view ? { place: view.place, view: id, shot: view.shot } : { place: id }
        if (!view && !placeById.has(id)) throw new Error(`There is no view or place called ${id}.`)
        if (story !== undefined) goal.story = Number(story)
        else if (view?.story) goal.story = placeById.get(view.place).rest ?? 1
        await page.evaluate((g) => window.show(g), goal)
        await page.screenshot({ path: `shots/atlas/${name}.png` })
      }
    }),
  )
} finally {
  await browser.close()
  await server.close()
}
