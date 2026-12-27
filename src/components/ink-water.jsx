// Ink in water (DESIGN.md, Motion): the countdown. Ink spreads from the gaiwan while the tea
// steeps and has filled the screen at 0, then clears. Also the thin ring a tap sends out.
// Drawn on the graphics chip at a low resolution (it's soft anyway), and only while there's
// something to see. Without WebGL the app simply works without it.
import { useEffect, useRef } from 'react'
import { approach, inkSpread, steepProgress, stillMotion } from '@/lib/motion'

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
// size, centre, time, spread, strength, ring (x, y, age), unit: how many pixels one screen point takes
const FRAGMENT = `precision highp float;
uniform vec2 size,centre;uniform float time,spread,strength,unit;uniform vec3 ring;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float cloud(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/unit;
  vec2 q=p/170.;
  vec2 w=vec2(cloud(q+time*.05),cloud(q+vec2(5.2,1.3)-time*.04));
  float m=cloud(q*1.1+w*2.2+vec2(0.,time*.05));
  float e=length(p-centre)+(m-.5)*spread*1.1+(w.x-.5)*60.;
  float a=strength*smoothstep(spread,spread*.25,e)*(.25+m*1.1)*.4;
  float g=length(p-ring.xy)+(w.y-.5)*34.,s=ring.z*320.,life=clamp(1.-ring.z/2.2,0.,1.);
  a+=life*(.34*smoothstep(9.,0.,abs(g-s))+.12*smoothstep(s,s*.3,g));
  vec3 colour=mix(vec3(.36,.21,.09),vec3(.106,.09,.078),clamp(a*1.6,0.,1.));
  a=clamp(a,0.,.5);
  gl_FragColor=vec4(colour*a,a);
}`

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
  const at = { size: u('size'), centre: u('centre'), time: u('time'), spread: u('spread'), strength: u('strength'), ring: u('ring'), unit: u('unit') }
  return ({ width, height, centre, time, spread, strength, ring }) => {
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
    gl.uniform1f(at.unit, unit)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

const RING_S = 2.2

// steep: the session (for its times). running: the timer is counting. ringAt: when a tap sent out a ring.
export function InkWater({ steep, running, ringAt, ware }) {
  const canvas = useRef(null)
  const draw = useRef(undefined)
  const strength = useRef(0)
  const spread = useRef(0)
  const times = useRef(steep)
  useEffect(() => {
    times.current = steep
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
    if (!running && !ringAt && strength.current < 0.004) return
    if (draw.current === undefined) draw.current = setUp(canvas.current)
    const still = stillMotion()
    let id
    let last = performance.now()
    const from = { x: 0, y: 0 }
    const frame = (ms) => {
      const dt = Math.min(0.05, (ms - last) / 1000)
      last = ms
      const el = canvas.current
      const [width, height] = [el.clientWidth, el.clientHeight]
      const box = ware.current.getBoundingClientRect()
      const centre = [box.left + box.width / 2, box.top + box.height * 0.6]
      strength.current = approach(strength.current, running ? 1 : 0, running ? 1.6 : 1.1, dt)
      if (running) spread.current = inkSpread(steepProgress(times.current, Date.now())) * Math.hypot(width, height)
      const age = ringAt && !still ? (Date.now() - ringAt) / 1000 : 99
      if (!from.x) [from.x, from.y] = centre // the ring stays where the tap was
      draw.current?.({ width, height, centre, time: still ? 0 : (ms / 1000) % 1000, spread: spread.current, strength: strength.current, ring: [from.x, from.y, age] })
      el.dataset.ink = strength.current.toFixed(2)
      if (running || strength.current > 0.004 || age < RING_S) id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [running, ringAt, ware])
  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" data-testid="ink-water" />
}
