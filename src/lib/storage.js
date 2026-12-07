// Saved setup, kept in this browser only.
import { DEFAULT_SETUP, GRAMS, MLS, TEMPS } from '@/data/teas'

export const SETUP_KEY = 'tea-steep.setup'

const store = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

const valid = (s) => s && GRAMS.includes(s.grams) && MLS.includes(s.ml) && TEMPS.includes(s.temp)

export function loadSetup(storage = store()) {
  try {
    const s = JSON.parse(storage?.getItem(SETUP_KEY) ?? 'null')
    return valid(s) ? { grams: s.grams, ml: s.ml, temp: s.temp } : { ...DEFAULT_SETUP }
  } catch {
    return { ...DEFAULT_SETUP }
  }
}

export function saveSetup(setup, storage = store()) {
  try {
    storage?.setItem(SETUP_KEY, JSON.stringify(setup))
  } catch {
    /* storage blocked: the app still works, it just won't remember */
  }
}
