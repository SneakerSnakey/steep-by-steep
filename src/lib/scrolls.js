// Which calligraphy piece goes with each steep, and how much of it is written. Pure, so it can be tested.
import { PIECES } from '@/data/scrolls'

// a well-mixed number from a Pour's time, so the pick looks random but can be tested
const mix = (n) => {
  let x = Math.floor(n) % 4294967296 ^ 0x9e3779b9
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  return (x ^ (x >>> 16)) >>> 0
}

// The piece for a Pour at this moment: at random, but never one this tea has already shown
// (`seen`, ids in order). Only a tea longer than every piece starts over.
export function pickPiece(seen, now) {
  const round = seen.slice(Math.floor(seen.length / PIECES.length) * PIECES.length)
  const used = round.length ? round : seen.slice(-1) // a new round never opens with the last one
  const left = PIECES.filter((p) => !used.includes(p.id))
  return left[mix(now) % left.length].id
}

// How far the writing has got, 0..1. Drawings take the whole steep and are finished just
// before 0; texts write one character every CHAR_MS (faster in a short steep), then stay.
export const WRITE_SHARE = 0.94
export const CHAR_MS = 1100
export function writtenShare(s, now, piece) {
  if (s.steep === 0 || s.endsAt === null) return 0
  if (now >= s.endsAt) return 1
  const whole = (s.endsAt - s.startedAt) * WRITE_SHARE
  const ms = piece?.kind === 'text' ? Math.min(whole, unitsOf(piece) * CHAR_MS) : whole
  return Math.min(1, Math.max(0, (now - s.startedAt) / ms))
}

// each stroke or character in turn: how much of it is written, 0..1
export const unitShares = (units, share) =>
  Array.from({ length: units }, (_, i) => Math.min(1, Math.max(0, share * units - i)))

export const unitsOf = (piece) => (piece.kind === 'drawing' ? piece.strokes.length : piece.columns.join('').length)
