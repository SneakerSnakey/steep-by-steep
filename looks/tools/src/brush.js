// One brush: paper, ink and tea are composed on a 2D canvas, then the shader wets them so they ripple.
$('#teas').innerHTML = TEAS.map((t) => `<button data-tea="${t.id}"><span>${t.name}</span><i>${t.ideal}°</i></button>`).join('');
const INKC = [.085, .072, .06], RED = [.70, .15, .11], RING = 2.6;
const FRAG = `uniform vec2 res,c,o;uniform float unit,spread,power,done,scale,fresh;uniform vec3 tea,fr;uniform vec4 r0,r1,r2,r3;uniform sampler2D ink,paper;
float edge(vec2 p,vec2 o,float seed,float amp){vec2 q=p/165.+seed;q+=.5*vec2(vn(q*1.3+3.),vn(q*1.3+8.));return length((p-o)*vec2(1.,1.05))+(vn(q)*.66+vn(q*2.3+7.)*.34-.5)*amp+(fbm(p/24.+seed)-.5)*8.;}
float amp(float s){return 210.*scale*min(1.,s/(200.*max(scale,1.))+.10);}
// a wash as it dries: pale and clear inside, a dark line where it stopped, here and there still wet and soft
float wash(vec2 p,float q,float body,float line,float seed){float soft=smoothstep(.56,.80,vn(p/150.+seed)),w=mix(1.3,24.,soft);
 return smoothstep(w,-w,q)*(body*(.72+.56*fbm(p/130.+seed))+line*(1.-.88*soft)*(.55+.6*vn(p/42.+seed))*(.95*exp(-pow((q+2.2)/2.,2.))+.34*exp(min(q,0.)/9.)+.16*exp(min(q,0.)/46.)));}
// one tap, one ring: a single crest that widens, slows and is gone
vec2 ring(vec2 p,vec4 r){if(r.w<=0.)return vec2(0.);vec2 v=p-r.xy;float l=length(v)+.001,a=r.z/${RING.toFixed(1)},w=15.+20.*a,u=(l-300.*(1.-pow(1.-a,1.7)))/w;return v/l*-2.*u*exp(-u*u)*pow(1.-a,1.6)*smoothstep(0.,.05,a)*.34;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/unit,sz=res/unit;
 vec2 g=ring(p,r0)+ring(p,r1)+ring(p,r2)+ring(p,r3);
 vec2 d=g*24./(1.+length(g)*2.6);vec3 pap=texture(paper,(p+d*.35)/512.).rgb;float tooth=pap.g/.918;
 vec3 col=pap*mix(vec3(1.),vec3(.985,.965,.925),clamp(done/8.,0.,1.));
 // what earlier steeps left
 for(int i=0;i<8;i++){float k=float(i);if(k>=done)break;vec2 o=c+vec2(sin(k*2.4+.6)*46.,cos(k*3.1)*30.)*scale;float R=(150.+fract(k*.618)*66.)*scale,q=edge(p+d,o,k*7.3+2.,84.*scale)-R;
  col*=pow(tea,vec3(wash(p+d,q,.10,.55,k*3.1)*(k>done-1.5?fresh:1.)));}
 // the tea now: it starts at the cup and bleeds off that side of the sheet
 if(power>.002){vec2 P=p+d*1.5;float e=edge(P,o,0.,amp(spread)),q=e-spread;
  float a=wash(P,q,.13+.15*exp(-length(P-o)/(240.*scale)),.85,5.);
  // every finished character of the verse leaves the line where the tea stood
  for(int i=0;i<3;i++){float R=fr[i],x=edge(P,o,0.,amp(R))-R;a+=smoothstep(R+4.,R+50.,spread)*.42*wash(P,x,.10,.55,R);}
  a+=smoothstep(0.,-8.,q)*(.5-tooth*.5)*2.4;col*=pow(tea,vec3(clamp(a*power,0.,1.1)));}
 vec4 k=texture(ink,(p+d*1.25)/sz);col=mix(col,col*(k.rgb/max(k.a,.001)),k.a);
 float l=dot(g,vec2(-.7,-.7));col*=1.+clamp(l*.75,-.16,.20);col+=pow(clamp(l*1.5,0.,1.),2.)*.16;
 O=vec4(col,1.);}`;
const GL = screen3($('#gl'), FRAG, ['ink', 'paper']);
const ink = document.createElement('canvas'), X = ink.getContext('2d');
const S = {}; let unit = 1, dirty = true; const rings = [];
const grid = () => { unit = Math.min(devicePixelRatio || 1, 2); ink.width = Math.round(D.W * unit); ink.height = Math.round(D.H * unit); dirty = true; };
addEventListener('resize', grid);
taps(document.body, (x, y) => { if (STILL) return; rings.push([x, y, performance.now()]); if (rings.length > 4) rings.shift(); });
const rows = {}; $$('.amt').forEach((e) => { const k = e.dataset.k; rows[k] = e; amount(e, k, { track: (r) => [r.left + LINE * D.u, r.right - LINE * D.u] }); });

// Where things stand, in points of the design box. Every screen has one big thing and one big empty place.
const PLACE = () => D.wide ? {
  title: [90, 84, 330], home: [452, 40, 800], mark: [92, 420, 320], steep: [806, 40, 700], verse: [694, 176, 100], num: [90, 150, 450, 500],
  pour: [986, 210, 396], cup: [986, 668, 162], cmd: [84, 210, 470], rest: [520, 262, 400], scroll: [1136, 150, 124], seals: [130, 214, 70, 84],
  well: [1090, 500], stain: [724, 392], bar: { start: [72, 590, 430, 88], setup: [628, 604, 430, 88], rest: [72, 590, 430, 88] }, pools: (i) => [143 + 142 * i, 520, 190],
} : {
  title: [22, 56, 196], home: [-12, 322, 424], mark: [186, 150, 178], steep: [84, 352, 446], verse: [342, 108, 66], num: [26, 84, 252, 262],
  pour: [306, 196, 322], cup: [306, 722, 132], cmd: [18, 356, 218], rest: [26, 508, 252], scroll: [336, 112, 84], seals: [48, 148, 42, 50],
  well: [322, 640], stain: [150, 590], bar: { start: [14, 716, 362, 76], setup: [14, 716, 362, 76], rest: [14, 696, 362, 76] }, pools: (i) => [66, 170 + 84 * i, 112],
};
const LINE = 30, front = (p) => D.u * (D.wide ? 40 + 930 * Math.pow(p, .92) : 34 + 560 * Math.pow(p, .86));
let was = null, last = performance.now(), spread = 0, power = 0, wet = false, digits = '', digAt = 0;
F.watchers.push((s, w) => { was = w === s ? null : w; dirty = true; if (s === 'steep') digits = ''; if (byKey) $({ list: '.teas button', setup: '.amt', steep: '.status', rest: '.bar[data-in~=rest]', start: '.bar[data-in=start]' }[s] || 'x')?.focus({ preventScroll: true }); });
let byKey = false; addEventListener('keydown', () => (byKey = true), true); addEventListener('pointerdown', () => (byKey = false), true);

const put = (sp, x, y, w, { p = 1, q = 0, a = 1, rot = 0, ax = .5, ay = .5 } = {}) => { if (p <= 0 || a <= .003) return; const h = w * sp.h / sp.w; X.save(); X.globalAlpha = a; X.translate(x, y); if (rot) X.rotate(rot); X.drawImage(sp.at(p, q), -w * ax, -h * ay, w, h); X.restore(); };
// the liquor in a cup: the same pool of tea as in the list, seen flat
const pool = (x, y, rx, ry, a) => { const sp = S.liq, w = rx * 2 * sp.w / (sp.rr - sp.l); sp.rgb = LIQ[F.tea.id] || F.tea.rgb; sp.key = ''; X.save(); X.translate(x, y); X.scale(1, ry / (w * 44 / 300)); put(sp, 0, 0, w, { a }); X.restore(); };
function number(txt, x, y, h, p, a = 1) { let cx = x; const n = [...txt].map((c) => S['d' + c]), k = h / 520; n.forEach((d, i) => { put(d, cx - d.l * k, y, 360 * k, { p: clamp(p * (n.length > 1 ? 1.5 : 1) - i * .5), ax: 0, ay: 0, a }); cx += (d.rr - d.l) * k + h * .055; }); return cx - x; }
const width = (txt, h) => [...txt].reduce((w, c) => w + (S['d' + c].rr - S['d' + c].l) * h / 520 + h * .055, 0);

const LIQ = { shu: [.50, .21, .08], red: [.80, .27, .12], 'dark-oolong': [.80, .42, .13] };
const LEAF = [[170, 128, .1], [262, 120, -.25], [220, 78, -.1], [310, 140, .3], [214, 30, .9]]; // over the small bowl, in its own 620-wide grid
// one screen's brushwork: `t` runs from the moment the brush starts, `el` is the clock, `al` fades the screen before
function scene(s, t, el, al, now) {
  const W = D.wide, L = PLACE(), A = { ax: 0, ay: 0, a: al };
  if (s === 'start') { put(S.g1, ...L.home, { ...A, p: (t - .1) / 1.5 }); put(S.title, ...L.title, { ...A, p: (t - 1) / 1.3 }); put(S.sm, W ? 1180 : 346, W ? 672 : 656, W ? 58 : 38, { a: span(t, 2.3, 2.5) * .92 * al, rot: -.03 }); }
  if (s === 'list') TEAS.forEach((c, i) => { const sp = S['po' + i], [x, y, w] = L.pools(i); sp.rgb = LIQ[c.id] || c.rgb.map((v) => v * .86); put(sp, x - ((sp.l + sp.rr) / 2 / sp.w - .5) * w, y, w, { p: (t - .1 - i * .06) / .8, a: al }); });
  if (s === 'setup') {
    const [x, y, w0] = L.mark, w = w0 * (.84 + .16 * share('ml')), k = w / 620, x1 = x + (w0 - w) / 2, y1 = y + (w0 - w) * .5; put(S.g3, x1, y1, w, { ...A, p: t / .8 });
    for (let i = 0, n = 2 + Math.round(share('grams') * 3); i < n; i++) { const f = ease((t - .7 - i * .12) / .4), q = LEAF[i]; put(S['lf' + i % 3], x1 + q[0] * k, y1 + (q[1] - (1 - f) * 90) * k, 138 * k, { a: f * al, rot: q[2] }); }
    ['grams', 'ml', 'temp'].forEach((key, i) => { const r = W ? [628, 176 + 124 * i + 84, 560] : [12, 400 + 84 * i + 60, 366], x0 = r[0] + LINE, w = r[2] - LINE * 2; X.save(); X.globalAlpha = .42 * al; X.fillStyle = '#16130f'; X.fillRect(x0, r[1], w, 1); X.restore(); put(S['dab' + i], x0 + w * share(key), r[1], W ? 54 : 44, { p: (t - .3 - i * .1) / .3, a: al }); });
  }
  if (s === 'steep') {
    put(S.g2, ...L.steep, { ...A, p: t / 1.4 });
    const txt = F.s === 'steep' ? String(F.left || ' ').trim() : digits; if (txt !== digits) { digits = txt; digAt = now; }
    let h = L.num[2]; const w = width(txt, h); if (w > L.num[3]) h *= L.num[3] / w; X.globalAlpha = al; if (txt) number(txt, L.num[0], L.num[1], h, HOLD || F.s !== 'steep' ? 1 : (now - digAt) / 420 + .12, al);
  }
  if (s === 'steep' || s === 'rest') { // the piece writes itself in real stroke order and is done as the tea is
    const [x, y, sz] = s === 'steep' ? L.verse : L.scroll, p = s === 'steep' && F.s === 'steep' ? el / F.dur * 4 / .94 : 4, back = s === 'rest' ? ease((t - .7) / .8) : 1;
    for (let i = 0; i < 4; i++) put(S['h' + i], x, y + i * sz * .99, sz * 1.02, { p: p - i, a: .92 * al * back });
  }
  if (s === 'pour') { // one axis: lip, thread, four characters, drops, cup
    const [x, y, w] = L.pour, c = L.cup, k = c[2] / 560, y1 = c[1] + 62 * k, h = y1 - y, out = 1 - span(el, 4.6, 5);
    put(S.g4, x, y, w, { ax: .905, ay: 517 / 900, a: al, p: t / .7 }); put(S.stream, x, y - 3, h * S.stream.w / S.stream.h, { ax: 200 / 460, ay: 0, p: (el - .6) / 1.9, q: (el - 3.2) / 1.3, a: al });
    pool(x + 8 * k, c[1] + 72 * k, 152 * k, 21 * k, 1 * al * span(el, 2, 3.6)); put(S.cup, x, c[1], c[2], { ax: 258 / 560, ay: 0, p: (el - .1) / .6, a: al });
    put(S.cmd, ...L.cmd, { ...A, p: t / .9 });
  }
  if (s === 'rest') {
    const [x, y, w] = L.rest, k = w / 900, g = span(t, .5, 1), n = 3 + Math.min(3, F.done), rise = Math.min(4, F.done - 1) * 9;
    pool(x + 492 * k, y + 146 * k, 246 * k, 52 * k, g * al);
    for (let i = 0; i < n; i++) { const u = ((i * .618 + .2) % 1) * 2 - 1; put(S['lw' + i % 3], x + (480 + u * 190) * k, y + (150 + (i % 2 ? 16 : -8) - rise * (1 - Math.abs(u)) * 1.6) * k, (150 + F.done * 22) * k, { rot: u * .25 + (i % 2 ? .12 : -.08), a: span(t, .5 + i * .1, .9 + i * .1) * al }); }
    put(S.g5, x, y, w, { ...A, p: t / .9 });
    const [sx, sy, ss, sp] = L.seals; for (let i = 0; i < Math.min(8, F.done); i++) put(S['s' + (i + 1)], sx + sp * (i % 4), sy + sp * (i >> 2), ss, { a: (i + 1 === F.done ? span(t, 1, 1.2) : 1) * .92 * al, rot: [-.05, .04, -.02][i % 3] });
  }
  const b = L.bar[s]; if (b) put(S['bar' + ['start', 'setup', 'rest'].indexOf(s)], b[0], b[1], b[2], { ...A, ay: 0, p: (t - .25) / .5 });
}
function paint(now) {
  X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, ink.width, ink.height); const k = D.u * unit, el = F.el(); X.setTransform(k, 0, 0, k, D.ox * unit, D.oy * unit);
  if (was && !HOLD && el < .32) scene(was, 99, 99, 1 - ease(el / .32), now); // the sheet before goes, then the brush starts
  scene(F.s, HOLD ? 99 : el - .2, el, 1, now);
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; F.tick();
  const el = F.el(), L = PLACE(), lerp = (v, to, k) => v + (to - v) * (HOLD ? 1 : 1 - Math.exp(-dt * k));
  if (F.s === 'steep') { spread = front(clamp(el / F.dur)); power = lerp(power, 1, 3); } else power = lerp(power, 0, 3.4); // the paper lets the tea go before the stream starts
  while (rings.length && now - rings[0][2] > RING * 1000) { rings.shift(); wet = true; }
  const draw = F.s === 'steep' || F.s === 'pour' || el < 4 || dirty; if (draw) { paint(now); GL?.pic('ink', ink); dirty = false; }
  if (draw || rings.length || wet) { // otherwise nothing is drawn at all: the page lies still
    wet = false; const R = (i) => rings[i] ? [rings[i][0], rings[i][1], Math.max(0, now - rings[i][2]) / 1000, 1] : [0, 0, 0, 0], at = ([x, y]) => [D.ox + x * D.u, D.oy + y * D.u];
    GL?.size(unit); GL?.draw({ res: [D.W * unit, D.H * unit], unit, c: at(L.stain), o: at(L.well), spread, power, fresh: F.s === 'rest' && !HOLD ? span(el, .2, 1.8) : 1, fr: [.235, .47, .705].map(front), done: F.done, scale: D.u * (D.wide ? 1.5 : 1), tea: F.tea.rgb.map((v) => v * v * .35 + v * .68 + .03), r0: R(0), r1: R(1), r2: R(2), r3: R(3) });
  }
  $('#timer').textContent = F.s === 'steep' ? `${F.left} seconds left` : ''; document.body.dataset.ready = 1;
  requestAnimationFrame(frame);
}
addEventListener('pointermove', () => { if (F.s === 'setup') dirty = true; }); addEventListener('keydown', () => (dirty = true));
Promise.all(Object.entries(ART).map(async ([k, v]) => [k, await load(v)])).then((a) => {
  for (const [k, i] of a) S[k] = k === 'paper' ? i : new Ink(i, /^s[1-8m]$/.test(k) ? RED : INKC);
  S.liq = new Ink(a.find(([k]) => k === 'po6')[1], INKC); grid(); GL?.pic('paper', S.paper, { rep: true, mip: true }); F.begin(); was = null; requestAnimationFrame(frame);
});
