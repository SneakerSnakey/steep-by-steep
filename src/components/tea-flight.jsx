// The picked tea leaves the scroll (DESIGN.md, Motion): its words glide to the top as the tea
// name, and its leaf becomes the leaves of the setup, which fly one by one into the gaiwan.
// Each one flies to the exact place, turn and size of a leaf inside the gaiwan and is swapped
// for it in the same frame, so the leaf that lands is the leaf that stays.
import { useLayoutEffect, useRef } from 'react'
import { clamp, flightPoint, leafLandsAt, LEAF_FLIGHT_MS, LEAF_SIZE, NAME_FLIGHT_MS } from '@/lib/motion'

// at: when the tea was picked. from: where the leaf and the words were on the list. name, ware: refs to where they go;
// without from.words only the leaves fly.
export function TeaFlight({ at, tea, grams, from, name, ware }) {
  const words = useRef([])
  const leaves = useRef([])
  useLayoutEffect(() => {
    const running = []
    const targets = name?.current.querySelectorAll('[data-name-word]')
    words.current.forEach((el, i) => {
      const a = from.words[i]
      const b = targets[i].getBoundingClientRect()
      Object.assign(el.style, { left: `${b.left}px`, top: `${b.top}px` })
      running.push(
        el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.height / b.height})`, color: 'var(--ink)' }, { transform: 'none' }], {
          duration: NAME_FLIGHT_MS,
          easing: 'cubic-bezier(0.5, 0, 0.15, 1)',
          fill: 'both',
        }),
      )
    })
    const inside = ware.current.querySelectorAll('[data-leaf]')
    const start = [from.leaf.left + from.leaf.width / 2, from.leaf.top + from.leaf.height / 2]
    let id
    const frame = () => {
      const since = Date.now() - at
      const w = ware.current.getBoundingClientRect()
      const unit = w.width / 160 // one step of the gaiwan drawing, in screen pixels
      const rim = [w.left + 44 * unit, w.top + 34 * unit]
      leaves.current.forEach((el, i) => {
        if (!el) return
        const t = clamp((since - leafLandsAt(i, grams)) / LEAF_FLIGHT_MS + 1)
        const there = inside[i].getScreenCTM() // where its place in the gaiwan is right now
        const go = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)
        const [x, y] = flightPoint(start, rim, [there.e, there.f], go)
        const size = (LEAF_SIZE * Math.hypot(there.a, there.b)) / from.leaf.width
        const turn = (Math.atan2(there.b, there.a) * 180) / Math.PI + 360 * (go - 1) * (i % 2 ? 1 : -1)
        const flat = t === 0 ? 0 : turn * Math.min(1, go * 4) // lifts off the scroll unturned
        el.style.transform = `translate(${x - start[0]}px, ${y - start[1]}px) rotate(${flat}deg) scale(${1 + (size - 1) * Math.min(1, go * 1.5)})`
        el.style.visibility = inside[i].getAttribute('opacity') === '1' && t === 1 ? 'hidden' : 'visible'
      })
      id = requestAnimationFrame(frame)
    }
    frame()
    return () => {
      cancelAnimationFrame(id)
      running.forEach((a) => a.cancel())
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pointer-events-none fixed inset-0 z-20" aria-hidden="true" data-testid="flight">
      {from.words && tea.name.split(' ').map((w, i) => (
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
