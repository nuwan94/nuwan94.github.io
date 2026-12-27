import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/fonts.css'
import './index.css'
import './styles/gta.css'
import App from './App.tsx'
import { boot } from './lib/boot'
import { cheats } from './lib/cheats'
import { preloadArticles } from './pages/loadArticles'
import { trackClicks } from './lib/track'
import './lib/a11y'

// Belt and braces for browsers that ignore -webkit-user-drag.
document.addEventListener('dragstart', (e) => {
  if ((e.target as HTMLElement).closest?.('img, video, svg, a')) e.preventDefault();
});

cheats.restore()
if (window.location.pathname.startsWith('/articles')) await preloadArticles().catch(() => {})

// The page's own HTML is already on screen, so its entry animation would only
// make it blink. Later screens animate as usual.
const rootClass = document.documentElement.classList
if (rootClass.contains('no-boot')) {
  rootClass.add('first-paint')
  setTimeout(() => rootClass.remove('first-paint'), 1000)
}

const root = document.getElementById('root')!
root.removeAttribute('data-static')
createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

trackClicks()
void boot()
