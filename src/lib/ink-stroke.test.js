import { describe, expect, it } from 'vitest'
import { endStroke, moveStroke, newStroke } from './ink-stroke'

const along = (ms) => {
  const s = newStroke(0, 0, 20)
  for (let x = 8; x <= 400; x += 8) moveStroke(s, x, 0, ms)
  return s
}

describe('the brush you draw with', () => {
  it('ignores a hand that only trembles', () => {
    expect(moveStroke(newStroke(10, 10, 20), 11, 10, 16)).toBe(false)
  })

  it('swells after it touches the paper, and a quick stroke is thinner than a slow one', () => {
    const slow = along(40)
    expect(slow.pts.at(-1).w).toBeGreaterThan(slow.pts[0].w * 2)
    expect(along(4).pts.at(-1).w).toBeLessThan(slow.pts.at(-1).w * 0.8)
  })

  it('thins to a point as it lifts, without jumping', () => {
    const s = along(20)
    const before = s.pts.at(-1)
    endStroke(s)
    expect(s.pts.at(-1).w).toBeLessThan(before.w * 0.15)
    expect(s.pts.at(-1).x - before.x).toBeLessThan(40)
  })
})
