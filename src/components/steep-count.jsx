// Which steep this is: a small red seal with its number, beside "discard steep".
// Pour stamps the next one.
import { useRef } from 'react'

export function SteepCount({ steep, show }) {
  const last = useRef(1) // keeps its number while it fades out
  if (steep > 0) last.current = steep
  const n = last.current
  return (
    <span className="fade" data-show={show} aria-hidden={!show} role="img" aria-label={`steep ${n}`} data-testid="steep-count">
      <span key={n} className="seal">
        {n}
      </span>
    </span>
  )
}
