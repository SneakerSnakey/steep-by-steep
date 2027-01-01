// One brush: paper, ink and tea are composed on a 2D canvas, then the shader wets them so they ripple.
$('#teas').innerHTML = TEAS.map((t) => `<button data-tea="${t.id}"><span>${t.name}</span><i>${t.ideal}°</i></button>`).join('');
const INKC = [.085, .072, .06], RED = [.70, .15, .11];
const FRAG = `uniform vec2 res,c;uniform float unit,t,spread,power,done,scale;uniform vec3 tea;uniform sampler2D ink,paper,rip;
float edge(vec2 p,vec2 o,float seed,float amp){vec2 q=p/150.+seed;return length((p-o)*vec2(1.,1.06))+(fbm(q+fbm(q*.7)*1.4)-.5)*amp;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/unit,sz=res/unit,uv=p/sz,e=1.5/vec2(textureSize(rip,0));
 vec2 g=vec2(texture(rip,uv+vec2(e.x,0)).r-texture(rip,uv-vec2(e.x,0)).r,texture(rip,uv+vec2(0,e.y)).r-texture(rip,uv-vec2(0,e.y)).r);
 vec2 d=g*24./(1.+length(g)*2.6);vec3 pap=texture(paper,(p+d*.35)/512.).rgb;float tooth=pap.g/.918;
 vec3 col=pap*mix(vec3(1.),vec3(.985,.965,.925),clamp(done/8.,0.,1.));
 // what earlier steeps left: a pale stain with a darker tide line
 for(int i=0;i<8;i++){float k=float(i);if(k>=done)break;vec2 o=c+vec2(sin(k*2.4+.6)*70.,cos(k*3.1)*50.-30.)*scale;float R=(215.+fract(k*.618)*120.)*scale,q=edge(p+d,o,k*7.3+2.,150.*scale)-R;
  float a=.07*smoothstep(6.,-50.*scale,q)+.30*exp(-pow((q+2.)/2.2,2.))*(.45+.55*vn(p/60.+k))+.10*smoothstep(0.,-16.,q)*smoothstep(-34.,-6.,q);col*=mix(vec3(1.),tea,a);}
 // the tea now: a wash that creeps through the paper, darker where it stops
 if(power>.002){float q=edge(p+d*1.5,c,t*.006,250.*scale*min(1.,spread/180.+.25))-spread;float in_=smoothstep(3.,-9.,q);
  float pool=fbm(p/120.+vec2(0.,t*.02)+d*.05);float a=in_*(.46+.62*pool)+.34*exp(-pow((q+5.)/4.,2.))+.16*smoothstep(0.,-26.,q)*smoothstep(-60.,-10.,q);
  a*=power*(.9+1.6*(1.-tooth)*6.*.25);col*=pow(tea,vec3(clamp(a,0.,1.)*.86));}
 vec4 k=texture(ink,(p+d*1.25)/sz);col=mix(col,col*(k.rgb/max(k.a,.001)),k.a);
 float l=dot(g,vec2(-.7,-.7));col*=1.+clamp(l*.75,-.16,.20);col+=pow(clamp(l*1.5,0.,1.),2.)*.16;
 O=vec4(col,1.);}`;
const GL = screen3($('#gl'), FRAG, ['ink', 'paper', 'rip']);
const ink = document.createElement('canvas'), X = ink.getContext('2d');
const S = {}; let wat, unit = 1;
const grid = () => { const k = 3; wat = new Water(Math.ceil(D.W / k), Math.ceil(D.H / k), { damp: .988 }); unit = Math.min(devicePixelRatio || 1, 2); ink.width = Math.round(D.W * unit); ink.height = Math.round(D.H * unit); dirty = true; };
let dirty = true;
addEventListener('resize', grid);
const toG = (x, y) => [x / D.W * wat.w, y / D.H * wat.h];
touches(document.body, toG, (g, k) => !STILL && wat.drop(g[0], g[1], 3.4, 2.1 * k));
const rows = {}; $$('.amt').forEach((e) => { const k = e.dataset.k; rows[k] = e; amount(e, k, { track: (r) => [r.left + 40 * D.u, r.right - 40 * D.u] }); });

// where the gaiwan stands in every state: centre, size (points of the design box), tip and lid
const POSE = {
  start: () => D.wide ? { x: 900, y: 400, s: 720, tip: 0, lid: 0, back: 0 } : { x: 212, y: 508, s: 410, tip: 0, lid: 0, back: 0 },
  list: () => D.wide ? { x: 1500, y: 400, s: 620, tip: 0, lid: 0, back: 0, a: 0 } : { x: 212, y: 560, s: 400, tip: 0, lid: 0, back: 0, a: 0 },
  setup: () => { const k = .84 + .16 * share('ml'); return D.wide ? { x: 800, y: 400, s: 560 * k, tip: 0, lid: 1, back: 1 } : { x: 128, y: 262, s: 300 * k, tip: 0, lid: 1, back: 1 }; },
  steep: () => D.wide ? { x: 700, y: 470, s: 560, tip: 0, lid: 0, back: 0 } : { x: 195, y: 600, s: 362, tip: 0, lid: 0, back: 0 },
  pour: () => D.wide ? { x: 700, y: 250, s: 400, tip: 1, lid: .2, back: 0 } : { x: 150, y: 212, s: 320, tip: 1, lid: .2, back: 0 },
  rest: () => D.wide ? { x: 596, y: 372, s: 470, tip: 0, lid: 1, back: 1 } : { x: 118, y: 524, s: 284, tip: 0, lid: 1, back: 1 },
};
const G = { x: 0, y: 0, s: 1, tip: 0, lid: 0, back: 0, a: 1 }; let born = -9, seen = {}, last = performance.now(), spread = 0, power = 0, digits = '', digAt = 0, wasDig = '', oldRows = '';
F.watchers.push((s, was) => { seen[s] = performance.now(); dirty = true; if (s === 'start' || (s === 'setup' && was === 'list')) born = performance.now(); if (s === 'steep') digits = ''; });
const since = (s) => HOLD ? 9 : (performance.now() - (seen[s] || 0)) / 1000;

const put = (sp, x, y, w, { p = 1, q = 0, a = 1, rot = 0, ax = .5, ay = .5 } = {}) => { if (p <= 0 || a <= .003) return; const h = w * sp.h / sp.w; X.save(); X.globalAlpha = a; X.translate(x, y); if (rot) X.rotate(rot); X.drawImage(sp.at(p, q), -w * ax, -h * ay, w, h); X.restore(); };
function gaiwan(g, p) {
  const { s } = g, k = s / 900, tip = g.tip * 1.12, a = g.a; if (a < .004) return;
  X.save(); X.translate(g.x, g.y); // the saucer stays on the table when the bowl goes
  const at = (sp, pr, al = 1) => put(sp, 0, 0, s, { p: pr, a: a * al });
  if (1 - g.tip > .01) { X.globalAlpha = 1; at(S.saucer, clamp(p * 2.6 - 1.6), clamp(1 - g.tip * 2.5)); }
  X.translate(180 * k, -60 * k); X.rotate(tip); X.translate(-180 * k, 60 * k);
  if (g.back > .01) { // the open mouth: far rim, tea or dry leaf inside
    at(S.back, 1, g.back);
    const wet = F.s === 'rest' ? .35 : 0, n = F.s === 'setup' || F.s === 'rest' ? F.set.grams : 0;
    if (wet) { X.save(); X.globalAlpha = wet * g.back; X.fillStyle = F.tea.hex; X.beginPath(); X.ellipse(0, -112 * k, 236 * k, 30 * k, 0, 0, 7); X.fill(); X.restore(); }
    const drop = since('setup'); for (let i = 0; i < n * 2; i++) { const r = Math.sqrt(((i * 7 + 3) % 31) / 31), th = i * 2.4, f = F.s === 'setup' ? ease((drop - .5 - i * .05) / .45) : 1; put(S['lf' + (i % 3)], Math.cos(th) * r * 180 * k, (-108 + Math.sin(th) * r * 17) * k - (1 - f) * 120 * k, (F.s === 'rest' ? 108 : 84) * k, { rot: Math.sin(i * 5.1) * .6, a: f * g.back * a * .9 }); }
  }
  at(S.bowl, clamp(p * 1.7));
  // lid: 0 on, up to 1 leaning beside the bowl
  const L = g.lid; const J = Math.max(0, (L - .2) / .8), up = Math.sin(J * Math.PI) * 150; X.translate((Math.min(L, .2) * 90 + J * 540) * k, (-Math.min(L, .2) * 60 + J * 440 - up) * k); X.rotate(Math.min(L, .2) * .5 - J * .04); at(S.lid, clamp(p * 2 - .75)); if (J > .02) at(S.lidrim, 1, J);
  X.restore();
}
function number(txt, x, y, h, p) { let cx = x; const n = [...txt].map((c) => S['d' + c]), k = h / 520; n.forEach((d, i) => { put(d, cx - d.l * k, y, 360 * k, { p: clamp(p * (n.length > 1 ? 1.5 : 1) - i * .5), ax: 0, ay: 0 }); cx += (d.rr - d.l) * k + h * .055; }); return cx - x; }
const width = (txt, h) => [...txt].reduce((w, c) => w + (S['d' + c].rr - S['d' + c].l) * h / 520 + h * .055, 0);

function paint(now) {
  X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, ink.width, ink.height); const k = D.u * unit; X.setTransform(k, 0, 0, k, D.ox * unit, D.oy * unit);
  const s = F.s, el = F.el(), W = D.wide, age = HOLD ? 9 : (now - born) / 1000;
  if (s === 'start') { put(S.title, W ? 70 : 18, W ? 96 : 66, W ? 560 : 322, { p: age / 2.1, ax: 0, ay: 0 }); put(S.sm, W ? 1206 : 346, W ? 690 : 306, W ? 62 : 42, { a: span(age, 2.9, 3.15) * .92, rot: -.03 }); }
  if (s === 'list') TEAS.forEach((t, i) => { const sp = S['sw' + i % 4]; sp.rgb = t.rgb; sp.key = ''; const r = W ? [80 + (i > 3 ? 590 : 0), 200 + 126 * (i % 4)] : [14, 130 + 84 * i], w = W ? 530 : 358; put(sp, r[0], r[1] + (W ? 62 : 41), w, { p: HOLD ? 1 : (el - .15 - i * .07) / .7, ax: 0, a: { shu: .66, red: .84 }[t.id] || .9 }); });
  gaiwan(G, s === 'start' ? (age - .5) / 2.6 : 1);
  if (s === 'setup') ['grams', 'ml', 'temp'].forEach((key, i) => { const y = W ? 208 + 108 * i + 76 : 402 + 84 * i + 52, x0 = W ? 92 : 26, w = W ? 496 : 338, v = mix(.07, 1, share(key)) * ease((el - .2 - i * .1) / .7 + (HOLD ? 9 : 0)); X.save(); X.globalAlpha = .28; X.fillStyle = '#16130f'; X.fillRect(x0 + 4, y + (W ? 1 : 0), w - 4, 1); X.restore(); const h = W ? 40 : 30; X.drawImage(S['sl' + i].at(v * .93), x0 - 6, y - h / 2, w + 24, h); });
  if (s === 'steep') {
    const txt = String(F.left || ' ').trim(); if (txt !== digits) { digits = txt; digAt = now; }
    const room = W ? 400 : 262; let h = W ? 430 : 252; const w = width(txt, h); if (w > room) h *= room / w;
    if (txt) number(txt, W ? 92 : 24, W ? 150 : 84, h, HOLD ? 1 : (now - digAt) / 420 + .12);
  }
  if (s === 'steep' || s === 'pour' || s === 'rest') { // the piece writes itself in thin ink, in real stroke order, and is done as the tea is
    const p = s === 'steep' ? el / F.dur * 4 / .94 : 4, fade = s === 'pour' ? 1 - span(el, .2, 1.1) : 1, back = s === 'rest' ? ease(el / .9 + (HOLD ? 1 : 0)) : 1, tone = s === 'rest' ? .88 : .46, sz = W ? 128 : 84;
    for (let i = 0; i < 4; i++) put(S['h' + i], W ? 1130 : 336, (W ? 116 : 104) + i * sz * .98, sz, { p: p - i, a: tone * fade * back });
  }
  if (s === 'pour') {
    const w = W ? 148 : 140, kk = G.s / 900, x = G.x + 284 * kk, top = G.y + 14 * kk; put(S.stream, x, top, w, { p: (el - 1.05) / 2.1, q: (el - 2.9) / 1.3, ay: 0, ax: .22 });
    put(S.cup, x + w * .27, W ? 736 : 770, W ? 170 : 142, { p: (el - .3) / .7, a: 1 - span(el, 4.5, 5) });
  }
  if (s === 'rest') for (let i = 0; i < Math.min(3, F.done); i++) put(S['s' + (i + 1)], (W ? 124 : 42) + (W ? 64 : 44) * i, W ? 130 : 106, W ? 52 : 38, { a: (i + 1 === F.done ? span(el, .5, .7) : 1) * .92, rot: [-.05, .04, -.02][i] });
  if (s === 'start' || s === 'setup' || s === 'rest') { const b = W ? [72, s === 'rest' ? 590 : 590, 430, 88] : [14, s === 'rest' ? 696 : 716, 362, 76]; X.drawImage(S.bar.at(HOLD ? 1 : clamp((el - .35) / .6)), b[0], b[1], b[2], b[3]); }
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; F.tick();
  const T = { a: 1, ...POSE[F.s]() }, r = HOLD ? 1 : 1 - Math.exp(-dt * (F.s === 'pour' ? 3.6 : 4.6)); let moved = 0; for (const k in G) { const d = T[k] - G[k]; G[k] += d * r; moved += Math.abs(d); }
  const p = clamp(F.el() / F.dur), diag = Math.hypot(D.W, D.H);
  if (F.s === 'steep') { spread = (46 + 0) * D.u + diag * .80 * Math.pow(p, .85); power += (1 - power) * (HOLD ? 1 : 1 - Math.exp(-dt * 2)); } else power += ((F.s === 'pour' ? 1 - span(F.el(), 1, 4.2) : 0) - power) * (HOLD ? 1 : 1 - Math.exp(-dt * 4));
  if (HOLD && F.s === 'pour') { spread = diag * .8; power = 1 - span(F.el(), 1, 4.2); }
  if (F.s === 'pour' && !STILL && F.el() > 1.9 && F.el() < 4.2 && Math.random() < dt * 9) { const q = toG(D.ox + (D.wide ? 872 : 290) * D.u, D.oy + (D.wide ? 708 : 742) * D.u); wat.drop(q[0] + Math.random() * 6 - 3, q[1], 3, .26); }
  const busy = moved > .05 || F.s === 'steep' || F.s === 'pour' || F.el() < 4 || dirty; if (busy || $('.amt:active')) { paint(now); GL?.pic('ink', ink); dirty = false; }
  for (let i = 0; i < 3; i++) wat.step(); GL?.heights('rip', wat);
  GL?.size(unit); GL?.draw({ res: [D.W * unit, D.H * unit], unit, t: now / 1000 % 1000, c: [D.ox + G.x * D.u, D.oy + (G.y + G.s * .12) * D.u], spread, power, done: F.done, scale: D.u * (D.wide ? 1.5 : 1), tea: F.tea.rgb.map((v) => v * v * .35 + v * .68 + .03) });
  $('#timer').textContent = F.s === 'steep' ? `${F.left} seconds left` : ''; document.body.dataset.ready = 1;
  requestAnimationFrame(frame);
}
addEventListener('pointermove', () => { if (F.s === 'setup') dirty = true; }); addEventListener('keydown', () => (dirty = true));
Promise.all(Object.entries(ART).map(async ([k, v]) => [k, await load(v)])).then((a) => {
  for (const [k, i] of a) if (k === 'sl') for (const n of [0, 1, 2]) S['sl' + n] = Object.assign(new Ink(i, INKC), { soft: 5 }); else S[k] = k === 'paper' ? i : new Ink(i, /^s[123m]$/.test(k) ? RED : INKC);
  grid(); GL?.pic('paper', S.paper, { rep: true, mip: true }); F.begin(); Object.assign(G, { a: 1 }, POSE[F.s]()); requestAnimationFrame(frame);
});
