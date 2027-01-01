import { createRequire } from 'module'; const { chromium } = createRequire('/home/user/steep-by-steep/package.json')('@playwright/test'); import fs from 'fs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const D = '/tmp/claude-0/s/841488261799/scratchpad/disc/';
for (const [look, k, x, y] of [['1-brush', 'k1', 130, 420], ['2-night', 'k2', 130, 560], ['3-cup', 'k3', 200, 380]]) { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', (e) => console.log(k, e.message)); p.on('console', (m) => m.type() === 'error' && console.log(k, m.text()));
  await p.goto(`file:///home/user/steep-by-steep/looks/${look}/index.html?hold&s=steep`); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(1500); fs.mkdirSync(D + k, { recursive: true });
  await p.evaluate(() => { const q = requestAnimationFrame; }); await p.mouse.click(x, y); await p.waitForTimeout(150); for (let i = 1; i <= 8; i++) { await p.screenshot({ path: `${D}${k}/ripple-${i}.png` }); await p.waitForTimeout(60); } await p.close(); }
await b.close();
