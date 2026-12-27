// Time to pour off, when the timer reaches 0: the gaiwan pours a stream of brush characters
// into a tea bowl while a soft ink wash darkens the paper twice.
import { useEffect, useMemo, useRef } from 'react'
import { brushOutline, samplePath } from '@/lib/brush'
import { POUR_OFF_MS } from '@/lib/motion'

// the pour: the gaiwan tilts and a stream of brush characters and ink drops flows from
// its rim into a small tea bowl beside it. Coordinates are the gaiwan drawing's own
// (0..160 wide, 0..140 tall), so it lines up at every screen size.
const STREAM = 'M145 98 C 158 90, 176 99, 186 125'
const CUP = [
  ['M166 126 C 168 142, 178 151, 187 151 C 196 151, 206 142, 208 126', 4.5],
  ['M180 155 C 184 157, 191 157, 195 155', 2.4],
]
const GLYPHS = '茶香清和静水'
// what flows: the characters in order, an ink drop after every second one
// [kind, start s, sideways wobble, turn]
const DROPS = (() => {
  const out = []
  let g = 0
  for (let i = 0; i < 9; i++) {
    const kind = i % 3 === 2 ? 'dot' : GLYPHS[g++ % GLYPHS.length]
    out.push([kind, 0.45 + i * 0.16, Math.sin(i * 2.3) * 1.6, Math.sin(i * 1.7) * 12])
  }
  return out
})()
const TRAVEL = 0.9 // seconds from rim to bowl
const FADE_AT = 2.5 // everything fades out after this

export function PourStream() {
  const path = useMemo(() => samplePath(STREAM, 80), [])
  const cup = useMemo(() => CUP.map(([d, w]) => brushOutline(d, w)), [])
  const refs = useRef([])
  const root = useRef(null)
  useEffect(() => {
    const t0 = performance.now()
    let id
    const frame = (now) => {
      const t = (now - t0) / 1000
      DROPS.forEach(([, start, wobble, turn], i) => {
        const el = refs.current[i]
        if (!el) return
        const p = (t - start) / TRAVEL
        if (p < 0 || p > 1) {
          el.setAttribute('opacity', '0')
          return
        }
        const [x, y] = path[Math.round(p * (path.length - 1))]
        const scale = 1.1 - 0.5 * p
        const tx = x + wobble * Math.sin(p * Math.PI)
        el.setAttribute('transform', `translate(${tx.toFixed(1)} ${y.toFixed(1)}) rotate(${(turn * p).toFixed(1)}) scale(${scale.toFixed(2)})`)
        el.setAttribute('opacity', p > 0.85 ? ((1 - p) / 0.15).toFixed(2) : '1')
      })
      if (root.current) root.current.style.opacity = t > FADE_AT ? Math.max(0, 1 - (t - FADE_AT) / 0.5) : 1
      if (t < POUR_OFF_MS / 1000) id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [path])
  return (
    <svg
      ref={root}
      viewBox="0 0 160 140"
      className="alert-pour pointer-events-none absolute left-0 top-0 w-full overflow-visible"
      aria-hidden="true"
    >
      <g fill="var(--ink)" filter="url(#dry-brush)">
        {cup.map((d, i) => (
          <path key={i} d={d} className="paint" style={{ animationDelay: `${i * 0.35}s` }} />
        ))}
      </g>
      <g fill="var(--ink)">
        {DROPS.map(([kind], i) => (
          <g key={i} ref={(el) => (refs.current[i] = el)} opacity="0">
            {kind === 'dot' ? (
              <circle r="1.9" />
            ) : (
              <text className="tea-glyph" fontSize="12.5" textAnchor="middle" dominantBaseline="central" stroke="var(--ink)" strokeWidth="0.35">
                {kind}
              </text>
            )}
          </g>
        ))}
      </g>
    </svg>
  )
}

export function Wash() {
  return <div className="alert-wash pointer-events-none absolute inset-0 z-20 bg-ink" aria-hidden="true" />
}
