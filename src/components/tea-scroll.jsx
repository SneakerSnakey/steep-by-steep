// The tea list (DESIGN.md): a torn cloth banner looped over an ink rod. It comes in from the
// left as a dark bar and falls open with the eight teas on it; once one is picked it rolls up and
// leaves the same way.
import { useLayoutEffect, useRef, useState } from 'react'
import { TEAS } from '@/data/teas'
import { clothPath } from '@/lib/cloth'
import { BANNER_AWAY, BANNER_HUNG, BANNER_IN_MS, BANNER_OUT_MS, bannerClosing, bannerOpening, clamp, stillMotion } from '@/lib/motion'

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
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="var(--ink)" filter="url(#dry-brush)" aria-hidden="true">
      <path d="M5 5.500 C 60 4.500, 140 6, 195 5.500 L 195 14.500 C 140 15.500, 60 14, 5 14.500 Z" />
      <path d="M0 1 L 5 0 L 5 20 L 0 19 Z M200 1 L 195 0 L 195 20 L 200 19 Z" />
    </svg>
  )
}

// the cloth itself, with no tea on it
function Cloth({ shape, ...rest }) {
  return (
    <>
      <div className="tea-weave absolute inset-0" style={{ clipPath: shape && `path(evenodd, "${shape}")` }} />
      <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true" {...rest}>
        <path d={shape} fill="none" fillRule="evenodd" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" filter="url(#dry-brush)" />
      </svg>
    </>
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
  const bar = useRef(null)
  const rod = useRef(null)
  const hang = useRef(null)
  const tip = useRef(null)
  const roll = useRef(null)
  const look = useRef(BANNER_AWAY)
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
  // the banner's motion: src/lib/motion.js says how it looks at each moment, this puts it on screen
  useLayoutEffect(() => {
    const from = look.current
    const startedAt = performance.now()
    let id
    const show = (s) => {
      look.current = s
      const h = cloth.current.offsetHeight
      const margin = bar.current.closest('[data-stage]').offsetLeft // the empty paper beside it on a very wide screen
      const end = list.current.offsetTop + list.current.offsetHeight + 4 // the torn point starts here
      const middle = rod.current.offsetTop + rod.current.offsetHeight / 2
      const y = s.fall * end
      const big = rod.current.offsetHeight / 16
      const thick = big * Math.sqrt(900 * (1 - s.fall) + 196) * (1 - clamp(s.tip * 1.6)) // thinner as it unrolls
      bar.current.style.visibility = s.bar > 0 ? 'visible' : 'hidden'
      bar.current.style.transform = s.bar < 1 ? `translateX(${(s.bar - 1) * (bar.current.offsetWidth + 70 + margin)}px)` : ''
      hang.current.style.visibility = s.fall > 0 ? '' : 'hidden'
      hang.current.style.transform = s.sway || s.stretch !== 1 ? `skewX(${s.sway}deg) scaleY(${s.stretch})` : ''
      cloth.current.style.clipPath = s.tip < 1 ? `inset(-8px -12px ${h - y}px -12px)` : ''
      tip.current.style.display = s.tip > 0 && s.tip < 1 ? '' : 'none'
      tip.current.style.clipPath = `inset(${end - 0.5}px -12px -12px -12px)`
      tip.current.style.transformOrigin = `50% ${end}px`
      tip.current.style.transform = `scaleY(${s.tip})`
      roll.current.style.display = thick > 1 ? '' : 'none'
      roll.current.style.height = `${thick}px`
      roll.current.style.top = `${Math.max(middle, y) - thick / 2}px`
      roll.current.firstChild.style.opacity = 1 - clamp((y - middle) / 60) // a dark bar until it opens
    }
    if (stillMotion()) {
      show(open ? BANNER_HUNG : BANNER_AWAY)
      return
    }
    const frame = () => {
      const ms = performance.now() - startedAt
      show(open ? bannerOpening(ms, from) : bannerClosing(ms, from))
      if (ms < (open ? BANNER_IN_MS : BANNER_OUT_MS)) id = requestAnimationFrame(frame)
    }
    frame()
    return () => cancelAnimationFrame(id)
  }, [open])
  const pick = (tea, e) => {
    const box = (el) => el.getBoundingClientRect()
    onPick(tea, { leaf: box(e.currentTarget.querySelector('[data-from]')), words: [...e.currentTarget.querySelectorAll('[data-word]')].map(box) })
  }
  const gone = (t) => (picked === t.id ? { visibility: 'hidden' } : undefined)
  return (
    <div className="tea-scroll absolute inset-0 flex items-center" data-open={open} aria-hidden={!open}>
      <div ref={bar} className="relative -ml-3 wide:ml-1" style={{ visibility: 'hidden' }}>
        <div ref={rod} className="absolute -inset-x-1.5 top-1.5 h-[calc(16*var(--u))] wide:-inset-x-4 wide:h-[calc(24*var(--u))]">
          <Rod />
        </div>
        <div ref={hang} className="relative origin-top">
          <div ref={tip} className="absolute inset-0">
            <Cloth shape={shape} />
          </div>
          <div ref={cloth} className="tea-cloth relative">
            <Cloth shape={shape} data-testid="cloth" />
            <ul ref={list} className="relative m-0 flex list-none flex-col p-0">
              {TEAS.map((t) => (
                <li key={t.id}>
                  <button
                    className="tea-row t-word flex w-full items-center gap-[calc(8*var(--u))] whitespace-nowrap text-left text-ink wide:gap-[calc(14*var(--u))]"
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
                    {/* how hot its water should be, the same size on every row */}
                    <span className="tea-heat" style={gone(t)} aria-label={`${t.ideal} degrees`}>
                      {t.ideal}°
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div ref={roll} className="tea-roll absolute -inset-x-0.5" aria-hidden="true">
          <div className="absolute -inset-y-0.5 inset-x-0 bg-ink" />
        </div>
      </div>
    </div>
  )
}
