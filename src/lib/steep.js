// Steep time (spec: Rules).
// `tea` needs { ideal, first, added }; `setup` is { grams, ml, temp }.

export const effectiveMl = (ml) => Math.min(ml, 500) // "500 ml or more" counts as 500 ml

export const gramsPer100 = ({ grams, ml }) => (grams / effectiveMl(ml)) * 100

export function steepSeconds(tea, setup, steep) {
  const base = tea.first + tea.added * (steep - 1)
  const leaf = 5 / gramsPer100(setup)
  const heat = Math.pow(0.85, (setup.temp - tea.ideal) / 5)
  return Math.max(3, Math.round(base * leaf * heat))
}
