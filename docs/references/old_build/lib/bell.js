// One soft singing-bowl tone, about 2 seconds, made with Web Audio.
// The audio context is unlocked on the Pour tap (browsers only allow sound after a tap).

let ctx = null

export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC()
    }
    if (ctx.state === 'suspended') ctx.resume()
    // a silent blip so iOS treats the context as started by the user
    const buf = ctx.createBuffer(1, 1, 22050)
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.connect(ctx.destination)
    src.start(0)
  } catch {
    /* no sound available: the flash and the little man are the signal */
  }
}

export function ringBell() {
  if (!ctx) return
  try {
    if (ctx.state === 'suspended') ctx.resume()
    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.value = 0.32
    master.connect(ctx.destination)

    // A bowl's partials are not harmonic; a slight detune on each gives the slow "wah" beating.
    const base = 262
    const partials = [
      { ratio: 1, gain: 0.55, decay: 2.1, detune: 1.6 },
      { ratio: 2.71, gain: 0.28, decay: 1.6, detune: 2.4 },
      { ratio: 5.15, gain: 0.12, decay: 1.0, detune: 3.1 },
      { ratio: 8.2, gain: 0.05, decay: 0.6, detune: 0 },
    ]
    for (const p of partials) {
      for (const d of p.detune ? [-p.detune, p.detune] : [0]) {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = base * p.ratio + d
        g.gain.setValueAtTime(0.0001, now)
        g.gain.exponentialRampToValueAtTime(p.gain / (p.detune ? 2 : 1), now + 0.015)
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay)
        osc.connect(g)
        g.connect(master)
        osc.start(now)
        osc.stop(now + p.decay + 0.05)
      }
    }
  } catch {
    /* ignore */
  }
}
