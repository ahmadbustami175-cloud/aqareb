import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'aqareb-theme'
const META: Record<Theme, string> = { light: '#ffffff', dark: '#0c0c0d' }

/** الأبيض هو الأساسي دايماً (حتى لو الموبايل غامق)؛ بس إذا المستخدم اختار الغامق قبل هيك بنرجّعه */
const read = (): Theme => {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

/** بيطبّق الوضع على الصفحة (data-theme على <html>) وبيغيّر لون شريط المتصفح */
function apply(t: Theme) {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[t])
}

type ThemeState = { theme: Theme; setTheme: (t: Theme) => void; toggle: () => void }
const ThemeContext = createContext<ThemeState | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(read)
  const setTheme = useCallback((t: Theme) => {
    apply(t)
    setThemeState(t)
    try {
      localStorage.setItem(KEY, t)
    } catch {
      /* التخزين مش متاح: بيشتغل للجلسة الحالية بس */
    }
  }, [])
  const value = useMemo<ThemeState>(() => ({ theme, setTheme, toggle: () => setTheme(theme === 'dark' ? 'light' : 'dark') }), [theme, setTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useTheme(): ThemeState {
  const v = useContext(ThemeContext)
  if (!v) throw new Error('useTheme must be used inside ThemeProvider')
  return v
}
