// The picked tea leaves the scroll (DESIGN.md, Motion): its words glide to the top as the tea
// name, and its leaf becomes the leaves of the setup, which fly one by one into the gaiwan.
import { useLayoutEffect, useRef } from 'react'
import { flightPoint, leafLandsAt, LEAF_FLIGHT_MS, LEAF_SIZE, NAME_FLIGHT_MS } from '@/lib/motion'

const STEPS = 18

// from: where the leaf and the words were on the scroll. name, ware: refs to where they go.
export function TeaFlight({ tea, grams, from, name, ware }) {
  const words = useRef([])
  const leaves = useRef([])
  useLayoutEffect(() => {
    const running = []
    const targets = name.current.querySelectorAll('[data-name-word]')
    words.current.forEach((el, i) => {
      const a = from.words[i]
      const b = targets[i].getBoundingClientRect()
      Object.assign(el.style, { left: `${b.left}px`, top: `${b.top}px` })
      running.push(
        el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.height / b.height})` }, { transform: 'none' }], {
          duration: NAME_FLIGHT_MS,
          easing: 'cubic-bezier(0.5, 0, 0.15, 1)',
          fill: 'both',
        }),
      )
    })
    const w = ware.current.getBoundingClientRect()
    const unit = w.width / 160 // one step of the gaiwan drawing, in screen pixels
    const start = [from.leaf.left + from.leaf.width / 2, from.leaf.top + from.leaf.height / 2]
    leaves.current.forEach((el, i) => {
      const end = [w.left + (84 + ((i * 7) % 5) * 6 - 12) * unit, w.top + 108 * unit]
      const rim = [w.left + 44 * unit, w.top + 34 * unit]
      const small = (LEAF_SIZE * unit) / from.leaf.width
      const turn = 200 + ((i * 83) % 160)
      const frames = Array.from({ length: STEPS + 1 }, (_, s) => {
        const t = s / STEPS
        const [x, y] = flightPoint(start, rim, end, t)
        return {
          transform: `translate(${x - start[0]}px, ${y - start[1]}px) rotate(${turn * t}deg) scale(${1 + (small - 1) * Math.min(1, t * 1.6)})`,
          opacity: t === 1 ? 0 : 1,
        }
      })
      running.push(
        el.animate(frames, { duration: LEAF_FLIGHT_MS, delay: leafLandsAt(i, grams) - LEAF_FLIGHT_MS, easing: 'cubic-bezier(0.4, 0, 0.55, 1)', fill: 'both' }),
      )
    })
    return () => running.forEach((a) => a.cancel())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pointer-events-none fixed inset-0 z-20" aria-hidden="true" data-testid="flight">
      {tea.name.split(' ').map((w, i) => (
        <span key={w} ref={(el) => (words.current[i] = el)} className="tea-word t-name absolute whitespace-nowrap text-ink-muted">
          {w}
        </span>
      ))}
      {Array.from({ length: grams }, (_, i) => (
        <svg
          key={i}
          ref={(el) => (leaves.current[i] = el)}
          viewBox="0 0 32 32"
          className="absolute overflow-visible"
          style={{ left: from.leaf.left, top: from.leaf.top, width: from.leaf.width, height: from.leaf.height }}
          fill="var(--ink)"
          stroke="var(--ink)"
          strokeWidth="0"
        >
          {tea.leaf}
        </svg>
      ))}
    </div>
  )
}
