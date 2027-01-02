// The timer's digits, painted by the brush: each new digit draws itself stroke by stroke while the
// old one dries away. A digit's picture holds the ink in its red channel and, in the green one,
// when the brush gets there (made by looks/tools/brush.py).
import { useEffect, useRef, useState } from 'react'
import { clamp, stillMotion } from '@/lib/motion'

const FILES = import.meta.glob('../assets/digits/*.webp', { eager: true, query: '?url', import: 'default' })
const [W, H] = [240, 347]
const LAST = 232 // when the slowest digit's last drop of ink lands
const SOFT = 20 // how soft the wet end of the stroke is
const PAINT_MS = 620
const DRY_MS = 320

let pictures
const loadDigits = () =>
  (pictures ??= Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const img = new Image()
      img.src = FILES[`../assets/digits/${i}.webp`]
      await img.decode()
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const x = c.getContext('2d', { willReadFrequently: true })
      x.drawImage(img, 0, 0)
      const { data } = x.getImageData(0, 0, W, H)
      const ink = new Uint8Array(W * H)
      const when = new Uint8Array(W * H)
      let [l, r] = [W, 0]
      for (let p = 0; p < ink.length; p++) {
        ink[p] = data[p * 4]
        when[p] = data[p * 4 + 1]
        if (ink[p] > 60) {
          l = Math.min(l, p % W)
          r = Math.max(r, p % W)
        }
      }
      return { ink, when, shift: Math.round((W - l - r) / 2) } // shift: centres it in its place
    }),
  ).catch(() => null))

function Digit({ value, art }) {
  const canvas = useRef(null)
  const old = useRef(null)
  useEffect(() => {
    const x = canvas.current.getContext('2d')
    const out = x.createImageData(W, H)
    for (let j = 0; j < out.data.length; j += 4) out.data.set([27, 23, 20, 0], j)
    const from = old.current === null ? null : art[old.current]
    const to = art[value]
    const startedAt = performance.now()
    let id
    const draw = (ms) => {
      const t = ms - startedAt
      const still = stillMotion()
      const p = still ? 1 : clamp(t / PAINT_MS)
      const wet = from && !still ? 1 - clamp(t / DRY_MS) : 0
      const reach = Float32Array.from({ length: 256 }, (_, k) => clamp((p * (LAST + SOFT + 4) - k) / SOFT))
      for (let y = 0, i = 0; y < H; y++)
        for (let c = 0; c < W; c++, i++) {
          const a = c - to.shift
          const b = from ? c - from.shift : -1
          const fresh = a >= 0 && a < W ? to.ink[i - to.shift] * reach[to.when[i - to.shift]] : 0
          const dry = wet && b >= 0 && b < W ? from.ink[i - from.shift] * wet * 0.8 : 0
          out.data[i * 4 + 3] = Math.max(fresh, dry)
        }
      x.putImageData(out, 0, 0)
      if (p < 1) id = requestAnimationFrame(draw)
    }
    id = requestAnimationFrame(draw)
    old.current = value
    return () => cancelAnimationFrame(id)
  }, [value, art])
  return <canvas ref={canvas} width={W} height={H} className="painted-digit" />
}

export function PaintedTimer({ left, running }) {
  const [art, setArt] = useState(null)
  const last = useRef(left) // keeps the last number while it fades out
  if (running) last.current = left
  useEffect(() => {
    loadDigits().then(setArt)
  }, [])
  const digits = [...String(last.current)]
  return (
    <div className="painted-timer" data-long={digits.length > 2}>
      <span className={art ? 'sr-only' : 't-timer'} data-testid="timer">
        {last.current}
      </span>
      {/* keyed from the right, so the ones stay the ones when the tens disappear */}
      {art && digits.map((d, i) => <Digit key={digits.length - i} value={Number(d)} art={art} />)}
    </div>
  )
}
