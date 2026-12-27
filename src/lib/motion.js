// What the moving parts should look like right now (DESIGN.md, Motion). Pure, so it can be tested.
import { GRAMS, MLS } from '@/data/teas'

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

// moves a value toward its target, the same speed at any frame rate
export const approach = (from, to, rate, dt) => to + (from - to) * Math.exp(-dt * rate)

export const stillMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export const POUR_IN_MS = 1300 // the water's fall into the gaiwan
export const LID_OFF_MS = 1150 // how long the lid stays aside for it

// how much of the steep has passed, 0..1; 0 before the first Pour
export function steepProgress(s, now) {
  if (s.steep === 0 || s.endsAt === null) return 0
  return clamp((now - s.startedAt) / (s.endsAt - s.startedAt))
}

// The inside of the gaiwan: water height 0..1, leaves, steam 0..1 and how dark the tea is 0..1.
// stage: 'empty' (start, tea list), 'setup', 'steep' or 'rest' (between steeps)
export function wareLook(stage, setup, progress, sincePour) {
  const leaves = stage === 'empty' ? 0 : clamp(setup.grams, 0, GRAMS.at(-1))
  const full = 0.3 + 0.55 * (Math.max(0, MLS.indexOf(setup.ml)) / (MLS.length - 1))
  const steam = (setup.temp - 60) / 40
  if (stage === 'setup') return { level: full, leaves, steam, dark: 0 }
  if (stage === 'steep') return { level: full * clamp((sincePour - 350) / 900), leaves, steam: steam * 0.6, dark: progress }
  return { level: 0, leaves, steam: 0, dark: stage === 'rest' ? 1 : 0 }
}

// how far the ink has spread from the gaiwan, as a share of the screen's diagonal
export const inkSpread = (progress) => 0.03 + 0.8 * Math.pow(progress, 0.75)
