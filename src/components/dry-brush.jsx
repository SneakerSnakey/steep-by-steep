// The dry, slightly ragged edge of every brush stroke (filter: url(#dry-brush)), in all styles.
export function DryBrush() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="dry-brush" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11" result="w" />
        <feDisplacementMap in="SourceGraphic" in2="w" scale="5" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="g" />
        <feColorMatrix in="g" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.95" result="holes" />
        <feComposite in="d" in2="holes" operator="in" />
      </filter>
    </svg>
  )
}
