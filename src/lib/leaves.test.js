import { describe, expect, it } from 'vitest'
import { drift, float, inside, newHeap, pile, tumble } from './leaves'

const middle = (h) => h.leaves.reduce((s, p) => s + p.x, 0) / h.leaves.length
const run = (heap, seconds, look) => {
  for (let i = 0; i < seconds * 60; i++) tumble(heap, 1 / 60, look)
  return heap
}

describe('leaves in the gaiwan', () => {
  it('lie on the bottom of the bowl, inside it, and do not move', () => {
    for (const count of [3, 6, 15]) {
      const heap = pile(count)
      expect(heap.leaves).toHaveLength(count)
      expect(Math.abs(middle(heap) - 84)).toBeLessThan(8)
      for (const p of heap.leaves) expect(inside(p.x, p.y).gap).toBeGreaterThan(4)
      const before = JSON.stringify(heap.leaves)
      run(heap, 2, { count })
      expect(JSON.stringify(heap.leaves)).toBe(before)
    }
  })

  it('slide to the side as the gaiwan tips, and back to the middle as it returns', () => {
    for (const count of [3, 6, 15]) {
      const heap = pile(count)
      const start = middle(heap)
      run(heap, 1.2, { count, tilt: 34 })
      expect(middle(heap)).toBeGreaterThan(start + 12)
      for (const p of heap.leaves) expect(inside(p.x, p.y).gap).toBeGreaterThan(3)
      run(heap, 3, { count, tilt: 0 })
      expect(Math.abs(middle(heap) - start)).toBeLessThan(8)
      expect(heap.asleep).toBe(true)
    }
  })

  it('fall in one more when the grams go up, and lose one when they go down', () => {
    const heap = pile(6)
    tumble(heap, 1 / 60, { count: 7 })
    expect(heap.leaves[6].y).toBeLessThan(60)
    run(heap, 4, { count: 7 })
    expect(heap.leaves[6].y).toBeGreaterThan(95)
    expect(heap.asleep).toBe(true)
    expect(tumble(heap, 1 / 60, { count: 5 }).leaves).toHaveLength(5)
  })

  it('swim to their drifting places without a jump', () => {
    const heap = pile(6)
    const { x, y } = heap.leaves[2]
    float(heap, 1 / 60, { count: 6, level: 0.5, time: 0 })
    expect(Math.hypot(heap.leaves[2].x - x, heap.leaves[2].y - y)).toBeLessThan(2)
    for (let i = 0; i < 300; i++) float(heap, 1 / 60, { count: 6, level: 0.5, time: 0 })
    expect(heap.leaves[2].x).toBeCloseTo(drift(2, 0.5, 0).x, 1)
  })

  it('starts empty', () => expect(newHeap().leaves).toHaveLength(0))
})
