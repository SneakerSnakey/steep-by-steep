// The background calligraphy: one piece per steep, written slowly in faint ink over the
// steep. A text's meaning shows under it once the steep reaches 0.
import { useMemo } from 'react'
import { brushOutline } from '@/lib/brush'
import { unitShares, unitsOf } from '@/lib/scrolls'

function Drawing({ piece, shares }) {
  const outlines = useMemo(() => piece.strokes.map((s) => brushOutline(s.d, s.w)), [piece])
  return (
    <svg viewBox="0 0 100 130" className="block h-full w-auto overflow-visible" aria-hidden="true">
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
              strokeLinecap="round"
              strokeDasharray="1 1"
              strokeDashoffset={1 - shares[i]}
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

function Text({ piece, shares }) {
  const longest = Math.max(...piece.columns.map((c) => c.length))
  let n = 0
  return (
    <div
      className="flex flex-row-reverse justify-start gap-[0.25em]"
      style={{ fontSize: `min(calc(var(--scroll-h) / ${longest + 0.3}), var(--scroll-char))` }}
    >
      {piece.columns.map((col) => (
        <div key={col} className="tea-glyph flex flex-col leading-[1.02] text-ink">
          {[...col].map((ch, j) => {
            const s = shares[n++]
            return (
              <span key={j} className="scroll-char block" style={{ clipPath: `inset(0 0 ${((1 - s) * 100).toFixed(1)}% 0)` }}>
                {ch}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export function Scroll({ piece, share, done, leaving = false }) {
  const shares = unitShares(unitsOf(piece), share)
  const text = piece.kind === 'text'
  return (
    <div
      className={`scroll ${leaving ? 'scroll-leave' : 'scroll-enter'} pointer-events-none absolute right-6 top-[160px] z-0 flex flex-col items-center lg:right-[7%] lg:top-[17%]`}
      aria-hidden={leaving}
      data-piece={piece.id}
      data-written={share.toFixed(2)}
    >
      <div className={`scroll-ink flex justify-center ${text ? '' : 'h-(--scroll-h)'}`}>
        {text ? <Text piece={piece} shares={shares} /> : <Drawing piece={piece} shares={shares} />}
      </div>
      {/* a text's meaning, centred under its characters once it's finished; drawings speak for themselves */}
      {text && (
        <p className="scroll-meaning fade m-0 mt-3 w-max max-w-[210px] whitespace-pre-line text-center text-ink-muted lg:mt-4 lg:max-w-[340px]" data-show={done && !leaving}>
          {piece.meaning}
        </p>
      )}
    </div>
  )
}
