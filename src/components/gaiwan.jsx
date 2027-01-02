// The gaiwan (DESIGN.md, Z1): tapered sumi brush strokes, closed lid inside a flared rim,
// bowl deeper on the left, two cuts where the brush lifted. Paints itself stroke by stroke.
// It's alive: leaves and its size follow the setup, Pour drops water in from above, and at 0
// it tips and the wet leaves slide to the side and back (src/lib/leaves.js).
// The brush strokes are drawings of their own, so only the light, unfiltered part redraws
// on every frame.
import { useEffect, useRef, useState } from 'react'
import { brushOutline, smoothPath } from '@/lib/brush'
import { TEAS } from '@/data/teas'
import { BOWL, float, newHeap, pile, tumble } from '@/lib/leaves'
import { approach, clamp, steepProgress, stillMotion, tipAngle, wareLook, wareSize, flightEndsAt, LEAF_SIZE, POUR_IN_MS, POUR_OFF_MS } from '@/lib/motion'

// [centre line, max width], in painting order
const BODY = [
  [BOWL, 9, 0],
  ['M66 126 C 76 130, 94 130, 104 125', 4.5, 3], // foot, painted last
].map(([d, w, i]) => [brushOutline(d, w), i])
const LID = [
  ['M34 58 C 48 38, 104 32, 128 54', 7, 1],
  ['M74 38 C 74 30, 86 29, 86 37', 6, 2], // knob
].map(([d, w, i]) => [brushOutline(d, w), i])
// cuts: thin slanted gaps of paper, [x, y, angle, width]
const LID_CUT = [118, 44, 30, 3]
const BODY_CUT = [130, 86, 20, 3]

function Brushed({ id, strokes, cut: [x, y, a, w], paint }) {
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-20" y="-20" width="200" height="180">
        <rect x="-20" y="-20" width="200" height="180" fill="#fff" />
        <rect x={x - w / 2} y={y - 22} width={w} height={44} fill="#000" transform={`rotate(${a} ${x} ${y})`} />
      </mask>
      <g mask={`url(#${id})`} filter="url(#dry-brush)" fill="var(--ink)">
        {strokes.map(([d, i]) => (
          <path key={i} d={d} className={paint ? 'paint' : undefined} style={{ animationDelay: `${0.2 + i * 0.55}s` }} />
        ))}
      </g>
    </>
  )
}

const LEAVES = Array.from({ length: 15 }, (_, i) => i)
const STEAM = [0, 1, 2]

// stage: 'empty', 'setup', 'steep' or 'rest'. tea: its leaves are the ones inside.
// pouredAt, pickedAt: the last tap on Pour and on a tea, or null after a reload.
// tippedAt: when it started pouring off, or null.
export function Gaiwan({ paint, stage, tea, setup, steep, pouredAt, pickedAt, tippedAt }) {
  const [shown, setShown] = useState(tea ?? TEAS[0]) // keeps its leaves while they fade out
  if (tea && tea !== shown) setShown(tea)
  const latest = useRef(null)
  const body = useRef(null)
  const inner = useRef(null)
  const heap = useRef(null)
  const water = useRef(null)
  const stream = useRef(null)
  const leaves = useRef([])
  const steam = useRef([])
  const now = useRef({ level: 0, leaves: 0, steam: 0, dark: 0 }) // what's drawn, always moving toward the look
  useEffect(() => {
    latest.current = { stage, setup, steep, pouredAt, pickedAt, tippedAt }
  })
  useEffect(() => {
    const still = stillMotion()
    let id
    let last = performance.now()
    const frame = (ms) => {
      const dt = Math.min(0.05, (ms - last) / 1000)
      last = ms
      const { stage, setup, steep, pouredAt, pickedAt, tippedAt } = latest.current
      const clock = Date.now()
      const since = pouredAt === null || still ? Infinity : clock - pouredAt
      const look = wareLook(stage, setup, steepProgress(steep, clock), since, pickedAt === null || still ? Infinity : clock - pickedAt)
      const n = now.current
      const arriving = stage === 'setup' && pickedAt !== null && !still && clock - pickedAt < flightEndsAt(setup.grams)
      n.level = approach(n.level, look.level, stage === 'rest' ? 2 : 5, dt)
      n.leaves = arriving ? look.leaves : approach(n.leaves, look.leaves, stage === 'empty' ? 5 : 20, dt)
      n.steam = approach(n.steam, look.steam, 2.5, dt)
      n.dark = approach(n.dark, look.dark, 5, dt)
      const T = still ? 0 : ms / 1000

      const y = 120 - n.level * 56
      let d = `M-40 170 V${y}`
      for (let i = 0; i <= 24; i++) d += ` L${i * 10 - 40} ${(y + Math.sin(i * 0.75 + T * 2.6) * 1.3 + Math.sin(i * 0.4 - T * 1.7)).toFixed(1)}`
      water.current.setAttribute('d', d + ' V170 Z')
      water.current.setAttribute('opacity', n.level > 0.02 ? (0.26 + n.dark * 0.42).toFixed(2) : '0')

      const tilt = tippedAt === null ? 0 : tipAngle(clock - tippedAt)
      body.current.style.rotate = tilt ? `${tilt.toFixed(2)}deg` : ''
      inner.current.setAttribute('transform', `rotate(${(-tilt).toFixed(2)} 84 84)`) // the tea stays level

      // the leaves: lying in the dry bowl, drifting in the water, tumbling as it tips
      if (stage !== 'empty') {
        const count = setup.grams
        if (!heap.current || arriving) heap.current = pile(count)
        else if (stage === 'steep' && n.level > 0.04) float(heap.current, still ? 1 : dt, { count, level: n.level, time: T })
        else tumble(heap.current, still && stage === 'setup' ? 5 : dt, { count, tilt, water: clamp(n.level * 1.6) })
      }
      const lying = heap.current?.leaves ?? []
      leaves.current.forEach((el, i) => {
        // a leaf flying in from the list is there or not: it never fades (tea-flight.jsx hands it over)
        el.setAttribute('opacity', arriving ? (i < look.leaves ? '1' : '0') : clamp(n.leaves - i + 0.02).toFixed(2))
        const p = lying[i]
        if (p) el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.turn.toFixed(0)}) scale(${(0.8 + n.dark * 0.4).toFixed(2)})`)
      })

      steam.current.forEach((el, i) => {
        const o = n.steam * (0.2 + 0.08 * Math.sin(T * 1.1 + i * 2))
        el.setAttribute('opacity', o.toFixed(2))
        if (o < 0.01) return
        const pts = Array.from({ length: 10 }, (_, j) => {
          const u = j / 9
          return [60 + i * 21 + Math.sin(u * 5 - T * 1.5 + i * 1.9) * (2 + u * 9), 26 - u * (30 + n.steam * 40) - (i % 2) * 6]
        })
        el.setAttribute('d', brushOutline(smoothPath(pts), 2 + n.steam * 3.4, 20))
      })

      // the water: one stroke that falls from above the screen, then its tail follows it down
      const p = since / POUR_IN_MS
      const ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t))
      const top = -900
      const from = top + (104 - top) * ease((p - 0.6) / 0.34)
      const to = top + (104 - top) * ease((p - 0.14) / 0.34)
      stream.current.setAttribute(
        'd',
        stage === 'steep' && p < 1 && to - from > 3
          ? brushOutline(`M86 ${from} C 82 ${from + (to - from) * 0.35}, 88 ${from + (to - from) * 0.7}, 83 ${to}`, 9, 30)
          : 'M0 0',
      )
      // stop as soon as nothing moves
      const near = ['level', 'leaves', 'steam', 'dark'].every((k) => Math.abs(n[k] - look[k]) < 0.006)
      const lies = stage === 'empty' || heap.current.asleep
      const tipping = tippedAt !== null && clock - tippedAt < POUR_OFF_MS + 100
      const steaming = look.steam > 0 && !still
      if (stage === 'steep' ? !still || !near || clock < steep.endsAt : !near || !lies || arriving || tipping || steaming) id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [stage, setup, pouredAt, pickedAt, tippedAt])

  return (
    <div ref={body} className="gaiwan relative" style={{ scale: stage === 'setup' ? wareSize(setup.ml) : 1 }} aria-hidden="true">
      <svg viewBox="0 0 160 140" className="block w-full overflow-visible">
        <defs>
          <clipPath id="gaiwan-inside">
            <path d={`${BOWL} Z`} />
          </clipPath>
        </defs>
        <g fill="var(--ink)">
          {STEAM.map((i) => (
            <path key={i} ref={(el) => (steam.current[i] = el)} opacity="0" />
          ))}
        </g>
        <path ref={stream} fill="var(--pour, var(--ink))" />
        <g clipPath="url(#gaiwan-inside)">
          <g ref={inner}>
            <path ref={water} fill="var(--stain)" opacity="0" data-testid="water" />
          </g>
          <g fill="var(--ink)">
            {LEAVES.map((i) => (
              <g key={i} ref={(el) => (leaves.current[i] = el)} data-leaf opacity="0">
                <g transform={`scale(${LEAF_SIZE / 32}) translate(-16 -16)`} stroke="var(--ink)" strokeWidth="0">
                  {shown.leaf}
                </g>
              </g>
            ))}
          </g>
        </g>
      </svg>
      <svg viewBox="0 0 160 140" className="absolute inset-0 block w-full overflow-visible">
        <Brushed id="gaiwan-cut-body" strokes={BODY} cut={BODY_CUT} paint={paint} />
      </svg>
      <svg viewBox="0 0 160 140" className="lid absolute inset-0 block w-full overflow-visible">
        <Brushed id="gaiwan-cut-lid" strokes={LID} cut={LID_CUT} paint={paint} />
      </svg>
    </div>
  )
}
