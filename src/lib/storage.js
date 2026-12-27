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

// Saved session: the tea, setup and every Pour, kept 2 hours after the last Pour.
export const SESSION_KEY = 'tea-steep.session'

export function loadSession(storage = store()) {
  try {
    return JSON.parse(storage?.getItem(SESSION_KEY) ?? 'null')
  } catch {
    return null
  }
}

export function saveSession(saved, storage = store()) {
  try {
    if (saved) storage?.setItem(SESSION_KEY, JSON.stringify(saved))
    else storage?.removeItem(SESSION_KEY)
  } catch {
    /* storage blocked: the session just won't come back after closing */
  }
}

// Sound switched off with "mute": remembered until "unmute".
export const QUIET_KEY = 'tea-steep.quiet'

export function loadQuiet(storage = store()) {
  try {
    return storage?.getItem(QUIET_KEY) === '1'
  } catch {
    return false
  }
}

export function saveQuiet(quiet, storage = store()) {
  try {
    storage?.setItem(QUIET_KEY, quiet ? '1' : '0')
  } catch {
    /* storage blocked: sound is simply back on next time */
  }
}

// The chosen style: calligraphy (the main one), water or night.
export const LOOK_KEY = 'tea-steep.look'
export const LOOKS = ['ink', 'water', 'night']

export function loadLook(storage = store()) {
  try {
    const look = storage?.getItem(LOOK_KEY)
    return LOOKS.includes(look) ? look : LOOKS[0]
  } catch {
    return LOOKS[0]
  }
}

export function saveLook(look, storage = store()) {
  try {
    storage?.setItem(LOOK_KEY, look)
  } catch {
    /* storage blocked: the app opens in calligraphy next time */
  }
}

// The start screen's "tap to brew" hint: shown until the gaiwan has been tapped once.
export const TAPPED_KEY = 'tea-steep.tapped'

export function loadTapped(storage = store()) {
  try {
    return storage?.getItem(TAPPED_KEY) === '1'
  } catch {
    return false
  }
}

export function saveTapped(storage = store()) {
  try {
    storage?.setItem(TAPPED_KEY, '1')
  } catch {
    /* storage blocked: the hint just keeps showing */
  }
}
