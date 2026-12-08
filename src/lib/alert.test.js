import { describe, expect, test, vi } from 'vitest'
import { playBell } from './alert'
import { createAwake } from './awake'

describe('pour-off alert', () => {
  test('the bell is one tone of about 2 seconds', () => {
    const started = []
    const node = () => ({ connect: (n) => n, gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} } })
    const ctx = {
      currentTime: 10,
      destination: {},
      createGain: node,
      createOscillator: () => ({ ...node(), frequency: {}, start: (t) => started.push(t), stop: (t) => started.push(t) }),
    }
    playBell(ctx)
    // every part starts together and stops about 2 s later: one tone, not a repeat
    const starts = started.filter((_, i) => i % 2 === 0)
    const stops = started.filter((_, i) => i % 2 === 1)
    expect(new Set(starts)).toEqual(new Set([10]))
    for (const s of stops) expect(s - 10).toBeGreaterThan(1.8)
    for (const s of stops) expect(s - 10).toBeLessThan(2.6)
  })

  test('no sound and no crash when sound was never unlocked', () => {
    expect(() => playBell(null)).not.toThrow()
  })
})

describe('screen stays awake', () => {
  const fakes = () => {
    const request = vi.fn(async () => ({}))
    const listeners = []
    const doc = { visibilityState: 'visible', addEventListener: (_, f) => listeners.push(f) }
    return { request, doc, nav: { wakeLock: { request } }, back: () => listeners.forEach((f) => f()) }
  }

  test('turns on at the first Pour, not before', () => {
    const f = fakes()
    const awake = createAwake(f.nav, f.doc)
    expect(f.request).not.toHaveBeenCalled()
    awake.start()
    expect(f.request).toHaveBeenCalledWith('screen')
    awake.start() // the second Pour doesn't ask again
    expect(f.request).toHaveBeenCalledTimes(1)
  })

  test('asks again after you come back to the tab', () => {
    const f = fakes()
    const awake = createAwake(f.nav, f.doc)
    f.back() // switching tabs before any Pour asks nothing
    expect(f.request).not.toHaveBeenCalled()
    awake.start()
    f.back()
    expect(f.request).toHaveBeenCalledTimes(2)
  })

  test('lets the screen sleep again when the session ends, and stops asking', async () => {
    const f = fakes()
    const release = vi.fn()
    f.request.mockImplementation(async () => ({ release }))
    const awake = createAwake(f.nav, f.doc)
    awake.start()
    await Promise.resolve()
    await Promise.resolve()
    awake.stop()
    expect(release).toHaveBeenCalled()
    f.back()
    expect(f.request).toHaveBeenCalledTimes(1)
    awake.start() // a new session asks again
    expect(f.request).toHaveBeenCalledTimes(2)
  })

  test('a browser without it still works', () => {
    const awake = createAwake({}, { visibilityState: 'visible', addEventListener() {} })
    expect(() => awake.start()).not.toThrow()
  })
})
