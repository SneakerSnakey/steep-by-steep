import { describe, expect, it } from 'vitest'
import { clothPath } from './cloth'

const phone = { w: 210, h: 568, top: 44, bottom: 492, side: 9 }

describe('the torn cloth of the tea banner', () => {
  it('is the same cloth every time', () => {
    expect(clothPath(phone)).toBe(clothPath(phone))
  })

  it('has three holes and never tears past its margins beside the list', () => {
    const [outline, ...holes] = clothPath(phone).split('Z').filter(Boolean)
    expect(holes).toHaveLength(3)
    const points = outline.slice(1).split('L').map((p) => p.split(' ').map(Number))
    for (const [x, y] of points) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(phone.w)
      expect(y).toBeLessThanOrEqual(phone.h)
      if (y > phone.top && y < phone.bottom) expect(Math.min(x, phone.w - x)).toBeLessThanOrEqual(phone.side)
    }
  })
})
