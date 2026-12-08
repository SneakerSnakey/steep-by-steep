import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app.jsx'

const root = document.getElementById('root')
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// show the app once its brush fonts are in, so words don't jump from a stand-in font;
// a slow connection gets the app after 2.5 s anyway
const ff = document.fonts
const fonts = ff
  ? Promise.all([
      ff.load('40px Words', 'ag'),
      ff.load('40px "Nanum Brush Script"', '0123456789'),
      ff.load('40px "Tea Glyphs"', '小心'),
    ]).catch(() => {})
  : Promise.resolve()
const ready = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')))
Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(ready)
