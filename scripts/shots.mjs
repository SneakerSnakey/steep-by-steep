// Takes screenshots of the running app at phone and laptop widths into .shots/
// and prints any browser console errors. Usage: node scripts/shots.mjs [path]
import { chromium } from '@playwright/test'

const url = 'http://localhost:5173' + (process.argv[2] || '/')
const sizes = { phone: [390, 844], laptop: [1280, 800] }
const browser = await chromium.launch()
let errors = 0
for (const [name, [width, height]] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport: { width, height } })
  page.on('console', (m) => m.type() === 'error' && (errors++, console.log(`[${name}] ${m.text()}`)))
  page.on('pageerror', (e) => (errors++, console.log(`[${name}] ${e.message}`)))
  await page.goto(url, { waitUntil: 'networkidle' })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  await page.screenshot({ path: `.shots/${name}.png` })
  console.log(`${name} ${width}px: saved .shots/${name}.png${overflow ? ', CUT OFF sideways' : ''}`)
}
await browser.close()
console.log(errors ? `${errors} console errors` : 'no console errors')
