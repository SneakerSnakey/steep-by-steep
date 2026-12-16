import { describe, expect, test } from 'vitest'
import { initialState, reduce, canPour, isRunning, secondsLeft } from './session'
import { DEFAULT_SETUP } from '@/data/teas'

const run = (actions, s = initialState({ grams: 6, ml: 100, temp: 95 })) => actions.reduce(reduce, s)

describe('start screen and steeping', () => {
  test('no tea is preselected and Pour is not shown until a tea is picked', () => {
    const s = initialState({ ...DEFAULT_SETUP })
    expect(s.teaId).toBeNull()
    expect(canPour(s)).toBe(false)
    expect(run([{ type: 'pour', now: 0 }], s).steep).toBe(0)
  })

  test('picking a tea closes the list and makes Pour available', () => {
    const s = run([{ type: 'openList' }, { type: 'pickTea', teaId: 'green' }])
    expect(s.listOpen).toBe(false)
    expect(canPour(s)).toBe(true)
  })

  test('"change tea" brings the tea list back, and Pour hides while it shows', () => {
    const s = run([{ type: 'pickTea', teaId: 'green' }, { type: 'openList' }])
    expect(s.listOpen).toBe(true)
    expect(canPour(s)).toBe(false)
  })

  test('no rinse: the first Pour is steep 1, timing 8 s for green tea', () => {
    const s = run([{ type: 'pickTea', teaId: 'green' }, { type: 'pour', now: 1000 }])
    expect(s.steep).toBe(1)
    expect(secondsLeft(s, 1000)).toBe(8)
    expect(isRunning(s, 8999)).toBe(true)
    expect(isRunning(s, 9000)).toBe(false)
    expect(secondsLeft(s, 20000)).toBe(0) // stays at 0, never negative
  })

  test('Pour again after 0 starts the next, longer steep', () => {
    const s = run([
      { type: 'pickTea', teaId: 'green' },
      { type: 'pour', now: 0 },
      { type: 'pour', now: 9000 },
    ])
    expect(s.steep).toBe(2)
    expect(secondsLeft(s, 9000)).toBe(10)
  })

  test('Pour while the timer runs does nothing', () => {
    const s = run([
      { type: 'pickTea', teaId: 'green' },
      { type: 'pour', now: 0 },
      { type: 'pour', now: 2000 },
    ])
    expect(s.steep).toBe(1)
  })

  test('sliders never change each other', () => {
    const s = run([{ type: 'setSetup', setup: { temp: 80 } }])
    expect(s.setup).toEqual({ grams: 6, ml: 100, temp: 80 })
  })

  test('no changing settings or tea mid-session', () => {
    const s = run([
      { type: 'pickTea', teaId: 'green' },
      { type: 'pour', now: 0 },
      { type: 'setSetup', setup: { temp: 70 } },
      { type: 'pickTea', teaId: 'red' },
    ])
    expect(s.setup.temp).toBe(95)
    expect(s.teaId).toBe('green')
  })
})

describe('browser Back', () => {
  test('setup goes back to the tea list, with the tea still remembered for Pour later', () => {
    const s = run([{ type: 'openList' }, { type: 'pickTea', teaId: 'green' }, { type: 'back' }])
    expect(s.listOpen).toBe(true)
  })

  test('the tea list goes back to the start screen, with no tea picked', () => {
    const s = run([{ type: 'openList' }, { type: 'pickTea', teaId: 'green' }, { type: 'back' }, { type: 'back' }])
    expect(s.listOpen).toBe(false)
    expect(s.teaId).toBeNull()
  })

  test('on the start screen it changes nothing', () => {
    const s = initialState({ grams: 6, ml: 100, temp: 95 })
    expect(reduce(s, { type: 'back' })).toBe(s)
  })

  test('while a steep runs it works like "discard steep"', () => {
    const s = run([{ type: 'pickTea', teaId: 'green' }, { type: 'pour', now: 0 }, { type: 'pour', now: 60_000 }])
    const back = reduce(s, { type: 'back', now: 61_000 })
    expect(back.steep).toBe(1)
    expect(back.teaId).toBe('green')
  })

  test('between steeps it works like the ✕: the session ends, start screen', () => {
    const s = run([{ type: 'pickTea', teaId: 'green' }, { type: 'pour', now: 0 }])
    const back = reduce(s, { type: 'back', now: 60_000 })
    expect(back.steep).toBe(0)
    expect(back.teaId).toBeNull()
    expect(back.listOpen).toBe(false)
  })
})
