import { useState } from 'react'
import { AiError, REPORT_REASONS, reportAnswer, type ReportReason } from '../lib/ai'

/** تنبيه «الرد مولّد بالذكاء الاصطناعي» + إبلاغ عن الرد (للمساعد وللمستشار) */
export function AiReport({ question, answer, note }: { question: string; answer: string; note?: string }) {
  const [rep, setRep] = useState<'closed' | 'open' | 'sending' | 'sent'>('closed')
  const [reason, setReason] = useState<ReportReason>('inappropriate')
  const [text, setText] = useState('')
  const [err, setErr] = useState('')

  const send = async () => {
    setRep('sending')
    setErr('')
    try {
      await reportAnswer(question, answer, reason, text)
      setRep('sent')
    } catch (e) {
      setErr(e instanceof AiError ? e.message : 'ما قدرنا نرسل البلاغ. جرّب كمان شوي.')
      setRep('open')
    }
  }

  return (
    <div className="mt-4 border-t border-line pt-3 text-[0.85rem] text-muted">
      <p>{note ?? 'هالرد مولَّد بالذكاء الاصطناعي وممكن يكون غير دقيق.'}</p>
      {rep === 'closed' && (
        <button className="mt-2 underline" onClick={() => setRep('open')}>إبلاغ عن هالرد</button>
      )}
      {rep === 'sent' && <p className="mt-2 text-tq">شكراً، وصلنا بلاغك وبنراجعه.</p>}
      {(rep === 'open' || rep === 'sending') && (
        <div className="mt-3 space-y-2.5">
          <label>
            سبب البلاغ
            <select value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
              {Object.entries(REPORT_REASONS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            ملاحظة (اختياري)
            <textarea rows={2} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          {err && <p role="alert" className="text-warn">{err}</p>}
          <div className="flex gap-2.5">
            <button className="btn" onClick={() => void send()} disabled={rep === 'sending'}>
              {rep === 'sending' ? 'عم نرسل...' : 'إرسال البلاغ'}
            </button>
            <button className="btn btn-ghost" onClick={() => setRep('closed')} disabled={rep === 'sending'}>إلغاء</button>
          </div>
        </div>
      )}
    </div>
  )
}
