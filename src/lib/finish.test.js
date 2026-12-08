import { describe, expect, test } from 'vitest'
import { initialState, reduce, isRunning, secondsLeft, canFinish, canDiscard, resume, toSaved, KEEP_MS } from './session'
import { loadSession, saveSession, SESSION_KEY } from './storage'
import { paperAge } from './age'

const SETUP = { grams: 6, ml: 100, temp: 95 }
const run = (actions, s = initialState(SETUP)) => actions.reduce(reduce, s)
const MIN = 60 * 1000

const fakeStorage = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }
}

// green tea, poured n times, each Pour a minute after the last
const poured = (n) => run([{ type: 'pickTea', teaId: 'green' }, ...Array.from({ length: n }, (_, i) => ({ type: 'pour', now: i * MIN }))])

describe('discard steep', () => {
  test('discard on steep 4 goes back to the steep-3 paper at 0; next Pour is steep 4 with the same time', () => {
    const four = poured(4)
    const fourSecs = (four.endsAt - four.startedAt) / 1000
    const now = 3 * MIN + 30_000 // after steep 4 ran out
    const back = reduce(four, { type: 'discard' })
    expect(back.steep).toBe(3)
    expect(secondsLeft(back, now)).toBe(0)
    expect(isRunning(back, now)).toBe(false)
    expect(paperAge(back, now)).toBe(paperAge(poured(3), now))
    const again = reduce(back, { type: 'pour', now })
    expect(again.steep).toBe(4)
    expect((again.endsAt - again.startedAt) / 1000).toBe(fourSecs)
  })

  test('no flash and no bell: the steep before has already ended, so nothing is left to count down', () => {
    const back = reduce(poured(4), { type: 'discard' })
    expect(back.endsAt).toBeLessThanOrEqual(3 * MIN + 30_000)
  })

  test('discard while the timer is running stops it and takes back that Pour', () => {
    const s = poured(2) // steep 2 poured at 1 min, still running a moment later
    expect(isRunning(s, MIN + 1000)).toBe(true)
    const back = reduce(s, { type: 'discard' })
    expect(back.steep).toBe(1)
    expect(isRunning(back, MIN + 1000)).toBe(false)
  })

  test('discard can be done again on the steep before', () => {
    const s = run([{ type: 'discard' }, { type: 'discard' }], poured(3))
    expect(s.steep).toBe(1)
  })

  test('discard on steep 1 goes to the start screen with tea and sliders still set ("change tea" showing)', () => {
    const s = reduce(poured(1), { type: 'discard' })
    expect(s.steep).toBe(0)
    expect(s.teaId).toBe('green')
    expect(s.setup).toEqual(SETUP)
    expect(s.listOpen).toBe(false)
    expect(s.endsAt).toBeNull()
    expect(paperAge(s, 0)).toBe(0)
    // nothing more to discard
    expect(canDiscard(s)).toBe(false)
    expect(reduce(s, { type: 'discard' })).toBe(s)
  })
})

describe('finish', () => {
  test('"finish" shows only when the timer isn\'t running; "discard steep" shows from the first Pour on', () => {
    expect(canFinish(poured(0), 0)).toBe(false)
    expect(canDiscard(poured(0))).toBe(false)
    const s = poured(1)
    expect(canDiscard(s)).toBe(true) // while running
    expect(canFinish(s, 1000)).toBe(false)
    expect(canFinish(s, 60_000)).toBe(true) // at 0
    expect(canDiscard(s)).toBe(true)
  })

  test('finish goes to the start screen with no tea picked; ignored while the timer runs', () => {
    const s = poured(3)
    expect(reduce(s, { type: 'finish', now: 2 * MIN + 1000 })).toBe(s)
    const done = reduce(s, { type: 'finish', now: 10 * MIN })
    expect(done.teaId).toBeNull()
    expect(done.steep).toBe(0)
    expect(done.listOpen).toBe(false)
  })

  test('no changing settings mid-session: finish, then the next Pour is steep 1', () => {
    let s = poured(3)
    s = reduce(s, { type: 'setSetup', setup: { temp: 85 } })
    expect(s.setup.temp).toBe(95) // locked mid-session
    s = run(
      [
        { type: 'finish', now: 10 * MIN },
        { type: 'pickTea', teaId: 'green' },
        { type: 'setSetup', setup: { temp: 85 } },
        { type: 'pour', now: 11 * MIN },
      ],
      s,
    )
    expect(s.steep).toBe(1)
    expect(s.setup.temp).toBe(85)
  })
})

describe('coming back', () => {
  const at = (h, m) => Date.UTC(2026, 11, 8, h, m)
  // steeps 1 and 2 earlier, steep 3 poured at 18:00
  const session = () =>
    run([
      { type: 'pickTea', teaId: 'light-oolong' },
      { type: 'pour', now: at(17, 50) },
      { type: 'pour', now: at(17, 55) },
      { type: 'pour', now: at(18, 0) },
    ])

  test('Pour at 18:00, reopen at 19:30: same tea and paper, ready for the next steep', () => {
    const s = resume(SETUP, toSaved(session()), at(19, 30))
    expect(s.teaId).toBe('light-oolong')
    expect(s.steep).toBe(3)
    expect(isRunning(s, at(19, 30))).toBe(false)
    expect(paperAge(s, at(19, 30))).toBe(paperAge(session(), at(19, 30)))
    expect(reduce(s, { type: 'pour', now: at(19, 30) }).steep).toBe(4)
  })

  test('reopen at 20:15: start screen', () => {
    const s = resume(SETUP, toSaved(session()), at(20, 15))
    expect(s.teaId).toBeNull()
    expect(s.steep).toBe(0)
  })

  test('a steep still running when you come back keeps counting down', () => {
    const now = at(18, 0) + 2000 // reopened 2 s into steep 3
    const s = resume(SETUP, toSaved(session()), now)
    expect(s.steep).toBe(3)
    expect(isRunning(s, now)).toBe(true)
    expect(s.endsAt).toBe(session().endsAt)
  })

  test('a steep that ran out while you were away counts as done: reopened at 0, ready for the next', () => {
    const now = at(18, 5)
    const s = resume(SETUP, toSaved(session()), now)
    expect(isRunning(s, now)).toBe(false)
    expect(secondsLeft(s, now)).toBe(0)
    expect(reduce(s, { type: 'pour', now }).steep).toBe(4)
  })

  test('discard moves the 2-hour clock back to the Pour before', () => {
    const back = reduce(session(), { type: 'discard' }) // last Pour now 17:55
    expect(resume(SETUP, toSaved(back), at(19, 54)).steep).toBe(2)
    expect(resume(SETUP, toSaved(back), at(19, 56)).steep).toBe(0)
    expect(KEEP_MS).toBe(2 * 60 * MIN)
  })

  test('saved after a refresh, cleared after finish or discarding steep 1', () => {
    const st = fakeStorage()
    saveSession(toSaved(session()), st)
    expect(resume(SETUP, loadSession(st), at(18, 30)).steep).toBe(3)
    saveSession(toSaved(reduce(session(), { type: 'finish', now: at(18, 30) })), st)
    expect(st.getItem(SESSION_KEY)).toBeNull()
    saveSession(toSaved(poured(1)), st)
    saveSession(toSaved(reduce(poured(1), { type: 'discard' })), st)
    expect(loadSession(st)).toBeNull()
  })

  test('the saved session keeps its own setup, even if the sliders were saved differently since', () => {
    const s = resume({ grams: 3, ml: 200, temp: 70 }, toSaved(session()), at(18, 30))
    expect(s.setup).toEqual(SETUP)
    expect(resume(SETUP, { ...toSaved(session()), setup: { grams: 999 } }, at(18, 30)).setup).toEqual(SETUP)
  })

  test('nothing saved, or saved junk, opens the start screen', () => {
    expect(resume(SETUP, null, 0).teaId).toBeNull()
    expect(resume(SETUP, { teaId: 'nope', pours: [{ startedAt: 0, endsAt: 1 }] }, 0).teaId).toBeNull()
    expect(resume(SETUP, { teaId: 'green', pours: [{}] }, 0).teaId).toBeNull()
    const st = fakeStorage()
    st.setItem(SESSION_KEY, '{oops')
    expect(loadSession(st)).toBeNull()
  })
})
