// Into the cup: the screen is the gaiwan seen from above. Time and verse are painted under the glaze in cobalt, and the tea covers them.
const COB = [.075, .17, .47];
const FRAG = `uniform vec2 res,c,slope;uniform float unit,t,R,level,conc,age,lid,lidx,show,leafA;uniform vec3 tea;uniform sampler2D cup,lidt,cloth,paint,leaf,rip;
float floor_(float r){return .66+3.34*pow(clamp((r-1.35)/2.67,0.,1.6),2.2);}
vec4 img(sampler2D s,vec2 p,vec2 o,float half_){vec2 u=(p-o)/(R/5.1*half_*2.)+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);return texture(s,u);}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/unit,sz=res/unit;vec2 v=(p-c)/R*5.1;float r=length(v);
 vec3 col=texture(cloth,p/384.).rgb;col*=1.-.30*smoothstep(.5,1.3,length((p-sz*vec2(.35,.3))/sz));
 vec2 e=1.5/vec2(textureSize(rip,0)),u=(p-c)/(R*1.72)+.5;
 float h=texture(rip,u).r,hx=texture(rip,u+vec2(e.x,0)).r,hX=texture(rip,u-vec2(e.x,0)).r,hy=texture(rip,u+vec2(0,e.y)).r,hY=texture(rip,u-vec2(0,e.y)).r;vec2 g=vec2(hx-hX,hy-hY);float lap=hx+hX+hy+hY-4.*h;
 g+=(vec2(vn(v*1.3+t*.25),vn(v*1.3-t*.22+9.))-.5)*.022;
 float surf=level+dot(slope,v),dep=surf-floor_(r);float wet=smoothstep(0.,.10,dep)*step(r,4.9);dep=max(dep,0.);
 vec4 k=img(cup,p,c,5.8);vec3 por=k.rgb/max(k.a,.001);
 if(show>.001){
  if(r<4.9){
   float un=clamp(dep/3.,0.,1.)*wet;vec2 d=g*un*46./(1.+length(g)*3.2);
   vec3 P=img(cup,p+d,c,5.8).rgb;P=mix(por,P,wet);P=min(pow(P,vec3(.80))*1.13*vec3(1.,.995,.975),1.);
   // painted under the glaze
   vec4 q=texture(paint,(p+d)/sz);P*=mix(vec3(1.),q.rgb/max(q.a,.001),q.a);
   float rg=max(smoothstep(.045,.02,abs(r-4.52)),.8*smoothstep(.03,.012,abs(r-4.36)));P*=mix(vec3(1.),${'vec3(.16,.28,.60)'},rg*(.72+.28*vn(v*4.)));
   // leaves throw a soft shadow on the bottom
   float sh=0.;for(int i=0;i<5;i++){float a=float(i)*1.2566;sh+=texture(leaf,(p+d-vec2(7.,10.)*(.3+un)+vec2(cos(a),sin(a))*5.*(.3+un))/sz).a;}P*=1.-.34*sh/5.*leafA;
   // light gathered by the waves
   P*=1.+clamp(-lap*1.7,-.22,.55)*wet;
   // the tea itself: deeper is darker; it rises off the leaves in threads before it evens out
   vec2 w=vec2(fbm(v*.55+vec2(t*.03,-t*.02)),fbm(v*.55+vec2(4.,t*.03)));float th=fbm(v*.8+w*2.6);
   float even=smoothstep(.15,.9,age);float cc=conc*mix(smoothstep(.40,.72,th)*1.5,.82+.36*th,even);
   vec3 ab=pow(max(tea*1.06,vec3(.02)),vec3(cc*dep*.46));P*=mix(vec3(1.),ab,wet);P=mix(P,P*vec3(.95,.985,.98),wet*.6);
   por=P;
  }
  vec4 l=texture(leaf,(p+g*wet*16.)/sz)*leafA;if(r<4.75){vec3 lc=l.rgb/max(l.a,.001);lc=mix(lc,lc*pow(tea,vec3(.35)),wet*.6*min(1.,conc));por=mix(por,lc*(1.02+clamp(-lap*.8,-.1,.3)*wet),l.a);}
  if(r<4.9){ // the surface: a window in the sky, and the bright lip where tea meets porcelain
   vec2 s=v*vec2(1.,1.)+g*26.;vec2 a=abs(mat2(.96,.28,-.28,.96)*(s-vec2(-1.75,-2.35))-vec2(0.));float win=smoothstep(.62,.50,a.x)*smoothstep(.82,.68,a.y)*smoothstep(.0,.07,abs(a.x-.02))*smoothstep(.0,.06,abs(a.y-.02));
   por+=wet*(win*.20+.07*smoothstep(.0,-3.,v.y)*.5+max(0.,dot(g,vec2(-.7,-.7)))*1.1);por+=.16*smoothstep(.0,.05,dep)*smoothstep(.20,.05,dep);}
  float al=k.a*show;vec3 rimc=min(pow(k.rgb/max(k.a,.001),vec3(.80))*1.13*vec3(1.,.995,.975),1.);col=mix(col,mix(por,mix(k.rgb/max(k.a,.001),rimc,step(r,5.13)),step(4.9,r)),al);
 }
 if(lid>.001){vec4 m=img(lidt,p,c+vec2(0.),6.6);vec3 L=m.rgb/max(m.a,.001);float rr=length(v);float band=max(smoothstep(.05,.02,abs(rr-3.55)),max(.8*smoothstep(.03,.012,abs(rr-3.36)),smoothstep(.05,.02,abs(rr-5.72))*.9));L*=mix(vec3(1.),vec3(.16,.28,.60),band*(.7+.3*vn(v*4.)));col=mix(col,pow(L,vec3(.9))*1.04,m.a*lid);}
 col+=(h1(gl_FragCoord.xy)-.5)*.010;O=vec4(col,1.);}`;
const GL = screen3($('#gl'), FRAG, ['cup', 'lidt', 'cloth', 'paint', 'leaf', 'rip']);
const mk = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; }, [pc, PX] = mk(), [lc, LX] = mk();
const S = {}, N = 150; let wat, unit = 1, last = performance.now(), dirty = 2, digits = '', digAt = 0;
{ const wall = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - N / 2, y - N / 2) / N * 1.72 * 5.1 > 4.15) wall[y * N + x] = 1; wat = new Water(N, N, { damp: .988, wall }); }
const grid = () => { unit = Math.min(devicePixelRatio || 1, 2); for (const c of [pc, lc]) { c.width = Math.round(D.W * unit); c.height = Math.round(D.H * unit); } dirty = 2; };
// the cup: middle and radius of its rim
const POSE = { start: [195, 500, 125], list: [195, 500, 120], setup: [195, 408, 345], steep: [195, 408, 345], pour: [195, 408, 345], rest: [195, 408, 345] };
const WPOSE = { start: [640, 470, 212], list: [640, 420, 120], setup: [600, 400, 372], steep: [600, 400, 372], pour: [600, 400, 372], rest: [600, 400, 372] };
const P = { x: 0, y: 0, R: 1 }, M = { level: 0, conc: 0, lid: 1, show: 1, sx: 0, sy: 0 };
const C = () => [D.ox + P.x * D.u, D.oy + P.y * D.u, P.R * D.u];
const toG = (x, y) => { const [cx, cy, R] = C(), X = (x - cx) / (R * 1.72) + .5, Y = (y - cy) / (R * 1.72) + .5; return M.level < .8 || Math.hypot(X - .5, Y - .5) * 1.72 * 5.1 > 4.1 ? null : [X * N, Y * N]; };
touches(document.body, toG, (g, k) => !STILL && wat.drop(g[0], g[1], 2.5, 1.5 * k));
$('#tray').innerHTML = TEAS.map((t) => `<button data-tea="${t.id}"><img alt="" src="${ART['t_' + t.id]}"><span>${t.name}<i>${t.ideal}°</i></span></button>`).join('');
const UN = { grams: ['Leaf', ' g'], ml: ['Water', ' ml'], temp: ['Heat', '°'] };
$$('.amt').forEach((e) => { const k = e.dataset.k; e.innerHTML = `<em>${UN[k][0]}</em><b></b><div>${'<i></i>'.repeat(VALUES[k].length)}</div>`; amount(e, k, { track: (r) => [r.left, r.right] }); });
const dials = () => $$('.amt').forEach((e) => { const k = e.dataset.k, i = VALUES[k].indexOf(F.set[k]); $('b', e).innerHTML = `${F.set[k]}<small>${UN[k][1]}</small>`; $$('div i', e).forEach((x, j) => x.classList.toggle('on', j === i)); });
F.watchers.push((s, w) => { dirty = 2; digits = ''; if (s === 'setup' && w !== 'setup') scatter(); });
// leaves: where each one lies (cup units), its turn and size; they ride the waves
let L = []; const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
function scatter() { L = Array.from({ length: 30 }, (_, i) => { const a = i * 2.39996 + .8, r = 1.5 * Math.sqrt((i + .5) / 24 + .05); return { x: Math.cos(a) * r * 1.25, y: Math.sin(a) * r * .8 + 2.45, tx: Math.cos(a) * (2.1 + 1.2 * rnd(i, 9)), ty: 1.25 + Math.sin(a) * 1.5, a: rnd(i, 2) * 6.28, s: .58 + .2 * rnd(i, 3), vx: 0, vy: 0, va: 0, born: i }; }); }
scatter();
function leaves(dt) {
  LX.setTransform(1, 0, 0, 1, 0, 0); LX.clearRect(0, 0, lc.width, lc.height); const [cx, cy, R] = C(), n = Math.round(F.set.grams * 2), s = F.s, el = F.el(); LX.setTransform(unit, 0, 0, unit, cx * unit, cy * unit);
  const stage = Math.min(1, F.steep - 1) * .9 + Math.max(0, F.steep - 2) * .45 + (s === 'steep' ? .9 * clamp(el / F.dur) : s === 'pour' ? .9 : 0); // 0 dry, 1 half open, 2 open
  const k = R / 5.1, flood = M.level > 1, sl = Math.hypot(M.sx, M.sy);
  L.slice(0, n).forEach((l, i) => {
    if (dt) { const gx = clamp(Math.round(l.x / 5.1 / 1.72 * N + N / 2), 1, N - 2), gy = clamp(Math.round(l.y / 5.1 / 1.72 * N + N / 2), 1, N - 2), A = wat.a, q = gy * N + gx;
      if (flood) { l.vx += (A[q - 1] - A[q + 1]) * 9 * dt + (rnd(i, 7) - .5) * .05 * dt; l.vy += (A[q - N] - A[q + N]) * 9 * dt + (s === 'steep' ? (l.ty - l.y) * .10 * dt : 0); if (s === 'steep') l.vx += (l.tx - l.x) * .10 * dt; l.va += (A[q - 1] - A[q + N]) * 6 * dt; }
      if (sl > .05 || (M.level < 1 && s === 'rest')) { l.vx += M.sx * 5 * dt; l.vy += M.sy * 5 * dt; }
      const f = Math.exp(-dt * (flood ? 1.1 : 3)); l.vx *= f; l.vy *= f; l.va *= f; l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.va * dt + (flood ? Math.sin(i * 3.3) * .02 * dt : 0);
      const r = Math.hypot(l.x, l.y), m = 3.35; if (r > m) { l.x *= m / r; l.y *= m / r; }
      for (let j = 0; j < i; j++) { const o = L[j], dx = l.x - o.x, dy = l.y - o.y, d = Math.hypot(dx, dy) + .001, w = s === 'pour' || s === 'rest' ? .42 : .62; if (d < w) { const z = (w - d) * .5 * Math.min(1, dt * 6); l.x += dx / d * z; l.y += dy / d * z; o.x -= dx / d * z; o.y -= dy / d * z; } } }
    const fall = s === 'setup' && !HOLD ? ease((el - .7 - i * .06) / .4) : 1, st = clamp(stage * (.8 + .5 * rnd(i, 5)), 0, 2), a = Math.floor(st), b = st - a;
    [['dry', 1.55], ['half', 1.75], ['open', 2.3]].forEach(([q, w], j) => { const al = (j === a ? 1 - span(b, .46, .62) : j === a + 1 ? span(b, .38, .5) : 0) * fall; if (al < .01) return; const z = w * l.s * k * (1 + (1 - fall) * .5) * (j === a + 1 ? .55 + .45 * b : 1); LX.save(); LX.globalAlpha = al; LX.translate(l.x * k, l.y * k); LX.rotate(l.a + (q === 'dry' ? 1.571 : 0)); LX.drawImage(S['leaf_' + q], -z / 2, -z / 2, z, z); LX.restore(); });
  });
}
const put = (sp, x, y, w, p, a = 1) => { if (p <= 0) return; PX.globalAlpha = a; PX.drawImage(sp.at(p), x, y, w, w * sp.h / sp.w); PX.globalAlpha = 1; };
function painting(now) {
  PX.setTransform(1, 0, 0, 1, 0, 0); PX.clearRect(0, 0, pc.width, pc.height); const k = D.u * unit; PX.setTransform(k, 0, 0, k, D.ox * unit, D.oy * unit); const s = F.s, el = F.el(), W = D.wide;
  if (s === 'steep') { const t = String(F.left || ''); if (t !== digits) { digits = t; digAt = now; } let h = W ? 300 : 262, n = [...t].map((c) => S['d' + c]), wd = (h) => n.reduce((w, d) => w + (d.rr - d.l) * h / 520 + h * .05, -h * .05); const room = W ? 330 : 222; if (wd(h) > room) h *= room / wd(h); let x = (W ? 548 : 150) - wd(h) / 2; n.forEach((d, i) => { for (const o of [-2, 0, 2]) put(d, x + o * h / 260 - d.l * h / 520, (W ? 370 : 350) - h / 2 + o * .5, 360 * h / 520, HOLD ? 1 : clamp((now - digAt) / 420 * (n.length > 1 ? 1.5 : 1) - i * .5 + .1)); x += (d.rr - d.l) * h / 520 + h * .05; }); }
  if (s === 'steep' || s === 'pour' || s === 'rest') { const p = s === 'steep' ? el / F.dur * 4 / .94 : 4, a = s === 'steep' ? .60 : s === 'pour' ? .22 : .95, sz = W ? 84 : 66; for (let i = 0; i < 4; i++) put(S['c' + i], W ? 756 : 272, (W ? 236 : 226) + i * sz * 1.0, sz, p - i, a); }
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; F.tick(); const s = F.s, el = F.el(), q = (D.wide ? WPOSE : POSE)[s], r = HOLD ? 1 : 1 - Math.exp(-dt * 4); ['x', 'y', 'R'].forEach((k, i) => (P[k] += (q[i] - P[k]) * r));
  const p = clamp(el / F.dur), pr = span(el, .2, 3.6), full = 3.25 + 1.0 * clamp((F.set.ml - 60) / 200);
  const T = { level: s === 'steep' ? full : s === 'pour' ? mix(full, -.6, pr) : s === 'rest' ? .0 : 0, conc: s === 'steep' ? .12 + 1.0 * Math.pow(p, .8) : s === 'pour' ? 1.12 : .8, lid: s === 'start' ? 1 : 0, show: s === 'start' || s === 'list' ? 0 : 1, sx: s === 'pour' ? -.34 * span(el, .1, 1.6) : s === 'rest' ? .0 : 0, sy: s === 'pour' ? .86 * span(el, .1, 1.6) : 0 };
  for (const k in M) M[k] += (T[k] - M[k]) * (HOLD ? 1 : 1 - Math.exp(-dt * ({ level: s === 'steep' ? 1.9 : 9, lid: 5, show: 5, conc: s === 'steep' ? 6 : 4 }[k] || 5)));
  if (s === 'steep' && !STILL && !HOLD && el < 1.9 && Math.random() < dt * 20) wat.drop(N * .44 + Math.random() * 5, N * .4 + Math.random() * 5, 2.6, .5);
  if (HOLD && dirty === 2 && s === 'steep') for (let i = 0; i < 60; i++) leaves(.13);
  if (HOLD && dirty === 2 && (s === 'pour' || s === 'rest')) { M.sx = s === 'pour' ? M.sx : -.3; M.sy = s === 'pour' ? M.sy : .8; for (let i = 0; i < 60; i++) leaves(.03); if (s === 'rest') M.sx = M.sy = 0; }
  leaves(HOLD ? 0 : dt); GL?.pic('leaf', lc); if (dirty || s === 'steep' || el < 1.5) { painting(now); GL?.pic('paint', pc); } if (dirty) dirty--; if (s === 'setup') dials();
  for (let i = 0; i < 2; i++) wat.step(); GL?.heights('rip', wat); GL?.size(unit); const [cx, cy, R] = C();
  GL?.draw({ res: [D.W * unit, D.H * unit], unit, t: now / 1000 % 1000, c: [cx, cy], R, level: M.level, slope: [M.sx, M.sy], conc: M.conc, age: s === 'steep' ? p : 1, lid: M.lid, show: M.show, leafA: 1, tea: F.tea.rgb });
  $('#timer').textContent = s === 'steep' ? `${F.left} seconds left` : ''; document.body.dataset.ready = 1; requestAnimationFrame(frame);
}
Promise.all(Object.entries(ART).filter(([k]) => !k.startsWith('t_')).map(async ([k, v]) => [k, await load(v)])).then((a) => {
  for (const [k, i] of a) S[k] = /^[dc]\d$/.test(k) ? new Ink(i, COB) : i; grid(); addEventListener('resize', grid);
  GL?.pic('cup', S.cup, { mip: true }); GL?.pic('lidt', S.lid, { mip: true }); GL?.pic('cloth', S.cloth, { rep: true, mip: true }); F.begin(); const q = (D.wide ? WPOSE : POSE)[F.s]; [P.x, P.y, P.R] = q; requestAnimationFrame(frame);
});
