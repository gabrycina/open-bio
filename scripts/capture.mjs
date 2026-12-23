// Shared by shots and poster: opens one scene with no interface and draws exact moments.
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

export async function stopsOf(slug) {
  const source = await readFile(new URL(`../src/scenes/${slug}/scene.ts`, import.meta.url), 'utf8')
  return JSON.parse(source.match(/stops:\s*(\[[^\]]*\])/)[1].replace(/,\s*\]/, ']'))
}

/** Calls work({ page, draw }) with the scene ready, then closes everything. */
export async function withScene(slug, work, { ratio = 1 } = {}) {
  const server = await createServer({ server: { port: 0 }, logLevel: 'error' })
  await server.listen()
  const browser = await chromium.launch({
    channel: process.env.CI ? undefined : 'chrome',
    args: [
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } }),
      started = Date.now()
    page.on('pageerror', (e) => console.error(e.message))
    await page.goto(
      `http://localhost:${server.httpServer.address().port}/capture.html?scene=${slug}&ratio=${ratio}`,
    )
    await page.waitForSelector('body[data-ready], body[data-failed]', { timeout: 180_000, state: 'attached' })
    const failed = await page.getAttribute('body', 'data-failed')
    if (failed) throw new Error(failed)
    console.log(`${slug}: built in ${((Date.now() - started) / 1000).toFixed(1)} s`)
    return await work({ page, draw: (at) => page.evaluate((p) => window.drawAt(p), at) })
  } finally {
    await browser.close()
    await server.close()
  }
}

/** The current picture as WebP. crop is [x, y, width] in a 1600 by 900 frame. */
export async function webp(page, { width = 1600, height = 900, crop = [0, 0, 1600], quality = 0.86 } = {}) {
  const png = (await page.screenshot()).toString('base64')
  const url = await page.evaluate(
    async ([png, w, h, [x, y, s], quality]) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob()),
        canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }),
        g = canvas.getContext('2d')
      g.imageSmoothingQuality = 'high'
      g.drawImage(image, x, y, s, (s * h) / w, 0, 0, w, h)
      return canvas.toDataURL('image/webp', quality)
    },
    [png, width, height, crop, quality],
  )
  return Buffer.from(url.split(',')[1], 'base64')
}
