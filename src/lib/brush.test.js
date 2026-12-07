import { describe, expect, test } from 'vitest'
import { brushOutline, pressure, samplePath } from './brush'

describe('brush strokes', () => {
  test('thin at both ends, heaviest in the middle', () => {
    expect(pressure(0)).toBeCloseTo(0)
    expect(pressure(1)).toBeLessThan(0.01)
    expect(pressure(0.37)).toBeGreaterThan(0.95)
  })

  test('samples start and end on the path ends', () => {
    const pts = samplePath('M10 20 C 30 0, 70 0, 90 20', 10)
    expect(pts).toHaveLength(11)
    expect(pts[0]).toEqual([10, 20])
    expect(pts[10][0]).toBeCloseTo(90)
    expect(pts[10][1]).toBeCloseTo(20)
  })

  test('outline is a closed shape', () => {
    const d = brushOutline('M14 58 C 26 62, 34 74, 40 90', 9)
    expect(d.startsWith('M')).toBe(true)
    expect(d.endsWith('Z')).toBe(true)
  })
})
