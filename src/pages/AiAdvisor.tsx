import { useEffect, useRef, useState } from 'react'
import { Brand } from '../components/Brand'
import { AiReport } from '../components/AiReport'
import { BackBar } from '../components/BackBar'
import { advise, AiError, ADVISOR_OPTIONS, getAllLimits, type AdvisorAnswers, type AdvisorKey, type AdvisorPick, type AdvisorResult, type ModeLimits } from '../lib/ai'
import { CURRENCIES, fmtMoney } from '../lib/valuation'
import { newId } from '../lib/watchUtils'
import { useStore } from '../storeContext'

const KEYS = Object.keys(ADVISOR_OPTIONS) as AdvisorKey[]
const chronoSearch = (p: AdvisorPick) => 'https://www.chrono24.com/search/index.htm?query=' + encodeURIComponent(`${p.brand} ${p.model}`)

function PickCard({ p, n }: { p: AdvisorPick; n: number }) {
  const { addWish, wishlist } = useStore()
  const name = `${p.brand} ${p.model}`
  const added = wishlist.some((x) => x.name === name)
  const [done, setDone] = useState(false)
  const add = () => {
    // قائمة الأمنيات بالدولار: الرقم بنحطه فقط لو العملة دولار، وغير هيك بنكتب السعر التقريبي بالملاحظة
    addWish({
      id: newId(),
      name,
      price: p.currency === 'USD' ? p.approxPrice : 0,
      note: `السعر التقريبي: ${fmtMoney(p.approxPrice, p.currency)} (ترشيح اسأل عقارب)`,
    })
    setDone(true)
  }
  return (
    <article className="panel">
      <h3 className="font-display text-[1.25rem] text-gold-text">{n}. {p.brand} <span className="text-ink">{p.model}</span></h3>
      <p className="mt-1 text-[0.95rem]">سعر تقريبي: <b>{fmtMoney(p.approxPrice, p.currency)}</b></p>
      <p className="mt-2 leading-7"><b className="text-tq">ليش بتناسبك: </b>{p.why}</p>
      {p.drawback && <p className="mt-1 leading-7"><b className="text-soon">العيب: </b>{p.drawback}</p>}
      <div className="mt-3 flex flex-wrap gap-2.5">
        <a className="btn btn-ghost px-3 py-1.5 text-[0.88rem]" href={chronoSearch(p)} target="_blank" rel="noopener noreferrer">شوف السعر بالسوق</a>
        <button className="btn btn-ghost px-3 py-1.5 text-[0.88rem]" onClick={add} disabled={added || done}>
          {added || done ? 'بقائمة الأمنيات ✓' : 'أضف لقائمة الأمنيات'}
        </button>
      </div>
    </article>
  )
}

/** مستشار الساعات: أسئلة بأزرار ← 3 ترشيحات لساعات حقيقية */
export function AiAdvisor() {
  const [budget, setBudget] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [ans, setAns] = useState<Partial<Record<AdvisorKey, string>>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [res, setRes] = useState<AdvisorResult | null>(null)
  const [left, setLeft] = useState<ModeLimits | null>(null)
  const [limitsFailed, setLimitsFailed] = useState(false)
  const [asked, setAsked] = useState('')
  const resRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let alive = true
    getAllLimits()
      .then((l) => alive && setLeft(l.advisor))
      .catch(() => alive && setLimitsFailed(true))
    return () => {
      alive = false
    }
  }, [])
  useEffect(() => {
    if (res) resRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [res])

  const b = +budget
  const complete = b > 0 && KEYS.every((k) => ans[k])
  const out = left?.remaining === 0
  const canSend = complete && !busy && !out

  const send = async () => {
    if (!canSend) return
    setBusy(true)
    setError('')
    setRes(null)
    const a = { budget: b, currency, ...ans } as AdvisorAnswers
    try {
      const r = await advise(a)
      setRes(r)
      setAsked(`الميزانية ${b} ${currency}؛ ` + KEYS.map((k) => `${ADVISOR_OPTIONS[k].label}: ${(ADVISOR_OPTIONS[k].opts as Record<string, string>)[ans[k] as string]}`).join('؛ '))
      setLeft((l) => (l ? { ...l, remaining: r.remaining, limit: r.limit, resets: r.resets } : l))
    } catch (e) {
      setError(e instanceof AiError ? e.message : 'صار خطأ غير متوقع. جرّب من جديد.')
      if (e instanceof AiError && e.remaining !== undefined) setLeft((l) => (l ? { ...l, remaining: e.remaining as number } : l))
    } finally {
      setBusy(false)
    }
  }

  const reportText = res ? res.picks.map((p, i) => `${i + 1}. ${p.brand} ${p.model} (${p.approxPrice} ${p.currency}) - ${p.why} - العيب: ${p.drawback}`).join('\n') + (res.note ? `\n${res.note}` : '') : ''

  return (
    <>
      <Brand />
      <BackBar />
      <div className="gold-rule mb-6 flex flex-wrap items-end justify-between gap-4 pb-[26px] pt-2">
        <div>
          <h2 className="text-[1.5rem]">مستشار الساعات</h2>
          <p className="mt-1 text-[0.9rem] text-muted">جاوب على الأسئلة وبرشّح لك 3 ساعات تناسبك.</p>
        </div>
        <div className="text-center" aria-live="polite">
          <b className="block font-kufi text-[1.6rem] font-bold text-gold-text">{left ? left.remaining : '–'}</b>
          <span className="text-[0.85rem] text-muted">
            {left ? `أسئلة باقية هالشهر من ${left.limit}` : limitsFailed ? 'ما قدرنا نجيب العدّاد' : 'لحظة...'}
          </span>
        </div>
      </div>

      <form
        className="panel space-y-5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        <div>
          <h3 className="mb-2 text-[1.05rem]">1. الميزانية</h3>
          <div className="flex gap-2.5">
            <input className="min-w-0 flex-1" type="number" min="1" step="any" inputMode="decimal" placeholder="مثال: 5000" value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="الميزانية" />
            <select className="w-[44%]" value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="العملة">
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {KEYS.map((k, i) => (
          <fieldset key={k} className="m-0 border-0 p-0">
            <legend className="mb-2 p-0 text-[1.05rem] font-semibold">{i + 2}. {ADVISOR_OPTIONS[k].label}</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={ADVISOR_OPTIONS[k].label}>
              {Object.entries(ADVISOR_OPTIONS[k].opts).map(([v, t]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={ans[k] === v}
                  className={`btn btn-ghost px-3.5 py-1.5 text-[0.9rem] ${ans[k] === v ? 'btn-on' : ''}`}
                  onClick={() => setAns((a) => ({ ...a, [k]: v }))}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
        ))}

        <p className="text-[0.8rem] text-muted">أجوبتك بتنبعت لخدمة Gemini من جوجل عشان تجهّز الترشيحات، وما بنحفظها عندنا. ساعاتك ما بتنبعت.</p>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn" type="submit" disabled={!canSend}>{busy ? 'عم أفكّر...' : 'رشّح لي ساعات'}</button>
          {out && <span className="text-[0.9rem] text-soon">خلصت أسئلة هالشهر. {left?.resets}.</span>}
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-4 rounded border border-warn px-3.5 py-2.5 text-[0.95rem] text-warn">{error}</div>
      )}

      {res && (
        <section ref={resRef} className="mt-5 scroll-mt-4 space-y-4" aria-live="polite">
          <h3 className="font-display text-[1.3rem] text-gold-text">ترشيحاتي لك</h3>
          {res.note && <div className="rounded border border-gold px-3.5 py-2.5 text-[0.95rem] leading-7">{res.note}</div>}
          {res.picks.map((p, i) => (
            <PickCard key={`${p.brand}-${p.model}`} p={p} n={i + 1} />
          ))}
          <div className="panel">
            <p className="text-[0.9rem] leading-7"><b>تنبيه:</b> الأسعار تقريبية وممكن تكون غلط، والترشيحات من ذكاء اصطناعي. تأكد من السعر والتوفر من بائع موثوق قبل ما تشتري.</p>
            <AiReport question={asked} answer={reportText} note="هالترشيحات مولَّدة بالذكاء الاصطناعي وممكن تكون غير دقيقة." />
          </div>
        </section>
      )}
    </>
  )
}
