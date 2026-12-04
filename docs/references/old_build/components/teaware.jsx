// The gaiwan: lid, bowl and saucer in painted ink, with the one warm glow behind it.
export function Teaware({ level, steeping }) {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible" aria-hidden="true">
      {/* glow: rough, brushy, never a clean circle */}
      <g className="glow" data-level={level}>
        <ellipse cx="100" cy="112" rx="96" ry="82" fill="#FF6A1A" filter="url(#glow-brush)" opacity="0.45" />
        <ellipse cx="100" cy="116" rx="66" ry="56" fill="#FF6A1A" filter="url(#glow-brush)" />
      </g>

      {/* the gaiwan's body holds the screen blue, so the light sits around it like the door */}
      <path
        d="M44 104 C 46 132, 66 152, 100 153 C 134 152, 154 132, 156 104 C 130 111, 70 111, 44 104 Z M52 101 C 60 80, 140 80, 148 101 Z"
        fill="var(--steep-bg)"
        opacity="0.92"
        style={{ transition: 'fill 1.2s' }}
      />

      <g
        filter="url(#ink)"
        fill="none"
        stroke="var(--ink)"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* saucer */}
        <path d="M30 160 C 55 172, 145 172, 170 160" strokeWidth="5" />
        <path d="M40 158 C 70 150, 130 150, 160 158" strokeWidth="2.5" opacity="0.7" />
        {/* bowl */}
        <path d="M44 104 C 46 132, 66 152, 100 153 C 134 152, 154 132, 156 104" strokeWidth="5.5" />
        <path d="M86 153 L 88 159 M114 153 L 112 159" strokeWidth="3.5" />
        {/* rim */}
        <path d="M40 103 C 70 110, 130 110, 160 103" strokeWidth="4.5" />
        {/* lid, lifted a touch while steeping */}
        <g
          style={{
            transform: steeping ? 'translateY(-4px)' : 'none',
            transition: 'transform 1.6s var(--slow)',
          }}
        >
          <path d="M52 101 C 60 80, 140 80, 148 101" strokeWidth="5" />
          <path d="M60 97 C 75 90, 125 90, 140 97" strokeWidth="2" opacity="0.6" />
          <path d="M91 80 C 91 72, 109 72, 109 80" strokeWidth="5" />
          <path d="M93 73 L 107 73" strokeWidth="4" />
        </g>
        {/* a painted highlight stroke on the bowl */}
        <path d="M60 118 C 64 132, 74 140, 84 144" strokeWidth="2.2" opacity="0.5" />
      </g>
    </svg>
  )
}

// Shared SVG filters: the ink edge and the brushy glow.
export function InkFilters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
        </filter>
        <filter id="glow-brush" x="-60%" y="-60%" width="220%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.09" numOctaves="3" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="34" result="d" />
          <feGaussianBlur in="d" stdDeviation="11" />
        </filter>
        <filter id="steam-edge" x="0" y="-50%" width="100%" height="200%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.08" numOctaves="3" seed="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.4" />
        </filter>
      </defs>
    </svg>
  )
}
