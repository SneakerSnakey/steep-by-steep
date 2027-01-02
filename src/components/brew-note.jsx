// Brew check signal: 小心 ("be careful") in brush characters next to one line saying
// what's off and what to try. Light red when good (not critical, but not normal),
// red at issues (bad, but you can try), a full red seal stamp when it ruins the tea.
// Nothing shows when the brew is perfect.
import { useRef } from 'react'

export function Careful({ fill }) {
  const shown = Math.max(fill, 1) // keeps its last look while it fades out
  if (shown === 3) {
    return (
      <span className="careful careful-stamp" data-fill="3" aria-hidden="true">
        小心
      </span>
    )
  }
  return (
    <span className="careful" data-fill={shown} aria-hidden="true">
      小心
    </span>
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
      className="fade pointer-events-none absolute inset-x-0 bottom-0 m-0 flex items-start gap-3 wide:max-w-[calc(960*var(--u))]"
      data-show={visible}
      data-level={visible ? level : undefined}
      aria-hidden={!visible}
      aria-live="polite"
    >
      <Careful fill={fill} />
      <span className="t-word text-[#1b1714b3]">
        {/* numbers in the numbers font (DESIGN.md), so 100 never reads as 700 */}
        {(note ?? "").split(/(\d+)/).map((part, i) => (i % 2 ? <span key={i} className="num-in-words text-ink">{part}</span> : part))}
      </span>
    </p>
  )
}
