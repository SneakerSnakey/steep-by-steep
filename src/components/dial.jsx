// One amount in the water and night styles: drag anywhere on it, or use the arrow keys.
// Water: a ruler slides under a fixed needle. Night: a light moves along a thread.
import { useRef, useState } from 'react'
import { clamp } from '@/lib/motion'

export function Dial({ label, unit, values, value, onChange, ruler, active }) {
  const i = Math.max(0, values.indexOf(value))
  const el = useRef(null)
  const drag = useRef(null)
  const [pull, setPull] = useState(null) // where the finger is, between two values
  const last = values.length - 1
  const gap = Math.max(12, Math.round(230 / last)) // few values: marks further apart, so every ruler looks full
  const go = (j) => {
    const k = clamp(Math.round(j), 0, last)
    if (values[k] !== value) onChange(values[k])
  }
  const follow = (e) => {
    if (ruler) {
      const j = drag.current.i - (e.clientX - drag.current.x) / gap
      setPull(clamp(j, -0.4, last + 0.4))
      go(j)
    } else {
      const r = el.current.getBoundingClientRect()
      go(((e.clientX - r.left) / r.width) * last)
    }
  }
  const drop = () => {
    drag.current = null
    setPull(null)
  }
  const pos = pull ?? i
  const between = gap > 24 ? 4 : 1 // small marks between far apart values
  return (
    <div
      ref={el}
      className="dial"
      data-held={pull !== null}
      role="slider"
      tabIndex={active ? 0 : -1}
      aria-label={label}
      aria-valuemin={values[0]}
      aria-valuemax={values.at(-1)}
      aria-valuenow={value}
      aria-valuetext={`${value} ${unit}`}
      style={{ '--share': i / last }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, i }
        setPull(i)
        if (!ruler) follow(e)
      }}
      onPointerMove={(e) => drag.current && follow(e)}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={(e) => {
        const to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: last }[e.key]
        if (to === undefined) return
        e.preventDefault()
        go(to)
      }}
    >
      <span className="dial-label">{label}</span>
      <span className="dial-value">
        <b>{value}</b>
        <i>{unit}</i>
      </span>
      {ruler ? (
        <span className="ruler">
          <span className="ruler-tape" style={{ transform: `translateX(${-pos * gap}px)` }}>
            {Array.from({ length: last * between + 1 }, (_, m) => {
              const j = m / between
              return <em key={m} data-small={m % between > 0} style={{ left: j * gap, height: (m % between ? 7 : 11) + 13 * Math.exp(-(((j - pos) * gap) ** 2) / 700) }} />
            })}
          </span>
          <span className="needle" />
        </span>
      ) : (
        <span className="bar">
          <span />
        </span>
      )}
    </div>
  )
}
