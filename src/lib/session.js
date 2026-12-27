// What the screen is doing: picking, set up, or steeping. Pure, so it can be tested.
import { teaById, GRAMS, MLS, TEMPS } from '@/data/teas'
import { pickPiece } from './scrolls'
import { pieceById } from '@/data/scrolls'
import { steepSeconds } from './steep'

// listOpen: tea list showing. teaId: picked tea or null. steep: 0 before the first Pour.
// pours: every Pour of this session, oldest first, as { startedAt, endsAt, piece } (ms, and
// the calligraphy it writes), so "discard steep" can take them back one at a time.
// seen: every calligraphy piece this tea has shown, discarded steeps too, so none comes twice.
// startedAt / endsAt: the last Pour's, or null before the first Pour.
export const initialState = (setup) => ({
  listOpen: false,
  teaId: null,
  setup,
  steep: 0,
  pours: [],
  seen: [],
  endsAt: null,
  startedAt: null,
})

// steep number and last Pour times all follow from the list of pours
const withPours = (s, pours) => {
  const last = pours.at(-1)
  return { ...s, pours, steep: pours.length, startedAt: last?.startedAt ?? null, endsAt: last?.endsAt ?? null }
}

export const canPour = (s) => s.teaId !== null && !s.listOpen

export function reduce(s, action) {
  switch (action.type) {
    case 'openList':
      return s.steep === 0 ? { ...s, listOpen: true } : s
    case 'pickTea':
      return s.steep === 0 ? { ...s, teaId: action.teaId, listOpen: false, seen: [] } : s
    case 'setSetup':
      // only before the first Pour: no changing settings mid-session
      return s.steep === 0 ? { ...s, setup: { ...s.setup, ...action.setup } } : s
    case 'pour': {
      if (!canPour(s) || isRunning(s, action.now)) return s
      const secs = steepSeconds(teaById(s.teaId), s.setup, s.steep + 1)
      const piece = pickPiece(s.seen, action.now)
      return withPours({ ...s, seen: [...s.seen, piece] }, [...s.pours, { startedAt: action.now, endsAt: action.now + secs * 1000, piece }])
    }
    case 'discard':
      // takes back the last Pour, even mid-countdown. Back past steep 1 is the
      // start of the session: tea and sliders still set.
      return s.steep === 0 ? s : withPours(s, s.pours.slice(0, -1))
    case 'back':
      // the browser's Back button: setup → tea list → start screen. Mid-session it never
      // leaves the site: while a steep runs it works like "discard steep", between steeps
      // it does nothing.
      if (s.steep > 0) return isRunning(s, action.now) ? reduce(s, { type: 'discard' }) : s
      if (s.listOpen) return { ...s, listOpen: false, teaId: null }
      if (s.teaId) return { ...s, listOpen: true }
      return s
    case 'finish':
      // ends the session: start screen, no tea picked, sliders as they were
      return canFinish(s, action.now) ? initialState(s.setup) : s
    default:
      return s
  }
}

export const isRunning = (s, now) => s.endsAt !== null && now < s.endsAt

// Seconds left on the timer, rounded up, never below 0.
export const secondsLeft = (s, now) => (s.endsAt === null ? 0 : Math.max(0, Math.ceil((s.endsAt - now) / 1000)))

// "finish" only when the timer isn't running; "discard steep" from the first Pour on
export const canFinish = (s, now) => s.steep > 0 && !isRunning(s, now)
export const canDiscard = (s) => s.steep > 0

// Coming back: a saved session is picked up within 2 hours of its last Pour.
export const KEEP_MS = 2 * 60 * 60 * 1000

const validSetup = (s) => s && GRAMS.includes(s.grams) && MLS.includes(s.ml) && TEMPS.includes(s.temp)
const validPour = (p) => p && Number.isFinite(p.startedAt) && Number.isFinite(p.endsAt)

export function resume(setup, saved, now) {
  const fresh = initialState(setup)
  if (!saved || !teaById(saved.teaId) || !Array.isArray(saved.pours) || saved.pours.length === 0) return fresh
  if (!saved.pours.every(validPour)) return fresh
  const last = saved.pours.at(-1)
  if (!(now - last.startedAt < KEEP_MS)) return fresh
  // a steep still running when you come back keeps counting down (the page may simply
  // have been reloaded); one that ran out while you were away counts as done
  // (a session saved before pieces were kept gets them now)
  let seen = Array.isArray(saved.seen) ? saved.seen.filter(pieceById) : []
  const pours = saved.pours.map((p) => {
    if (pieceById(p.piece)) return p
    const piece = pickPiece(seen, p.startedAt)
    seen = [...seen, piece]
    return { ...p, piece }
  })
  // the session's own setup: steep times stay right even if the sliders were saved differently since
  return withPours({ ...fresh, seen, teaId: saved.teaId, setup: validSetup(saved.setup) ? saved.setup : setup }, pours)
}

// what gets saved: the tea, the setup, every Pour and the pieces seen; nothing before the first Pour
export const toSaved = (s) => (s.steep > 0 ? { teaId: s.teaId, setup: s.setup, pours: s.pours, seen: s.seen } : null)
