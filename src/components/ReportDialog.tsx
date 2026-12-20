import { useState } from 'react'
import { REPORT_REASONS, sendReport, type ReportReason } from '../lib/community'
import { useStore } from '../storeContext'

export function ReportDialog({ handle, onClose }: { handle: string; onClose: () => void }) {
  const { uid } = useStore()
  const [reason, setReason] = useState<ReportReason>('abusive_content')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [state, setState] = useState<'' | 'sent' | 'error'>('')

  const submit = async () => {
    setBusy(true)
    try {
      await sendReport(uid, handle, reason, note)
      setState('sent')
    } catch {
      setState('error')
    }
    setBusy(false)
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="rep-t" className="fixed inset-0 z-10 flex items-center justify-center bg-black/60 p-[18px]">
      <div className="panel w-full max-w-[460px]">
        <h2 id="rep-t" className="text-[1.3rem]">إبلاغ عن مجموعة</h2>
        {state === 'sent' ? (
          <>
            <p className="my-4">وصل بلاغك، شكراً. رح نراجعه.</p>
            <button className="btn" onClick={onClose}>تمام</button>
          </>
        ) : (
          <>
            <div className="fields !grid-cols-1">
              <label>
                السبب
                <select value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
                  {Object.entries(REPORT_REASONS).map(([k, n]) => (
                    <option key={k} value={k}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                تفاصيل (اختياري)
                <textarea rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
            </div>
            <p role="alert" className="min-h-6 text-warn">{state === 'error' ? 'تعذّر إرسال البلاغ. جرّب مرة ثانية.' : ''}</p>
            <div className="flex flex-wrap gap-2.5">
              <button className="btn" onClick={submit} disabled={busy}>{busy ? 'عم أرسل...' : 'إرسال البلاغ'}</button>
              <button className="btn btn-ghost" onClick={onClose} disabled={busy}>إلغاء</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
