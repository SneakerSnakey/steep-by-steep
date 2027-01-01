// Shared by the three sketches: teas and steep formula (from src/), the flow, a real wave simulation, small WebGL2 helpers.
const TEAS = [['green','Green tea',80,15,5,'#a9b84a'],['yellow','Yellow tea',85,15,5,'#dcb63c'],['white','White tea',80,28,14,'#dcc684'],['light-oolong','Light oolong',95,15,5,'#c6b845'],['dark-oolong','Dark oolong',100,10,5,'#c4702c'],['red','Red tea',90,10,5,'#b4401f'],['sheng','Sheng pu-erh',95,10,5,'#cb9230'],['shu','Shu pu-erh',100,15,5,'#6a3018']]
  .map(([id, name, ideal, first, added, hex]) => ({ id, name, ideal, first, added, hex, rgb: [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) }));
const VALUES = { grams: Array.from({ length: 13 }, (_, i) => 3 + i), ml: [...Array.from({ length: 25 }, (_, i) => 60 + i * 10), 350, 400, 450, 500], temp: Array.from({ length: 7 }, (_, i) => 70 + i * 5) };
const seconds = (tea, s, n) => Math.max(3, Math.round((tea.first + tea.added * (n - 1)) * (5 / ((s.grams / s.ml) * 100)) * Math.pow(0.85, (s.temp - tea.ideal) / 5)));
function advice(tea, s) {
  const off = s.temp - tea.ideal, a = Math.abs(off), n = tea.name.toLowerCase(), c = (s.grams / s.ml) * 100;
  if (a > 5) return a <= 10 ? `${s.temp}° is a touch ${off > 0 ? 'hot' : 'cool'} for ${n}, ${tea.ideal}° is best` : `${s.temp}° is too ${off > 0 ? 'hot' : 'cool'} for ${n}, so try ${tea.ideal}°`;
  if (c < 4 || c > 7) return `${s.grams} g is a little ${c > 7 ? 'strong' : 'light'} for ${s.ml} ml, so try ${Math.min(15, Math.max(3, Math.round(s.ml * 0.05)))} g`;
  return '';
}
const Q = new URLSearchParams(location.search), HOLD = Q.has('hold');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, span = (t, a, b) => ease((t - a) / (b - a));
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;

const POUR_S = 5;
const F = {
  s: 'start', tea: TEAS[4], set: { grams: 6, ml: 150, temp: 90 }, steep: 1, done: 0, since: 0, from: 0, watchers: [], quiet: false,
  // seconds since this state began; ?hold freezes it for stills
  el() { return HOLD ? this.from : this.from + (performance.now() - this.since) / 1000; },
  get dur() { return seconds(this.tea, this.set, this.steep); },
  get left() { return Math.max(0, Math.ceil(this.dur - this.el())); },
  go(s, from = 0) {
    const was = this.s; this.s = s; this.since = performance.now(); this.from = from;
    document.body.dataset.s = s; $$('[data-in]').forEach((e) => { const on = e.dataset.in.split(' ').includes(s); e.toggleAttribute('inert', !on); e.classList.toggle('on', on); });
    this.paint(); this.watchers.forEach((w) => w(s, was));
  },
  paint() {
    const put = (k, v) => $$(`[data-t="${k}"]`).forEach((e) => { if (e.textContent !== String(v)) e.textContent = v; });
    put('tea', this.tea.name); put('steep', this.steep); put('dur', this.dur); put('done', this.done); put('grams', this.set.grams); put('ml', this.set.ml); put('temp', this.set.temp); put('note', advice(this.tea, this.set)); put('mute', this.quiet ? 'Unmute' : 'Mute');
  },
  tick() {
    if (HOLD) return;
    if (this.s === 'steep' && this.el() >= this.dur) { bell(); this.go('pour'); }
    if (this.s === 'pour' && this.el() >= POUR_S) { this.done = this.steep; this.steep++; this.go('rest'); }
  },
  act(a) {
    if (a === 'brew') this.go('list'); else if (a === 'list') this.go('list'); else if (a === 'start') { this.steep = 1; this.done = 0; this.go('start'); }
    else if (a === 'pour') this.go('steep'); else if (a === 'mute') { this.quiet = !this.quiet; this.paint(); }
    else if (a === 'discard') { if (this.s === 'rest') { this.steep--; this.done = this.steep - 1; } this.go(this.steep > 1 ? 'rest' : 'setup'); }
  },
  begin() {
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) this.act(b.dataset.act); const t = e.target.closest('[data-tea]'); if (t) { this.tea = TEAS.find((x) => x.id === t.dataset.tea); this.go('setup'); } });
    const s = Q.get('s') || 'start', at = Q.get('at');
    if (s === 'rest') { this.done = 1; this.steep = 2; }
    this.go(s, at !== null ? +at : { steep: 8, pour: 2.6, start: 0, rest: 3 }[s] || 0);
  },
};
let audio;
function bell() {
  if (F.quiet) return;
  try { audio ||= new AudioContext(); const t = audio.currentTime; for (const [f, g, d] of [[528, .22, 3.2], [1057, .09, 2.2], [1610, .05, 1.4]]) { const o = audio.createOscillator(), a = audio.createGain(); o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .01); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(audio.destination); o.start(t); o.stop(t + d); } } catch (e) { /* no sound, no harm */ }
}
addEventListener('pointerdown', () => { try { audio ||= new AudioContext(); audio.resume(); } catch (e) { /* no sound */ } }, { once: true });

// Drag to change an amount. axis x or y; perStep: points of drag for one step, or 'track' to map the whole width.
function amount(el, key, { axis = 'x', perStep = 12, track, sign = 1 } = {}) {
  const list = VALUES[key]; el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', { grams: 'Leaf, grams', ml: 'Water, ml', temp: 'Heat, °C' }[key]);
  const set = (i) => { i = Math.round(clamp(i, 0, list.length - 1)); F.set[key] = list[i]; el.setAttribute('aria-valuenow', list[i]); el.setAttribute('aria-valuemin', list[0]); el.setAttribute('aria-valuemax', list.at(-1)); F.paint(); };
  let p0, i0; set(list.indexOf(F.set[key]));
  const move = (e) => { if (p0 === undefined) return; if (track) { const r = el.getBoundingClientRect(), [a, b] = track(r); set(((e.clientX - a) / (b - a)) * (list.length - 1)); } else set(i0 + (sign * ((axis === 'x' ? e.clientX : e.clientY) - p0)) / perStep); };
  el.addEventListener('pointerdown', (e) => { p0 = axis === 'x' ? e.clientX : e.clientY; i0 = list.indexOf(F.set[key]); el.setPointerCapture(e.pointerId); if (track) move(e); });
  el.addEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => (p0 = undefined));
  el.addEventListener('keydown', (e) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); set(list.indexOf(F.set[key]) + d); } });
}
const share = (key) => VALUES[key].indexOf(F.set[key]) / (VALUES[key].length - 1);

// The design box: 390 x 844 on a phone, 1280 x 800 on a laptop, scaled to fit. Everything is placed in its points.
const D = { wide: false, w: 390, h: 844, u: 1, ox: 0, oy: 0, W: 0, H: 0 };
function fit() {
  D.W = innerWidth; D.H = innerHeight; D.wide = D.W >= 900 && D.W > D.H; [D.w, D.h] = D.wide ? [1280, 800] : [390, 844];
  D.u = Math.min(D.W / D.w, D.H / D.h); D.ox = (D.W - D.w * D.u) / 2; D.oy = (D.H - D.h * D.u) / 2;
  document.body.classList.toggle('wide', D.wide);
  const st = $('#stage'); st.style.cssText = `width:${D.w}px;height:${D.h}px;transform:translate(${D.ox}px,${D.oy}px) scale(${D.u})`;
}
fit(); addEventListener('resize', fit);

// Water: the wave equation on a grid, so rings pass through each other and come back from the walls.
class Water {
  constructor(w, h, { damp = .986, wall } = {}) { this.w = w; this.h = h; this.damp = damp; this.a = new Float32Array(w * h); this.b = new Float32Array(w * h); this.wall = wall || null; this.live = 0; }
  drop(x, y, r = 3, amp = 1) { // grid units; a smooth dent with no net volume
    this.live = 400; const R = Math.ceil(r * 2.6);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = (x | 0) + i, Y = (y | 0) + j; if (X < 1 || Y < 1 || X >= this.w - 1 || Y >= this.h - 1) continue; const q = (i * i + j * j) / (r * r); this.a[Y * this.w + X] += amp * (1 - q) * Math.exp(-q); }
  }
  step() {
    if (this.live-- <= 0) return; const { w, h, a, b, damp, wall } = this;
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { const v = a[i]; b[i] = (v + v - b[i] + (a[i - 1] + a[i + 1] + a[i - w] + a[i + w] + .5 * (a[i - w - 1] + a[i - w + 1] + a[i + w - 1] + a[i + w + 1]) - 6 * v) * .16) * damp + v * (1 - damp) * .6; if (wall && wall[i]) b[i] *= .2; }
    this.a = b; this.b = a;
  }
}
// touches become ripples; `where` turns a screen point into grid units or null
function touches(el, where, drop) {
  const last = {}; const hit = (e, k) => { const g = where(e.clientX, e.clientY); if (g) drop(g, k); };
  el.addEventListener('pointerdown', (e) => { last[e.pointerId] = [e.clientX, e.clientY]; hit(e, 1); }, true);
  el.addEventListener('pointermove', (e) => { const l = last[e.pointerId]; if (!l && e.pointerType !== 'mouse') return; const q = l || (last.m ||= [e.clientX, e.clientY]), d = Math.hypot(e.clientX - q[0], e.clientY - q[1]); if (d > 16) { q[0] = e.clientX; q[1] = e.clientY; hit(e, l ? .4 : .14); } }, true);
  for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => delete last[e.pointerId], true);
}

// WebGL2, one full-screen shader
function screen3(canvas, frag, samplers) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) { document.body.classList.add('nogl'); return null; }
  const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 O;\n' + NOISE + frag]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(q)); gl.attachShader(P, q); }
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}, loc = (k) => (U[k] ??= gl.getUniformLocation(P, k)), T = {}; samplers.forEach((k, i) => { T[k] = { i, t: gl.createTexture() }; gl.uniform1i(loc(k), i); });
  const bind = (k) => { gl.activeTexture(gl.TEXTURE0 + T[k].i); gl.bindTexture(gl.TEXTURE_2D, T[k].t); };
  const par = (rep, mip) => { const r = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };
  return {
    pic(k, src, { rep = false, mip = false, pre = true } = {}) { bind(k); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); par(rep, mip); },
    heights(k, W) { bind(k); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, W.w, W.h, 0, gl.RED, gl.FLOAT, W.a); par(false, false); },
    size(u) { const w = Math.round(D.W * u), h = Math.round(D.H * u); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } },
    draw(v) { for (const k in v) { const x = v[k], l = loc(k); if (typeof x === 'number') gl.uniform1f(l, x); else if (x.length === 2) gl.uniform2fv(l, x); else if (x.length === 3) gl.uniform3fv(l, x); else if (x.length === 4) gl.uniform4fv(l, x); } gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
}
const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// A piece of brushwork: red channel is the ink, green is when the brush got there. at(p, q) shows what was painted between q and p.
class Ink {
  constructor(img, rgb) { const c = document.createElement('canvas'); c.width = this.w = img.width; c.height = this.h = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height; this.r = new Uint8Array(n); this.t = new Uint8Array(n); for (let i = 0; i < n; i++) { this.r[i] = d[i * 4]; this.t[i] = d[i * 4 + 1]; } this.c = c; this.x = x; this.o = x.createImageData(c.width, c.height); this.rgb = rgb; this.key = '';
    let l = c.width, r = 0; for (let i = 0; i < n; i++) if (this.r[i] > 60) { const X = i % c.width; if (X < l) l = X; if (X > r) r = X; } this.l = l; this.rr = r; }
  at(p = 1, q = 0) { p = clamp(p); q = clamp(q); const key = `${Math.round(p * 250)}|${Math.round(q * 250)}`; if (key === this.key) return this.c; this.key = key; const P = p * 275, Z = q * 275 - 20, o = this.o.data, [R, G, B] = this.rgb.map((v) => v * 255), lut = new Float32Array(256); for (let t = 0; t < 256; t++) lut[t] = clamp((P - t) / (this.soft || 20)) * (q > 0 ? clamp((t - Z) / 20) : 1); for (let i = 0, j = 0, n = this.r.length; i < n; i++, j += 4) { o[j] = R; o[j + 1] = G; o[j + 2] = B; o[j + 3] = this.r[i] * lut[this.t[i]]; } this.x.putImageData(this.o, 0, 0); return this.c; }
}
