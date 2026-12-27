// Every sound, made in the browser (no sound files): water falling in and pouring off, a stream
// and birds in the background while a tea is going, and the bell at 0.
import { playBell } from './alert'

const RATE = 22050

// Water is thousands of tiny bubbles, each one a short ringing drop whose pitch rises a little.
// density: bubbles a second. from, to: the pitch range in Hz. rise: how much the whole sound
// climbs by the end, as a gaiwan filling up does. fall: a soft start and end, or an endless loop.
export function waterSamples({ seconds, density, from, to, rise = 0, fall = true }, random = Math.random) {
  const n = Math.round(seconds * RATE)
  const out = new Float32Array(n)
  for (let b = 0; b < seconds * density; b++) {
    const start = Math.floor(random() * n)
    const at = start / n
    const f = from * Math.pow(to / from, random() ** 1.6) * (1 + rise * at)
    const damping = 0.13 * f + 0.0072 * Math.pow(f, 1.5)
    const level = random() ** 3 * Math.sqrt(from / f) * (fall ? Math.min(1, at * 9, (1 - at) * 5) : 1)
    const length = Math.min(n, Math.ceil((5 / damping) * RATE))
    const climb = random() < 0.3 ? 0.1 * damping : 0
    for (let i = 0; i < length; i++) {
      const t = i / RATE
      const k = start + i
      if (k >= n && fall) break
      out[k % n] += level * Math.sin(2 * Math.PI * f * (1 + climb * t) * t) * Math.exp(-damping * t)
    }
  }
  let peak = 0
  for (const v of out) peak = Math.max(peak, Math.abs(v))
  if (peak > 0) for (let i = 0; i < n; i++) out[i] /= peak
  return out
}

const POUR_IN = { seconds: 1.5, density: 900, from: 420, to: 2600, rise: 0.5 }
const POUR_OFF = { seconds: 2.9, density: 700, from: 500, to: 3200, rise: 0.25 }
const STREAM = { seconds: 9, density: 260, from: 380, to: 2400, fall: false }

// bird calls as notes: [start s, length s, from Hz, to Hz]
const CALLS = [
  [[0, 0.09, 3900, 3300], [0.14, 0.09, 3900, 3300], [0.28, 0.16, 4300, 3000]],
  [[0, 0.32, 2500, 2650], [0.42, 0.14, 3150, 2900], [0.6, 0.4, 2350, 2250]],
  [[0, 0.05, 4700, 5200], [0.08, 0.05, 4700, 5200], [0.16, 0.05, 4700, 5200], [0.24, 0.05, 4700, 5200], [0.32, 0.18, 4300, 3700]],
  [[0, 0.22, 2050, 2900], [0.3, 0.2, 2900, 2200]],
]

export function createSound(Ctx = globalThis.AudioContext || globalThis.webkitAudioContext) {
  let ctx = null
  let master, nature
  let stream = null
  let birds = null
  let quiet = false
  let on = false
  const made = new Map() // the water's samples
  const buffers = new Map()
  const samplesOf = (recipe) => made.get(recipe) ?? made.set(recipe, waterSamples(recipe)).get(recipe)

  const buffer = (recipe) => {
    if (!buffers.has(recipe)) {
      const samples = samplesOf(recipe)
      const b = ctx.createBuffer(1, samples.length, RATE)
      b.getChannelData(0).set(samples)
      buffers.set(recipe, b)
    }
    return buffers.get(recipe)
  }
  const water = (recipe, level, delay, out, loop = false) => {
    const source = ctx.createBufferSource()
    source.buffer = buffer(recipe)
    source.loop = loop
    const gain = ctx.createGain()
    gain.gain.value = level
    source.connect(gain).connect(out)
    source.start(ctx.currentTime + delay)
    return source
  }
  const glide = (gain, to, seconds) => gain.gain.setTargetAtTime(to, ctx.currentTime, seconds / 3)

  const sing = () => {
    const far = 0.35 + Math.random() * 0.65
    const pitch = 0.92 + Math.random() * 0.16
    const out = ctx.createGain()
    out.gain.value = 0.05 * far
    const side = ctx.createStereoPanner?.()
    if (side) {
      side.pan.value = Math.random() * 1.6 - 0.8
      out.connect(side).connect(nature)
    } else out.connect(nature)
    const t0 = ctx.currentTime + 0.05
    for (const [start, length, from, to] of CALLS[Math.floor(Math.random() * CALLS.length)]) {
      const note = ctx.createOscillator()
      const shape = ctx.createGain()
      const t = t0 + start
      note.frequency.setValueAtTime(from * pitch, t)
      note.frequency.exponentialRampToValueAtTime(to * pitch, t + length)
      shape.gain.setValueAtTime(0.0001, t)
      shape.gain.exponentialRampToValueAtTime(1, t + length * 0.25)
      shape.gain.exponentialRampToValueAtTime(0.0001, t + length)
      note.connect(shape).connect(out)
      note.start(t)
      note.stop(t + length + 0.02)
    }
  }
  const nextBird = (wait) => {
    birds = setTimeout(() => {
      if (!quiet && !document.hidden) sing()
      nextBird(2500 + Math.random() * 7000)
    }, wait)
  }
  // the background goes silent in a hidden tab; the bell still rings there
  const settle = () => ctx && glide(nature, on && !document.hidden ? 1 : 0, 1.2)
  globalThis.document?.addEventListener?.('visibilitychange', settle)

  return {
    // makes the water ahead of time, one sound per pause, so the Pour tap never stutters
    prepare: () => [POUR_IN, STREAM, POUR_OFF].forEach((recipe, i) => setTimeout(() => samplesOf(recipe), 3600 + i * 400)),
    // browsers allow sound only from a tap, so the Pour tap calls this
    unlock() {
      if (!ctx && Ctx) {
        ctx = new Ctx()
        master = ctx.createGain()
        master.gain.value = quiet ? 0 : 1
        master.connect(ctx.destination)
        nature = ctx.createGain()
        nature.gain.value = 0
        nature.connect(master)
      }
      ctx?.resume?.()
    },
    pourIn: () => ctx && water(POUR_IN, 0.3, 0.3, master),
    pourOff: () => ctx && water(POUR_OFF, 0.2, 0.5, master),
    bell: () => ctx && playBell(ctx, master),
    startNature() {
      if (!ctx || on) return
      on = true
      stream ??= water(STREAM, 0.09, 0, nature, true)
      settle()
      nextBird(1800)
    },
    stopNature() {
      if (!on) return
      on = false
      clearTimeout(birds)
      settle()
    },
    setQuiet(value) {
      quiet = value
      if (ctx) glide(master, quiet ? 0 : 1, 0.3)
    },
  }
}
