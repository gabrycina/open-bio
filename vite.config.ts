import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { catalog, headStart } from './build/catalog-plugin.ts'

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
