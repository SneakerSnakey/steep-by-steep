import { describe, expect, test } from 'vitest'
import { steepSeconds } from './steep'
import { teaById } from '@/data/teas'

const times = (id, setup, n) => Array.from({ length: n }, (_, i) => steepSeconds(teaById(id), setup, i + 1))

describe('steep time', () => {
  test('green tea, 6 g, 100 ml, 95 °C gives 8, 10, 13, 15 s', () => {
    expect(times('green', { grams: 6, ml: 100, temp: 95 }, 4)).toEqual([8, 10, 13, 15])
  })

  test('shu pu-erh, 6 g, 100 ml, 95 °C gives 15, 20, 25, 29 s, and steep 8 is 49 s', () => {
    const t = times('shu', { grams: 6, ml: 100, temp: 95 }, 8)
    expect(t.slice(0, 4)).toEqual([15, 20, 25, 29])
    expect(t[7]).toBe(49)
  })

  test('white tea is ideal at 80 °C: 5 g in 100 ml at 80 °C gives 28, 42, 56 s', () => {
    expect(teaById('white').ideal).toBe(80)
    expect(times('white', { grams: 5, ml: 100, temp: 80 }, 3)).toEqual([28, 42, 56])
  })

  test('never under 3 s', () => {
    // lots of leaf in a tiny pot at boiling: would be about 1 s
    expect(steepSeconds(teaById('dark-oolong'), { grams: 15, ml: 60, temp: 100 }, 1)).toBe(3)
  })

  test('"500 ml or more" counts as 500 ml', () => {
    // red tea, first 10 s at 90 °C: 15 g in 500 ml is 3 g per 100 ml, so 10 × 5/3 = 17 s
    const tea = teaById('red')
    expect(steepSeconds(tea, { grams: 15, ml: 500, temp: 90 }, 1)).toBe(17)
    // anything past 500 is treated as 500
    expect(steepSeconds(tea, { grams: 15, ml: 900, temp: 90 }, 1)).toBe(17)
  })

  test('steeps are unlimited, each longer than the last', () => {
    const t = times('white', { grams: 6, ml: 150, temp: 90 }, 30)
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeGreaterThan(t[i - 1])
  })
})
