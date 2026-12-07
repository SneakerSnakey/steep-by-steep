// shadcn/ui Slider, restyled per DESIGN.md: a thin ink line with a round ink thumb,
// no track fill and no boxes.
import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '@/lib/utils'

function Slider({ className, "aria-label": label, ...props }) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn(
        'relative flex w-full touch-none items-center select-none h-11 cursor-pointer',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-[1.5px] w-full grow bg-[var(--ink-muted)]"
      >
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full bg-transparent" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        data-slot="slider-thumb"
        aria-label={label}
        className="block size-3.5 rounded-full bg-[var(--ink)] outline-none transition-transform duration-300 focus-visible:scale-125 active:scale-110"
      />
    </SliderPrimitive.Root>
  )
}

export { Slider }
