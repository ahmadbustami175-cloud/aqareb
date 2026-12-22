import { useSyncExternalStore } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useAuth } from './authContext'
import { AiAdvisor } from './pages/AiAdvisor'
import { AiHome } from './pages/AiHome'
import { AiOutfit } from './pages/AiOutfit'
import { Brand } from './components/Brand'
import { Layout } from './components/Layout'
import { LoginRequired } from './components/LoginRequired'
import { GuestStoreProvider } from './guestStore'
import { firebaseReady } from './lib/firebase'
import { Collection } from './pages/Collection'
import { Collector } from './pages/Collector'
import { Explore } from './pages/Explore'
import { Profile } from './pages/Profile'
import { Login } from './pages/Login'
import { ShareCard } from './pages/ShareCard'
import { WatchDetail } from './pages/WatchDetail'
import { WatchForm } from './pages/WatchForm'
import { Value } from './pages/Value'
import { Wishlist } from './pages/Wishlist'
import { StoreProvider } from './store'
import { useStore } from './storeContext'

const subscribeOnline = (cb: () => void) => {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}
const useOnline = () => useSyncExternalStore(subscribeOnline, () => navigator.onLine)

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center px-[18px] py-10">
      <Brand />
      {children}
    </main>
  )
}

function Routing() {
  const { ready, syncError, guest } = useStore()
  const { signOut } = useAuth()
  const online = useOnline()
  if (!ready) {
    return (
      <Centered>
        <div className="panel text-center">
          {syncError ? (
            <>
              <p className="text-warn" role="alert">{syncError}</p>
              <div className="mt-3 flex justify-center gap-2.5">
                <button className="btn" onClick={() => location.reload()}>تحديث الصفحة</button>
                <button className="btn btn-ghost" onClick={() => void signOut()}>تسجيل الخروج</button>
              </div>
            </>
          ) : (
            <p className="text-muted">
              {online ? 'عم نحمّل مجموعتك...' : 'ما في إنترنت. التطبيق مفتوح، بس ساعاتك بتنحمّل لما يرجع الاتصال.'}
            </p>
          )}
        </div>
      </Centered>
    )
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Collection />} />
        <Route path="add" element={<WatchForm />} />
        <Route path="edit/:id" element={<WatchForm />} />
        <Route path="watch/:id" element={<WatchDetail />} />
        <Route path="share" element={<ShareCard />} />
        <Route path="value" element={<Value />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="ai" element={guest ? <LoginRequired /> : <AiHome />} />
        <Route path="ai/outfit" element={guest ? <LoginRequired /> : <AiOutfit />} />
        <Route path="ai/advisor" element={guest ? <LoginRequired /> : <AiAdvisor />} />
        <Route path="explore" element={guest ? <LoginRequired /> : <Explore />} />
        <Route path="u/:handle" element={guest ? <LoginRequired /> : <Collector />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Collection />} />
      </Route>
    </Routes>
  )
}

/** بوابة الدخول: إعدادات ناقصة ← تحميل ← تسجيل الدخول ← التطبيق */
export default function App() {
  const { status, user, guest } = useAuth()

  if (!firebaseReady) {
    return (
      <Centered>
        <div className="panel">
          <h2 className="text-[1.2rem]">إعدادات Firebase ناقصة</h2>
          <p className="mt-2 text-muted">
            انسخ الملف <span className="ltr inline-block">.env.example</span> إلى <span className="ltr inline-block">.env</span> واملأ القيم من إعدادات تطبيق الويب بـ Firebase، وبعدها شغّل التطبيق من جديد.
          </p>
        </div>
      </Centered>
    )
  }
  if (status === 'loading') {
    return (
      <Centered>
        <p className="text-center text-muted">لحظة...</p>
      </Centered>
    )
  }
  if (!user && guest) {
    return (
      <GuestStoreProvider>
        <Routing />
      </GuestStoreProvider>
    )
  }
  if (!user) return <Login />
  return (
    <StoreProvider key={user.uid} uid={user.uid} displayName={user.displayName ?? ''}>
      <Routing />
    </StoreProvider>
  )
}
