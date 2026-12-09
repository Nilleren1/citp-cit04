import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
    {/*TODO: AuthProvider inserted here from lecture 06 */}
      <App />
    </BrowserRouter>
  </StrictMode>,
)
