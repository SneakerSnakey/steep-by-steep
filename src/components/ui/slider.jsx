// shadcn/ui Slider, restyled per DESIGN.md: a thin ink line, with one brush stroke painted
// over it up to a round blot of ink. The stroke follows the finger, bends a little and settles.
import { useEffect, useRef } from 'react'
import * as SliderPrimitive from '@radix-ui/react-slider'
import { brushOutline } from '@/lib/brush'
import { approach, clamp, stillMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

const BLOT = 'M-13 1 C -13 -9, -6 -13, 1 -13 C 9 -13, 13 -7, 13 1 C 13 9, 7 13, -1 13 C -9 12, -13 8, -13 1 Z'

function Stroke({ share }) {
  const svg = useRef(null)
  const fill = useRef(null)
  const blot = useRef(null)
  const at = useRef({ share, bend: 0, push: 0, target: share })
  useEffect(() => {
    const s = at.current
    const still = stillMotion()
    s.push = still ? 0 : clamp(s.push + Math.sign(share - s.target) * 5, -30, 30)
    s.target = share
    let id
    let last = performance.now()
    const draw = () => {
      const [w, h] = [svg.current.clientWidth, svg.current.clientHeight]
      const size = clamp(h * 0.24, 8, 15) // the blot's radius
      const x = size + s.share * (w - 2 * size)
      const y = h / 2
      const bend = clamp(s.bend, -h * 0.3, h * 0.3)
      fill.current.setAttribute('d', brushOutline(`M0 ${y} C ${x * 0.3} ${y - bend}, ${x * 0.65} ${y + bend}, ${x} ${y}`, size * (0.7 + s.share), 30))
      blot.current.setAttribute('transform', `translate(${x} ${y}) scale(${(size / 13) * (1 + Math.abs(bend) * 0.02)} ${(size / 13) * (1 - Math.abs(bend) * 0.014)})`)
    }
    const frame = (ms) => {
      const dt = Math.min(0.05, (ms - last) / 1000)
      last = ms
      s.share = still ? share : approach(s.share, share, 14, dt)
      s.push = approach(s.push, 0, 6, dt)
      s.bend = approach(s.bend, s.push, 10, dt)
      draw()
      if (Math.abs(s.share - share) > 0.0005 || Math.abs(s.bend) > 0.05 || Math.abs(s.push) > 0.05) id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    const resized = new ResizeObserver(draw)
    resized.observe(svg.current)
    return () => {
      cancelAnimationFrame(id)
      resized.disconnect()
    }
  }, [share])
  return (
    <svg ref={svg} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="var(--ink)" aria-hidden="true">
      <path ref={fill} />
      <path ref={blot} d={BLOT} />
    </svg>
  )
}

function Slider({ className, 'aria-label': label, value, min = 0, max = 100, ...props }) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn('relative flex h-[max(30px,calc(44*var(--u)))] w-full cursor-pointer touch-none items-center select-none', className)}
      value={value}
      min={min}
      max={max}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="relative h-[1.5px] w-full grow bg-[var(--ink-muted)]" />
      <Stroke share={(value[0] - min) / (max - min)} />
      {/* the blot of ink is the thumb you see; this one takes the keyboard and shows its focus */}
      <SliderPrimitive.Thumb data-slot="slider-thumb" aria-label={label} className="slider-thumb block size-[18px]" />
    </SliderPrimitive.Root>
  )
}

export { Slider }
