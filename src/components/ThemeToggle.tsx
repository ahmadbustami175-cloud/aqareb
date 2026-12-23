import { useTheme } from '../theme'

/** هلال (بالفاتح) وشمس (بالغامق): خطوط ذهبية رفيعة مرسومة خصيصاً للتطبيق، الشمس بثمانية أشعة مثل النجمة */
export function Crescent({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19.5 14.6A8.2 8.2 0 0 1 9.4 4.5a8.2 8.2 0 1 0 10.1 10.1z" />
    </svg>
  )
}

export function Sun({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.8" />
      <path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" />
    </svg>
  )
}

/** زر التبديل بين الفاتح والغامق (مساحة الكبس 44×44) */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  const label = dark ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الغامق'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-transparent p-0 ${className}`}
    >
      {dark ? <Sun /> : <Crescent />}
    </button>
  )
}

/** اختيار المظهر بصفحة «ملفي»: زرين بالنص */
export function ThemePicker() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="mt-3 flex flex-wrap gap-2.5" role="radiogroup" aria-label="المظهر">
      {([['light', 'فاتح', <Crescent key="c" size={20} />], ['dark', 'غامق', <Sun key="s" size={20} />]] as const).map(([k, n, icon]) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={theme === k}
          className={`btn btn-ghost inline-flex min-h-11 items-center gap-2 px-4 ${theme === k ? 'btn-on' : ''}`}
          onClick={() => setTheme(k)}
        >
          {icon}
          {n}
        </button>
      ))}
    </div>
  )
}
