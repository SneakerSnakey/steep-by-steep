// What the moving parts should look like right now (DESIGN.md, Motion). Pure, so it can be tested.
import { GRAMS, MLS } from '@/data/teas'

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

// moves a value toward its target, the same speed at any frame rate
export const approach = (from, to, rate, dt) => to + (from - to) * Math.exp(-dt * rate)

export const stillMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export const POUR_IN_MS = 1300 // the water's fall into the gaiwan
export const LID_OFF_MS = 1150 // how long the lid stays aside for it

// Pouring off at 0: the gaiwan tips, the tea runs out, and it comes back.
export const POUR_OFF_MS = 3000
const TIP = 34
const smooth = (t) => t * t * (3 - 2 * t)
export function tipAngle(since) {
  if (!(since >= 0) || since >= POUR_OFF_MS) return 0
  return TIP * (smooth(clamp(since / 650)) - smooth(clamp((since - 1950) / 600)))
}

// The picked tea flying from the scroll: its name arrives first, then leaf after leaf
// lands in the gaiwan.
export const NAME_FLIGHT_MS = 800
export const LEAF_FLIGHT_MS = 850
export const LEAF_SIZE = 11 // a leaf inside the gaiwan, in the drawing's own units
const FIRST_LEAF_MS = 240 // the lid gets out of the way first
const leafGap = (grams) => Math.min(75, 600 / grams)
export const leafLandsAt = (i, grams) => FIRST_LEAF_MS + LEAF_FLIGHT_MS + i * leafGap(grams)
export const leavesLanded = (sincePick, grams) => clamp(Math.floor((sincePick - leafLandsAt(0, grams)) / leafGap(grams)) + 1, 0, grams)
export const flightEndsAt = (grams) => leafLandsAt(grams - 1, grams) + 150

// a leaf's way: up off the scroll, over the rim, down into the bowl
export function flightPoint([x0, y0], [rx, ry], [x1, y1], t) {
  const u = 1 - t
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
  const top = Math.min(y0, ry) - 50
  return [k[0] * x0 + k[1] * (x0 + (rx - x0) * 0.4) + k[2] * rx + k[3] * x1, k[0] * y0 + k[1] * top + k[2] * top + k[3] * y1]
}

// how much of the steep has passed, 0..1; 0 before the first Pour
export function steepProgress(s, now) {
  if (s.steep === 0 || s.endsAt === null) return 0
  return clamp((now - s.startedAt) / (s.endsAt - s.startedAt))
}

// The inside of the gaiwan: water height 0..1, leaves, steam 0..1 and how dark the tea is 0..1.
// Before Pour it's dry: no water, only the leaves, and as much steam as the kettle is hot.
// stage: 'empty' (start, tea list), 'setup', 'steep' or 'rest' (between steeps)
// sincePour, sincePick: ms since the tap; Infinity when there was none to show (after a reload).
export function wareLook(stage, setup, progress, sincePour, sincePick = Infinity) {
  const leaves = stage === 'empty' ? 0 : clamp(setup.grams, 0, GRAMS.at(-1))
  const full = 0.3 + 0.55 * (Math.max(0, MLS.indexOf(setup.ml)) / (MLS.length - 1))
  const steam = (setup.temp - 60) / 40
  if (stage === 'setup') {
    const landed = leavesLanded(sincePick, setup.grams)
    return { level: 0, leaves: landed, steam: landed === setup.grams ? steam * 0.5 : 0, dark: 0 }
  }
  if (stage === 'steep') return { level: full * clamp((sincePour - 350) / 900), leaves, steam: steam * 0.6, dark: progress }
  return { level: 0, leaves, steam: 0, dark: stage === 'rest' ? 1 : 0 }
}

// The teaware's size follows the ml while setting up.
export const wareSize = (ml) => 0.8 + 0.2 * (Math.max(0, MLS.indexOf(ml)) / (MLS.length - 1))

// how far the ink has spread from the gaiwan, as a share of the screen's diagonal
export const inkSpread = (progress) => 0.03 + 0.8 * Math.pow(progress, 0.75)

// The tea banner (DESIGN.md, Motion): a dark bar slides in from the left, waits, and lets the
// rolled cloth fall open. bar: 0 is off the left edge, 1 is in place. fall: how much of the list is
// unrolled. tip: the torn point below it. stretch, sway: the cloth swinging after the drop.
export const BANNER_IN_MS = 3300
export const BANNER_OUT_MS = 900
export const BANNER_AWAY = { bar: 0, fall: 0, tip: 0, stretch: 1, sway: 0 }
export const BANNER_HUNG = { bar: 1, fall: 1, tip: 1, stretch: 1, sway: 0 }
const span = (t, a, b) => clamp((t - a) / (b - a))

// from: how the banner looked when it was told to open or close, so a quick tap never makes it jump
export function bannerOpening(ms, from = BANNER_AWAY) {
  if (ms >= BANNER_IN_MS) return BANNER_HUNG
  const s = Math.max(0, ms - 1280) / 1000
  const fade = Math.exp(-2.6 * s) * (1 - span(ms, 2600, BANNER_IN_MS))
  return {
    bar: Math.max(from.bar, 1 - Math.pow(1 - span(ms, 0, 600), 3)),
    fall: Math.max(from.fall, Math.pow(span(ms, 850, 1280), 2)),
    tip: Math.max(from.tip, span(ms, 1260, 1380)),
    stretch: 1 + 0.045 * Math.sin(s * 11) * fade,
    sway: 1.6 * Math.sin(s * 5.5) * fade,
  }
}

export function bannerClosing(ms, from = BANNER_HUNG) {
  if (ms >= BANNER_OUT_MS) return BANNER_AWAY
  const roll = span(ms, 60, 620)
  const rolled = roll < 0.5 ? 2 * roll * roll : 1 - 2 * (1 - roll) * (1 - roll)
  const rest = 1 - span(ms, 0, 120)
  return {
    bar: from.bar * (1 - Math.pow(span(ms, 600, BANNER_OUT_MS), 2)),
    fall: from.fall * (1 - rolled),
    tip: from.tip * rest,
    stretch: 1 + (from.stretch - 1) * rest,
    sway: from.sway * rest,
  }
}
