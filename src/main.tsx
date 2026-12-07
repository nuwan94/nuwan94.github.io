import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './styles/gta.css'
import App from './App.tsx'
import { boot } from './lib/boot'
import { trackClicks } from './lib/track'
import './lib/a11y'

// Belt and braces for browsers that ignore -webkit-user-drag.
document.addEventListener('dragstart', (e) => {
  if ((e.target as HTMLElement).closest?.('img, video, svg, a')) e.preventDefault();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

trackClicks()
void boot()
