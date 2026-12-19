import { createContext, useContext } from 'react'
import type { Watch, WishItem } from './types'

export type Store = {
  watches: Watch[]
  wishlist: WishItem[]
  addWatch: (w: Watch) => void
  updateWatch: (id: string, patch: Partial<Watch>) => void
  removeWatch: (id: string) => void
  addWish: (x: WishItem) => void
  removeWish: (id: string) => void
}

export const StoreContext = createContext<Store | null>(null)

export function useStore(): Store {
  const v = useContext(StoreContext)
  if (!v) throw new Error('useStore must be used inside StoreProvider')
  return v
}
