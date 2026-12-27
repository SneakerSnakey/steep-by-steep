// Time to pour off: the bell.

// One soft bell tone like a singing bowl, about 2 seconds, made in the browser (no sound file).
// `ctx` is an AudioContext that was unlocked by a tap (Pour).
export function playBell(ctx, to = ctx?.destination) {
  if (!ctx) return
  const t = ctx.currentTime
  const out = ctx.createGain()
  out.gain.setValueAtTime(0.0001, t)
  out.gain.exponentialRampToValueAtTime(0.35, t + 0.02)
  out.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
  out.connect(to)
  // a bowl's partials are not whole multiples, which gives the shimmer
  for (const [ratio, level] of [[1, 1], [2.71, 0.45], [5.2, 0.18]]) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = 392 * ratio
    g.gain.value = level
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 2.3)
  }
}
