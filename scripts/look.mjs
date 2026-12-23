// npm run look -- <view or place>[@story] ...
// Saves a picture of each to shots/atlas/. With no names, all views at rest.
// npm run thumbs
// Saves the pictures the panel shows, for every idea and place, in three sizes: the large one
// on top of a card, one for tiles, and a tiny one for lists. All the tiny ones share a single
// file, so a list never waits for its pictures.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { webp } from './capture.mjs'

const server = await createServer({ server: { port: 0 }, logLevel: 'error' })
await server.listen()
const { views, viewById } = await server.ssrLoadModule('/src/atlas/views/index.ts'),
  { placeById } = await server.ssrLoadModule('/src/atlas/places.ts'),
  { places } = await server.ssrLoadModule('/src/atlas/places.ts'),
  painted = JSON.parse(await readFile('src/atlas/painted/index.json', 'utf8')),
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
        // the painted picture, where there is one, lies over the live drawing as on the page
        await page.evaluate(async (boxes) => {
          document.querySelector('img')?.remove()
          const still = window.frame().still,
            box = still && boxes[still.id]
          if (!box) return
          const each = innerHeight / still.fit,
            img = new Image()
          img.src = `/src/atlas/painted/${still.id}.webp`
          await img.decode()
          img.style = `position:absolute;left:${innerWidth / 2 + box[0] * each}px;top:${innerHeight / 2 + box[1] * each}px;width:${box[2] * each}px`
          document.body.append(img)
        }, painted)
        if (thumbs)
          await writeFile(
            `src/atlas/thumbs/${id}.webp`,
            await webp(page, { width: 800, height: 500, crop: [0, 0, 1280], quality: 0.78 }),
          )
        else await page.screenshot({ path: `shots/atlas/${name}.png` })
      }
    }),
  )
  if (thumbs) {
    const page = await browser.newPage(),
      ids = (await readdir('src/atlas/thumbs')).map((f) => f.replace('.webp', '')).sort(),
      files = await Promise.all(
        ids.map(async (id) => (await readFile(`src/atlas/thumbs/${id}.webp`)).toString('base64')),
      ),
      { tiles, minis } = await page.evaluate(
        async ([files, across]) => {
          const W = 128,
            H = 80,
            sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
            draw = (c, image, x, y, w, h) => {
              const g = c.getContext('2d')
              g.imageSmoothingQuality = 'high'
              g.drawImage(image, x, y, w, h)
            },
            all = sheet(W * across, H * Math.ceil(files.length / across)),
            tiles = []
          for (const [i, f] of files.entries()) {
            const image = await createImageBitmap(await (await fetch(`data:image/webp;base64,${f}`)).blob()),
              tile = sheet(360, 225)
            draw(tile, image, 0, 0, 360, 225)
            tiles.push(tile.toDataURL('image/webp', 0.72).split(',')[1])
            draw(all, image, (i % across) * W, Math.floor(i / across) * H, W, H)
          }
          return { tiles, minis: all.toDataURL('image/webp', 0.7).split(',')[1] }
        },
        [files, 8],
      )
    await mkdir('src/atlas/tiles', { recursive: true })
    await Promise.all(ids.map((id, i) => writeFile(`src/atlas/tiles/${id}.webp`, tiles[i], 'base64')))
    await writeFile('src/atlas/minis.webp', minis, 'base64')
    await writeFile('src/atlas/minis.json', JSON.stringify(ids) + '\n')
  }
} finally {
  await browser.close()
  await server.close()
}
