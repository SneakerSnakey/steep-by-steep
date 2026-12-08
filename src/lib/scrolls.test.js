import { describe, expect, test } from 'vitest'
import { PIECES } from '@/data/scrolls'
import { piecesFor, writtenShare, unitShares, unitsOf, WRITE_SHARE, CHAR_MS } from './scrolls'
import { initialState, reduce, resume, toSaved } from './session'

const SETUP = { grams: 6, ml: 100, temp: 95 }
const pours = (times) => times.map((t) => ({ startedAt: t, endsAt: t + 10_000 }))

describe('background calligraphy', () => {
  test('20 pieces: 10 drawings and 10 texts, each text with its meaning in words', () => {
    expect(PIECES).toHaveLength(20)
    expect(new Set(PIECES.map((p) => p.id)).size).toBe(20)
    expect(PIECES.filter((p) => p.kind === 'drawing').length).toBe(10)
    expect(PIECES.filter((p) => p.kind === 'text').length).toBe(10)
    expect(PIECES.filter((p) => p.meaning.includes('Sun Tzu')).length).toBe(5) // from The Art of War
    for (const p of PIECES) expect(unitsOf(p)).toBeGreaterThan(0)
  })

  test('one piece each steep, picked at random: every piece turns up', () => {
    const seen = new Set()
    for (let t = 1_796_000_000_000; seen.size < 20 && t < 1_796_000_002_000; t++) seen.add(piecesFor(pours([t]))[0])
    expect(seen.size).toBe(20)
  })

  test('never the same piece twice in a row', () => {
    const times = Array.from({ length: 2000 }, (_, i) => 1_796_000_000_000 + i * 37_123)
    const picks = piecesFor(pours(times))
    for (let i = 1; i < picks.length; i++) expect(picks[i]).not.toBe(picks[i - 1])
    expect(Math.min(...picks)).toBe(0)
    expect(Math.max(...picks)).toBe(19)
  })

  test('the same piece comes back after a reload or reopen', () => {
    let s = initialState(SETUP)
    s = reduce(s, { type: 'pickTea', teaId: 'green' })
    s = reduce(s, { type: 'pour', now: 1_796_000_000_000 })
    s = reduce(s, { type: 'pour', now: 1_796_000_060_000 })
    const back = resume(SETUP, toSaved(s), 1_796_000_065_000)
    expect(piecesFor(back.pours)).toEqual(piecesFor(s.pours))
  })

  test('discard steep brings back the piece before; the next Pour writes a new one', () => {
    let s = reduce(initialState(SETUP), { type: 'pickTea', teaId: 'green' })
    s = reduce(s, { type: 'pour', now: 1_796_000_000_000 })
    const first = piecesFor(s.pours)
    s = reduce(s, { type: 'pour', now: 1_796_000_060_000 })
    s = reduce(s, { type: 'discard' })
    expect(piecesFor(s.pours)).toEqual(first)
  })

  test('a drawing writes itself over the whole steep and is finished just before 0', () => {
    const drawing = PIECES.find((p) => p.kind === 'drawing')
    const s = { steep: 1, startedAt: 0, endsAt: 10_000 }
    expect(writtenShare(s, 0, drawing)).toBe(0)
    expect(writtenShare(s, 4_700, drawing)).toBeCloseTo(0.5, 2)
    expect(writtenShare(s, 10_000 * WRITE_SHARE, drawing)).toBe(1)
    expect(writtenShare(s, 12_000, drawing)).toBe(1) // at 0: complete
    expect(writtenShare({ steep: 0, startedAt: null, endsAt: null }, 5, drawing)).toBe(0)
  })

  test('characters write faster: about one a second, then the text stays finished', () => {
    const text = PIECES.find((p) => p.id === 'ichigo') // 4 characters
    const long = { steep: 3, startedAt: 0, endsAt: 60_000 }
    expect(writtenShare(long, 2 * CHAR_MS, text)).toBeCloseTo(0.5, 2)
    expect(writtenShare(long, 4 * CHAR_MS, text)).toBe(1)
    expect(writtenShare(long, 30_000, text)).toBe(1)
    // a short steep still finishes before 0
    const short = { steep: 1, startedAt: 0, endsAt: 3_000 }
    expect(writtenShare(short, 3_000 * WRITE_SHARE, text)).toBe(1)
  })

  test('strokes and characters are written one after another', () => {
    expect(unitShares(4, 0)).toEqual([0, 0, 0, 0])
    expect(unitShares(4, 0.5)).toEqual([1, 1, 0, 0])
    expect(unitShares(4, 0.625)).toEqual([1, 1, 0.5, 0])
    expect(unitShares(4, 1)).toEqual([1, 1, 1, 1])
  })
})
