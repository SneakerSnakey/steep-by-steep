import { describe, expect, test } from 'vitest'
import { createSound, waterSamples } from './sound'

const seeded = () => {
  let s = 7
  return () => (s = (s * 9301 + 49297) % 233280) / 233280
}
const loudness = (a) => Math.sqrt(a.reduce((sum, v) => sum + v * v, 0) / a.length)

describe('water', () => {
  test('a pour starts and ends softly and never clips', () => {
    const w = waterSamples({ seconds: 1, density: 600, from: 400, to: 2500 }, seeded())
    expect(w).toHaveLength(22050)
    expect(Math.max(...w.map(Math.abs))).toBeCloseTo(1)
    const part = (a, b) => loudness(w.slice(a * w.length, b * w.length))
    expect(part(0, 0.03)).toBeLessThan(part(0.3, 0.7) / 2)
    expect(part(0.97, 1)).toBeLessThan(part(0.3, 0.7) / 2)
  })

  test('the stream loops without a gap', () => {
    const w = waterSamples({ seconds: 2, density: 260, from: 380, to: 2400, fall: false }, seeded())
    expect(loudness(w.slice(0, 2000))).toBeGreaterThan(loudness(w) / 3)
    expect(loudness(w.slice(-2000))).toBeGreaterThan(loudness(w) / 3)
  })
})

test('a browser without sound still works', () => {
  const s = createSound(null)
  expect(() => {
    s.setQuiet(true)
    s.unlock()
    s.pourIn()
    s.startNature()
    s.pourOff()
    s.bell()
    s.stopNature()
  }).not.toThrow()
})
