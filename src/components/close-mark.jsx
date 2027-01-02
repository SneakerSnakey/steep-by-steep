// "finish": a brushed ✕, two quick ink strokes like the gaiwan's
import { brushOutline } from '@/lib/brush'

const STROKES = [
  ['M 7 6 C 13 12, 20 21, 27 28', 4.2],
  ['M 26 7 C 20 13, 13 20, 6 27', 3.6],
].map(([d, w]) => brushOutline(d, w))

export function CloseMark() {
  return (
    <svg viewBox="0 0 34 34" className="block size-[calc(26*var(--u))] overflow-visible wide:size-[calc(34*var(--u))]" fill="currentColor" filter="url(#dry-brush)" aria-hidden="true">
      {STROKES.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
