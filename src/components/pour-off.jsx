// Water and night, at 0: the tea leaves the tipped gaiwan in one stroke, then its tail
// follows it down. Coordinates are the gaiwan drawing's own, like the pour in alert.jsx.
import { useEffect, useRef } from 'react'
import { brushOutline } from '@/lib/brush'
import { clamp } from '@/lib/motion'

const ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t))

export function PourOff({ at }) {
  const path = useRef(null)
  useEffect(() => {
    let id
    const frame = () => {
      const s = (Date.now() - at) / 1000
      const head = 700 * ease((s - 0.4) / 0.6)
      const tail = 700 * ease((s - 1.35) / 0.65)
      const [x, y] = [147, 99] // the rim, when tipped
      // it leaves the rim sideways, then falls
      const way = (d) => [x + 15 * (1 - Math.exp(-d / 26)), y + d]
      const pts = Array.from({ length: 9 }, (_, i) => way(tail + ((head - tail) * i) / 8))
      let d = `M${pts[0].join(' ')}`
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]]
        d += ` C ${a[0]} ${a[1] + (b[1] - a[1]) / 3}, ${b[0]} ${b[1] - (b[1] - a[1]) / 3}, ${b[0]} ${b[1]}`
      }
      path.current.setAttribute('d', head - tail > 4 ? brushOutline(d, 8.5, 40) : 'M0 0')
      if (s < 2.1) id = requestAnimationFrame(frame)
    }
    frame()
    return () => cancelAnimationFrame(id)
  }, [at])
  return (
    <svg viewBox="0 0 160 140" className="pour-off" aria-hidden="true">
      <path ref={path} />
    </svg>
  )
}
