// The tea list (DESIGN.md): a torn cloth banner looped over an ink rod. It drops from the rod
// with the eight teas on it, and is pulled back up once one is picked.
import { useLayoutEffect, useRef, useState } from 'react'
import { TEAS } from '@/data/teas'
import { clothPath } from '@/lib/cloth'

export function Leaf({ tea, className, ...rest }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="var(--ink)" stroke="var(--ink)" strokeWidth="0" filter="url(#dry-brush)" aria-hidden="true" {...rest}>
      {tea.leaf}
    </svg>
  )
}

// the rod in brush ink, a knob at each end
function Rod() {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute -left-1.5 top-1.5 h-4 w-[calc(100%+12px)] overflow-visible lg:-left-4 lg:h-6 lg:w-[calc(100%+32px)]" fill="var(--ink)" filter="url(#dry-brush)" aria-hidden="true">
      <path d="M5 5.500 C 60 4.500, 140 6, 195 5.500 L 195 14.500 C 140 15.500, 60 14, 5 14.500 Z" />
      <path d="M0 1 L 5 0 L 5 20 L 0 19 Z M200 1 L 195 0 L 195 20 L 200 19 Z" />
    </svg>
  )
}

// a full moon of pale tea, with the leaf on it
function Moon({ tea, gone }) {
  return (
    <span className="tea-moon">
      <svg viewBox="0 0 40 40" className="col-start-1 row-start-1 size-full overflow-visible" filter="url(#dry-brush)" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="var(--stain)" fillOpacity="0.34" />
      </svg>
      <Leaf tea={tea} data-from className="relative col-start-1 row-start-1 size-[66%] overflow-visible" style={gone} />
    </span>
  )
}

// picked: the tea now on its way to the gaiwan; its ink has left the cloth and only its moon stays.
// onPick also gets where its leaf and words were, so they can fly from exactly there.
export function TeaScroll({ open, picked, onPick }) {
  const cloth = useRef(null)
  const list = useRef(null)
  const [shape, setShape] = useState('')
  // the cloth is cut to the size of the list, so its tears look the same on every screen
  useLayoutEffect(() => {
    const cut = () => {
      const el = list.current
      setShape(clothPath({ w: cloth.current.offsetWidth, h: cloth.current.offsetHeight, top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight, side: el.offsetLeft - 3 }))
    }
    const watch = new ResizeObserver(cut)
    watch.observe(cloth.current)
    cut()
    return () => watch.disconnect()
  }, [])
  const pick = (tea, e) => {
    const box = (el) => el.getBoundingClientRect()
    onPick(tea, { leaf: box(e.currentTarget.querySelector('[data-from]')), words: [...e.currentTarget.querySelectorAll('[data-word]')].map(box) })
  }
  const gone = (t) => (picked === t.id ? { visibility: 'hidden' } : undefined)
  return (
    <div className="tea-scroll absolute inset-0 flex items-center" data-open={open} aria-hidden={!open}>
      <div className="relative -ml-4 lg:ml-1">
        <Rod />
        <div className="tea-hang">
          <div ref={cloth} className="tea-cloth relative">
            <div className="tea-weave absolute inset-0" style={{ clipPath: shape && `path(evenodd, "${shape}")` }} />
            <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true" data-testid="cloth">
              <path d={shape} fill="none" fillRule="evenodd" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" filter="url(#dry-brush)" />
            </svg>
            <ul ref={list} className="relative m-0 flex list-none flex-col p-0">
              {TEAS.map((t) => (
                <li key={t.id}>
                  <button
                    className="tea-row t-word flex w-full items-center gap-1.5 whitespace-nowrap text-left text-ink lg:gap-4"
                    onClick={(e) => pick(t, e)}
                    tabIndex={open ? 0 : -1}
                  >
                    <Moon tea={t} gone={gone(t)} />
                    <span style={gone(t)}>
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
        </div>
      </div>
    </div>
  )
}
