// Which steep this is: a small red seal with its number, and the same in words.
// Pour stamps the next one.
import { useRef } from 'react'
import { chineseNumber } from '@/lib/chinese-number'

export function SteepCount({ steep, running, show }) {
  const last = useRef(1) // keeps its number while it fades out
  if (steep > 0) last.current = steep
  const n = last.current
  return (
    <p className="steep-count t-word fade m-0 flex items-center" data-show={show} aria-hidden={!show} data-testid="steep-count">
      <span key={n} className="seal tea-glyph" aria-hidden="true" data-long={n > 10}>
        {chineseNumber(n)}
      </span>
      <span className="text-ink">
        {running ? (
          <>
            steep <span className="num-in-words">{n}</span>
          </>
        ) : (
          <>
            <span className="num-in-words">{n}</span> {n === 1 ? 'steep' : 'steeps'} done
          </>
        )}
      </span>
    </p>
  )
}
