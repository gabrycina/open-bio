// npm run satellite -- <view or place id> ...
// Paints ideas and places in film quality with Blender (free, from blender.org): real light,
// soft shadows, true spheres. The map fades these in when it comes to rest in satellite style.
// Needs `blender` on the path, or BLENDER=/path/to/it. Uses the graphics chip if it can.
//   --samples=96  light rays per pixel     --pixels=1800  height of the frame
//   --shard=0/4   every fourth one, to split the work over several graphics cards; give each
//                 its own --out=folder, since every run keeps one index.json
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const args = process.argv.slice(2),
  option = (name, or) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? or,
  OUT = option('out', 'src/atlas/satellite'),
  vite = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'error',
    configFile: false,
    optimizeDeps: { noDiscovery: true },
  }),
  work = await mkdtemp(join(tmpdir(), 'satellite-'))
try {
  const { sceneOf, everything } = await vite.ssrLoadModule('/build/satellite/scene.ts'),
    [part, of] = option('shard', '0/1').split('/').map(Number),
    names = args.filter((a) => !a.startsWith('--')),
    wanted = (names.length ? names : everything()).filter((_, i) => i % of === part),
    jobs = []
  await mkdir(OUT, { recursive: true })
  for (const id of wanted) {
    const file = join(work, id)
    await writeFile(file + '.json', JSON.stringify(sceneOf(id, file)))
    jobs.push({ id, scene: file + '.json', out: `${OUT}/${id}.webp`, crop: file + '.crop' })
  }
  await writeFile(join(work, 'jobs.json'), JSON.stringify(jobs))
  /** Where each cropped picture sits, in frame heights from the middle. Saved one by one, so
   *  work that stops halfway is not lost. */
  const note = (id) => {
    let index = {}
    try {
      index = JSON.parse(readFileSync(`${OUT}/index.json`, 'utf8'))
    } catch {
      // the first picture
    }
    index[id] = JSON.parse(readFileSync(join(work, id + '.crop'), 'utf8'))
    const sorted = Object.entries(index).sort(([a], [b]) => (a < b ? -1 : 1))
    writeFileSync(`${OUT}/index.json`, JSON.stringify(Object.fromEntries(sorted)) + '\n')
  }
  const failed = await new Promise((done) => {
    const b = spawn(
      process.env.BLENDER ?? 'blender',
      [
        '-b',
        '--python-exit-code',
        '1',
        '-P',
        'build/satellite/paint.py',
        '--',
        join(work, 'jobs.json'),
        option('samples', '96'),
        option('pixels', '1800'),
      ],
      { stdio: ['ignore', 'pipe', 'inherit'] },
    )
    b.stdout.on('data', (d) => {
      for (const l of String(d).split('\n')) {
        if (/^(DEVICE|PAINTED|FAILED|Traceback|\w*Error)/.test(l)) console.log(l)
        if (l.startsWith('PAINTED')) note(l.split(' ')[1])
      }
    })
    b.on('close', done)
  })
  if (failed) throw new Error('Blender stopped early.')
} finally {
  await vite.close()
  await rm(work, { recursive: true })
}
