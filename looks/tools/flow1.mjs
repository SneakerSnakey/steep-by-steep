import { createRequire } from 'module'; const { chromium } = createRequire('/home/user/steep-by-steep/package.json')('@playwright/test'); import fs from 'fs';
fs.rmSync('fl4',{recursive:true,force:true}); fs.mkdirSync('fl4');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [w, h] of [[390, 844], [1280, 800]]) { const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); let err = 0; p.on('pageerror', (e) => { err++; console.log(e.message); }); p.on('console', (m) => m.type() === 'error' && (err++, console.log(m.text())));
  const s = () => p.evaluate(() => document.body.dataset.s), shot = (n) => p.screenshot({ path: `fl4/${w}-${n}.png` }), rs = () => p.evaluate(() => F.s + '@' + F.el().toFixed(1)), log = [];
  await p.goto('file:///home/user/steep-by-steep/looks/1-brush/index.html'); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: 'Brew tea' }).tap(); await p.waitForTimeout(1500); log.push(await s()); await p.locator('[data-tea=dark-oolong]').tap(); await p.waitForTimeout(2000); log.push(await s());
  await p.getByRole('button', { name: /^Pour \d+ s$/ }).tap(); const t = Date.now(); await p.waitForFunction(() => F.s === 'pour', null, { timeout: 30000 }); log.push('pour after ' + ((Date.now() - t) / 1000).toFixed(1));
  await p.waitForTimeout(900); await shot('b1'); await p.waitForTimeout(900); await shot('b2'); await p.waitForTimeout(1200); await shot('b3'); await p.waitForFunction(() => F.s === 'rest');
  for (const k of [1, 2, 3, 4, 5, 6]) { await p.waitForTimeout(280); await shot('c' + k); log.push(await rs()); } await p.waitForTimeout(1500); await shot('c7');
  await p.getByRole('button', { name: /^Pour \d+ s$/ }).tap(); for (const k of [1, 2]) { await p.waitForTimeout(200); await shot('d' + k); } await p.waitForTimeout(1500); log.push(await p.evaluate(() => 'second ' + F.steep + '/' + F.dur)); await p.getByRole('button', { name: 'Discard steep' }).tap(); await p.waitForTimeout(600); log.push(await s()); await p.getByRole('button', { name: 'Finish' }).tap(); await p.waitForTimeout(500); log.push(await s());
  const small = await p.evaluate(() => [...document.querySelectorAll('button,.amt')].filter((e) => e.getBoundingClientRect().height < 44).length);
  console.log(w, log.join(' | '), 'errors', err, 'targets under 44', small); await p.close(); }
await b.close();
