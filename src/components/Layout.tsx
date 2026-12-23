import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../authContext'
import { useStore } from '../storeContext'
import { ThemeToggle } from './ThemeToggle'
import { ImportPrompt } from './ImportPrompt'
import { PublicSync } from './PublicSync'

const tabs = [
  {
    to: '/',
    label: 'خزانتي',
    end: true,
    icon: <><circle cx="12" cy="12" r="6.5" /><path d="M12 8.5V12l2.5 1.5M9.5 3h5M9.5 21h5" /></>,
  },
  {
    to: '/ai',
    label: 'اسأل عقارب',
    end: false,
    icon: <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />,
  },
  {
    to: '/explore',
    label: 'استكشف',
    end: false,
    icon: <><circle cx="12" cy="12" r="8.5" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  },
  {
    to: '/wishlist',
    label: 'الأمنيات',
    end: false,
    icon: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  },
  {
    to: '/profile',
    label: 'ملفي',
    end: false,
    icon: <><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c0-3.9 3.4-7 7.5-7s7.5 3.1 7.5 7" /></>,
  },
]

export function Layout() {
  const { user, signOut, exitGuest } = useAuth()
  const { syncError, clearSyncError, guest } = useStore()
  const name = user?.displayName || user?.email || ''

  return (
    <>
      {guest && (
        <div className="sticky top-0 z-[6] flex flex-wrap items-center justify-between gap-2 border-b border-gold bg-surface px-[18px] py-2 text-[0.85rem]">
          <span>أنت بوضع التجربة، بياناتك محفوظة على هذا الجهاز فقط</span>
          <button className="btn shrink-0 px-3 py-1 text-[0.85rem]" onClick={exitGuest}>سجّل دخول للحفظ</button>
        </div>
      )}
      <main className="mx-auto max-w-[980px] px-[18px] pb-[130px] pt-4">
        {!guest && <div className="mb-3 flex items-center justify-between gap-3 text-[0.85rem] text-muted">
          <span className="flex min-w-0 items-center gap-2">
            {user?.photoURL && <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-7 shrink-0 rounded-full border border-line" />}
            <span className="truncate">{name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <ThemeToggle className="-my-2" />
            <button className="btn btn-ghost px-3 py-1 text-[0.85rem]" onClick={() => void signOut()}>
              تسجيل الخروج
            </button>
          </span>
        </div>}
        {guest && (
          <div className="relative h-0">
            <ThemeToggle className="absolute left-0 top-[-6px] z-[3]" />
          </div>
        )}
        {syncError && (
          <div role="alert" className="mb-4 flex items-start justify-between gap-3 rounded border border-warn px-3.5 py-2.5 text-[0.9rem] text-warn">
            <span>{syncError}</span>
            <button className="shrink-0 underline" onClick={clearSyncError}>إخفاء</button>
          </div>
        )}
        <Outlet />
      </main>
      {!guest && <ImportPrompt />}
      {!guest && <PublicSync />}
      <nav
        aria-label="التنقل"
        className="fixed inset-x-0 bottom-0 z-[5] flex border-t border-gold bg-surface"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 px-1 pb-2 pt-[9px] text-[0.78rem] ${isActive ? 'font-semibold text-gold-text' : 'text-muted'}`
            }
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {t.icon}
            </svg>
            {t.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
