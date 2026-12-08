// The background calligraphy: one piece per steep, written slowly in faint ink over the
// whole steep. At 0 it's finished: a red seal stamps it and its meaning shows underneath.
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
  return (
    <div
      className={`scroll ${leaving ? '' : 'scroll-enter'} pointer-events-none absolute right-6 top-[168px] z-0 flex flex-row-reverse items-start gap-3 lg:flex-col lg:items-end lg:gap-0 lg:right-[7%] lg:top-[17%] ${leaving ? 'scroll-leave' : ''}`}
      aria-hidden={leaving}
      data-piece={piece.id}
      data-written={share.toFixed(2)}
    >
      <div className="relative">
        <div className={`scroll-ink flex justify-end ${piece.kind === 'drawing' ? 'h-(--scroll-h)' : ''}`}>
          {piece.kind === 'drawing' ? <Drawing piece={piece} shares={shares} /> : <Text piece={piece} shares={shares} />}
        </div>
        {/* the red seal: stamped when the steep reaches 0, by the drawing's lowest-left ink or beside the text */}
        <span
          className="careful-stamp seal-stamp fade absolute"
          data-show={done && !leaving}
          style={
            piece.kind === 'drawing'
              ? { left: `calc(var(--scroll-h) * ${(piece.seal[0] / 130).toFixed(3)})`, top: `${((piece.seal[1] / 130) * 100).toFixed(1)}%`, transform: 'translate(-100%, -100%) rotate(-3deg)' }
              : { right: '100%', bottom: 0, marginRight: '0.4em' }
          }
        >
          茶
        </span>
      </div>
      <p className="t-word fade m-0 max-w-[170px] whitespace-pre-line text-right text-ink-muted lg:mt-3 lg:w-max lg:max-w-[340px]" data-show={done && !leaving}>
        {piece.meaning}
      </p>
    </div>
  )
}
