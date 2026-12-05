import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { seoPages } from './seo-pages.ts'
import { secretStrings } from './secret-strings.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [secretStrings(), react(), tailwindcss(), seoPages()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
