import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as fbSignOut, type User } from 'firebase/auth'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext, type AuthState } from './authContext'
import { auth } from './lib/firebase'

/** رسائل خطأ مفهومة بدل رموز Firebase */
function explain(code: string): string | null {
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return null // المستخدم سكّر النافذة، ما في داعي لرسالة
    case 'auth/popup-blocked':
      return 'المتصفح منع نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة لهالموقع وجرّب مرة ثانية.'
    case 'auth/unauthorized-domain':
      return 'عنوان هالموقع مش مضاف للمواقع المصرّح لها. أضفه من Firebase ← Authentication ← Settings ← Authorized domains.'
    case 'auth/operation-not-allowed':
      return 'تسجيل الدخول بجوجل مش مفعّل. فعّله من Firebase ← Authentication ← Sign-in method.'
    case 'auth/network-request-failed':
      return 'في مشكلة بالاتصال بالإنترنت. تأكد منه وجرّب مرة ثانية.'
    default:
      return 'ما زبط تسجيل الدخول. جرّب مرة ثانية.'
  }
}

const GUEST_KEY = 'aqareb-guest'
const readGuest = () => {
  try {
    return localStorage.getItem(GUEST_KEY) === '1'
  } catch {
    return false
  }
}
const writeGuest = (on: boolean) => {
  try {
    if (on) localStorage.setItem(GUEST_KEY, '1')
    else localStorage.removeItem(GUEST_KEY)
  } catch {
    /* تجاهل */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(auth))
  const [guest, setGuest] = useState(readGuest)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      if (u) {
        writeGuest(false)
        setGuest(false)
      }
      setLoading(false)
    })
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      status: loading ? 'loading' : user ? 'signedIn' : 'signedOut',
      user,
      signIn: async () => {
        if (!auth) return 'إعدادات Firebase ناقصة.'
        try {
          await signInWithPopup(auth, new GoogleAuthProvider())
          return null
        } catch (e) {
          return explain((e as { code?: string } | null)?.code ?? '')
        }
      },
      signOut: async () => {
        if (auth) await fbSignOut(auth)
      },
      guest: guest && !user,
      startGuest: () => {
        writeGuest(true)
        setGuest(true)
      },
      exitGuest: () => {
        writeGuest(false)
        setGuest(false)
      },
    }),
    [loading, user, guest],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
