// npm run film [-- name ...]
// Makes the moving pictures of the README, in docs/. Needs img2webp, part of libwebp
// (brew install webp). Run it again whenever the look of the map changes.
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const run = promisify(execFile),
  // every frame whole: otherwise faint traces of the last one stay on the white
  KEYS = ['-kmin', '0', '-kmax', '1'],
  server = await createServer({ server: { port: 0 }, logLevel: 'error' })
await server.listen()
const { viewById } = await server.ssrLoadModule('/src/atlas/views/index.ts'),
  url = `http://localhost:${server.httpServer.address().port}/film.html`,
  size = (m) => (m >= 1e-6 ? `${+(m * 1e6).toPrecision(2)} µm` : `${+(m * 1e9).toPrecision(2)} nm`)

/** From the whole cell to its DNA in one move, and back. */
const zoom = {
  width: 1200,
  height: 640,
  quality: 55,
  async play({ page, shoot }) {
    const { placeById } = await server.ssrLoadModule('/src/atlas/places.ts'),
      { spotOf } = await server.ssrLoadModule('/src/atlas/engine/space.ts'),
      stops = ['cell', 'nucleus', 'chromatin', 'nucleosome', 'dna'],
      step = 1 / 20,
      name = (id, on) =>
        page.evaluate(
          (a) => window.label(...a),
          [placeById.get(id).name, `${size(spotOf(id).r * 2)} across`, on],
        )
    await page.evaluate(() => window.open({ place: 'cell' }))
    await name('cell', 1)
    await shoot(1200)
    for (const [i, id] of [...stops.slice(1), 'cell'].entries()) {
      const home = id === 'cell'
      await page.evaluate((place) => window.atlas.fly({ place }), id)
      for (let n = 0, flying = true; flying; n++) {
        flying = await page.evaluate((dt) => window.step(dt), step * (home ? 1.1 : 0.68))
        // the old name leaves first, the new one comes with the place
        await name(
          n < 6 ? stops[i] : id,
          n < 6 ? 1 - n / 5 : flying ? Math.min(1, Math.max(0, (n - 24) / 6)) : 1,
        )
        await shoot(step * 1000)
      }
      if (id === 'dna')
        for (let n = 0; n < 56; n++) {
          const ease = Math.min(1, n / 10, (55 - n) / 10)
          await page.evaluate(([x, dt]) => (window.atlas.orbit(x, 0), window.step(dt)), [0.062 * ease, step])
          await shoot(step * 1000)
        }
      else if (!home) await shoot(900)
    }
  },
}
/** An idea that plays from start to end, with its title. */
const story = (id, seconds = 4.4) => ({
  width: 600,
  height: 400,
  quality: 58,
  async play({ page, shoot }) {
    const v = viewById.get(id),
      frames = Math.round(seconds * 16)
    await page.evaluate((g) => window.open(g), { place: v.place, view: id, shot: v.shot, story: 0 })
    await page.evaluate((a) => window.label(...a), [v.title, '', 1])
    for (let n = 0; n <= frames; n++) {
      await page.evaluate(([at, dt]) => (window.atlas.tell(at), window.step(dt)), [n / frames, 1 / 16])
      await shoot(n === 0 ? 350 : n === frames ? 1300 : 1000 / 16)
    }
  },
})
const films = {
  zoom,
  ...Object.fromEntries(
    [
      'a-motor-that-walks',
      'one-cell-becomes-two',
      'the-cell-swallows',
      'across-the-gap',
      'from-start-to-stop',
      'a-stolen-coat',
    ].map((id) => [id, story(id)]),
  ),
}

const wanted = process.argv.slice(2).filter((n) => !n.startsWith('--')),
  queue = wanted.length ? wanted : Object.keys(films),
  browser = await chromium.launch({
    channel: process.env.CI ? undefined : 'chrome',
    args: [
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  })
await mkdir('docs', { recursive: true })
try {
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (let name; (name = queue.shift());) {
        const film = films[name],
          { width, height } = film
        if (!film) throw new Error(`There is no film called ${name}.`)
        const page = await browser.newPage({ viewport: { width, height } }),
          dir = await mkdtemp(join(tmpdir(), 'film-')),
          list = []
        page.on('pageerror', (e) => console.error(e.message))
        await page.goto(url)
        await page.waitForSelector('body[data-ready]', { state: 'attached' })
        await film.play({
          page,
          async shoot(ms) {
            const file = join(dir, `${list.length}.png`)
            await page.screenshot({ path: file })
            list.push('-d', String(Math.round(ms)), file)
          },
        })
        const out = `docs/${name}.webp`
        await page.close()
        await run('img2webp', [
          '-loop',
          '0',
          '-lossy',
          ...KEYS,
          '-m',
          '4',
          '-q',
          String(film.quality),
          ...list,
          '-o',
          out,
        ])
        if (process.argv.includes('--keep')) console.log(dir)
        else await rm(dir, { recursive: true })
        console.log(out, `${list.length / 3} frames, ${((await stat(out)).size / 1e6).toFixed(1)} MB`)
      }
    }),
  )
} finally {
  await browser.close()
  await server.close()
}
