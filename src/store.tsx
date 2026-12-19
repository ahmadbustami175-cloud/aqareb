import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { readStored, seedWatches, seedWishlist, WATCHES_KEY, WISHLIST_KEY, writeStored } from './lib/storage'
import { StoreContext, type Store } from './storeContext'
import type { Watch, WishItem } from './types'

/** يحفظ كل البيانات في localStorage (على جهازك فقط) */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [watches, setWatches] = useState<Watch[]>(() => readStored(WATCHES_KEY, seedWatches))
  const [wishlist, setWishlist] = useState<WishItem[]>(() => readStored(WISHLIST_KEY, seedWishlist))

  useEffect(() => writeStored(WATCHES_KEY, watches), [watches])
  useEffect(() => writeStored(WISHLIST_KEY, wishlist), [wishlist])

  const value = useMemo<Store>(
    () => ({
      watches,
      wishlist,
      addWatch: (w) => setWatches((s) => [...s, w]),
      updateWatch: (id, patch) => setWatches((s) => s.map((w) => (w.id === id ? { ...w, ...patch } : w))),
      removeWatch: (id) => setWatches((s) => s.filter((w) => w.id !== id)),
      addWish: (x) => setWishlist((s) => [...s, x]),
      removeWish: (id) => setWishlist((s) => s.filter((x) => x.id !== id)),
    }),
    [watches, wishlist],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
