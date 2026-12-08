// Brew check: how good your grams, ml and water °C are for the picked tea.
// Four levels; the worse of temperature and leaf sets the level. Pure, so it can be tested.
import { effectiveMl, gramsPer100 } from './steep'

export const LEVELS = ['perfect', 'good', 'issues', 'ruins']
// how full the red dot is: nothing when perfect, then a third, two thirds, full
export const DOT_FILL = { perfect: 0, good: 1, issues: 2, ruins: 3 }

export function tempLevel(temp, ideal) {
  const off = Math.abs(temp - ideal)
  if (off <= 5) return 'perfect'
  if (off <= 10) return 'good'
  if (off < 20) return 'issues'
  return 'ruins'
}

export function leafLevel(per100) {
  if (per100 >= 4 && per100 <= 7) return 'perfect'
  if (per100 >= 3 && per100 <= 8) return 'good'
  if (per100 >= 2 && per100 <= 10) return 'issues'
  return 'ruins'
}

const worse = (a, b) => (LEVELS.indexOf(b) > LEVELS.indexOf(a) ? b : a)

// the leaf to suggest: 5 g per 100 ml, within the slider's 3–15 g
const suggestGrams = (ml) => Math.min(15, Math.max(3, Math.round(effectiveMl(ml) * 0.05)))

function tempNote(level, tea, temp) {
  const hot = temp > tea.ideal
  const t = `${temp}°`
  const best = `${tea.ideal}°`
  const name = tea.name
  if (level === 'good') return `${t} is a touch ${hot ? 'hot' : 'cool'} for ${name}, ${best} is best`
  if (level === 'issues') return `${t} is too ${hot ? 'hot' : 'cool'} for ${name}, so try ${best}`
  return hot ? `${t} will burn ${name}, so try ${best}` : `${t} won't open up ${name}, so try ${best}`
}

function leafNote(level, { grams, ml }) {
  const much = gramsPer100({ grams, ml }) > 7
  const water = `${effectiveMl(ml)} ml`
  const rec = suggestGrams(ml)
  // at the slider's limit the right leaf can't be reached: change the water instead
  const fix = rec === grams ? (much ? 'so try more water' : 'so try less water') : `so try ${rec} g`
  if (level === 'good') return `${grams} g is a little ${much ? 'strong' : 'light'} for ${water}, ${fix}`
  if (level === 'issues') return `${grams} g is too ${much ? 'much' : 'little'} leaf for ${water}, ${fix}`
  return much ? `${grams} g will make ${water} bitter, ${fix}` : `${grams} g in ${water} will taste like water, ${fix}`
}

function bothNote(tea, { grams, ml, temp }) {
  const much = gramsPer100({ grams, ml }) > 7
  const rec = suggestGrams(ml)
  const leafFix = rec === grams ? (much ? 'more water' : 'less water') : `${rec} g`
  return `${temp}° and ${grams} g are both off for ${tea.name}, so try ${tea.ideal}° and ${leafFix}`
}

// { level, fill, note }: note is null when perfect or before a tea is picked
export function brewCheck(tea, setup) {
  if (!tea) return { level: null, fill: 0, note: null }
  const t = tempLevel(setup.temp, tea.ideal)
  const l = leafLevel(gramsPer100(setup))
  const level = worse(t, l)
  if (level === 'perfect') return { level, fill: 0, note: null }
  // the worse factor explains it; when both are equally off, the note names both fixes
  const [ti, li] = [LEVELS.indexOf(t), LEVELS.indexOf(l)]
  const note = ti > li ? tempNote(t, tea, setup.temp) : li > ti ? leafNote(l, setup) : bothNote(tea, setup)
  return { level, fill: DOT_FILL[level], note }
}
