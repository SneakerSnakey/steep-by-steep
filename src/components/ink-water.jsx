// Tea in the paper (DESIGN.md, Motion): the countdown. The tea's own colour flows out from the
// gaiwan while it steeps and has filled the screen at 0, then clears. Under it light and shade
// always drift slowly through the paper. Also the thin ring a tap sends out.
// Drawn on the graphics chip at a low resolution (it's soft anyway), at half speed when nothing
// steeps. Without WebGL the app simply works without it.
import { useEffect, useRef } from 'react'
import { approach, inkSpread, steepProgress, stillMotion } from '@/lib/motion'

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
// size, centre, time, spread, strength, ring (x, y, age), tea: its colour, unit: how many pixels one screen point takes
const FRAGMENT = `precision highp float;
uniform vec2 size,centre;uniform float time,spread,strength,unit;uniform vec3 ring,tea;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float cloud(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/unit;
  vec2 q=(p-centre)/300.;
  float d=length(p-centre),t=time;
  // clouds pushed along by other clouds: this is what makes it flow
  vec2 w=vec2(cloud(q*1.1+vec2(0.,t*.07)),cloud(q*1.1+vec2(3.7,t*.055)));
  float m=cloud(q*1.5+w*2.6+vec2(0.,t*.09));
  float fold=smoothstep(.3,.72,m);
  // the sheet at rest: warm light and shade, barely there
  vec3 colour=mix(vec3(1.,.93,.78),vec3(.42,.25,.11),fold);
  float a=.20*abs(fold-.42);
  // the tea: glowing where it's thin, deep where it folds over itself
  float e=d+(m-.5)*spread*.9+(w.x-.5)*70.;
  float in_tea=strength*smoothstep(spread,spread*.3,e);
  float near=exp(-d/max(40.,spread*.55));
  vec3 soft=mix(tea,vec3(.60,.46,.24),.34); // a little paper in every tea, so none of them shouts
  vec3 glow=min(soft*1.14+vec3(.06,.06,.02),1.),deep=soft*vec3(.50,.43,.38);
  vec3 brew=mix(glow,deep,clamp(fold*1.05-near*.35,0.,1.));
  float b=in_tea*(.34+.24*fold+.20*near);
  colour=mix(colour,brew,clamp(b/(a+b+.001),0.,1.));
  a=a*(1.-in_tea)+b;
  // the ring of a tap
  float g=length(p-ring.xy)+(w.y-.5)*34.,s=ring.z*320.,life=clamp(1.-ring.z/2.2,0.,1.);
  float r=life*(.27*smoothstep(9.,0.,abs(g-s))+.10*smoothstep(s,s*.3,g));
  colour=mix(colour,vec3(.106,.09,.078),r/(a+r+.001));
  a=clamp(a+r,0.,.74);
  gl_FragColor=vec4(colour*a,a);
}`

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

function setUp(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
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
  const u = (name) => gl.getUniformLocation(program, name)
  const at = { size: u('size'), centre: u('centre'), time: u('time'), spread: u('spread'), strength: u('strength'), ring: u('ring'), unit: u('unit'), tea: u('tea') }
  return ({ width, height, centre, time, spread, strength, ring, tea }) => {
    // half a pixel per point, less on a very big screen
    const unit = Math.min(0.5, Math.sqrt(400000 / (width * height)))
    const [w, h] = [Math.round(width * unit), Math.round(height * unit)]
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    gl.uniform2f(at.size, w, h)
    gl.uniform2f(at.centre, ...centre)
    gl.uniform1f(at.time, time)
    gl.uniform1f(at.spread, spread)
    gl.uniform1f(at.strength, strength)
    gl.uniform3f(at.ring, ...ring)
    gl.uniform3f(at.tea, ...tea)
    gl.uniform1f(at.unit, unit)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

const RING_S = 2.2

// steep: the session (for its times). running: the timer is counting. colour: the tea's.
// ring: the last tap that sent one out, { at, x, y } with x, y on the screen.
export function InkWater({ steep, running, colour, ring, ware }) {
  const canvas = useRef(null)
  const draw = useRef(undefined)
  const strength = useRef(0)
  const spread = useRef(0)
  const latest = useRef(null)
  const colourNow = useRef(null) // the tea that's in the paper, until it has cleared
  useEffect(() => {
    latest.current = { steep, running, ring, tea: rgb(colour) }
  })
  useEffect(() => {
    const el = canvas.current
    const lost = (e) => {
      e.preventDefault()
      draw.current = null
    }
    const back = () => (draw.current = setUp(el))
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', back)
    return () => {
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', back)
    }
  }, [])
  useEffect(() => {
    draw.current ??= setUp(canvas.current)
    const still = stillMotion()
    let id
    let last = performance.now()
    const frame = (ms) => {
      id = requestAnimationFrame(frame)
      const { steep, running, ring, tea } = latest.current
      const age = ring && !still ? (Date.now() - ring.at) / 1000 : 99
      const calm = !running && strength.current < 0.004 && age > RING_S
      if (ms - last < (calm ? (still ? 500 : 50) : 0)) return // the sheet at rest needs few frames
      const dt = Math.min(0.05, (ms - last) / 1000)
      last = ms
      const el = canvas.current
      const [width, height] = [el.clientWidth, el.clientHeight]
      const box = ware.current.getBoundingClientRect()
      const centre = [box.left + box.width / 2, box.top + box.height * 0.6]
      strength.current = approach(strength.current, running ? 1 : 0, running ? 1.6 : 1.1, dt)
      if (running) spread.current = inkSpread(steepProgress(steep, Date.now())) * Math.hypot(width, height)
      else if (strength.current < 0.004) colourNow.current = tea
      if (running) colourNow.current = tea
      draw.current?.({ width, height, centre, tea: colourNow.current ?? tea, time: still ? 0 : (ms / 1000) % 1000, spread: spread.current, strength: strength.current, ring: ring ? [ring.x, ring.y, age] : [0, 0, 99] })
      el.dataset.ink = strength.current.toFixed(2)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [ware])
  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" data-testid="ink-water" />
}
