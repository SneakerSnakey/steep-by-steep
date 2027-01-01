// One brush: paper, ink and tea are composed on a 2D canvas, then the shader wets them so they ripple.
$('#teas').innerHTML = TEAS.map((t) => `<button data-tea="${t.id}"><span>${t.name}</span><i>${t.ideal}°</i></button>`).join('');
const INKC = [.085, .072, .06], RED = [.70, .15, .11], RING = 2.6;
const FRAG = `uniform vec2 res,c,o;uniform float unit,spread,power,done,scale,lines;uniform vec3 tea,fr;uniform vec4 m,r0,r1,r2,r3;uniform sampler2D ink,paper;
float edge(vec2 p,vec2 o,float seed,float amp){vec2 q=p/150.+seed;return length((p-o)*vec2(1.,1.06))+(fbm(q+fbm(q*.7)*1.4)-.5)*amp;}
float amp(float s){return 250.*scale*min(1.,s/(180.*max(scale,1.))+.12);}
// one tap, one ring: a single crest that widens, slows and is gone
vec2 ring(vec2 p,vec4 r){if(r.w<=0.)return vec2(0.);vec2 v=p-r.xy;float l=length(v)+.001,a=r.z/${RING.toFixed(1)},w=15.+20.*a,u=(l-300.*(1.-pow(1.-a,1.7)))/w;return v/l*-2.*u*exp(-u*u)*pow(1.-a,1.6)*smoothstep(0.,.05,a)*.34;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/unit,sz=res/unit;
 vec2 g=ring(p,r0)+ring(p,r1)+ring(p,r2)+ring(p,r3);
 vec2 d=g*24./(1.+length(g)*2.6);vec3 pap=texture(paper,(p+d*.35)/512.).rgb;float tooth=pap.g/.918;
 vec3 col=pap*mix(vec3(1.),vec3(.985,.965,.925),clamp(done/8.,0.,1.));
 // what earlier steeps left: a pale stain with a darker tide line
 for(int i=0;i<8;i++){float k=float(i);if(k>=done)break;vec2 o=c+vec2(sin(k*2.4+.6)*70.,cos(k*3.1)*50.-62.)*scale;float R=(215.+fract(k*.618)*120.)*scale,q=edge(p+d,o,k*7.3+2.,150.*scale)-R;
  float a=.10*smoothstep(6.,-50.*scale,q)+.42*exp(-pow((q+2.)/2.2,2.))*(.45+.55*vn(p/60.+k))+.12*smoothstep(0.,-16.,q)*smoothstep(-34.,-6.,q);col*=mix(vec3(1.),tea,a);}
 // the tea now: a wash that creeps through the sheet but keeps its margins, darker where it stops
 if(power>.002){vec2 P=p+d*1.5;float e=edge(P,o,0.,amp(spread)),q=e-spread;
  vec2 b=max(vec2(m.x,m.y)-P,P-(sz-m.zw));b+=60.*scale;float f=length(max(b,0.))+min(max(b.x,b.y),0.)-60.*scale+(fbm(P/110.+9.)-.5)*64.*scale;
  q=max(q,f);float in_=smoothstep(3.,-9.,q),far=clamp(length(P-c)/(520.*scale),0.,1.);
  float pool=fbm(P/120.);float a=in_*(.62-.30*far+.60*pool)+.34*exp(-pow((q+5.)/4.,2.))+.16*smoothstep(0.,-26.,q)*smoothstep(-60.,-10.,q);
  // every finished character of the verse leaves the line where the tea stood
  for(int i=0;i<3;i++){float R=fr[i],x=edge(P,c,0.,amp(R))-R;a+=lines*in_*smoothstep(R+4.,R+40.,spread)*(.30*exp(-pow((x+3.)/2.6,2.))*(.35+.65*vn(P/50.+R))+.13*smoothstep(2.,-10.,x)*smoothstep(-70.,-4.,x));}
  a*=power*(.9+1.6*(1.-tooth)*6.*.25);col*=pow(tea,vec3(clamp(a,0.,1.15)*.86));}
 vec4 k=texture(ink,(p+d*1.25)/sz);col=mix(col,col*(k.rgb/max(k.a,.001)),k.a);
 float l=dot(g,vec2(-.7,-.7));col*=1.+clamp(l*.75,-.16,.20);col+=pow(clamp(l*1.5,0.,1.),2.)*.16;
 O=vec4(col,1.);}`;
const GL = screen3($('#gl'), FRAG, ['ink', 'paper']);
const ink = document.createElement('canvas'), X = ink.getContext('2d');
const S = {}; let unit = 1, dirty = true; const rings = [];
const grid = () => { unit = Math.min(devicePixelRatio || 1, 2); ink.width = Math.round(D.W * unit); ink.height = Math.round(D.H * unit); dirty = true; };
addEventListener('resize', grid);
taps(document.body, (x, y) => { if (STILL) return; rings.push([x, y, performance.now()]); if (rings.length > 4) rings.shift(); });
const rows = {}; $$('.amt').forEach((e) => { const k = e.dataset.k; rows[k] = e; amount(e, k, { track: (r) => [r.left + 40 * D.u, r.right - 40 * D.u] }); });

// where the gaiwan stands in every state: centre, size (points of the design box), tip and lid
const POSE = {
  start: () => D.wide ? { x: 924, y: 404, s: 720, tip: 0, lid: 0, back: 0 } : { x: 204, y: 512, s: 420, tip: 0, lid: 0, back: 0 },
  list: () => D.wide ? { x: 1500, y: 400, s: 620, tip: 0, lid: 0, back: 0, a: 0 } : { x: 212, y: 560, s: 400, tip: 0, lid: 0, back: 0, a: 0 },
  setup: () => { const k = .84 + .16 * share('ml'); return D.wide ? { x: 800, y: 380, s: 600 * k, tip: 0, lid: 1, back: 1 } : { x: 128, y: 262, s: 300 * k, tip: 0, lid: 1, back: 1 }; },
  steep: () => D.wide ? { x: 850, y: 428, s: 650, tip: 0, lid: 0, back: 0 } : { x: 195, y: 586, s: 372, tip: 0, lid: 0, back: 0 },
  pour: () => D.wide ? { x: 780, y: 268, s: 510, tip: 1, lid: .2, back: 0 } : { x: 150, y: 226, s: 372, tip: 1, lid: .2, back: 0 },
  rest: () => D.wide ? { x: 650, y: 372, s: 520, tip: 0, lid: 1, back: 1 } : { x: 122, y: 524, s: 292, tip: 0, lid: 1, back: 1 },
};
// the spot on the paper the tea comes from, and the cup it goes to
const WELL = () => D.wide ? [850, 500] : [195, 626], CUP = () => D.wide ? { x: 1010, y: 708, w: 230 } : { x: 282, y: 762, w: 150 };
const TILT = .84, front = (p) => 46 * D.u + (D.wide ? 1060 * D.u * Math.pow(p, .95) : Math.hypot(D.W, D.H) * .80 * Math.pow(p, .85));
const G = { x: 0, y: 0, s: 1, tip: 0, lid: 0, back: 0, a: 1 }; let born = -9, seen = {}, last = performance.now(), spread = 0, power = 0, lines = 0, wet = false, digits = '', digAt = 0, wasDig = '', oldRows = '';
F.watchers.push((s, was) => { seen[s] = performance.now(); dirty = true; if (s === 'start' || (s === 'setup' && was === 'list')) born = performance.now(); if (s === 'steep') digits = ''; });
const since = (s) => HOLD ? 9 : (performance.now() - (seen[s] || 0)) / 1000;

const put = (sp, x, y, w, { p = 1, q = 0, a = 1, rot = 0, ax = .5, ay = .5 } = {}) => { if (p <= 0 || a <= .003) return; const h = w * sp.h / sp.w; X.save(); X.globalAlpha = a; X.translate(x, y); if (rot) X.rotate(rot); X.drawImage(sp.at(p, q), -w * ax, -h * ay, w, h); X.restore(); };
function gaiwan(g, p) {
  const { s } = g, k = s / 900, a = g.a; if (a < .004) return;
  X.save(); X.translate(g.x, g.y); // the saucer stays on the table when the bowl goes
  const at = (sp, pr, al = 1) => put(sp, 0, 0, s, { p: pr, a: a * al });
  if (1 - g.tip > .01) at(S.saucer, clamp(p * 2.6 - 1.6), clamp(1 - g.tip * 2.5));
  X.translate(180 * k, -60 * k); X.rotate(g.tip * TILT); X.translate(-180 * k, 60 * k);
  if (g.back > .01) { // the open mouth: far rim, and the leaf: dry twists first, then wet and wider after every steep
    at(S.back, 1, g.back); const rest = F.s === 'rest', drop = since('setup');
    if (rest) { X.save(); X.globalAlpha = .5 * g.back; X.fillStyle = F.tea.hex; X.beginPath(); X.ellipse(0, -111 * k, 246 * k, 34 * k, 0, 0, 7); X.fill(); X.restore(); }
    const open = rest ? Math.min(4, F.done) : 0, n = rest ? 4 + open * 2 : F.s === 'setup' ? F.set.grams * 2 : 0;
    for (let i = 0; i < n; i++) { const r = Math.sqrt(((i * 7 + 3) % 31) / 31), th = i * 2.4, f = F.s === 'setup' ? ease((drop - .5 - i * .05) / .45) : 1;
      if (rest) put(S['lw' + (i % 3)], (((i * .618) % 1) * 2 - 1) * (150 + open * 6) * k, (-104 - (n - i) / n * open * 15) * k, (104 + open * 26) * k, { rot: Math.sin(i * 5.1) * .5, a: g.back * a });
      else put(S['lf' + (i % 3)], Math.cos(th) * r * 180 * k, (-108 + Math.sin(th) * r * 17) * k - (1 - f) * 120 * k, 84 * k, { rot: Math.sin(i * 5.1) * .6, a: f * g.back * a * .9 }); }
  }
  at(S.bowl, clamp(p * 1.7));
  // lid: 0 on, .2 slid back from the pouring lip, 1 leaning beside the bowl
  const A = Math.min(g.lid, .2) / .2 * clamp(g.tip * 1.5), J = Math.max(0, (g.lid - .2) / .8), up = Math.sin(J * Math.PI) * 150;
  X.translate((-A * 26 + J * (D.wide ? 500 : 540)) * k, (A * 4 + J * 440 - up) * k); X.rotate(-A * .10 - J * .04); at(S.lid, clamp(p * 2 - .75)); if (J > .02) at(S.lidrim, 1, J);
  X.restore();
}
// where the lower lip is once the bowl is tipped
const lip = (g) => { const k = g.s / 900, a = g.tip * TILT, x = (292 - 180) * k, y = (-120 + 60) * k; return [g.x + 180 * k + x * Math.cos(a) - y * Math.sin(a), g.y - 60 * k + x * Math.sin(a) + y * Math.cos(a)]; };
function number(txt, x, y, h, p) { let cx = x; const n = [...txt].map((c) => S['d' + c]), k = h / 520; n.forEach((d, i) => { put(d, cx - d.l * k, y, 360 * k, { p: clamp(p * (n.length > 1 ? 1.5 : 1) - i * .5), ax: 0, ay: 0 }); cx += (d.rr - d.l) * k + h * .055; }); return cx - x; }
const width = (txt, h) => [...txt].reduce((w, c) => w + (S['d' + c].rr - S['d' + c].l) * h / 520 + h * .055, 0);

function paint(now) {
  X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, ink.width, ink.height); const k = D.u * unit; X.setTransform(k, 0, 0, k, D.ox * unit, D.oy * unit);
  const s = F.s, el = F.el(), W = D.wide, age = HOLD ? 9 : (now - born) / 1000;
  if (s === 'start') { put(S.title, W ? 66 : 14, W ? 92 : 62, W ? 600 : 334, { p: age / 2.1, ax: 0, ay: 0 }); put(S.sm, W ? 1200 : 346, W ? 690 : 308, W ? 62 : 42, { a: span(age, 2.9, 3.15) * .92, rot: -.03 }); }
  if (s === 'list') TEAS.forEach((t, i) => { const sp = S['sw' + i]; sp.rgb = { shu: [.67, .47, .35], red: [.80, .40, .29] }[t.id] || t.rgb; const r = W ? [76 + (i > 3 ? 600 : 0), 200 + 126 * (i % 4)] : [12, 130 + 84 * i]; put(sp, r[0], r[1] + (W ? 61 : 40), W ? 452 : 306, { p: HOLD ? 1 : (el - .15 - i * .07) / .7, ax: 0, a: .92 }); });
  gaiwan(G, s === 'start' ? (age - .5) / 2.6 : 1);
  if (s === 'setup') ['grams', 'ml', 'temp'].forEach((key, i) => { const y = W ? 208 + 108 * i + 76 : 402 + 84 * i + 52, x0 = W ? 92 : 26, w = W ? 496 : 338, v = mix(.07, 1, share(key)) * ease((el - .2 - i * .1) / .7 + (HOLD ? 9 : 0)); X.save(); X.globalAlpha = .28; X.fillStyle = '#16130f'; X.fillRect(x0 + 4, y + (W ? 1 : 0), w - 4, 1); X.restore(); const h = W ? 40 : 30; X.drawImage(S['sl' + i].at(v * .93), x0 - 6, y - h / 2, w + 24, h); });
  if (s === 'steep') {
    const txt = String(F.left || ' ').trim(); if (txt !== digits) { digits = txt; digAt = now; }
    const room = W ? 470 : 268; let h = W ? 440 : 252; const w = width(txt, h); if (w > room) h *= room / w;
    if (txt) number(txt, W ? 92 : 26, W ? 136 : 86, h, HOLD ? 1 : (now - digAt) / 420 + .12);
  }
  if (s === 'steep' || s === 'pour' || s === 'rest') { // the piece writes itself in real stroke order and is done as the tea is
    const p = s === 'steep' ? el / F.dur * 4 / .94 : 4, fade = s === 'pour' ? 1 - span(el, .2, 1.1) : 1, back = s === 'rest' ? ease((el - .5) / .9 + (HOLD ? 1 : 0)) : 1, sz = W ? 116 : 84;
    for (let i = 0; i < 4; i++) put(S['h' + i], W ? 1150 : 336, (W ? 166 : 116) + i * sz * .98, sz, { p: p - i, a: .88 * fade * back });
  }
  if (s === 'pour') {
    const c = CUP(), [x, y] = lip(G), h = c.y - c.w * .26 - y, w = h * S.stream.w / S.stream.h, k = c.w / 500; put(S.stream, x, y, w, { p: (el - 1.05) / 2.1, q: (el - 2.9) / 1.3, ay: 0, ax: .22 });
    const a = 1 - span(el, 4.5, 5); X.save(); X.globalAlpha = .8 * a * span(el, 2, 3.4); X.fillStyle = F.tea.hex; X.beginPath(); X.ellipse(c.x - 2 * k, c.y - 109 * k, 160 * k, 24 * k, 0, 0, 7); X.fill(); X.restore();
    put(S.cup, c.x, c.y, c.w, { p: (el - .3) / .7, a });
  }
  if (s === 'rest') for (let i = 0; i < Math.min(8, F.done); i++) put(S['s' + (i + 1)], (W ? 130 : 48) + (W ? 84 : 50) * (i % 4), (W ? 212 : 148) + (W ? 84 : 50) * (i >> 2), W ? 70 : 42, { a: (i + 1 === F.done ? span(el, .5, .7) : 1) * .92, rot: [-.05, .04, -.02][i % 3] });
  if (s === 'start' || s === 'setup' || s === 'rest') { const b = W ? [72, 590, 430, 88] : [14, s === 'rest' ? 696 : 716, 362, 76]; X.drawImage(S.bar.at(HOLD ? 1 : clamp((el - .35) / .6)), b[0], b[1], b[2], b[3]); }
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; F.tick();
  const el = F.el(), T = { a: 1, ...POSE[F.s]() }, r = HOLD ? 1 : 1 - Math.exp(-dt * (F.s === 'pour' ? 3.6 : 4.6)); let moved = 0;
  if (!HOLD && F.s === 'rest' && el < 1) T.lid = T.back = 0; // the lid comes off only when the bowl is back on its saucer
  for (const k in G) { const d = T[k] - G[k]; G[k] += d * r; moved += Math.abs(d); }
  const diag = Math.hypot(D.W, D.H), W = D.wide, lerp = (v, to, k) => v + (to - v) * (HOLD ? 1 : 1 - Math.exp(-dt * k));
  let o = WELL(); if (F.s === 'steep') { spread = front(clamp(el / F.dur)); power = lerp(power, 1, 2); lines = 1; }
  else if (F.s === 'pour') { const c = CUP(); o = [c.x, c.y]; spread = diag * (W ? .9 : 1.12) * (1 - span(el, .3, 4.4)); power = 1 - .25 * span(el, .5, 4); lines = lerp(lines, 0, 4); } // the cup takes the tea back out of the paper
  else power = lerp(power, 0, 4);
  while (rings.length && now - rings[0][2] > RING * 1000) { rings.shift(); wet = true; }
  const draw = moved > .05 || F.s === 'steep' || F.s === 'pour' || el < 4 || dirty; if (draw) { paint(now); GL?.pic('ink', ink); dirty = false; }
  if (draw || rings.length || wet) { // otherwise nothing is drawn at all: the page lies still
    wet = false; const R = (i) => rings[i] ? [rings[i][0], rings[i][1], Math.max(0, now - rings[i][2]) / 1000, 1] : [0, 0, 0, 0], at = ([x, y]) => [D.ox + x * D.u, D.oy + y * D.u];
    GL?.size(unit); GL?.draw({ res: [D.W * unit, D.H * unit], unit, c: at(WELL()), o: at(o), spread, power, lines, fr: [.235, .47, .705].map(front), done: F.done, scale: D.u * (W ? 1.5 : 1), tea: F.tea.rgb.map((v) => v * v * .35 + v * .68 + .03),
      m: W ? [D.ox + 36 * D.u, D.oy + 104 * D.u, D.ox + 36 * D.u, D.oy + 108 * D.u] : [-300, D.oy + 76 * D.u, -300, D.oy + 84 * D.u], r0: R(0), r1: R(1), r2: R(2), r3: R(3) });
  }
  $('#timer').textContent = F.s === 'steep' ? `${F.left} seconds left` : ''; document.body.dataset.ready = 1;
  requestAnimationFrame(frame);
}
addEventListener('pointermove', () => { if (F.s === 'setup') dirty = true; }); addEventListener('keydown', () => (dirty = true));
Promise.all(Object.entries(ART).map(async ([k, v]) => [k, await load(v)])).then((a) => {
  for (const [k, i] of a) if (k === 'sl') for (const n of [0, 1, 2]) S['sl' + n] = Object.assign(new Ink(i, INKC), { soft: 5 }); else S[k] = k === 'paper' ? i : new Ink(i, /^s[1-8m]$/.test(k) ? RED : INKC);
  grid(); GL?.pic('paper', S.paper, { rep: true, mip: true }); F.begin(); Object.assign(G, { a: 1 }, POSE[F.s]()); requestAnimationFrame(frame);
});
