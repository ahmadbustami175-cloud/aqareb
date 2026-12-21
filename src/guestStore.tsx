import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { GUEST_PENDING_KEY, PROFILE_KEY } from './lib/localImport'
import { readStored, seedWatches, seedWishlist, WATCHES_KEY, WISHLIST_KEY, writeStored } from './lib/storage'
import { StoreContext, type Store } from './storeContext'
import { emptyProfile, type Profile, type Watch, type WishItem } from './types'

/**
 * وضع التجربة: نفس واجهة المخزن بس كل شي على الجهاز (localStorage بنفس مفاتيح النسخة القديمة).
 * ما في أي اتصال بـ Firebase ولا كتابة على Firestore. الصور بتنحفظ داخل بيانات الساعة على الجهاز.
 */
export function GuestStoreProvider({ children }: { children: ReactNode }) {
  const [watches, setWatches] = useState<Watch[]>(() => readStored(WATCHES_KEY, seedWatches))
  const [wishlist, setWishlist] = useState<WishItem[]>(() => readStored(WISHLIST_KEY, seedWishlist))
  const [profile, setProfile] = useState<Profile>(() => ({ ...emptyProfile(''), ...readStored<Partial<Profile>>(PROFILE_KEY, () => ({})), publicHandle: '', isPublic: false }))
  const [syncError, setSyncError] = useState('')
  const first = useRef(true)

  // نحفظ على الجهاز بعد كل تغيير (ما عدا أول تحميل)، ونعلّم إنه في بيانات ضيف لنعرض نقلها بعد تسجيل الدخول
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    writeStored(WATCHES_KEY, watches)
    writeStored(WISHLIST_KEY, wishlist)
    writeStored(PROFILE_KEY, { name: profile.name, bio: profile.bio })
    try {
      localStorage.setItem(GUEST_PENDING_KEY, '1')
    } catch {
      /* تجاهل */
    }
  }, [watches, wishlist, profile])

  const value = useMemo<Store>(
    () => ({
      uid: 'guest',
      guest: true,
      watches,
      wishlist,
      profile,
      ready: true,
      syncError,
      clearSyncError: () => setSyncError(''),
      notifyError: (msg) => setSyncError(msg),
      following: [],
      follow: () => {},
      unfollow: () => {},
      addWatch: (w) => setWatches((l) => [...l, { ...w, createdAt: w.createdAt ?? Date.now() }]),
      updateWatch: (id, patch) => setWatches((l) => l.map((w) => (w.id === id ? { ...w, ...patch } : w))),
      removeWatch: (id) => setWatches((l) => l.filter((w) => w.id !== id)),
      addWish: (x) => setWishlist((l) => [...l, x]),
      removeWish: (id) => setWishlist((l) => l.filter((x) => x.id !== id)),
      updateProfile: (patch) => setProfile((p) => ({ ...p, ...patch, publicHandle: '', isPublic: false })),
      importLegacy: async () => {},
    }),
    [watches, wishlist, profile, syncError],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
