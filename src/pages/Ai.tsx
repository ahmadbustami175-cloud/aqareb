import { useEffect, useRef, useState } from 'react'
import { Brand } from '../components/Brand'
import { AiError, ask, getLimits, prepareImage, REPORT_REASONS, reportAnswer, type ReportReason } from '../lib/ai'
import { useStore } from '../storeContext'

const IDEAS = ['عندي عشاء رسمي الليلة', 'طالع على كوفي مع الأصدقاء', 'اجتماع شغل مهم بكرا', 'سفر وجو حار']

/** رد النموذج نص عادي: نعرض الأسطر والعناوين العريضة (**نص**) بشكل مرتب بدون HTML خام */
function Answer({ text }: { text: string }) {
  return (
    <div className="space-y-2 leading-8">
      {text.split(/\n+/).map((line, i) => (
        <p key={i}>
          {line
            .replace(/^[-*•]\s+/, '• ')
            .split(/\*\*(.+?)\*\*/g)
            .map((part, j) => (j % 2 ? <b key={j} className="text-gold">{part}</b> : part))}
        </p>
      ))}
    </div>
  )
}

export function Ai() {
  const { watches } = useStore()
  const [question, setQuestion] = useState('')
  const [img, setImg] = useState<{ mime: string; data: string; preview: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [left, setLeft] = useState<{ remaining: number; limit: number } | null>(null)
  const [limitsFailed, setLimitsFailed] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const answerRef = useRef<HTMLElement>(null)
  const [asked, setAsked] = useState('')
  const [rep, setRep] = useState<'closed' | 'open' | 'sending' | 'sent'>('closed')
  const [repReason, setRepReason] = useState<ReportReason>('inappropriate')
  const [repNote, setRepNote] = useState('')
  const [repErr, setRepErr] = useState('')

  useEffect(() => {
    let alive = true
    getLimits()
      .then((l) => alive && setLeft(l))
      .catch((e) => {
        if (!alive) return
        setLimitsFailed(true)
        setError(e instanceof AiError ? e.message : '')
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (answer) answerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [answer])

  const out = left?.remaining === 0
  const canSend = !busy && !out && question.trim().length > 0

  const pick = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = ''
    if (!file) return
    setError('')
    try {
      setImg(await prepareImage(file))
    } catch {
      setError('ما قدرنا نقرأ هالصورة. جرّب صورة ثانية.')
    }
  }

  const sendReport = async () => {
    setRep('sending')
    setRepErr('')
    try {
      await reportAnswer(asked, answer, repReason, repNote)
      setRep('sent')
    } catch (e) {
      setRepErr(e instanceof AiError ? e.message : 'ما قدرنا نرسل البلاغ. جرّب كمان شوي.')
      setRep('open')
    }
  }

  const send = async () => {
    if (!canSend) return
    setBusy(true)
    setError('')
    setAnswer('')
    try {
      const r = await ask(question.trim(), img ? { mime: img.mime, data: img.data } : null)
      setAnswer(r.answer)
      setAsked(question.trim())
      setRep('closed')
      setRepNote('')
      setRepErr('')
      setLeft({ remaining: r.remaining, limit: r.limit })
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'صار خطأ غير متوقع. جرّب من جديد.')
      if (e instanceof AiError && e.remaining !== undefined) setLeft((l) => ({ remaining: e.remaining as number, limit: l?.limit ?? 3 }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Brand />
      <div className="gold-rule mb-6 flex flex-wrap items-end justify-between gap-4 pb-[30px] pt-3.5">
        <div>
          <h2 className="text-[1.5rem]">شو ألبس؟</h2>
          <p className="mt-1 text-[0.9rem] text-muted">احكي لي عن مناسبتك وبرشّح لك ساعة من مجموعتك.</p>
        </div>
        <div className="text-center" aria-live="polite">
          <b className="block font-kufi text-[1.6rem] font-bold text-gold">{left ? left.remaining : '–'}</b>
          <span className="text-[0.85rem] text-muted">
            {left ? `أسئلة باقية اليوم من ${left.limit}` : limitsFailed ? 'ما قدرنا نجيب العدّاد' : 'لحظة...'}
          </span>
        </div>
      </div>

      {watches.length === 0 && (
        <div className="panel mb-4 text-muted">خزانتك فاضية. ضيف ساعاتك من تبويب «خزانتي» عشان أقدر أرشّح لك منها.</div>
      )}

      <form
        className="panel"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        <label>
          سؤالك
          <textarea
            rows={3}
            maxLength={500}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="مثال: عندي عشاء رسمي الليلة، لابس بدلة كحلي. أي ساعة؟"
          />
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {IDEAS.map((t) => (
            <button key={t} type="button" className="btn btn-ghost px-3 py-1 text-[0.85rem]" onClick={() => setQuestion(t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => void pick(e.target.files?.[0])} />
          <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            {img ? 'غيّر صورة الإطلالة' : 'أضف صورة لإطلالتك (اختياري)'}
          </button>
          {img && (
            <span className="flex items-center gap-2">
              <img src={img.preview} alt="صورة الإطلالة" className="size-14 rounded border border-line object-cover" />
              <button type="button" className="btn btn-danger px-3 py-1 text-[0.85rem]" onClick={() => setImg(null)}>
                إزالة
              </button>
            </span>
          )}
        </div>
        <p className="mt-2 text-[0.8rem] text-muted">الصورة والسؤال ووصف ساعاتك بيتبعتوا لخدمة Gemini من جوجل عشان تجاوب، وما بنحفظهم عندنا.</p>

        <div className="mt-4 flex items-center gap-3">
          <button className="btn" type="submit" disabled={!canSend}>
            {busy ? 'عم أفكّر...' : 'اسأل'}
          </button>
          {out && <span className="text-[0.9rem] text-soon">خلصت أسئلتك لليوم. بترجع بكرا.</span>}
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-4 rounded border border-warn px-3.5 py-2.5 text-[0.95rem] text-warn">
          {error}
        </div>
      )}
      {answer && (
        <section ref={answerRef} className="panel mt-4 scroll-mt-4" aria-live="polite">
          <h3 className="mb-2 font-display text-[1.2rem] text-gold">اقتراحي لك</h3>
          <Answer text={answer} />
          <div className="mt-4 border-t border-line pt-3 text-[0.85rem] text-muted">
            <p>هالرد مولَّد بالذكاء الاصطناعي وممكن يكون غير دقيق.</p>
            {rep === 'closed' && (
              <button className="mt-2 underline" onClick={() => setRep('open')}>إبلاغ عن هالرد</button>
            )}
            {rep === 'sent' && <p className="mt-2 text-tq">شكراً، وصلنا بلاغك وبنراجعه.</p>}
            {(rep === 'open' || rep === 'sending') && (
              <div className="mt-3 space-y-2.5">
                <label>
                  سبب البلاغ
                  <select value={repReason} onChange={(e) => setRepReason(e.target.value as ReportReason)}>
                    {Object.entries(REPORT_REASONS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  ملاحظة (اختياري)
                  <textarea rows={2} maxLength={300} value={repNote} onChange={(e) => setRepNote(e.target.value)} />
                </label>
                {repErr && <p role="alert" className="text-warn">{repErr}</p>}
                <div className="flex gap-2.5">
                  <button className="btn" onClick={() => void sendReport()} disabled={rep === 'sending'}>
                    {rep === 'sending' ? 'عم نرسل...' : 'إرسال البلاغ'}
                  </button>
                  <button className="btn btn-ghost" onClick={() => setRep('closed')} disabled={rep === 'sending'}>إلغاء</button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  )
}
