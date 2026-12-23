import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { catalog } from './build/catalog-plugin.ts'

export default defineConfig({
  plugins: [react(), catalog()],
  worker: { format: 'es' },
  build: { target: 'es2023', chunkSizeWarningLimit: 900 },
})
