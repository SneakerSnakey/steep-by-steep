// Your own brush on the paper: drag anywhere that isn't a button, a slider or the tea banner and
// it leaves a stroke. A short tap leaves nothing but a ring of ink (onTap). The strokes lie on
// the sheet, under every word, until wipedAt changes.
import { useEffect, useRef } from 'react'
import { drawPiece, endStroke, moveStroke, newStroke } from '@/lib/ink-stroke'

const NOT_PAPER = 'button, a, .tea-cloth, [data-slot="slider"]'
const TAP = 7 // a finger that moved less than this only tapped

export function Drawing({ sheet, wipedAt, onDrawn, onTap }) {
  const canvas = useRef(null)
  const strokes = useRef([])
  const calls = useRef(null)
  useEffect(() => {
    calls.current = { onDrawn, onTap }
  })
  useEffect(() => {
    const el = canvas.current
    const paper = sheet.current
    const ctx = el.getContext('2d')
    let live = null // the stroke under the finger
    // strokes are kept from the middle of the sheet, so they stay together when it changes size
    const middle = () => {
      const box = el.getBoundingClientRect()
      return [box.left + box.width / 2, box.top + box.height / 2]
    }
    const size = () => {
      const scale = Math.min(2, devicePixelRatio || 1)
      el.width = Math.round(el.clientWidth * scale)
      el.height = Math.round(el.clientHeight * scale)
      ctx.setTransform(scale, 0, 0, scale, el.width / 2, el.height / 2)
      ctx.strokeStyle = getComputedStyle(el).color
      ctx.lineCap = 'round'
      for (const s of strokes.current) for (let i = 1; i < s.pts.length; i++) drawPiece(ctx, s, i)
    }
    const down = (e) => {
      if (live || !e.isPrimary || e.button !== 0 || e.target.closest(NOT_PAPER)) return
      const [cx, cy] = middle()
      const unit = parseFloat(getComputedStyle(el).fontSize) // the brush grows with the screen
      live = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy, at: e.timeStamp, drawn: false, stroke: newStroke(e.clientX - cx, e.clientY - cy, unit) }
    }
    const move = (e) => {
      if (e.pointerId !== live?.id) return
      if (!live.drawn && Math.hypot(e.clientX - live.x, e.clientY - live.y) < TAP) return
      if (!live.drawn) {
        live.drawn = true
        strokes.current.push(live.stroke)
      }
      const steps = e.getCoalescedEvents?.() ?? []
      for (const p of steps.length ? steps : [e]) {
        if (moveStroke(live.stroke, p.clientX - live.cx, p.clientY - live.cy, p.timeStamp - live.at)) drawPiece(ctx, live.stroke, live.stroke.pts.length - 1)
        live.at = p.timeStamp
      }
    }
    const up = (e) => {
      if (e.pointerId !== live?.id) return
      const { stroke, drawn } = live
      live = null
      if (!drawn) {
        if (e.type === 'pointerup') calls.current.onTap(e.clientX, e.clientY)
        return
      }
      const n = stroke.pts.length
      endStroke(stroke)
      for (let i = n; i < stroke.pts.length; i++) drawPiece(ctx, stroke, i)
      calls.current.onDrawn()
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
  // wiped: the ink fades into the paper, then the sheet is clean
  useEffect(() => {
    if (!wipedAt) return
    const el = canvas.current
    strokes.current = []
    const fade = el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 600, easing: 'ease' })
    const clean = () => el.getContext('2d').clearRect(-el.width, -el.height, el.width * 2, el.height * 2)
    fade.onfinish = () => {
      clean()
      // a stroke begun while the old ones faded stays
      const ctx = el.getContext('2d')
      for (const s of strokes.current) for (let i = 1; i < s.pts.length; i++) drawPiece(ctx, s, i)
    }
    return () => {
      fade.cancel()
      clean()
    }
  }, [wipedAt])
  return <canvas ref={canvas} className="drawing pointer-events-none absolute inset-0 size-full" aria-hidden="true" data-testid="drawing" />
}
