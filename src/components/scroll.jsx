// The background calligraphy: one piece per steep, written slowly in faint ink over the
// steep. A text's meaning shows under it once the steep reaches 0.
import { useMemo } from 'react'
import { brushOutline } from '@/lib/brush'
import { unitShares, unitsOf } from '@/lib/scrolls'

function Drawing({ piece, shares }) {
  const outlines = useMemo(() => piece.strokes.map((s) => brushOutline(s.d, s.w)), [piece])
  return (
    <svg viewBox="0 0 100 130" className={`life life-${piece.life} block h-full max-w-full overflow-visible`} aria-hidden="true">
      <defs>
        {piece.strokes.map((s, i) => (
          <mask key={i} id={`scroll-${piece.id}-${i}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="170">
            {/* the brush moving along the stroke: the stroke shows only where it has been */}
            <path
              d={s.d}
              pathLength="1"
              fill="none"
              stroke="#fff"
              strokeWidth={s.w * 2 + 4}
              strokeLinecap="butt"
              strokeDasharray="1 1"
              strokeDashoffset={1 - shares[i]}
              visibility={shares[i] > 0 ? 'visible' : 'hidden'}
              className="scroll-brush"
            />
          </mask>
        ))}
      </defs>
      <g fill="var(--ink)" filter="url(#dry-brush)">
        {outlines.map((d, i) => (
          <path key={i} d={d} mask={`url(#scroll-${piece.id}-${i})`} />
        ))}
      </g>
    </svg>
  )
}

function Text({ piece, shares, done, leaving }) {
  const longest = Math.max(...piece.columns.map((c) => c.length))
  let n = 0
  return (
    <div className="flex flex-col items-center">
      <div
        className="scroll-ink flex flex-row-reverse justify-start gap-[0.25em]"
        style={{
          fontSize: `min(calc((100cqh - var(--meaning-room)) / ${longest + 0.15}), calc(100cqw / ${piece.columns.length * 1.3}), var(--scroll-char))`,
        }}
      >
        {piece.columns.map((col) => (
          <div key={col} className="tea-glyph flex flex-col leading-[1.02] text-ink">
            {[...col].map((ch, j) => {
              const s = shares[n++]
              return (
                <span key={j} className="scroll-char block" data-soaking={s > 0 && s < 1} style={{ '--soak': s.toFixed(3) }}>
                  {ch}
                </span>
              )
            })}
          </div>
        ))}
      </div>
      {/* its meaning, centred right under the characters once the steep is done */}
      <p className="scroll-meaning t-word fade m-0 mt-3 w-max max-w-full whitespace-pre-line text-center text-ink-muted wide:mt-4" data-show={done && !leaving}>
        {piece.meaning}
      </p>
    </div>
  )
}

export function Scroll({ piece, share, done, leaving = false }) {
  const shares = unitShares(unitsOf(piece), share)
  const text = piece.kind === 'text'
  return (
    <div
      className={`scroll ${leaving ? 'scroll-leave' : 'scroll-enter'} scroll-room pointer-events-none absolute right-4 z-0 w-[calc(200*var(--u))] wide:right-[6%] wide:w-[calc(290*var(--u))]`}
      aria-hidden={leaving}
      data-piece={piece.id}
      data-written={share.toFixed(2)}
    >
      {text ? (
        <Text piece={piece} shares={shares} done={done} leaving={leaving} />
      ) : (
        <div className="scroll-ink flex h-full justify-center pt-[clamp(0px,calc(100cqh-170*var(--u)),84*var(--u))] wide:pt-0">
          <Drawing piece={piece} shares={shares} />
        </div>
      )}
    </div>
  )
}
