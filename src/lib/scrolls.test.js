import { describe, expect, test } from 'vitest'
import { PIECES } from '@/data/scrolls'
import { pickPiece, writtenShare, unitShares, unitsOf, WRITE_SHARE, CHAR_MS } from './scrolls'
import { initialState, reduce, resume, toSaved } from './session'

const SETUP = { grams: 6, ml: 100, temp: 95 }

describe('background calligraphy', () => {
  test('50 pieces: 20 drawings and 30 texts, each text with its meaning in words', () => {
    expect(PIECES).toHaveLength(50)
    expect(new Set(PIECES.map((p) => p.id)).size).toBe(50)
    expect(PIECES.filter((p) => p.kind === 'drawing').length).toBe(20)
    expect(new Set(PIECES.filter((p) => p.kind === 'text').map((p) => p.columns.join(''))).size).toBe(30)
    for (const p of PIECES) {
      expect(unitsOf(p)).toBeGreaterThan(0)
      expect(p.meaning).toBeTruthy()
      if (p.kind === 'drawing') expect(['sway', 'bob', 'drift']).toContain(p.life)
    }
  })

  test('picked at random: every piece can turn up first', () => {
    const first = new Set()
    for (let t = 0; t < 2000; t++) first.add(pickPiece([], 1_796_000_000_000 + t))
    expect(first.size).toBe(50)
  })

  test('one tea never shows the same piece twice, and starts over only after all of them', () => {
    let seen = []
    for (let i = 0; i < 101; i++) seen = [...seen, pickPiece(seen, 1_796_000_000_000 + i * 37_123)]
    expect(new Set(seen.slice(0, 50)).size).toBe(50)
    expect(new Set(seen.slice(50, 100)).size).toBe(50)
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1])
  })

  const steeping = (n) => {
    let s = reduce(initialState(SETUP), { type: 'pickTea', teaId: 'green' })
    for (let i = 0; i < n; i++) s = reduce(s, { type: 'pour', now: 1_796_000_000_000 + i * 600_000 })
    return s
  }

  test('the same piece comes back after a reload or reopen', () => {
    const s = steeping(3)
    const back = resume(SETUP, JSON.parse(JSON.stringify(toSaved(s))), s.startedAt + 5000)
    expect(back.pours).toEqual(s.pours)
    expect(back.seen).toEqual(s.seen)
  })

  test('a session saved by the version before still opens, with a piece for every steep', () => {
    const { teaId, setup, pours } = toSaved(steeping(3))
    const old = { teaId, setup, pours: pours.map(({ startedAt, endsAt }) => ({ startedAt, endsAt })) }
    const back = resume(SETUP, old, pours.at(-1).startedAt + 5000)
    expect(new Set(back.pours.map((p) => p.piece)).size).toBe(3)
    expect(back.seen).toEqual(back.pours.map((p) => p.piece))
  })

  test('discard steep brings back the piece before, and the discarded one never returns for this tea', () => {
    let s = steeping(2)
    const [first, dropped] = s.seen
    s = reduce(s, { type: 'discard' })
    expect(s.pours.at(-1).piece).toBe(first)
    for (let i = 0; i < 40; i++) s = reduce(s, { type: 'pour', now: 1_796_010_000_000 + i * 600_000 })
    expect(s.pours.slice(1).map((p) => p.piece)).not.toContain(dropped)
    expect(reduce(steeping(0), { type: 'pickTea', teaId: 'red' }).seen).toEqual([])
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
