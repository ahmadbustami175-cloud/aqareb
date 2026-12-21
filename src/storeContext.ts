import { createContext, useContext } from 'react'
import type { LegacyData } from './lib/localImport'
import type { Profile, Watch, WishItem } from './types'

export type Store = {
  uid: string
  /** وضع التجربة بدون حساب: كل شي محلي ولا شي بيتكتب على Firestore */
  guest: boolean
  watches: Watch[]
  wishlist: WishItem[]
  profile: Profile
  /** وصلت البيانات الأولى من Firestore */
  ready: boolean
  /** رسالة خطأ إن فشل التحميل أو الحفظ */
  syncError: string
  clearSyncError: () => void
  notifyError: (msg: string) => void
  /** الأسماء المستعارة اللي أتابعها */
  following: string[]
  follow: (handle: string) => void
  unfollow: (handle: string) => void
  addWatch: (w: Watch) => void
  updateWatch: (id: string, patch: Partial<Watch>) => void
  removeWatch: (id: string) => void
  addWish: (x: WishItem) => void
  removeWish: (id: string) => void
  updateProfile: (patch: Partial<Profile>) => void
  importLegacy: (d: LegacyData) => Promise<void>
}

export const StoreContext = createContext<Store | null>(null)

export function useStore(): Store {
  const v = useContext(StoreContext)
  if (!v) throw new Error('useStore must be used inside StoreProvider')
  return v
}
