// The link preview card (1200 x 630): writes card.html from the app's own gaiwan strokes,
// fonts and paper (DESIGN.md), then saves a picture of it as public/og.png.
// Run from the project folder: node tools/share-card/make.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { brushOutline } from '../../src/lib/brush.js'

const here = fileURLToPath(new URL('.', import.meta.url))

// the gaiwan, the same strokes and cuts as src/components/gaiwan.jsx
const STROKES = [
  ['M14 58 C 26 62, 34 74, 40 90 C 48 110, 66 120, 84 120 C 108 120, 124 102, 132 80 C 136 70, 142 62, 150 58', 9],
  ['M34 58 C 48 38, 104 32, 128 54', 7],
  ['M74 38 C 74 30, 86 29, 86 37', 6],
  ['M66 126 C 76 130, 94 130, 104 125', 4.5],
]
const CUTS = [
  [118, 44, 30, 3],
  [130, 86, 20, 3],
]
const strokes = STROKES.map(([d, w]) => `<path d="${brushOutline(d, w)}"/>`).join('')
const cuts = CUTS.map(([x, y, a, w]) => `<rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="44" fill="#000" transform="rotate(${a} ${x} ${y})"/>`).join('')

const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' seed='5' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .3 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>")`
const tear = 'polygon(0 8%, 6% 0, 30% 5%, 55% 0, 80% 6%, 100% 0, 98% 50%, 100% 100%, 70% 94%, 45% 100%, 20% 95%, 2% 100%, 3% 55%)'
const nm = '../../node_modules/@fontsource'

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="${nm}/yuji-boku/400.css">
<style>
  @font-face { font-family: Words; src: url('${nm}/nanum-brush-script/files/nanum-brush-script-latin-400-normal.woff2'); unicode-range: U+0067; size-adjust: 118%; }
  @font-face { font-family: Words; src: url('${nm}/yuji-boku/files/yuji-boku-latin-400-normal.woff2'); unicode-range: U+0000-0066, U+0068-00FF, U+2000-206F; }
  :root { --paper: #c9b79a; --ink: #1b1714; --muted: #1b171488; --wear: #6e4f28; --stain: #7a4a1c; }
  body { margin: 0; }
  .card { position: relative; width: 1200px; height: 630px; overflow: hidden; background-color: var(--paper); background-image: ${grain}; font-family: Words, serif; color: var(--ink); }
  .edges { position: absolute; inset: 0; background: radial-gradient(ellipse 75% 75% at 50% 48%, transparent 55%, rgb(122 74 28 / .55) 100%); }
  .scratches { position: absolute; inset: 0; }
  .words { position: absolute; left: 84px; top: 118px; width: 600px; }
  h1 { margin: 0; font-weight: 400; font-size: 88px; line-height: 1.05; -webkit-text-stroke: 2px var(--ink); }
  p { margin: 22px 0 0; font-size: 36px; line-height: 1.3; color: var(--muted); }
  .slip { display: inline-block; margin: 34px 0 0 -96px; padding: 8px 30px 12px 96px; font-size: 38px; transform: rotate(-1.5deg);
    background-color: color-mix(in srgb, var(--paper), var(--stain) 10%); background-image: ${grain}; box-shadow: inset 0 0 0.45em rgb(110 79 40 / .45); clip-path: ${tear}; }
  .gaiwan { position: absolute; right: 120px; top: 150px; width: 400px; }
  .scroll { position: absolute; right: 44px; top: 70px; writing-mode: vertical-rl; font-family: 'Yuji Boku', serif; font-size: 52px; line-height: 1.1; opacity: .28; }
</style></head>
<body><div class="card">
  <div class="edges"></div>
  <svg class="scratches" viewBox="0 0 1200 630" fill="none" stroke="#6e4f28" stroke-width="1.2">
    <path d="M760 40 C 840 52, 920 50, 1010 44" opacity=".35"/><path d="M120 560 C 220 548, 330 552, 420 540" opacity=".3"/>
    <path d="M640 600 C 700 590, 760 592, 830 584" opacity=".25"/><path d="M40 110 C 70 140, 90 170, 104 210" opacity=".2"/>
  </svg>
  <svg width="0" height="0" style="position:absolute"><filter id="dry-brush" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11" result="w"/>
    <feDisplacementMap in="SourceGraphic" in2="w" scale="5" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="g"/>
    <feColorMatrix in="g" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.95" result="holes"/>
    <feComposite in="d" in2="holes" operator="in"/>
  </filter></svg>
  <div class="scroll">一期一会</div>
  <div class="words">
    <h1>Steep by steep</h1>
    <p>Pick your Chinese tea, tap once, and know when to pour.</p>
    <span class="slip">tap to brew</span>
  </div>
  <svg class="gaiwan" viewBox="0 0 160 140" style="overflow:visible">
    <defs><mask id="cuts"><rect x="-20" y="-20" width="200" height="180" fill="#fff"/>${cuts}</mask></defs>
    <g mask="url(#cuts)" filter="url(#dry-brush)" fill="#1b1714">${strokes}</g>
  </svg>
</div></body></html>`

writeFileSync(here + 'card.html', html)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto('file://' + here + 'card.html')
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(800)
await page.locator('.card').screenshot({ path: here + 'card-full.png' })
await browser.close()
console.log('saved', here + 'card-full.png')
