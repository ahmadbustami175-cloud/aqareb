import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  {
    to: '/',
    label: 'خزانتي',
    end: true,
    icon: <><circle cx="12" cy="12" r="6.5" /><path d="M12 8.5V12l2.5 1.5M9.5 3h5M9.5 21h5" /></>,
  },
  {
    to: '/wishlist',
    label: 'الأمنيات',
    end: false,
    icon: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  },
]

export function Layout() {
  return (
    <>
      <main className="mx-auto max-w-[980px] px-[18px] pb-[130px] pt-7">
        <Outlet />
      </main>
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
              `flex flex-1 flex-col items-center gap-0.5 px-1 pb-2 pt-[9px] text-[0.78rem] ${isActive ? 'font-semibold text-gold' : 'text-muted'}`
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
