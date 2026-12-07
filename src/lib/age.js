// How old the paper looks (DESIGN.md): 0 is fresh kraft (steep 1 of a new tea), 1 is aged
// (steep 8 and after). During a steep the paper ages second by second and reaches the
// next stage right at 0. Pure, so it can be tested.

export const FRESH = '#c9b79a'
export const AGED = '#b69c75'
export const STAGES = 7 // fresh at steep 1, aged by steep 8: seven even steps
export const RINGS = 5 // cup rings by steep 8
export const SPOTS = 12 // age spots by steep 8
export const NEW_SCRATCHES = 20 // scratches added by steep 8

const stage = (n) => Math.min(Math.max(n, 0), STAGES) / STAGES

export function paperAge(s, now) {
  if (s.steep === 0 || s.endsAt === null) return 0
  const from = stage(s.steep - 1)
  const to = stage(s.steep)
  if (now >= s.endsAt) return to
  const t = Math.min(1, Math.max(0, (now - s.startedAt) / (s.endsAt - s.startedAt)))
  return from + (to - from) * t
}

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export function paperColor(age) {
  const [a, b] = [hex(FRESH), hex(AGED)]
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * age).toString(16).padStart(2, '0')).join('')
}

// How strongly mark number i (0, 1, 2 ...) out of `count` shows at this age: 0 hidden, 1 fully.
// Marks fade in one after another, so they arrive gradually.
export const markStrength = (i, count, age) => Math.min(1, Math.max(0, age * count - i))

// How many cup rings are fully there.
export const ringsShown = (age) => Math.floor(age * RINGS + 1e-9)

// The darker worn edges grow a little with age.
export const edgeStrength = (age) => 0.4 + 0.3 * age
