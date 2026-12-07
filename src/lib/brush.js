// Brush strokes: turns a path's centre line into a filled outline that swells in the
// middle and thins to a point at both ends, like a calligraphy brush (DESIGN.md: the gaiwan).
// Paths use only absolute M and C commands.

function parse(d) {
  const nums = d.match(/-?\d*\.?\d+/g).map(Number)
  const [x0, y0, ...rest] = nums
  const segs = []
  let p = [x0, y0]
  for (let i = 0; i + 5 < rest.length; i += 6) {
    const s = [p, [rest[i], rest[i + 1]], [rest[i + 2], rest[i + 3]], [rest[i + 4], rest[i + 5]]]
    segs.push(s)
    p = s[3]
  }
  return segs
}

const cubic = ([a, b, c, d], t) => {
  const u = 1 - t
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
  return [0, 1].map((i) => k[0] * a[i] + k[1] * b[i] + k[2] * c[i] + k[3] * d[i])
}

// Points along the whole path, evenly spaced by distance.
export function samplePath(d, n = 48) {
  const fine = []
  for (const s of parse(d)) for (let i = fine.length ? 1 : 0; i <= 60; i++) fine.push(cubic(s, i / 60))
  const acc = [0]
  for (let i = 1; i < fine.length; i++) acc.push(acc[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]))
  const L = acc.at(-1)
  const out = []
  let j = 0
  for (let k = 0; k <= n; k++) {
    const target = (k / n) * L
    while (j < acc.length - 2 && acc[j + 1] < target) j++
    const f = (target - acc[j]) / (acc[j + 1] - acc[j] || 1)
    out.push([fine[j][0] + (fine[j + 1][0] - fine[j][0]) * f, fine[j][1] + (fine[j + 1][1] - fine[j][1]) * f])
  }
  return out
}

// Brush pressure along the stroke, 0..1: quick press, heaviest a little before the middle, long dry release.
export const pressure = (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.9)

// The filled outline of a brush stroke of maximum width `w`.
export function brushOutline(d, w, n = 48) {
  const pts = samplePath(d, n)
  const left = []
  const right = []
  pts.forEach(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    let nx = -(b[1] - a[1])
    let ny = b[0] - a[0]
    const len = Math.hypot(nx, ny) || 1
    nx /= len
    ny /= len
    const half = Math.max(0.35, (w / 2) * pressure(i / n))
    left.push(`${(x + nx * half).toFixed(1)} ${(y + ny * half).toFixed(1)}`)
    right.push(`${(x - nx * half).toFixed(1)} ${(y - ny * half).toFixed(1)}`)
  })
  return `M${left.join(' L')} L${right.reverse().join(' L')} Z`
}

// A smooth M + C path through a list of points (Catmull-Rom), for ridges and circles.
export function smoothPath(pts) {
  const f = (n) => n.toFixed(1)
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const [p1, p2] = [pts[i], pts[i + 1]]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C ${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}
