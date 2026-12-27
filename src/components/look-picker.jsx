// Choosing the app's style, on the start screen: three small windows, each onto one style's own
// ground. The one you're in has a ring and its name. It's the same in every style (DESIGN.md).
import { LOOKS } from '@/lib/storage'
import ink from '@/assets/look-ink.webp'
import water from '@/assets/look-water.webp'
import night from '@/assets/look-night.webp'

const STYLES = { ink: ['Calligraphy', ink], water: ['Water', water], night: ['Night', night] }

export function LookPicker({ look, onLook, show }) {
  return (
    <div className="looks fade" data-show={show} aria-hidden={!show} role="group" aria-label="Style">
      {LOOKS.map((k) => {
        const [name, ground] = STYLES[k]
        return (
          <button
            key={k}
            aria-label={name}
            title={name}
            aria-pressed={k === look}
            tabIndex={show ? 0 : -1}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              onLook(k, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
            }}
          >
            <i style={{ backgroundImage: `url(${ground})` }} />
            {k === look && <span className="looks-name">{name}</span>}
          </button>
        )
      })}
    </div>
  )
}
