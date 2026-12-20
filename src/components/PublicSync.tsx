import { useEffect, useRef } from 'react'
import { summarize, syncPublic } from '../lib/community'
import { useStore } from '../storeContext'

/** لما تكون مجموعتك عامة: نحدّث صفحتك العامة تلقائياً بعد أي تغيير بالساعات (بدون أسعار أو صور) */
export function PublicSync() {
  const { ready, watches, profile, notifyError } = useStore()
  const last = useRef('')
  const on = ready && profile.isPublic && !!profile.publicHandle
  const sig = JSON.stringify([profile.publicHandle, profile.name, summarize(watches)])

  useEffect(() => {
    if (!on || sig === last.current) return
    const t = setTimeout(() => {
      syncPublic(profile, watches)
        .then(() => {
          last.current = sig
        })
        .catch(() => notifyError('تعذّر تحديث صفحتك العامة. جرّب مرة ثانية بعد شوي.'))
    }, 1500)
    return () => clearTimeout(t)
  }, [on, sig, profile, watches, notifyError])

  return null
}
