import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// Cloudflare Web Analytics: the counting script goes into the built app only, so it runs on
// the live site and never on localhost (it's tied to the live hostname).
const analytics = {
  name: 'cloudflare-web-analytics',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '</body>',
      `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "fd3c00a59d62495ea898931152d8d6e9"}'></script><!-- End Cloudflare Web Analytics -->\n  </body>`,
    ),
}

export default defineConfig({
  plugins: [react(), tailwindcss(), analytics],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  server: { host: true },
  test: { include: ['src/**/*.test.{js,jsx}'] },
})
