// What the screen is doing: picking, set up, or steeping. Pure, so it can be tested.
import { teaById } from '@/data/teas'
import { steepSeconds } from './steep'

// listOpen: tea list showing. teaId: picked tea or null. steep: 0 before the first Pour.
// endsAt: when the steep reaches 0 (ms), null before the first Pour. startedAt: when it was poured.
export const initialState = (setup) => ({
  listOpen: false,
  teaId: null,
  setup,
  steep: 0,
  endsAt: null,
  startedAt: null,
})

export const canPour = (s) => s.teaId !== null && !s.listOpen

export function reduce(s, action) {
  switch (action.type) {
    case 'openList':
      return s.steep === 0 ? { ...s, listOpen: true } : s
    case 'pickTea':
      return s.steep === 0 ? { ...s, teaId: action.teaId, listOpen: false } : s
    case 'setSetup':
      // only before the first Pour: no changing settings mid-session
      return s.steep === 0 ? { ...s, setup: { ...s.setup, ...action.setup } } : s
    case 'pour': {
      if (!canPour(s) || isRunning(s, action.now)) return s
      const steep = s.steep + 1
      const secs = steepSeconds(teaById(s.teaId), s.setup, steep)
      return { ...s, steep, startedAt: action.now, endsAt: action.now + secs * 1000 }
    }
    default:
      return s
  }
}

export const isRunning = (s, now) => s.endsAt !== null && now < s.endsAt

// Seconds left on the timer, rounded up, never below 0.
export const secondsLeft = (s, now) => (s.endsAt === null ? 0 : Math.max(0, Math.ceil((s.endsAt - now) / 1000)))
