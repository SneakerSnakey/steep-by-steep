// The lamp: one porcelain gaiwan on black water. The tea is the only light; the time is written on the water.
const CHARS = [0, 1, 2, 3, 0, 1, 4], PALE = [.90, .87, .80];
const FRAG = `uniform vec2 res,tip,hit,cen;uniform float unit,t,glow,pool,yc,top,squash,flow,text,out_;uniform vec3 tea;uniform sampler2D obj,txt,rip;
vec3 lit(vec4 k){if(k.a<.004)return vec3(0.);float b=k.r/k.a,g=clamp(k.g/k.a,0.,1.);vec3 body=vec3(.80,.90,1.)*b*b*.95;
 vec3 l=pow(tea,vec3(mix(2.2,.42,smoothstep(.1,.72,g)*min(1.,glow*1.1))))*pow(g,1.5)*glow*2.5;return body+l+vec3(1.,.92,.78)*pow(g,5.)*glow*.5;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/unit,sz=res/unit;
 vec3 col=vec3(.020,.026,.029)+vec3(.010,.014,.017)*fbm(p/vec2(420.,150.)+t*.01);
 vec3 warm=pow(tea,vec3(1.5))*1.05+vec3(.05,.03,.012);
 vec2 g=vec2(0.);float w=smoothstep(top-4.,top+70.,p.y);
 if(p.y>top){vec2 uv=vec2(p.x/sz.x,(p.y-top)/(sz.y-top)),e=1.5/vec2(textureSize(rip,0));
  g=vec2(texture(rip,uv+vec2(e.x,0)).r-texture(rip,uv-vec2(e.x,0)).r,texture(rip,uv+vec2(0,e.y)).r-texture(rip,uv-vec2(0,e.y)).r);
  float far=clamp((p.y-yc)/320.,0.,1.);vec2 q=vec2(p.x/70.,p.y/13.);
  vec2 n=vec2(vn(q+vec2(t*.20,t*.55))-.5,vn(q*1.9+vec2(-t*.3,t*.8)+7.)-.5);
  // the lamp upside down in the water, broken up by small waves
  vec3 r=vec3(0.);for(int i=0;i<6;i++){float f=(float(i)-2.5)/2.5;vec2 s=vec2(p.x+g.x*95.+n.x*(5.+26.*far)+f*far*3.,2.*yc-p.y+g.y*210.+n.y*(7.+70.*far)+f*(3.+30.*far));r+=lit(texture(obj,s/sz));}
  r/=6.;float fres=mix(.74,.34,far);col=mix(col,vec3(.010,.014,.016),w*.9)+r*fres*w*step(yc-1.,p.y);
  // light lying on the water around it, and what is poured out spreads there
  vec2 o=(p-vec2(cen.x,yc))*vec2(1.,2.9);float sl=max(0.,dot(g,normalize(-o+.01)));
  float near=exp(-length(o)/230.);col+=warm*near*glow*(.05+.35*abs(n.y))*w;col+=warm*sl*(glow*1.5*exp(-length(o)/520.)+.10)*3.*w;
  vec2 h=(p-hit)*vec2(1.,3.);float pr=length(h)+(fbm(p/60.+t*.2)-.5)*90.;float pl=pool*smoothstep(out_,out_*.2,pr);float sm=fbm(vec2(p.x/120.+t*.05,p.y/9.-t*.35)+n*.35);col+=warm*pl*(.10+.95*smoothstep(.34,.78,sm)+6.*max(0.,g.y));
  col+=vec3(.5,.62,.72)*(max(0.,dot(g,vec2(-.5,-.8)))*.55)*w;}
 vec4 k=texture(obj,p/sz);col=mix(col,lit(k),k.a*(step(p.y,yc)+step(yc,p.y)*k.a));
 // the stream: a rope of lit tea, thinner as it falls
 if(flow>.001){float y=(p.y-tip.y)/(hit.y-tip.y);float x=tip.x+(hit.x-tip.x)*(1.-pow(1.-clamp(y,0.,1.),3.))+sin(p.y*.05-t*13.)*1.1*y;float wd=mix(7.5,3.4,sqrt(clamp(y,0.,1.)))*flow;
  float a=smoothstep(wd,wd-1.6,abs(p.x-x))*step(0.,y)*smoothstep(1.005,.99,y)*smoothstep(0.,.02,flow);float in_=(p.x-x)/wd;col=mix(col,pow(tea,vec3(.75))*(1.05+.5*in_)+vec3(.35,.25,.15)*smoothstep(.45,.0,abs(in_+.35)),a*.95);
  float my=(2.*hit.y-p.y-tip.y)/(hit.y-tip.y);float mx=hit.x+g.x*60.+(vn(vec2(p.y/9.,t*3.))-.5)*14.;col+=warm*1.5*smoothstep(8.,0.,abs(p.x-mx))*step(hit.y,p.y)*smoothstep(0.,.8,my)*.8*flow;}
 // the time, lying on the water
 vec2 d=vec2(0.);if(p.y>top)d=vec2(g.x*34./(1.+length(g)*2.4)+(vn(vec2(p.y/5.,t*.9))-.5)*1.7,g.y*44./(1.+length(g)*2.4))*w;
 vec4 x=texture(txt,(p+d)/sz);col=mix(col,x.rgb/max(x.a,.001),x.a*text);
 col+=(h1(gl_FragCoord.xy+fract(t))-.5)*.014;O=vec4(pow(max(col,0.),vec3(.92)),1.);}`;
const GL = screen3($('#gl'), FRAG, ['obj', 'txt', 'rip']);
const mk = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; }, [oc, OX] = mk(), [tc, TX] = mk();
const S = {}; let wat, unit = 1, last = performance.now(), dirty = 2, glow = 0, pool = 0, flow = 0, digits = '', digAt = 0, was_ = 'start', tea = TEAS[4].rgb.slice();
const P = { x: 0, y: 0, s: 1, tip: 0 };
// centre x, waterline y, size of the picture (the gaiwan is .58 of it wide), how far it is tipped
const POSE = { start: [195, 486, 560, 860 / 2, 560, 760], list: [195, 440, 520], setup: [195, 440, 500], steep: [195, 452, 540], pour: [92, 372, 520], rest: [195, 452, 540] };
const WPOSE = { start: [350, 560, 820], list: [350, 560, 780], setup: [306, 560, 740], steep: [350, 560, 820], pour: [300, 462, 740], rest: [350, 560, 820] };
const pose = () => { const q = (D.wide ? WPOSE : POSE)[F.s]; return { x: q[0], y: q[1], s: q[2], tip: F.s === 'pour' ? span(F.el(), .15, 1.3) * (1 - span(F.el(), 4.3, 5)) : 0 }; };
const line = () => (D.wide ? WPOSE : POSE)[F.s === 'pour' ? 'steep' : F.s][1];
const TIP = [[.745, .455], [.765, .45], [.785, .446], [.80, .445], [.82, .458], [.845, .473], [.863, .49], [.885, .525], [.902, .557]];
let yl = 0; const sx = (x) => D.ox + x * D.u, sy = (y) => D.oy + y * D.u, topY = () => sy(yl) - 120 * D.u, SQ = .36;
const grid = () => { const k = D.W > 900 ? 4.5 : 3; wat = new Water(Math.ceil(D.W / k), Math.ceil((D.H - topY()) / SQ / k), { damp: .99 }); unit = Math.min(devicePixelRatio || 1, 2); for (const c of [oc, tc]) { c.width = Math.round(D.W * unit); c.height = Math.round(D.H * unit); } dirty = 2; };
const toG = (x, y) => y < topY() ? null : [x / D.W * wat.w, (y - topY()) / (D.H - topY()) * wat.h];
touches(document.body, toG, (g, k) => !STILL && wat.drop(g[0], g[1], 3.6, 2.3 * k));

$('#rail').innerHTML = TEAS.map((t, i) => `<button role="option" data-i="${i}">${t.name}<small>${t.ideal}°</small></button>`).join('');
$('#dots').innerHTML = TEAS.map((t, i) => `<button data-i="${i}" aria-label="${t.name}" style="--c:${t.hex}"><i></i></button>`).join('');
const choose = (i) => { i = clamp(i, 0, 7); F.tea = TEAS[i]; const w = D.wide ? 470 : 282; $('#rail').style.transform = `translateX(${(D.wide ? 0 : 54) - i * w}px)`; $$('#rail button').forEach((b, k) => b.setAttribute('aria-selected', k === i)); $$('#dots button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); F.paint(); };
{ const el = $('#pick'); let x0, i0, far; el.addEventListener('pointerdown', (e) => { x0 = e.clientX; i0 = TEAS.indexOf(F.tea); far = 0; }); addEventListener('pointermove', (e) => { if (x0 !== undefined) { far = e.clientX - x0; choose(i0 - Math.round(far / (D.u * 130))); } }); addEventListener('pointerup', () => (x0 = undefined));
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b && Math.abs(far) < 8) choose(+b.dataset.i); }); el.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) choose(TEAS.indexOf(F.tea) + d); if (e.key === 'Enter') F.go('setup'); }); $('#dots').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) choose(+b.dataset.i); }); $('#use').onclick = () => F.go('setup'); }
const UN = { grams: ['Leaf', ' g'], ml: ['Water', ' ml'], temp: ['Heat', '°'] };
$$('.wh').forEach((e) => { const k = e.dataset.k; e.innerHTML = `<span></span><b></b><span></span><em>${UN[k][0]}</em>`; amount(e, k, { axis: 'y', perStep: 17, sign: 1 }); });
const wheels = () => $$('.wh').forEach((e) => { const k = e.dataset.k, L = VALUES[k], i = L.indexOf(F.set[k]), [a, b, c] = e.children; a.textContent = L[i + 1] !== undefined ? L[i + 1] : ''; b.innerHTML = `${L[i]}<small>${UN[k][1]}</small>`; c.textContent = L[i - 1] !== undefined ? L[i - 1] : ''; });
F.watchers.push((s, w) => { was_ = w; digits = ''; dirty = 2; if (s === 'list') choose(TEAS.indexOf(F.tea)); });

function paintObj() {
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.clearRect(0, 0, oc.width, oc.height); const k = D.u * unit; OX.setTransform(k, 0, 0, k, D.ox * unit, D.oy * unit);
  const s = P.s, x = P.x - s / 2, y = P.y - .735 * s, d = (im, a, Y = y, X = x) => { if (im && a > .004) { OX.globalAlpha = a; OX.drawImage(im, X, Y, s, s); } }, open = OPEN;
  if (P.tip > .002) { const f = P.tip * 8, i = Math.min(7, Math.floor(f)), base = line() - .735 * s, px = (D.wide ? WPOSE : POSE).steep[0] - s / 2; d(S.sau, 1, base, px); d(S['t' + Math.round(f)], 1); void i; }
  else { d(S.on, 1 - open); if (open > .004) { OX.globalCompositeOperation = open > .996 ? 'source-over' : 'lighter'; d(S.off, open); OX.globalCompositeOperation = 'source-over'; } }
  OX.globalAlpha = 1;
}
let OPEN = 0;
function paintTxt(now) {
  TX.setTransform(1, 0, 0, 1, 0, 0); TX.clearRect(0, 0, tc.width, tc.height); const k = D.u * unit, W = D.wide; TX.setTransform(k, 0, 0, k, D.ox * unit, D.oy * unit); const s = F.s, el = F.el(); TX.textAlign = 'center'; TX.textBaseline = 'alphabetic';
  const light = TEA_LIGHT();
  if (s === 'steep') { const t = String(F.left || ''); TX.fillStyle = light; let h = W ? 300 : 262; TX.font = `${h}px Mar`; const room = W ? 480 : 340, w = TX.measureText(t).width; if (w > room) { h *= room / w; TX.font = `${h}px Mar`; } TX.fillText(t, W ? 900 : 195, (W ? 640 : 642) + h * .36); }
  if (s === 'pour') { TX.fillStyle = light; TX.globalAlpha = HOLD ? 1 : span(el, .1, .5); TX.font = `${W ? 92 : 62}px Mar`; TX.fillText('Pour it off', W ? 985 : 195, W ? 700 : 690); TX.globalAlpha = 1; }
  if (s === 'steep' || s === 'pour' || s === 'rest') { // the verse is written beside the lamp, as bright as the lamp is
    const n = CHARS.length, p = s === 'steep' ? el / F.dur * n / .96 : n, sz = W ? 62 : 45, a = s === 'pour' ? 1 - span(el, .2, 1) * .75 : s === 'rest' ? .95 : .62;
    CHARS.forEach((c, i) => { const q = clamp(p - i); if (q <= 0) return; TX.globalAlpha = a; TX.drawImage(S.n[i].at(q), (W ? 1150 : 356) - sz / 2, (W ? 58 : 68) + i * sz * .96 - sz / 2 + 10, sz, sz); }); TX.globalAlpha = 1;
  }
}
const TEA_LIGHT = () => `rgb(${tea.map((v, i) => Math.round(255 * clamp(.52 * [1, .93, .82][i] + .60 * Math.pow(v, .8)))).join()})`;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; F.tick(); const T = pose(), r = HOLD ? 1 : 1 - Math.exp(-dt * 4.2); let mv = 0;
  for (const k of ['x', 'y', 's']) { const d = T[k] - P[k]; P[k] += d * r; mv += Math.abs(d); } if (T.tip !== P.tip) mv += 1; P.tip = T.tip;
  const wantY = line(); if (Math.abs(wantY - yl) > .1) yl += (wantY - yl) * r;
  const o = F.s === 'setup' ? 1 : 0; if (o !== OPEN) { OPEN = HOLD ? o : clamp(OPEN + Math.sign(o - OPEN) * dt * 2.2); mv += 1; }
  const s = F.s, el = F.el(), p = clamp(el / F.dur), want = { start: .34, list: .62, setup: .10 + .22 * share('temp'), steep: .22 + 1.0 * Math.pow(p, .9), pour: 1.22 * (1 - span(el, 1.3, 3.9)), rest: .10 }[s], q = HOLD ? 1 : 1 - Math.exp(-dt * (s === 'pour' ? 9 : 2.6));
  glow += (want - glow) * q; tea = tea.map((v, i) => v + (F.tea.rgb[i] - v) * (HOLD ? 1 : 1 - Math.exp(-dt * 5))); flow = s === 'pour' ? span(el, 1.15, 1.5) * (1 - span(el, 3.7, 4.2)) : 0; pool = s === 'pour' ? span(el, 1.4, 2.6) : HOLD ? 0 : pool * Math.exp(-dt * .8);
  const f = TIP[Math.round(P.tip * 8)], tip = [sx(P.x - P.s / 2 + f[0] * P.s), sy(P.y - .735 * P.s + f[1] * P.s)], hit = [tip[0] + 9 * D.u, sy(yl + (D.wide ? 62 : 66))];
  if (flow > .3 && !STILL && Math.random() < dt * 16) { const g = toG(hit[0], hit[1]); wat.drop(g[0] + Math.random() * 4 - 2, g[1], 2.8, 1.1); }
  if (mv > .05 || dirty) { paintObj(); GL?.pic('obj', oc); }
  const t = String(F.left); if (s !== 'steep' || t !== digits || el < 99) if (dirty || s === 'steep' || s === 'pour' || el < 1.5) { paintTxt(now); GL?.pic('txt', tc); digits = t; } if (dirty) dirty--;
  if (s === 'setup') wheels();
  for (let i = 0; i < 3; i++) wat.step(); GL?.heights('rip', wat); GL?.size(unit);
  GL?.draw({ res: [D.W * unit, D.H * unit], unit, t: now / 1000 % 1000, glow, pool, yc: sy(yl) - 7 * D.u, top: topY(), squash: SQ, flow, text: 1, out_: 130 + 560 * (s === 'pour' ? span(el, 1.4, 5) : 1), tea, tip, hit, cen: [sx(P.x), 0] });
  $('#timer').textContent = s === 'steep' ? `${F.left} seconds left` : ''; document.body.dataset.ready = 1; requestAnimationFrame(frame);
}
Promise.all([document.fonts.load('40px Mar'), ...Object.entries(ART).map(async ([k, v]) => [k, await load(v)])]).then(([, ...a]) => {
  const im = Object.fromEntries(a); for (const k in im) if (!/^n\d/.test(k)) S[k] = im[k]; S.n = CHARS.map((c) => new Ink(im['n' + c], PALE));
  F.begin(); Object.assign(P, pose()); yl = line(); grid(); addEventListener('resize', () => { grid(); if (F.s === 'list') choose(TEAS.indexOf(F.tea)); }); requestAnimationFrame(frame);
});
