// Choosing the app's style, on the start screen. The one you're in is plain words, the others are buttons.
import { LOOKS } from '@/lib/storage'

const NAMES = { ink: 'Calligraphy', water: 'Water', night: 'Night' }

export function LookPicker({ look, onLook, show }) {
  const brushed = look === 'ink'
  return (
    <div className="looks fade" data-show={show} aria-hidden={!show} role="group" aria-label="Style">
      {LOOKS.map((k) => (
        <button
          key={k}
          className={brushed ? `t-word looks-word ${k === look ? '' : 'slip'}` : 'looks-word'}
          aria-pressed={k === look}
          tabIndex={show ? 0 : -1}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            onLook(k, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
          }}
        >
          {brushed ? NAMES[k].toLowerCase() : NAMES[k]}
        </button>
      ))}
    </div>
  )
}
