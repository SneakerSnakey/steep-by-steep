// The two kinds of button (DESIGN.md). BrushButton: the one thing to do next, its word in paper
// colour on a wide stroke of ink. ScrapButton: everything else, its word in ink on a scrap of the
// tea banner's cloth, torn and outlined the same way.

const random = (seed) => () => (seed = (seed * 9301 + 49297) % 233280) / 233280
const f = (n) => n.toFixed(1)

// the stroke, in a 200 x 60 box: bristles side by side. They press down almost together on the
// left and run dry one by one on the right, where a few leave gaps of paper.
const BRISTLES = (() => {
  const r = random(77)
  const n = 13
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    const edge = Math.abs(t - 0.5) * 2 // 0 in the middle of the brush, 1 at its edges
    const y = 5 + t * 50
    const from = 1 + edge * edge * 9 + r() * 4
    const to = 199 - edge * edge * 16 - r() * 15
    const h = 3.4 + r() * 0.9
    const bow = -2.5 + r() // the whole stroke bends a little, like a wrist
    const line = (a, b) => `M${f(a)} ${f(y)} Q ${f((a + b) / 2)} ${f(y + bow - h)}, ${f(b)} ${f(y - 0.5)} Q ${f((a + b) / 2)} ${f(y + bow + h)}, ${f(a)} ${f(y)} Z M${f(a)} ${f(y - h * 0.7)} L ${f(b - 6)} ${f(y - h * 0.5)} L ${f(b)} ${f(y)} L ${f(b - 6)} ${f(y + h * 0.5)} L ${f(a)} ${f(y + h * 0.7)} Z`
    if (i % 4 !== 2) return line(from, to)
    const gap = 168 + r() * 12
    return line(from, gap) + line(gap + 4 + r() * 5, to)
  }).join('')
})()

// a torn scrap, in a 200 x 60 box
const scrap = (seed) => {
  const r = random(seed)
  const pts = []
  for (let x = 4; x < 196; x += 9 + r() * 9) pts.push([x, 3 + r() * 3.2])
  for (let y = 5; y < 54; y += 9 + r() * 8) pts.push([195 + r() * 3.5, y])
  for (let x = 196; x > 5; x -= 9 + r() * 9) pts.push([x, 54 + r() * 3.2])
  for (let y = 54; y > 7; y -= 9 + r() * 8) pts.push([2 + r() * 3.5, y])
  return `M${pts.map((p) => p.map(f).join(' ')).join('L')}Z`
}
const SCRAPS = [scrap(12), scrap(41), scrap(95)]

const Shape = ({ className, children }) => (
  <svg viewBox="0 0 200 60" preserveAspectRatio="none" className={`absolute inset-0 size-full overflow-visible ${className}`} filter="url(#dry-brush)" aria-hidden="true">
    {children}
  </svg>
)

export function BrushButton({ className = '', children, ...rest }) {
  return (
    <button className={`t-word btn btn-brush ${className}`} {...rest}>
      <Shape className="btn-shape">
        <path d={BRISTLES} fill="var(--ink)" />
      </Shape>
      <span className="relative">{children}</span>
    </button>
  )
}

export function ScrapButton({ className = '', cut = 0, children, ...rest }) {
  return (
    <button className={`t-word btn btn-scrap ${className}`} {...rest}>
      <Shape className="btn-shape">
        <path d={SCRAPS[cut]} className="btn-cloth" vectorEffect="non-scaling-stroke" />
      </Shape>
      <span className="relative">{children}</span>
    </button>
  )
}
