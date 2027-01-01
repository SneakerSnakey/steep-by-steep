import { createRequire } from 'module'; import { createHash } from 'crypto'; import fs from 'fs'; const { chromium } = createRequire('/home/user/steep-by-steep/package.json')('@playwright/test');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const O = process.argv[2]; fs.mkdirSync(O, { recursive: true }); const U = 'file:///home/user/steep-by-steep/looks/1-brush/index.html';
for (const [w, h] of [[390, 844], [1280, 800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => console.log(e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
  const shot = async (n) => { const q = await p.screenshot(n ? { path: `${O}/${w}-${n}.png` } : {}); return createHash('md5').update(q).digest('hex').slice(0, 8); };
  const rings = () => p.evaluate(() => rings.length), roam = async () => { for (let i = 0; i < 40; i++) await p.mouse.move(20 + Math.random() * (w - 40), 20 + Math.random() * (h - 40)); };
  for (const [s, q] of [['start', ''], ['setup', ''], ['steep', '&hold'], ['pour', '&hold'], ['rest', '']]) {
    await p.goto(`${U}?s=${s}${q}`); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(6000);
    const a = await shot(s === 'steep' ? 'a-before' : ''); await roam(); await p.waitForTimeout(150); const m = await shot(s === 'steep' ? 'b-mouse-moved' : ''); const r0 = await rings();
    let drag = '-'; if (s === 'setup') { const e = await p.locator('[data-k=ml]').boundingBox(); await p.mouse.move(e.x + 60, e.y + 50); await p.mouse.down(); for (let i = 0; i < 12; i++) await p.mouse.move(e.x + 60 + i * 12, e.y + 50); drag = await rings(); await p.mouse.up(); drag += '/' + await rings(); await p.waitForTimeout(1500); }
    const a2 = s === 'setup' ? await shot() : a, [X, Y] = s === 'setup' ? [w * .77, h * .13] : [w * .42, h * .5]; // on setup the middle is a slider, so tap bare paper
    await p.mouse.click(X, Y); const r1 = await rings(); const t0 = Date.now(); const hs = [];
    if (s === 'steep') for (const ms of [250, 700, 1300, 2000]) { await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); hs.push(await shot(`c-after-click-${String(ms).padStart(4, 0)}`)); } else { await p.waitForTimeout(300); hs.push(await shot()); }
    await p.waitForTimeout(Math.max(0, 3600 - (Date.now() - t0))); const z = await shot(s === 'steep' ? 'd-still-again' : '');
    console.log(w, s, 'mouse moved: same', a === m, 'rings', r0, '| drag rings', drag, '| click rings', r1, 'changed', hs.some((x) => x !== a2), '| 3.6 s later same as before', z === a2);
  }
  await p.close(); }
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await p.goto(U); await p.waitForTimeout(5000); await p.touchscreen.tap(195, 500); console.log('touch tap on water', await p.evaluate(() => rings.length)); await p.waitForTimeout(3000); await p.getByRole('button', { name: 'Brew tea' }).tap(); console.log('tap on button', await p.evaluate(() => rings.length + ' ' + F.s)); await p.waitForTimeout(3500); console.log('list idle rings', await p.evaluate(() => rings.length)); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); console.log('keyboard', await p.evaluate(() => rings.length + ' ' + F.s));
await b.close();
