// npm run tour [-- name ...]
// Records the page itself for the README, in docs/: a real browser, used by a drawn hand.
// Needs img2webp, part of libwebp (brew install webp). Leave the computer alone meanwhile.
import { execFile } from 'node:child_process'
import { mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const run = promisify(execFile),
  width = 1120,
  height = 690,
  server = await createServer({ server: { port: 0 }, logLevel: 'error' })
await server.listen()
const url = `http://localhost:${server.httpServer.address().port}`,
  browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  })

const tours = {
  explore: {
    from: '/map',
    warm: [
      '/topic/dna-replication',
      '/idea/two-meters-in-a-nucleus',
      '/idea/old-strand-new-strand',
      '/idea/an-antibody-against-her2',
    ],
    async play({ click, point, type, wait }) {
      await wait(600)
      await point(220, 420)
      await click('.body a:has-text("DNA replication")')
      await wait(900)
      await click('.steps .on')
      await wait(3400)
      await click('.steps .on')
      await wait(3000)
      await click('.back a')
      await wait(500)
      await click('.back a')
      await wait(1500)
      await click('.map .search input')
      await type('antibody')
      await wait(700)
      await click('.found li a, .found li button')
      await wait(2600)
    },
  },
  review: {
    from: '/idea/a-motor-that-walks',
    warm: ['/idea/a-motor-that-walks'],
    async play({ click, wait }) {
      await wait(900)
      await click('a:has-text("Help check it"), button:has-text("Help check it")')
      await wait(1700)
      await click('.review button:has-text("Correct")')
      await wait(1700)
      await click('.review button:has-text("Correct")')
      await wait(1700)
      await click('.review button:has-text("Correct")')
      await wait(1900)
    },
  },
}

const hand = () => {
  localStorage.setItem('open-bio-star', 'asked')
  localStorage.setItem('open-bio-review-intro', 'seen')
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div')
    c.innerHTML =
      '<svg width="28" height="32" viewBox="0 0 26 30"><path d="M3 2v21l5.6-5 3.6 8.3 3.9-1.7-3.5-8.1h7.6z" fill="#0a0a0a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>'
    c.style.cssText = 'position:fixed;left:-3px;top:-2px;z-index:99999;pointer-events:none;transform:translate(720px,600px)' // prettier-ignore
    document.documentElement.append(c)
    addEventListener(
      'mousemove',
      (e) => (c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`),
      true,
    )
    const press = [{ transform: 'scale(1)' }, { transform: 'scale(.78)' }, { transform: 'scale(1)' }]
    addEventListener('mousedown', () => c.firstChild.animate(press, 260), true)
  })
}
try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(tours)) {
    const tour = tours[name],
      dir = await mkdtemp(join(tmpdir(), 'tour-')),
      page = await browser.newPage({ viewport: { width, height } }),
      wait = (ms) => page.waitForTimeout(ms)
    page.on('pageerror', (e) => console.error(e.message))
    await page.addInitScript(hand)
    // everything is loaded once before, so the film shows the map and not the network
    for (const path of [...tour.warm, tour.from]) {
      await page.goto(url + path)
      await page.waitForSelector('canvas.on')
      await wait(1800)
    }
    let at = [720, 600]
    const click = async (what) => {
      const target = page.locator(what).first(),
        low = height - 110
      // a list is scrolled the way a person would
      if (what.startsWith('.body'))
        for (let k = 0, y; k < 200 && (y = (await target.boundingBox()).y) > low - 60; k++, await wait(16))
          await page.mouse.wheel(0, Math.min(34, Math.max(4, (y - low + 60) * 0.12)))
      const b = await target.boundingBox()
      await point(b.x + Math.min(b.width / 2, 150), b.y + b.height / 2)
      await wait(120)
      await page.mouse.down()
      await wait(50)
      await page.mouse.up()
    }
    const point = async (...to) => {
      const from = at,
        ms = 420 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.35,
        start = Date.now()
      for (let t = 0; t < 1; await wait(8)) {
        t = Math.min(1, (Date.now() - start) / ms)
        const e = t * t * (3 - 2 * t)
        await page.mouse.move(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e)
      }
      at = to
    }
    const type = async (text) => {
      for (const letter of text) {
        await page.keyboard.type(letter)
        await wait(70)
      }
    }
    const cdp = await page.context().newCDPSession(page),
      frames = [],
      written = []
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
      const time = metadata.timestamp * 1000
      if (frames.length && time - frames.at(-1).time < 62) return
      const file = join(dir, `${frames.length}.png`)
      frames.push({ time, file })
      written.push(writeFile(file, data, 'base64'))
    })
    await page.mouse.move(...at)
    await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 })
    await tour.play({ click, point, type, wait })
    const end = Date.now()
    await cdp.send('Page.stopScreencast')
    await Promise.all(written)
    await page.close()
    const list = frames.flatMap((f, i) => [
        '-d',
        String(Math.max(20, Math.round((frames[i + 1]?.time ?? end) - f.time))),
        f.file,
      ]),
      out = `docs/${name}.webp`
    await run('img2webp', ['-loop', '0', '-lossy', '-kmin', '3', '-kmax', '6', '-m', '4', '-q', '68', ...list, '-o', out]) // prettier-ignore
    await rm(dir, { recursive: true })
    console.log(out, `${frames.length} frames, ${((await stat(out)).size / 1e6).toFixed(1)} MB`)
  }
} finally {
  await browser.close()
  await server.close()
}
