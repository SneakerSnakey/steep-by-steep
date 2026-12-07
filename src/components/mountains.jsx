// While the tea steeps: faint sumi mountains brush themselves across the lower background
// and fade away, a new set every 5 seconds. A basic first version (to be reworked with the
// little man in a later slice).
import { useMemo } from 'react'
import { brushOutline, smoothPath } from '@/lib/brush'

const rng = (seed) => () => (seed = (seed * 9301 + 49297) % 233280) / 233280
export const CYCLE_MS = 5000

// one ridge line across the viewBox (0..400 wide, 0..200 tall): valleys and peaks in turn
const ridge = (r, base, height, step) => {
  const pts = []
  let x = -20
  let up = r() > 0.5
  while (x <= 420) {
    const y = up ? base - height * (0.45 + r() * 0.55) : base - height * r() * 0.22
    pts.push([x, y])
    x += step * (0.6 + r() * 0.8)
    up = !up
  }
  return smoothPath(pts)
}

// a new pair of ranges for every 5-second cycle, the same each visit
const rangesFor = (cycle) => {
  const r = rng(3 + cycle * 14)
  return [
    { d: ridge(r, 168, 74, 38), w: 3, o: 0.55 }, // far range, lighter and thinner
    { d: ridge(r, 198, 62, 52), w: 5, o: 1 }, // near range
  ].map((l) => ({ ...l, path: brushOutline(l.d, l.w, 180) }))
}

export function Mountains({ cycle, show }) {
  const set = useMemo(() => rangesFor(cycle), [cycle])
  return (
    <svg
      className="fade pointer-events-none fixed bottom-0 left-0 h-[46vh] w-full"
      data-show={show}
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <g key={cycle} className="ridges">
        {set.map((l, i) => (
          <g key={i} opacity={l.o}>
            {/* the slope below the ridge: one flat, thin wash of ink */}
            <path d={`${l.d} L 420 200 L -20 200 Z`} fill="var(--ink)" opacity="0.18" />
            <path d={l.path} fill="var(--ink)" filter="url(#dry-brush)" />
          </g>
        ))}
      </g>
    </svg>
  )
}
