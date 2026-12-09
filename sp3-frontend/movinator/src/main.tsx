import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
// Bootstrap first, so the site's own styles in index.css and the components win over it.
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.tsx'

// Bootstrap turns dark by an attribute, not by the system setting as index.css does,
// so the attribute follows the system setting here, also when it changes.
const darkMode = window.matchMedia('(prefers-color-scheme: dark)')
function setBootstrapTheme() {
  document.documentElement.dataset.bsTheme = darkMode.matches ? 'dark' : 'light'
}
setBootstrapTheme()
darkMode.addEventListener('change', setBootstrapTheme)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
    {/*TODO: AuthProvider inserted here from lecture 06 */}
      <App />
    </BrowserRouter>
  </StrictMode>,
)
