// The paper (DESIGN.md, B1): fine grain, faint hairline scratches, darker worn edges.
// It ages with `age` (0 fresh, 1 aged): more scratches, age spots, cup rings, darker edges.
// Also holds the shared SVG filters.
import { useMemo } from 'react'
import { smoothPath } from '@/lib/brush'
import { edgeStrength, markStrength, NEW_SCRATCHES, RINGS, SPOTS } from '@/lib/age'

// fixed pseudo-random numbers, so the marks don't move between visits
const rng = (seed) => () => (seed = (seed * 9301 + 49297) % 233280) / 233280

const scratches = (seed, count) => {
  const r = rng(seed)
  return Array.from({ length: count }, (_, i) => {
    const x = r() * 100
    const y = r() * 100
    const l = 3 + r() * 10
    const a = (r() - 0.5) * 1.4 + (i % 3 === 0 ? 1.5 : 0)
    return { x, y, dx: l * Math.cos(a), dy: l * Math.sin(a) * 0.55, o: 0.25 + r() * 0.3 }
  })
}
const SCRATCHES = scratches(7, 26)
const AGE_SCRATCHES = scratches(31, NEW_SCRATCHES)

// age spots: small soft blots
const SPOT_LIST = (() => {
  const r = rng(53)
  return Array.from({ length: SPOTS }, () => ({ x: 6 + r() * 88, y: 8 + r() * 86, s: 0.6 + r() * 1.6, o: 0.18 + r() * 0.16 }))
})()

// cup rings: where a wet cup was put down, in the order they appear
// [x %, y %, size vmin, turn, laptop x %, laptop y %]. They sit only on empty paper, clear of
// the gaiwan, its pour-off bowl, the calligraphy and the words (a ring by the gaiwan reads as
// part of it); .shots/rings.mjs checks this at phone, tablet and laptop sizes.
const RING_SPOTS = [
  [14, 28, 12, 0.8, 10, 45],
  [9, 58, 13, 2.4, 8, 82],
  [5, 77, 11, 4.1, 62, 9],
  [24, 46, 14, 5.2, 22, 62],
  [7, 95, 11, 1.3, 33, 10],
]
const ringPath = (seed) => {
  const r = rng(seed)
  // most of a circle, a little wobbly, with a gap where the cup lifted
  const pts = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 14) * Math.PI * 1.82
    const rad = 40 + (r() - 0.5) * 3
    return [50 + rad * Math.cos(a), 50 + rad * Math.sin(a)]
  })
  return smoothPath(pts)
}

const scratchPath = (s) => `M${s.x} ${s.y} q ${s.dx / 2} ${s.dy / 2 + 0.5} ${s.dx} ${s.dy}`

export function Paper({ age = 0 }) {
  const rings = useMemo(() => RING_SPOTS.map((_, i) => ringPath(71 + i * 13)), [])
  return (
    <>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
        <defs>
          <filter id="dry-brush" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11" result="w" />
            <feDisplacementMap in="SourceGraphic" in2="w" scale="5" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="g" />
            <feColorMatrix in="g" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.95" result="holes" />
            <feComposite in="d" in2="holes" operator="in" />
          </filter>
          <radialGradient id="worn-edges" cx="50%" cy="48%" r="75%">
            <stop offset="55%" stopColor="var(--stain)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--stain)" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill="url(#worn-edges)" className="aging" style={{ opacity: edgeStrength(age) }} />
        {SCRATCHES.map((s, i) => (
          <path key={i} d={scratchPath(s)} stroke="var(--wear)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" opacity={s.o} fill="none" />
        ))}
        {AGE_SCRATCHES.map((s, i) => (
          <path
            key={`a${i}`}
            d={scratchPath(s)}
            stroke="var(--wear)"
            strokeWidth="0.6"
            vectorEffect="non-scaling-stroke"
            className="aging"
            style={{ opacity: s.o * markStrength(i, NEW_SCRATCHES, age) }}
            fill="none"
          />
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {SPOT_LIST.map((s, i) => (
          <span
            key={i}
            className="aging absolute rounded-full"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: `${s.s}vmin`,
              height: `${s.s * 0.8}vmin`,
              background: 'radial-gradient(closest-side, var(--wear), transparent)',
              opacity: s.o * markStrength(i, SPOTS, age),
            }}
          />
        ))}
        {RING_SPOTS.map(([x, y, size, turn, lx, ly], i) => (
          <svg
            key={i}
            viewBox="0 0 100 100"
            className="aging absolute top-[var(--ry)] left-[var(--rx)] overflow-visible lg:top-[var(--ly)] lg:left-[var(--lx)]"
            style={{
              '--rx': `${x}%`,
              '--ry': `${y}%`,
              '--lx': `${lx}%`,
              '--ly': `${ly}%`,
              width: `${size}vmin`,
              height: `${size}vmin`,
              transform: `translate(-50%, -50%) rotate(${turn}rad)`,
              opacity: 0.32 * markStrength(i, RINGS, age),
            }}
          >
            <path d={rings[i]} fill="none" stroke="var(--stain)" strokeWidth="3.2" strokeLinecap="round" filter="url(#dry-brush)" />
          </svg>
        ))}
      </div>
    </>
  )
}
