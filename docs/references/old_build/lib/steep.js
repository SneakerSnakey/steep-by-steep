// Steep time and brew check (spec: Rules).
// `tea` needs { name, ideal, first, added }; `setup` is { grams, ml, temp }.

const effectiveMl = (ml) => Math.min(ml, 500) // "500 ml or more" counts as 500 ml

export const gramsPer100 = ({ grams, ml }) => (grams / effectiveMl(ml)) * 100

export function steepSeconds(tea, setup, steep) {
  const base = tea.first + tea.added * (steep - 1)
  const leaf = 5 / gramsPer100(setup)
  const heat = Math.pow(0.85, (setup.temp - tea.ideal) / 5)
  return Math.max(3, Math.round(base * leaf * heat))
}

export const LEVELS = ['perfect', 'good', 'issues', 'ruins']

const tempLevel = (diff) => (diff <= 5 ? 0 : diff <= 10 ? 1 : diff <= 15 ? 2 : 3)

const leafLevel = (g) => {
  if (g >= 4 && g <= 7) return 0
  if (g >= 3 && g <= 8) return 1
  if (g >= 2 && g <= 10) return 2
  return 3
}

// Grams that land at 5 g per 100 ml for this teaware, within the slider's range.
const suggestedGrams = (ml) => Math.min(15, Math.max(3, Math.round((effectiveMl(ml) * 5) / 100)))

// Returns { level: 'perfect' | 'good' | 'issues' | 'ruins', note: string | null }.
// The worse of temperature and leaf sets the level; on a tie the temperature note wins.
export function brewCheck(tea, setup) {
  const diff = setup.temp - tea.ideal
  const t = tempLevel(Math.abs(diff))
  const g100 = gramsPer100(setup)
  const l = leafLevel(g100)
  const level = Math.max(t, l)
  if (level < 2) return { level: LEVELS[level], note: null }

  const ruins = level === 3
  let note
  if (t >= l) {
    if (diff > 0) {
      note = ruins
        ? `${setup.temp}° will burn ${tea.name}, so try ${tea.ideal}°`
        : `${setup.temp}° is a bit hot for ${tea.name}, so try ${tea.ideal}°`
    } else {
      note = ruins
        ? `${setup.temp}° is too cool for ${tea.name}, so try ${tea.ideal}°`
        : `${setup.temp}° is a bit cool for ${tea.name}, so try ${tea.ideal}°`
    }
  } else {
    const ml = effectiveMl(setup.ml)
    const try_ = suggestedGrams(setup.ml)
    if (g100 > 7) {
      note = ruins
        ? `${setup.grams} g in ${ml} ml will turn harsh, so try ${try_} g`
        : `${setup.grams} g is a lot of leaf for ${ml} ml, so try ${try_} g`
    } else {
      note = ruins
        ? `${setup.grams} g in ${ml} ml will taste thin, so try ${try_} g`
        : `${setup.grams} g is a little light for ${ml} ml, so try ${try_} g`
    }
  }
  return { level: LEVELS[level], note }
}
