import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { catalog } from './build/catalog-plugin.ts'
import { headStart } from './build/head-start.ts'

export default defineConfig({
  plugins: [react(), catalog(), headStart()],
  worker: { format: 'es' },
  build: {
    target: 'es2023',
    chunkSizeWarningLimit: 900,
    // pictures stay files: written into the code, they would hold up the whole page
    assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined),
  },
})
