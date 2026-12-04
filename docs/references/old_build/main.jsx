import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app.jsx'
import { AllActivities } from './components/little_man.jsx'
import { InkFilters } from './components/teaware.jsx'

// ?man=all shows every little-man activity at once (for checking the drawings)
const showAll = new URLSearchParams(location.search).get('man') === 'all'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {showAll ? (
      <div style={{ height: '100%', overflow: 'auto', background: '#1D4A60' }}>
        <InkFilters />
        <AllActivities />
      </div>
    ) : (
      <App />
    )}
  </StrictMode>,
)
