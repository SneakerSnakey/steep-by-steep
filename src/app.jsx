import { Ink } from '@/looks/ink'
import { useTea } from './use-tea'

// The app has one look, calligraphy. The water and night styles are still in src/looks/modern.jsx,
// but nothing opens them.
export default function App() {
  return <Ink app={useTea()} />
}
