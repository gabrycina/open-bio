// npm run bake [-- <drawing> ...]
// Redraws the packs of the atlas from the code in build/atlas. Commit the result.
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
  configFile: false,
})
try {
  const { bake } = await vite.ssrLoadModule('/build/atlas/bake.ts')
  bake(process.argv.slice(2))
} finally {
  await vite.close()
}
