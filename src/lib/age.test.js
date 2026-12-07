import { describe, expect, test } from 'vitest'
import { paperAge, paperColor, markStrength, ringsShown, edgeStrength, FRESH, AGED, RINGS, SPOTS } from './age'
import { initialState, reduce } from './session'

const setup = { grams: 6, ml: 100, temp: 95 }
// green tea at 6 g / 100 ml / 95 °C: steeps of 8, 10, 13, 15 s ...
const pours = (n) => {
  let s = reduce(initialState(setup), { type: 'pickTea', teaId: 'green' })
  let now = 0
  for (let i = 0; i < n; i++) {
    s = reduce(s, { type: 'pour', now })
    if (i < n - 1) now = s.endsAt + 5000
  }
  return s
}
const ended = (s) => paperAge(s, s.endsAt)

describe('paper ages one stage per steep', () => {
  test('steep 1 starts on fresh kraft', () => {
    const s = pours(1)
    expect(paperAge(s, s.startedAt)).toBe(0)
    expect(paperColor(paperAge(s, s.startedAt))).toBe(FRESH)
  })

  test('a new tea starts on fresh paper: before the first Pour the paper is fresh', () => {
    const s = reduce(initialState(setup), { type: 'pickTea', teaId: 'shu' })
    expect(paperAge(s, 123456)).toBe(0)
    expect(paperColor(0)).toBe(FRESH)
  })

  test('each steep adds one even stage, reached right at 0', () => {
    expect(ended(pours(1))).toBeCloseTo(1 / 7)
    expect(ended(pours(3))).toBeCloseTo(3 / 7)
    expect(ended(pours(5))).toBeCloseTo(5 / 7)
  })

  test('the paper ages second by second during a steep, never jumping back', () => {
    const s = pours(3) // 13 s, from stage 2 to stage 3
    const half = s.startedAt + (s.endsAt - s.startedAt) / 2
    expect(paperAge(s, s.startedAt)).toBeCloseTo(2 / 7)
    expect(paperAge(s, half)).toBeCloseTo(2.5 / 7)
    let last = -1
    for (let t = s.startedAt; t <= s.endsAt + 3000; t += 1000) {
      const a = paperAge(s, t)
      expect(a).toBeGreaterThanOrEqual(last)
      last = a
    }
  })

  test('aged by steep 8, then it stays aged', () => {
    expect(ended(pours(7))).toBe(1)
    const s8 = pours(8)
    expect(paperAge(s8, s8.startedAt)).toBe(1)
    expect(paperColor(ended(s8))).toBe(AGED)
    expect(ended(pours(12))).toBe(1)
  })

  test('cup rings: one every couple of steeps, five by steep 8', () => {
    const rings = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ringsShown(ended(pours(n))))
    expect(rings).toEqual([0, 1, 2, 2, 3, 4, 5, 5])
    expect(ringsShown(1)).toBe(RINGS)
  })

  test('scratches, age spots and edges grow with age', () => {
    expect(markStrength(0, SPOTS, 0)).toBe(0)
    expect(markStrength(SPOTS - 1, SPOTS, 1)).toBe(1)
    expect(markStrength(3, SPOTS, 0.5)).toBe(1)
    expect(markStrength(9, SPOTS, 0.5)).toBe(0)
    expect(edgeStrength(1)).toBeGreaterThan(edgeStrength(0))
  })
})
