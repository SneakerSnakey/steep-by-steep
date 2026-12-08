// Brew check signal: a red seal dot that fills a third (good), two thirds (issues) or all
// the way (ruins the tea), with one line saying what's off and what to try.
// Nothing shows when the brew is perfect.
import { useRef } from 'react'

const SHADE = { 1: 0.5, 2: 0.85, 3: 1 } // light red, red, full red

export function SealDot({ fill }) {
  const shown = Math.max(fill, 1) // keeps its last look while it fades out
  return (
    <svg viewBox="0 0 40 40" className="mt-0.5 size-[30px] shrink-0 lg:mt-1 lg:size-10" aria-hidden="true">
      <defs>
        <clipPath id="seal-dot">
          <circle cx="20" cy="20" r="17" />
        </clipPath>
      </defs>
      {/* the clip stays still while the red rises inside it */}
      <g clipPath="url(#seal-dot)">
        <rect
          className="seal-fill"
          x="0"
          y="0"
          width="40"
          height="40"
          fill="var(--seal)"
          style={{ transform: `translateY(${(37 - (34 * shown) / 3).toFixed(1)}px)`, opacity: SHADE[shown] }}
        />
      </g>
      <circle cx="20" cy="20" r="17" fill="none" stroke="var(--seal)" strokeWidth={shown === 3 ? 3.4 : 2.2} />
    </svg>
  )
}

export function BrewNote({ check, show }) {
  // keep the last note while it fades out, so the words don't vanish first
  const last = useRef(check)
  if (check.note) last.current = check
  const visible = show && Boolean(check.note)
  const { note, fill, level } = last.current
  return (
    <p
      className="fade absolute inset-x-0 bottom-0 m-0 flex items-start gap-3 lg:max-w-[600px]"
      data-show={visible}
      data-level={visible ? level : undefined}
      aria-hidden={!visible}
      aria-live="polite"
    >
      <SealDot fill={fill} />
      <span className="t-word text-ink">
        {/* numbers in the numbers font (DESIGN.md), so 100 never reads as 700 */}
        {(note ?? "").split(/(\d+)/).map((part, i) => (i % 2 ? <span key={i} className="num-in-words">{part}</span> : part))}
      </span>
    </p>
  )
}
