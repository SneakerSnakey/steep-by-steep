// Time to pour off: plays twice when the timer reaches 0. Three looks to compare
// (?alert=enso, wash or pour in the address); the ensō is the default.
import { useMemo } from 'react'
import { brushOutline, smoothPath } from '@/lib/brush'

// the ensō's centre line: most of a circle, starting low left, brushed clockwise
const ENSO_POINTS = Array.from({ length: 19 }, (_, i) => {
  const a = Math.PI * 0.72 + (i / 18) * Math.PI * 1.88
  const rad = 46 + Math.sin(i * 1.3) * 1.2
  return [50 + rad * Math.cos(a), 50 + rad * Math.sin(a)]
})

// circles the gaiwan and "Pour" together (its parent is their column)
export function Enso() {
  const line = useMemo(() => smoothPath(ENSO_POINTS), [])
  const shape = useMemo(() => brushOutline(line, 6.5, 120), [line])
  return (
    <svg viewBox="0 0 100 100" className="alert-enso pointer-events-none absolute left-1/2 top-1/2 w-[150%] lg:w-[128%] -translate-x-1/2 -translate-y-1/2 overflow-visible" aria-hidden="true">
      <defs>
        <mask id="enso-reveal" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <path d={line} pathLength="1" className="enso-brush" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
        </mask>
      </defs>
      <path d={shape} fill="var(--ink)" mask="url(#enso-reveal)" filter="url(#dry-brush)" />
    </svg>
  )
}

export function Wash() {
  return <div className="alert-wash pointer-events-none fixed inset-0 z-20 bg-ink" aria-hidden="true" />
}

// painted in the empty space at the top, where the timer was
export function BigPour() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[140px] z-20 flex justify-center lg:top-6" aria-hidden="true">
      <span className="alert-pour text-ink">Pour</span>
    </div>
  )
}
