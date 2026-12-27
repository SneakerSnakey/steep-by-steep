// How the tea leaves lie, float and tumble inside the gaiwan. Pure, so it can be tested.
// Units are the gaiwan drawing's own (160 wide, 140 tall). Dry or drained leaves obey gravity:
// they fall, slide down the bowl and lean on each other, then lie perfectly still.
import { samplePath } from './brush'

export const BOWL = 'M14 58 C 26 62, 34 74, 40 90 C 48 110, 66 120, 84 120 C 108 120, 124 102, 132 80 C 136 70, 142 62, 150 58'
const R = 3 // a leaf's reach
const WALL = R + 3.6 // from the middle of the bowl's brush stroke
const GRAVITY = 520
const STEP = 1 / 120
const WALL_GRIP = 0.12
const LEAF_GRIP = 0.1
const FASTEST = 170

let bowl // pieces of the bowl's inside: [x, y, along x, along y, length]
const pieces = () => {
  if (bowl) return bowl
  const p = samplePath(BOWL, 44)
  bowl = p.slice(1).map(([x, y], i) => {
    const [x0, y0] = p[i]
    const l = Math.hypot(x - x0, y - y0) || 1
    return [x0, y0, (x - x0) / l, (y - y0) / l, l]
  })
  return bowl
}

// the bowl's nearest point: how far inside it a spot is (minus outside), and the bowl's direction there
export function inside(x, y) {
  let best = null
  for (const [x0, y0, tx, ty, l] of pieces()) {
    const along = Math.max(0, Math.min(l, (x - x0) * tx + (y - y0) * ty))
    const dx = x - x0 - tx * along
    const dy = y - y0 - ty * along
    const d = dx * dx + dy * dy
    if (!best || d < best.d) best = { d, tx, ty, side: dx * ty - dy * tx }
  }
  return { gap: Math.sqrt(best.d) * (best.side < 0 ? -1 : 1), tx: best.tx, ty: best.ty }
}

const lean = (i) => ((i * 47) % 50) - 25 // no two leaves lie at quite the same angle
const drop = (i) => ({ x: 84 + (((i * 37) % 23) - 11) * 1.3, y: 44 - (i % 5) * 5, vx: 0, vy: 0, turn: lean(i) * 3 })

export const newHeap = () => ({ leaves: [], quiet: 0, asleep: true, left: 0, tilt: 0 })

// one moment of gravity. tilt: the gaiwan's own, in degrees. water: 0 dry .. 1 full, slows them down
function step(heap, tilt, water) {
  const a = (tilt * Math.PI) / 180
  const gx = Math.sin(a) * GRAVITY * (1 - 0.75 * water)
  const gy = Math.cos(a) * GRAVITY * (1 - 0.75 * water)
  const keep = Math.exp(-STEP * (0.9 + 5 * water))
  const { leaves } = heap
  for (const p of leaves) {
    p.vx = (p.vx + gx * STEP) * keep
    p.vy = (p.vy + gy * STEP) * keep
    p.x0 = p.x
    p.y0 = p.y
    p.x += p.vx * STEP
    p.y += p.vy * STEP
    p.on = null
  }
  for (let round = 0; round < 4; round++) {
    for (let i = 0; i < leaves.length; i++) {
      for (let j = i + 1; j < leaves.length; j++) {
        const [p, q] = [leaves[i], leaves[j]]
        const dx = q.x - p.x || 0.01
        const dy = q.y - p.y
        const d = Math.hypot(dx, dy)
        const over = 2 * R - d
        if (over <= 0) continue
        const [nx, ny] = [dx / d, dy / d]
        const slip = (q.x - q.x0 - p.x + p.x0) * -ny + (q.y - q.y0 - p.y + p.y0) * nx
        const grip = Math.max(-over * LEAF_GRIP, Math.min(over * LEAF_GRIP, slip)) / 2
        p.x -= (nx * over) / 2 - -ny * grip
        p.y -= (ny * over) / 2 - nx * grip
        q.x += (nx * over) / 2 - -ny * grip
        q.y += (ny * over) / 2 - nx * grip
      }
    }
    for (const p of leaves) {
      const { gap, tx, ty } = inside(p.x, p.y)
      const over = WALL - gap
      if (over <= 0) continue
      const slip = (p.x - p.x0) * tx + (p.y - p.y0) * ty
      const grip = Math.max(-over * WALL_GRIP, Math.min(over * WALL_GRIP, slip))
      p.x += ty * over - tx * grip
      p.y += -tx * over - ty * grip
      p.on = (Math.atan2(ty, tx) * 180) / Math.PI
    }
  }
  leaves.forEach((p, i) => {
    p.vx = (p.x - p.x0) / STEP
    p.vy = (p.y - p.y0) / STEP
    let v = Math.hypot(p.vx, p.vy)
    if (v > FASTEST) {
      // leaves pushed apart never shoot off
      p.vx *= FASTEST / v
      p.vy *= FASTEST / v
      v = FASTEST
    }
    // tumbles while it slides, then lies along the bowl
    if (v > 14) p.turn += p.vx * STEP * 6
    const flat = (p.on ?? 0) + lean(i)
    p.turn += (((((flat - p.turn) % 180) + 270) % 180) - 90) * Math.min(1, STEP * (v > 14 ? 2 : 9))
  })
  // still: nobody has gone anywhere for a third of a second
  if (leaves.some((p) => p.sx === undefined || Math.hypot(p.x - p.sx, p.y - p.sy) > 0.4)) {
    heap.quiet = 0
    leaves.forEach((p) => ((p.sx = p.x), (p.sy = p.y)))
  } else heap.quiet += STEP
}

// moves the heap on by dt seconds. count: how many leaves; new ones drop in from above
export function tumble(heap, dt, { count, tilt = 0, water = 0 }) {
  if (heap.leaves.length !== count || tilt !== heap.tilt) {
    heap.asleep = false
    heap.quiet = 0
  }
  heap.tilt = tilt
  heap.leaves.length = Math.min(heap.leaves.length, count)
  while (heap.leaves.length < count) heap.leaves.push(drop(heap.leaves.length))
  if (heap.asleep) return heap
  heap.left += dt
  while (heap.left >= STEP) {
    heap.left -= STEP
    step(heap, tilt, water)
  }
  if (heap.quiet > 0.35 && water < 0.02) {
    heap.asleep = true
    heap.leaves.forEach((p) => (p.vx = p.vy = 0))
  }
  return heap
}

// leaves that already lie on the bottom of the bowl
const piles = new Map()
export function pile(count) {
  if (!piles.has(count)) {
    const heap = newHeap()
    for (let i = 0; i < 60 * 5 && !(i > 0 && heap.asleep); i++) tumble(heap, 1 / 60, { count })
    piles.set(count, heap.leaves.map(({ x, y, turn }) => ({ x, y, turn })))
  }
  return { ...newHeap(), leaves: piles.get(count).map((p) => ({ ...p, vx: 0, vy: 0 })) }
}

// where leaf i drifts in the water. level: the water's height, time: seconds
export function drift(i, level, time) {
  const a = i * 2.4 + time * (0.3 + (i % 3) * 0.08)
  return {
    x: 84 + Math.cos(a) * (17 + level * 12) * (0.5 + (i % 4) / 5),
    y: 109 - level * 12 + Math.sin(a * 1.3) * level * 11 - (i % 3) * 3,
    turn: ((i * 47) % 180) - 90 + Math.sin(a) * 30,
  }
}

// the water lifts the leaves and carries them: they swim to their drifting places, never jump
export function float(heap, dt, { count, level, time }) {
  tumble(heap, 0, { count })
  heap.asleep = false
  heap.quiet = 0
  const pull = 1 - Math.exp(-dt * 2.2)
  heap.leaves.forEach((p, i) => {
    const to = drift(i, level, time)
    const [dx, dy] = [(to.x - p.x) * pull, (to.y - p.y) * pull]
    p.x += dx
    p.y += dy
    p.turn += (to.turn - p.turn) * pull
    p.vx = dt ? dx / dt : 0
    p.vy = dt ? dy / dt : 0
  })
  return heap
}
