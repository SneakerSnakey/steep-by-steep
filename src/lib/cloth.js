// The torn cloth of the tea banner (DESIGN.md): one outline in pixels for any size, the same
// every time. The tears never reach past `side`, so whatever is inside the margins stays on cloth.

const random = (s) => () => {
  s = (s + 0x6d2b79f5) | 0
  let t = Math.imul(s ^ (s >>> 15), 1 | s)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// how far a torn side eats in along its length: slow waves, small teeth, a few real bites
function tear(length, side, r) {
  const slow = Array.from({ length: Math.ceil(length / 34) + 2 }, r)
  const bites = Array.from({ length: 4 }, (_, i) => ((i + 0.25 + r() * 0.5) / 4) * length)
  const n = Math.ceil(length / 5)
  return Array.from({ length: n + 1 }, (_, i) => {
    const d = (i / n) * length
    const j = Math.floor(d / 34)
    const f = d / 34 - j
    const bite = Math.max(0, ...bites.map((b) => 1 - Math.abs(d - b) / 9))
    const depth = (slow[j] * (1 - f) + slow[j + 1] * f) * 0.5 + r() * 0.2 + bite * 0.7
    return [d, Math.min(depth, 1) * side]
  })
}

// the bottom hangs to one torn point: how deep, from 0 to 1, across the width
const POINT = [[0, 0], [8, 0.28], [12, 0.12], [22, 0.42], [27, 0.3], [36, 0.65], [41, 0.55], [50, 1], [58, 0.58], [64, 0.68], [72, 0.32], [78, 0.42], [88, 0.12], [93, 0.22], [100, 0]]
const pointAt = (x) => {
  const i = Math.max(1, POINT.findIndex((p) => p[0] >= x))
  const [a, b] = [POINT[i - 1], POINT[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}

const TABS = 5
const path = (pts) => `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`

// w, h: the whole cloth. top: where the list starts. bottom: where it ends. side: the deepest tear.
// Holes are worn through where no tea is written: beside the short names, and under the list.
export function clothPath({ w, h, top, bottom, side }) {
  const r = random(149)
  const tab = w * 0.085
  const step = (w - tab - 4) / (TABS - 1)
  const shoulder = top * 0.62
  const pts = []
  for (let i = 0; i < TABS; i++) {
    const x = 2 + i * step
    pts.push([x, shoulder], [x + r() * 2, 1], [x + tab - r() * 2, 0], [x + tab, shoulder])
    // the cloth sags between two loops
    if (i < TABS - 1) for (let k = 1; k < 9; k++) pts.push([x + tab + ((step - tab) * k) / 9, shoulder + Math.sin((k / 9) * Math.PI) * top * 0.26 + r() * 1.5])
  }
  const edge = bottom + 4 - shoulder
  tear(edge, side, r).forEach(([d, e]) => pts.push([w - e, shoulder + d]))
  for (let x = 99; x > 0; x -= 1.4) pts.push([2 + ((w - 4) * x) / 100, bottom + 5 + pointAt(x) * (h - bottom - 8) + r() * 3])
  tear(edge, side, r).reverse().forEach(([d, e]) => pts.push([e, shoulder + d]))

  const row = (bottom - top) / 8
  const holes = [
    [w - side - row * 0.24, top + row * 0.98, row * 0.12],
    [w - side - row * 0.3, top + row * 5.32, row * 0.15],
    [w - side - row * 0.1, top + row * 5.62, row * 0.06],
    [w * 0.3, bottom + (h - bottom) * 0.22, row * 0.09],
  ].map(([x, y, size]) =>
    path(
      Array.from({ length: 14 }, (_, k) => {
        const a = (k / 14) * Math.PI * 2
        const q = size * (0.7 + r() * 0.5)
        return [x + q * 1.25 * Math.cos(a), y + q * Math.sin(a)]
      }),
    ),
  )
  return path(pts) + holes.join('')
}
