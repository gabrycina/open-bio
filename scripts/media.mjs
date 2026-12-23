// npm run media [-- name ...]
// Makes the pictures and loops of the front page, in src/landing/media/: parts of the cell cut
// out, and ideas that play on a color. Needs ffmpeg and cwebp. Run it again when the look changes.
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const run = promisify(execFile),
  OUT = 'src/landing/media',
  FPS = 25,
  server = await createServer({ server: { port: 0 }, logLevel: 'error' })
await server.listen()
const { viewById } = await server.ssrLoadModule('/src/atlas/views/index.ts'),
  { LOOPS, CUTS, WALK } = await server.ssrLoadModule('/src/landing/media.ts'),
  { HUE } = await server.ssrLoadModule('/src/atlas/palette.ts'),
  url = `http://localhost:${server.httpServer.address().port}/film.html?clear`

/** White behind what is see-through, so that nothing shows through the cell. Its edge stays soft. */
const backed = (page, png) =>
  page.evaluate(
    async (src) => {
      const img = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'none' }),
        c = new OffscreenCanvas(img.width, img.height).getContext('2d')
      c.drawImage(img, 0, 0)
      const all = c.getImageData(0, 0, img.width, img.height),
        d = all.data
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3],
          to = Math.min(255, a * 4)
        if (!a) continue
        for (let k = i; k < i + 3; k++) d[k] = (d[k] * a + 255 * (to - a)) / to
        d[i + 3] = to
      }
      c.putImageData(all, 0, 0)
      return [...new Uint8Array(await (await c.canvas.convertToBlob()).arrayBuffer())]
    },
    `data:image/png;base64,${png.toString('base64')}`,
  )
/** Takes the perspective out of a tube of this radius, seen from the side, so that its picture
 *  can repeat: what is closer looks longer, so every row is pressed back to its true length. */
const flat = (page, png, radius, high) =>
  page.evaluate(
    async ([src, radius, high]) => {
      const img = await createImageBitmap(await (await fetch(src)).blob()),
        { width: w, height: h } = img,
        c = new OffscreenCanvas(w, h).getContext('2d'),
        far = high / 2 / Math.tan((16 * Math.PI) / 180)
      for (let row = 0; row < h; row++) {
        const up = (0.5 - (row + 0.5) / h) * high
        // where this row of the picture meets the tube, or just passes it
        const a = (up / far) ** 2 + 1,
          b = up ** 2 / far,
          near = (b + Math.sqrt(Math.max(0, b * b - a * (up ** 2 - radius ** 2)))) / a
        const wide = (w * far) / (far - near)
        c.drawImage(img, 0, row, w, 1, w / 2 - (w * w) / wide / 2, row, (w * w) / wide, 1)
      }
      return [...new Uint8Array(await (await c.canvas.convertToBlob()).arrayBuffer())]
    },
    [`data:image/png;base64,${png.toString('base64')}`, radius, high],
  )
async function cut(page, name, { place, only, shot, box, solid, tube }) {
  await page.evaluate(([g, only]) => window.open(g).then(() => window.only(only)), [{ place, shot }, only])
  await page.evaluate(() => window.step(0))
  const dir = await mkdtemp(join(tmpdir(), 'cut-')),
    png = join(dir, 'a.png')
  const shotOf = await page.screenshot({ omitBackground: true })
  await writeFile(
    png,
    solid || tube
      ? Buffer.from(await (solid ? backed(page, shotOf) : flat(page, shotOf, tube, shot.height)))
      : shotOf,
  )
  const { width, height } = page.viewportSize(),
    part = box ? ['-crop', ...box.map((v, i) => String(Math.round(v * (i % 2 ? height : width))))] : []
  await run('cwebp', ['-q', '84', '-alpha_q', '90', '-m', '6', ...part, png, '-o', `${OUT}/${name}.webp`])
  await rm(dir, { recursive: true })
}
/** Two steps of the motor, as a sheet of frames that can follow each other forever. */
async function walk(page, name, { sheet: [across, down], size: [w] }) {
  const n = across * down,
    dir = await mkdtemp(join(tmpdir(), 'walk-'))
  await page.evaluate(() =>
    window
      .open({ place: 'motor' })
      .then(() => window.only(['motor/kinesin', 'motor/stalk', 'motor/vesicle'])),
  )
  for (let k = 0; k < n; k++) {
    // the camera goes along at an even pace, 16 nm for two steps of the fourteen
    await page.evaluate(
      ([x, story]) => {
        window.atlas.jump({
          place: 'motor',
          story,
          shot: { height: 75, at: [x, 48.5, 0], yaw: 0, pitch: 0, wide: 0.1 },
        })
        return window.step(0.001)
      },
      [-12 + (16 * k) / n - 4, (6 + (2 * k) / n) / 14],
    )
    await page.screenshot({ path: join(dir, `${String(k).padStart(3, '0')}.png`), omitBackground: true })
  }
  const png = join(dir, 'sheet.png')
  await run('ffmpeg', ['-y', '-v', 'error', '-i', join(dir, '%03d.png'), '-vf', `scale=${w * 0.8}:-1:flags=lanczos,tile=${across}x${down}`, '-frames:v', '1', '-pix_fmt', 'rgba', png]) // prettier-ignore
  await run('cwebp', ['-q', '80', '-alpha_q', '85', '-m', '6', png, '-o', `${OUT}/${name}.webp`])
  await rm(dir, { recursive: true })
}
async function loop(page, name, { place, view, seconds = 5, color, spin, zoom = 1 }) {
  const v = viewById.get(view),
    dir = await mkdtemp(join(tmpdir(), 'loop-')),
    frames = Math.round(seconds * FPS),
    fade = Math.round(FPS * 0.3),
    hold = Math.round(FPS * 0.7)
  await page.evaluate((g) => window.open(g), v ? { place: v.place, view, shot: v.shot, story: 0 } : { place })
  await page.evaluate((zoom) => void (window.atlas.cam.h /= zoom), zoom)
  const all = spin ? frames : frames + hold
  for (let n = 0; n < all; n++) {
    await page.evaluate(
      ([at, turn, dt, on]) => {
        if (turn) window.atlas.orbit(turn, 0)
        else window.atlas.tell(at)
        document.querySelector('canvas').style.opacity = on
        return window.step(dt)
      },
      [
        Math.min(1, n / frames),
        spin ? (2 * Math.PI) / frames : 0,
        1 / FPS,
        spin ? 1 : Math.min(1, n / fade, (all - n) / fade),
      ],
    )
    await page.screenshot({ path: join(dir, `${String(n).padStart(4, '0')}.png`), omitBackground: true })
  }
  const { width, height } = page.viewportSize()
  await run('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=${HUE[color] ?? color}:s=${width}x${height}:r=${FPS}`, '-framerate', String(FPS), '-i', join(dir, '%04d.png'), '-filter_complex', '[0][1]overlay=shortest=1:format=auto,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-movflags', '+faststart', '-an', `${OUT}/${name}.mp4`]) // prettier-ignore
  await run('ffmpeg', ['-y', '-v', 'error', '-ss', String(spin ? 0 : (seconds * (v?.id === 'a-stolen-coat' ? 0.6 : 0.5))), '-i', `${OUT}/${name}.mp4`, '-frames:v', '1', join(dir, 'still.png')]) // prettier-ignore
  await run('cwebp', ['-q', '76', '-m', '6', join(dir, 'still.png'), '-o', `${OUT}/${name}.webp`])
  await rm(dir, { recursive: true })
}

const wanted = process.argv.slice(2),
  queue = [
    [walk, 'walk', WALK],
    ...Object.entries(CUTS).map((e) => [cut, ...e]),
    ...Object.entries(LOOPS).map((e) => [loop, ...e]),
  ].filter(([, name]) => !wanted.length || wanted.includes(name)),
  browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  })
await mkdir(OUT, { recursive: true })
try {
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let job; (job = queue.shift());) {
        const [make, name, what] = job,
          [width, height] = what.size ?? [640, 640],
          page = await browser.newPage({ viewport: { width, height } })
        page.on('pageerror', (e) => console.error(name, e.message))
        await page.goto(url)
        await page.waitForSelector('body[data-ready]', { state: 'attached' })
        await make(page, name, what)
        await page.close()
        console.log(
          name,
          `${Math.round((await stat(`${OUT}/${name}.${make === loop ? 'mp4' : 'webp'}`)).size / 1e3)} KB`,
        )
      }
    }),
  )
} finally {
  await browser.close()
  await server.close()
}
