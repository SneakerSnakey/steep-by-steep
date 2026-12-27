// The moving ground of the water and night styles (DESIGN.md), drawn on the graphics chip.
// Water: a clear surface with light playing on it; tea spreads through it only after Pour.
// Night: near darkness with a warm glow at the gaiwan; steam and light grow as the tea steeps.
// Without WebGL a plain color shows instead (modern.css).
import { useEffect, useRef } from 'react'
import { approach, steepProgress, stillMotion } from '@/lib/motion'

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
// res: pixels, c: the gaiwan's middle, spread and power: how far and how strong the tea is,
// glow: the night's light, taps: ripples as (x, y, age), unit: pixels per screen point
const FRAGMENT = `precision highp float;
uniform vec2 res,c;uniform float t,night,spread,power,glow,unit;uniform vec3 tea,taps[4];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float caustic(vec2 p){p=mod(p*6.2832,6.2832)-250.;vec2 i=p;float s=1.;
  for(int k=0;k<4;k++){float q=t*.32*(1.-3.5/float(k+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));s+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}
  s/=4.;s=1.17-pow(s,1.4);return pow(abs(s),8.);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/unit,size=res/unit;
  float diag=length(size),d=length(p-c);
  vec2 push=vec2(0.);float crest=0.;
  for(int i=0;i<4;i++){vec2 v=p-taps[i].xy;float l=length(v)+.01,r=taps[i].z*300.,w=sin((l-r)*.075)*exp(-abs(l-r)*.022)*exp(-taps[i].z*1.15);push+=v/l*w;crest+=w;}
  vec3 col;
  if(night<.5){
    vec2 q=p/330.+push*.035;
    float k=min(caustic(q)+.6*caustic(q*.63+.31),1.6);
    vec3 water=mix(vec3(.875,.92,.89),vec3(.74,.83,.805),smoothstep(0.,1.,p.y/size.y));
    vec2 w=vec2(fbm(p/210.+t*.05),fbm(p/210.+vec2(5.2,1.3)-t*.04));
    float m=fbm(p/190.+w*2.4+push*.12);
    float e=d/diag+(m-.5)*.42*min(1.,spread*4.);
    float dye=power*smoothstep(spread,spread*.35,e);
    // brewed tea in a glass: clear and light enough to read dark words on
    col=mix(water,tea*(.98+.12*m),dye*(.68+.34*m));
    col+=k*mix(vec3(.13),tea*.17,dye);
    col+=crest*.07;
  }else{
    vec2 q=(p-c)/300.;
    vec2 w=vec2(fbm(q*1.1+vec2(0.,t*.09)),fbm(q*1.1+vec2(3.7,t*.07)));
    float m=fbm(q*1.5+w*2.6+vec2(0.,t*.12)+push*.2);
    float near=exp(-d/(diag*(.10+.24*spread)));
    float up=exp(-abs(p.x-c.x+(w.x-.5)*150.)/(46.+max(0.,c.y-p.y)*.22))*smoothstep(c.y+10.,c.y-60.,p.y)*smoothstep(c.y-520.,c.y-90.,p.y);
    vec3 warm=tea*1.25+vec3(.14,.07,.02);
    col=mix(vec3(.030,.040,.040),vec3(.058,.070,.066),fbm(p/520.+t*.01));
    col+=warm*near*(.06+.42*glow+.8*power*(.25+.75*m));
    col+=warm*smoothstep(.42,.95,m)*exp(-d/(diag*(.16+.5*spread)))*power*.6;
    col+=(vec3(.55,.58,.55)*.5+warm*.5)*up*smoothstep(.3,.85,m)*.34*power;
    col+=crest*.05*(warm+.2);
    col*=1.-.42*smoothstep(.35,1.05,length(p-size*.5)/diag*1.6);
  }
  col+=(h(gl_FragCoord.xy+fract(t))-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`

function setUp(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const at = Object.fromEntries(['res', 'c', 't', 'night', 'spread', 'power', 'glow', 'unit', 'tea', 'taps'].map((k) => [k, gl.getUniformLocation(program, k)]))
  return (s, [w, h]) => {
    const unit = Math.min(1, Math.sqrt(480000 / (w * h))) // it's all soft: no need for every pixel
    const [W, H] = [Math.round(w * unit), Math.round(h * unit)]
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
      gl.viewport(0, 0, W, H)
    }
    gl.uniform2f(at.res, W, H)
    gl.uniform2f(at.c, ...s.c)
    gl.uniform3f(at.tea, ...s.tea)
    gl.uniform3fv(at.taps, s.taps.flat())
    for (const k of ['t', 'night', 'spread', 'power', 'glow']) gl.uniform1f(at[k], s[k])
    gl.uniform1f(at.unit, unit)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const NOWHERE = [-9999, -9999, 99]

// stage: what the gaiwan is doing. warmth: 0..1, the night's light. taps: ref to the last ripples, [x, y, when].
export function Ground({ night, stage, steep, colour, warmth, pot, taps }) {
  const canvas = useRef(null)
  const latest = useRef(null)
  useEffect(() => {
    latest.current = { night, stage, steep, tea: rgb(colour), warmth }
  })
  useEffect(() => {
    const el = canvas.current
    let draw = setUp(el)
    const lost = (e) => {
      e.preventDefault()
      draw = null
    }
    const back = () => (draw = setUp(el))
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', back)
    const still = stillMotion()
    const L0 = latest.current
    const p0 = steepProgress(L0.steep, Date.now())
    const s = { spread: L0.stage === 'steep' ? 0.05 + 1.1 * p0 ** 0.8 : 0, power: L0.stage === 'steep' ? 1 : 0, glow: 0, tea: L0.tea }
    let last = performance.now()
    let id
    const frame = (ms) => {
      const dt = Math.min(0.05, (ms - last) / 1000)
      last = ms
      const L = latest.current
      const r = pot.current.getBoundingClientRect()
      const steeping = L.stage === 'steep'
      const p = steepProgress(L.steep, Date.now())
      // the tea is in the water only from Pour to 0; then it clears where it is
      if (steeping) s.spread = approach(s.spread, 0.05 + 1.1 * p ** 0.8, 3, dt)
      else if (s.power < 0.01) s.spread = 0
      s.power = approach(s.power, steeping ? 1 : 0, steeping ? 2.4 : 1.3, dt)
      s.glow = approach(s.glow, L.warmth, 3, dt)
      s.tea = s.tea.map((v, i) => approach(v, L.tea[i], 5, dt))
      const waves = [0, 1, 2, 3].map((i) => {
        const q = taps.current[i]
        return q && !still ? [q[0], q[1], Math.max(0, (ms - q[2]) / 1000)] : NOWHERE
      })
      draw?.({ ...s, night: L.night ? 1 : 0, c: [r.left + r.width / 2, r.top + r.height * 0.62], t: still ? 40 : (ms / 1000) % 3000, taps: waves }, [el.clientWidth, el.clientHeight])
      el.dataset.tea = s.power.toFixed(2)
      id = requestAnimationFrame(frame)
    }
    frame(last)
    return () => {
      cancelAnimationFrame(id)
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', back)
    }
  }, [pot, taps])
  return <canvas ref={canvas} className="ground" aria-hidden="true" data-testid="ground" />
}
