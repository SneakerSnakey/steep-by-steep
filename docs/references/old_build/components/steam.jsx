// Steam rises from the bottom in the next steep's blue, with a lighter, brushy leading edge.
// At progress 1 it fills the screen, which is then in the next blue.

const mixToWhite = (hex, amount) => {
  const n = parseInt(hex.slice(1), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (255 - c) * amount))
  return `rgb(${ch.join(',')})`
}

export function Steam({ progress, color, visible }) {
  const edge = mixToWhite(color, 0.22)
  const p = Math.min(1, Math.max(0, progress))
  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.6s var(--slow)' }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-x-0 bottom-0"
        style={{ height: `${p * 100}%`, background: color }}
      >
        <svg
          className="absolute left-[-5%] w-[110%]"
          style={{ top: -34, height: 70, opacity: p >= 1 ? 0 : 1, transition: 'opacity 1s' }}
          viewBox="0 0 400 70"
          preserveAspectRatio="none"
        >
          {/* the lighter edge, then the body blending back into the steam color */}
          <path
            d="M0 30 C 60 18, 110 40, 170 26 C 230 12, 290 36, 400 22 L 400 70 L 0 70 Z"
            fill={edge}
            filter="url(#steam-edge)"
          />
          <path
            d="M0 44 C 70 34, 130 52, 200 42 C 270 32, 330 50, 400 40 L 400 70 L 0 70 Z"
            fill={color}
            filter="url(#steam-edge)"
          />
        </svg>
      </div>
    </div>
  )
}
