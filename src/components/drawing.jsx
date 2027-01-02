// Your own brush on the paper: drag anywhere that isn't a button, a slider or the tea banner and
// it leaves a stroke. Five seconds after you lift the brush that stroke fades back into the paper.
// Strokes lie under every word; a tap leaves nothing.
import { useEffect, useRef } from 'react'
import { drawPiece, endStroke, moveStroke, newStroke } from '@/lib/ink-stroke'

const NOT_PAPER = 'button, a, .tea-cloth, [data-slot="slider"]'
const TAP = 7 // a finger that moved less than this only tapped
const STAYS_MS = 5000
const FADES_MS = 900

export function Drawing({ sheet }) {
  const layer = useRef(null)
  const wet = useRef(null) // the stroke under the finger; a finished one gets a small canvas of its own
  useEffect(() => {
    const [box, el, paper] = [layer.current, wet.current, sheet.current]
    const ctx = el.getContext('2d')
    const scale = Math.min(2, devicePixelRatio || 1)
    let live = null
    const ready = (c) => {
      c.strokeStyle = getComputedStyle(el).color
      c.lineCap = 'round'
    }
    const size = () => {
      el.width = Math.round(el.clientWidth * scale)
      el.height = Math.round(el.clientHeight * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ready(ctx)
      if (live?.drawn) for (let i = 1; i < live.stroke.pts.length; i++) drawPiece(ctx, live.stroke, i)
    }
    const down = (e) => {
      if (live || !e.isPrimary || e.button !== 0 || e.target.closest(NOT_PAPER)) return
      const { left, top } = el.getBoundingClientRect()
      const unit = parseFloat(getComputedStyle(el).fontSize) // the brush grows with the screen
      live = { id: e.pointerId, x: e.clientX, y: e.clientY, left, top, at: e.timeStamp, drawn: false, stroke: newStroke(e.clientX - left, e.clientY - top, unit) }
    }
    const move = (e) => {
      if (e.pointerId !== live?.id) return
      if (!live.drawn && Math.hypot(e.clientX - live.x, e.clientY - live.y) < TAP) return
      live.drawn = true
      const steps = e.getCoalescedEvents?.() ?? []
      for (const p of steps.length ? steps : [e]) {
        if (moveStroke(live.stroke, p.clientX - live.left, p.clientY - live.top, p.timeStamp - live.at)) drawPiece(ctx, live.stroke, live.stroke.pts.length - 1)
        live.at = p.timeStamp
      }
    }
    // the finished stroke, on a canvas just big enough, so it can fade on its own
    const leave = (stroke) => {
      const pad = stroke.size
      const xs = stroke.pts.map((p) => p.x)
      const ys = stroke.pts.map((p) => p.y)
      const [x, y] = [Math.min(...xs) - pad, Math.min(...ys) - pad]
      const [w, h] = [Math.max(...xs) + pad - x, Math.max(...ys) + pad - y]
      const dry = document.createElement('canvas')
      dry.width = Math.ceil(w * scale)
      dry.height = Math.ceil(h * scale)
      // placed from the middle of the sheet, so it stays by the gaiwan when the window changes size
      Object.assign(dry.style, { position: 'absolute', width: `${w}px`, height: `${h}px`, maxWidth: 'none', left: `calc(50% + ${x - el.clientWidth / 2}px)`, top: `calc(50% + ${y - el.clientHeight / 2}px)` })
      const c = dry.getContext('2d')
      c.setTransform(scale, 0, 0, scale, -x * scale, -y * scale)
      ready(c)
      for (let i = 1; i < stroke.pts.length; i++) drawPiece(c, stroke, i)
      box.append(dry)
      dry.animate([{ opacity: 1 }, { opacity: 0 }], { delay: STAYS_MS, duration: FADES_MS, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => dry.remove()
    }
    const up = (e) => {
      if (e.pointerId !== live?.id) return
      const { stroke, drawn } = live
      live = null
      if (!drawn) return
      endStroke(stroke)
      leave(stroke)
      ctx.clearRect(0, 0, el.clientWidth, el.clientHeight)
    }
    const resized = new ResizeObserver(size)
    resized.observe(el)
    paper.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      resized.disconnect()
      paper.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [sheet])
  return (
    <div ref={layer} className="drawing pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" data-testid="drawing">
      <canvas ref={wet} className="absolute inset-0 size-full" />
    </div>
  )
}
