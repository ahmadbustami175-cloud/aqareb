import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { AuthProvider } from './auth.tsx'
import { ThemeProvider } from './theme.tsx'

// نسخة المعاينة على الرابط تستعمل تنقلاً داخلياً (MemoryRouter)؛ النسخة العادية تستعمل HashRouter
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : HashRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <App />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)

// تسجيل عامل الخدمة (النسخة المنشورة فقط) ليفتح هيكل التطبيق بدون إنترنت
if (import.meta.env.PROD && !import.meta.env.VITE_PREVIEW && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
