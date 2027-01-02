// The brush you draw with on the paper: where it goes, how hard it presses, how it runs dry.
// A stroke is a list of points { x, y, w, at }: w is its width there, at the way it has come.
// The same stroke always draws the same, so the sheet can be drawn again at any time.
import { clamp } from './motion'

const BRISTLES = 11
const START = 26 // the brush presses down over this many points of way
const FULL_OF_INK = 520 // how far one dip of ink goes
const noise = (a, b) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}

export const newStroke = (x, y, size) => ({ size, pts: [{ x, y, w: size * 0.14, at: 0 }] })

// the brush trails the finger a little, and a quick one presses lighter
export function moveStroke(s, x, y, ms) {
  const a = s.pts.at(-1)
  const [nx, ny] = [a.x + (x - a.x) * 0.55, a.y + (y - a.y) * 0.55]
  const way = Math.hypot(nx - a.x, ny - a.y)
  if (way < 1.5) return false
  const speed = way / Math.max(4, ms)
  const at = a.at + way
  const want = s.size * (1 - 0.6 * clamp(speed / 1.8)) * (0.35 + 0.65 * clamp(at / START))
  const dry = (a.dry ?? 0) + (clamp(speed / 2.4) - (a.dry ?? 0)) * 0.3 // a quick brush leaves streaks too
  s.pts.push({ x: nx, y: ny, w: a.w + (want - a.w) * 0.35, at, dry })
  return true
}

// lifting off: the stroke runs on a little and thins to a point
export function endStroke(s) {
  const n = s.pts.length
  if (n < 2) return
  const b = s.pts[n - 1]
  const a = s.pts[Math.max(0, n - 4)]
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const step = Math.min(5, b.w * 0.35)
  for (let i = 1; i <= 6; i++) s.pts.push({ x: b.x + ((b.x - a.x) / len) * step * i, y: b.y + ((b.y - a.y) / len) * step * i, w: b.w * (1 - i / 6.5), at: b.at + step * i, dry: b.dry })
}

// draws the piece of stroke that ends at point i
export function drawPiece(ctx, { pts }, i) {
  const [a, b] = [pts[i - 1], pts[i]]
  const c = pts[Math.max(0, i - 2)]
  const side = (p, q) => {
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1
    return [-(q.y - p.y) / len, (q.x - p.x) / len]
  }
  const [na, nb] = [side(c === a ? a : c, c === a ? b : a), side(a, b)]
  const ink = 1 - b.at / FULL_OF_INK
  for (let k = 0; k < BRISTLES; k++) {
    const o = k / (BRISTLES - 1) - 0.5
    // as the ink runs out more bristles skip, in streaks along the way
    const full = 0.42 + ink * 1.2 - Math.abs(o) * 0.5 - (b.dry ?? 0) * 0.45
    if (b.at > 50 && noise(k, Math.floor(b.at / 34 + noise(k, 3))) > Math.max(0.4, full)) continue
    ctx.lineWidth = Math.max(0.7, (b.w / BRISTLES) * 1.5)
    ctx.beginPath()
    ctx.moveTo(a.x + na[0] * o * a.w, a.y + na[1] * o * a.w)
    ctx.lineTo(b.x + nb[0] * o * b.w, b.y + nb[1] * o * b.w)
    ctx.stroke()
  }
}
