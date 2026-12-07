// The paper (DESIGN.md, B1): fine grain, faint hairline scratches, darker worn edges.
// Also holds the shared SVG filters. Aging by steep comes with Slice 2.

// fixed pseudo-random numbers, so the scratches don't move between visits
const rng = (seed) => () => (seed = (seed * 9301 + 49297) % 233280) / 233280

const SCRATCHES = (() => {
  const r = rng(7)
  return Array.from({ length: 26 }, (_, i) => {
    const x = r() * 100
    const y = r() * 100
    const l = 3 + r() * 10
    const a = (r() - 0.5) * 1.4 + (i % 3 === 0 ? 1.5 : 0)
    return { x, y, dx: l * Math.cos(a), dy: l * Math.sin(a) * 0.55, o: 0.25 + r() * 0.3 }
  })
})()

export function Paper() {
  return (
    <svg className="pointer-events-none fixed inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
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
          <stop offset="100%" stopColor="var(--stain)" stopOpacity="0.4" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#worn-edges)" />
      {SCRATCHES.map((s, i) => (
        <path
          key={i}
          d={`M${s.x} ${s.y} q ${s.dx / 2} ${s.dy / 2 + 0.5} ${s.dx} ${s.dy}`}
          stroke="var(--wear)"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
          opacity={s.o}
          fill="none"
        />
      ))}
    </svg>
  )
}
