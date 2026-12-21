import { createContext, useContext } from 'react'
import type { User } from 'firebase/auth'

export type AuthState = {
  status: 'loading' | 'signedOut' | 'signedIn'
  user: User | null
  /** يرجع رسالة خطأ بالعربي، أو null إذا نجح/أُلغي */
  signIn: () => Promise<string | null>
  signOut: () => Promise<void>
  /** وضع التجربة بدون حساب (بيانات محلية فقط) */
  guest: boolean
  startGuest: () => void
  exitGuest: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const v = useContext(AuthContext)
  if (!v) throw new Error('useAuth must be used inside AuthProvider')
  return v
}
