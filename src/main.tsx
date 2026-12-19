import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { StoreProvider } from './store.tsx'

// نسخة المعاينة على الرابط تستعمل تنقلاً داخلياً (MemoryRouter)؛ النسخة العادية تستعمل HashRouter
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : HashRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <Router>
        <App />
      </Router>
    </StoreProvider>
  </StrictMode>,
)
