import { useLocation, useNavigate } from 'react-router-dom'

/** زر رجوع: يرجع خطوة بالتاريخ (فيشتغل مع زر الرجوع تبع الموبايل)، ولو فتح الصفحة مباشرة يروح للقائمة */
export function BackBar({ to = '/ai', label = 'رجوع' }: { to?: string; label?: string }) {
  const nav = useNavigate()
  const loc = useLocation()
  return (
    <button
      type="button"
      className="btn btn-ghost mb-3 px-3 py-1 text-[0.9rem]"
      onClick={() => (loc.key !== 'default' ? nav(-1) : nav(to, { replace: true }))}
    >
      → {label}
    </button>
  )
}
