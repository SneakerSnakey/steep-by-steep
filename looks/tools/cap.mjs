// node cap.mjs <look> <outdir> [widths] [states] : stills with the clock held
import { createRequire } from 'module'; const { chromium } = createRequire('/home/user/steep-by-steep/package.json')('@playwright/test'); import fs from 'fs';
const [look, out, ws = '390,1280', ss = 'start,list,setup,steep,pour,rest'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all(ws.split(',').map(async (w) => { const h = { 390: 844, 1280: 800, 320: 640, 800: 1000 }[w] || 800; const p = await b.newPage({ viewport: { width: +w, height: h } });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text()) && console.log(w, m.text().slice(0, 300))); p.on('pageerror', (e) => console.log(w, e.message));
  let n = 0; for (const s of ss.split(',')) { const [st, at] = s.split('@'); await p.goto(`file:///home/user/steep-by-steep/looks/${look}/index.html?hold&s=${st}${at ? '&at=' + at : ''}`); await p.waitForSelector('body[data-ready]', { timeout: 30000 }); await p.waitForTimeout(3200); await p.screenshot({ path: `${out}/${w}-${++n}${st}.png` }); } }));
await b.close();
