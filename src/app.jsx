import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Ink } from '@/looks/ink'
import { Modern } from '@/looks/modern'
import { stillMotion } from '@/lib/motion'
import { loadLook, saveLook } from '@/lib/storage'
import { useTea } from './use-tea'

const BAR = { ink: '#C9B79A', water: '#DBE6DF', night: '#0C1110' } // the phone browser's own bar

export default function App() {
  const app = useTea()
  const [look, setLook] = useState(loadLook)
  useEffect(() => {
    document.documentElement.dataset.look = look
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[look])
    saveLook(look)
  }, [look])
  // the new style opens as a growing circle from the spot you tapped
  const change = (next, spot) => {
    if (next === look) return
    const go = () => flushSync(() => setLook(next))
    if (!document.startViewTransition || stillMotion()) return go()
    const root = document.documentElement.style
    root.setProperty('--spot-x', `${spot.x}px`)
    root.setProperty('--spot-y', `${spot.y}px`)
    document.startViewTransition(go)
  }
  const Look = look === 'ink' ? Ink : Modern
  return <Look app={app} look={look} onLook={change} />
}
