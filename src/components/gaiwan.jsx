// The gaiwan (DESIGN.md, Z1): tapered sumi brush strokes, closed lid inside a flared rim,
// bowl deeper on the left, two cuts where the brush lifted. Paints itself stroke by stroke.
import { useMemo } from 'react'
import { brushOutline } from '@/lib/brush'

const STROKES = [
  // [centre line, max width], in painting order
  ['M14 58 C 26 62, 34 74, 40 90 C 48 110, 66 120, 84 120 C 108 120, 124 102, 132 80 C 136 70, 142 62, 150 58', 9], // bowl
  ['M34 58 C 48 38, 104 32, 128 54', 7], // lid
  ['M74 38 C 74 30, 86 29, 86 37', 6], // knob
  ['M66 126 C 76 130, 94 130, 104 125', 4.5], // foot
]
// cuts: thin slanted gaps of paper, [x, y, angle, width]
const CUTS = [
  [118, 44, 30, 3],
  [130, 86, 20, 3],
]

export function Gaiwan({ paint = true }) {
  const shapes = useMemo(() => STROKES.map(([d, w]) => brushOutline(d, w)), [])
  return (
    <svg viewBox="0 0 160 140" className="block w-full overflow-visible" aria-hidden="true">
      <defs>
        <mask id="gaiwan-cuts">
          <rect x="-20" y="-20" width="200" height="180" fill="#fff" />
          {CUTS.map(([x, y, a, w]) => (
            <rect key={`${x}-${y}`} x={x - w / 2} y={y - 22} width={w} height={44} fill="#000" transform={`rotate(${a} ${x} ${y})`} />
          ))}
        </mask>
      </defs>
      <g mask="url(#gaiwan-cuts)" filter="url(#dry-brush)" fill="var(--ink)">
        {shapes.map((d, i) => (
          <path key={i} d={d} className={paint ? 'paint' : undefined} style={{ animationDelay: `${0.2 + i * 0.55}s` }} />
        ))}
      </g>
    </svg>
  )
}
