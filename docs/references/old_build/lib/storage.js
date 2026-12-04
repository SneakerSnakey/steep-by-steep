// Saved setup and saved session, kept in this browser only.
import { DEFAULT_SETUP, GRAMS, MLS, TEMPS } from '@/data/teas'

const SETUP_KEY = 'tea-steep.setup'
const SESSION_KEY = 'tea-steep.session'
export const SESSION_TTL_MS = 2 * 60 * 60 * 1000

const read = (key) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
const write = (key, value) => {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage blocked: the app still works, it just won't remember */
  }
}

const valid = (s) =>
  s && GRAMS.includes(s.grams) && MLS.includes(s.ml) && TEMPS.includes(s.temp)

export const loadSetup = () => {
  const s = read(SETUP_KEY)
  return valid(s) ? { grams: s.grams, ml: s.ml, temp: s.temp } : { ...DEFAULT_SETUP }
}
export const saveSetup = (setup) => write(SETUP_KEY, setup)

// { teaId, setup, steep, lastPourAt }
export const loadSession = (now = Date.now()) => {
  const s = read(SESSION_KEY)
  if (!s || !valid(s.setup) || !s.teaId || !(s.steep >= 1)) return null
  if (now - s.lastPourAt > SESSION_TTL_MS) {
    write(SESSION_KEY, null)
    return null
  }
  return s
}
export const saveSession = (session) => write(SESSION_KEY, session)
export const clearSession = () => write(SESSION_KEY, null)
