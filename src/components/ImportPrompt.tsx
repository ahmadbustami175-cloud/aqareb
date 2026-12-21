import { useState } from 'react'
import { countWord } from '../lib/watchUtils'
import { CLAIM_KEY, GUEST_PENDING_KEY, hasLegacy, importFlagKey, readLegacy } from '../lib/localImport'
import { useStore } from '../storeContext'

const getFlag = (uid: string) => {
  try {
    return localStorage.getItem(importFlagKey(uid))
  } catch {
    return 'skipped' // ما نقدر نخزّن اختيار المستخدم: ما نزعجه
  }
}
const claimedByOther = (uid: string) => {
  try {
    const c = localStorage.getItem(CLAIM_KEY)
    return c !== null && c !== uid
  } catch {
    return true
  }
}
const guestPending = () => {
  try {
    return localStorage.getItem(GUEST_PENDING_KEY) === '1'
  } catch {
    return false
  }
}
const setFlag = (uid: string, v: string) => {
  try {
    localStorage.removeItem(GUEST_PENDING_KEY)
    localStorage.setItem(importFlagKey(uid), v)
    if (v === 'imported') localStorage.setItem(CLAIM_KEY, uid)
  } catch {
    // تجاهل
  }
}

/** عند أول دخول: نعرض نقل بيانات هذا الجهاز (إن وُجدت) إلى الحساب. النسخة المحلية ما بتنحذف. */
export function ImportPrompt() {
  const { uid, ready, importLegacy } = useStore()
  const [legacy] = useState(readLegacy)
  const [done, setDone] = useState(() => !guestPending() && (getFlag(uid) !== null || claimedByOther(uid)))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  if (!ready || done || !hasLegacy(legacy)) return null

  const doImport = async () => {
    setBusy(true)
    setErr('')
    try {
      await importLegacy(legacy)
      setFlag(uid, 'imported')
      setDone(true)
    } catch {
      setErr('تعذّر نقل البيانات. تأكد من الإنترنت وجرّب مرة ثانية.')
    }
    setBusy(false)
  }
  const skip = () => {
    setFlag(uid, 'skipped')
    setDone(true)
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="imp-t" className="fixed inset-0 z-10 flex items-center justify-center bg-black/60 p-[18px]">
      <div className="panel w-full max-w-[460px]">
        <h2 id="imp-t" className="text-[1.3rem]">لقينا بيانات على هالجهاز</h2>
        <p className="mt-2 text-[0.95rem] text-muted">
          عندك على هالجهاز: <b className="text-ink">{countWord(legacy.watches.length, ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'])}</b> و
          <b className="text-ink">{countWord(legacy.wishlist.length, ['أمنية واحدة', 'أمنيتان', 'أمنيات', 'أمنية'])}</b>
          {legacy.profile ? ' وملفك الشخصي' : ''}. بدك تنقلها لحسابك؟
        </p>
        <p className="mt-2 text-[0.85rem] text-muted">
          النسخة اللي على الجهاز بتضل كما هي ولا بتنحذف. صور الساعات بتضل على هالجهاز فقط ولا بتنرفع.
        </p>
        <p role="alert" className="min-h-6 text-warn">{err}</p>
        <div className="mt-2 flex flex-wrap gap-2.5">
          <button className="btn" onClick={doImport} disabled={busy}>{busy ? 'عم أنقل...' : 'انقل ساعاتي لحسابي'}</button>
          <button className="btn btn-ghost" onClick={skip} disabled={busy}>تخطّي</button>
        </div>
      </div>
    </div>
  )
}
