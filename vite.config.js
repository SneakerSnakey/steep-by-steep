import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  // GitHub Pages serves the app from /steep-by-steep/, not the site root
  base: process.env.GITHUB_ACTIONS ? '/steep-by-steep/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  server: { host: true },
  test: { include: ['src/**/*.test.{js,jsx}'] },
})
