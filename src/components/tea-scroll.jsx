// The tea list (DESIGN.md): a Chinese hanging scroll that unrolls with the eight teas on it,
// and rolls up again once one is picked.
import { useRef } from 'react'
import { TEAS } from '@/data/teas'
import { brushOutline } from '@/lib/brush'

export function Leaf({ tea, className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="var(--ink)" stroke="var(--ink)" strokeWidth="0" filter="url(#dry-brush)" aria-hidden="true">
      {tea.leaf}
    </svg>
  )
}

const CORD = [brushOutline('M4 25 C 30 17, 72 9, 100 3', 2.4), brushOutline('M196 25 C 170 17, 128 9, 100 3', 2.4)]

// a wooden rod in brush ink, a knob at each end
function Rod({ className }) {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" className={`absolute -left-[10px] h-4 w-[calc(100%+20px)] overflow-visible lg:h-6 ${className}`} fill="var(--ink)" filter="url(#dry-brush)" aria-hidden="true">
      <path d="M7 5 C 60 3.500, 140 4.500, 193 4.500 L 193 15.500 C 140 16.500, 60 15, 7 15.500 Z" />
      <path d="M0 3 C 2 0.500, 5 1, 6 3 L 6 17 C 5 19.500, 1.500 19, 0 17 Z" />
      <path d="M200 3 C 198 0.500, 195 1, 194 3 L 194 17 C 195 19.500, 198.500 19, 200 17 Z" />
    </svg>
  )
}

// picked: the tea now on its way to the gaiwan; its ink has left the scroll.
// onPick also gets where its leaf and words were, so they can fly from exactly there.
export function TeaScroll({ open, picked, onPick }) {
  const root = useRef(null)
  const pick = (tea, e) => {
    const box = (el) => el.getBoundingClientRect()
    onPick(tea, { leaf: box(e.currentTarget.querySelector('svg')), words: [...e.currentTarget.querySelectorAll('[data-word]')].map(box) })
  }
  return (
    <div ref={root} className="tea-scroll absolute inset-0 flex items-center" data-open={open} aria-hidden={!open}>
      <div className="relative -ml-3 lg:ml-1">
        <svg viewBox="0 0 200 28" preserveAspectRatio="none" className="absolute bottom-full left-[20%] h-5 w-[60%] overflow-visible lg:h-8" fill="var(--ink)" aria-hidden="true">
          {CORD.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <div className="tea-sheet">
          <ul className="tea-sheet-paper m-0 flex list-none flex-col gap-1 px-3.5 py-0 lg:px-8 short:gap-0">
            {TEAS.map((t) => (
              <li key={t.id}>
                <button
                  className="t-word flex min-h-11 w-full items-center gap-2 whitespace-nowrap text-left text-ink-muted lg:min-h-13 lg:gap-4 short:min-h-11"
                  style={{ visibility: picked === t.id ? 'hidden' : undefined }}
                  onClick={(e) => pick(t, e)}
                  tabIndex={open ? 0 : -1}
                >
                  <Leaf tea={t} className="size-6 shrink-0 overflow-visible lg:size-11" />
                  <span>
                    {t.name.split(' ').map((w, i) => (
                      <span key={w}>
                        {i > 0 && ' '}
                        <span data-word className="inline-block leading-[1.08]">
                          {w}
                        </span>
                      </span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Rod className="-top-2 lg:-top-3" />
        <Rod className="tea-rod" />
      </div>
    </div>
  )
}
