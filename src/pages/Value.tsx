import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { byCurrency, chronoUrl, estimateOf, purchaseOf, totalSeries, type Summary } from '../lib/valuation'
import { money, today } from '../lib/watchUtils'
import { useStore } from '../storeContext'
import type { ValuePoint } from '../types'

const W = 320
const H = 150
const PAD = { l: 8, r: 8, t: 14, b: 22 }

/** رسم بياني بسيط لإجمالي القيمة عبر الزمن (بدون مكتبات) */
function Chart({ pts, cur }: { pts: ValuePoint[]; cur: string }) {
  if (!pts.length) return null
  const vals = pts.map((p) => p.value)
  const lo = Math.min(...vals)
  const hi = Math.max(...vals)
  const t0 = new Date(pts[0].date).getTime()
  const t1 = new Date(pts[pts.length - 1].date).getTime()
  const x = (d: string) => (t1 === t0 ? W / 2 : PAD.l + ((new Date(d).getTime() - t0) / (t1 - t0)) * (W - PAD.l - PAD.r))
  const y = (v: number) => (hi === lo ? H / 2 - 4 : PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b))
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ')
  return (
    <figure className="m-0" aria-label={`رسم بياني لإجمالي القيمة بعملة ${cur}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="ltr w-full" role="img">
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="currentColor" opacity=".25" />
        {pts.length > 1 && <path d={path} fill="none" stroke="var(--color-gold)" strokeWidth="2.5" strokeLinejoin="round" />}
        {pts.map((p) => (
          <circle key={p.date} cx={x(p.date)} cy={y(p.value)} r="3.5" fill="var(--color-gold)" />
        ))}
        <text x={PAD.l} y={H - 6} fontSize="10" fill="currentColor" opacity=".7">{pts[0].date}</text>
        {pts.length > 1 && <text x={W - PAD.r} y={H - 6} fontSize="10" textAnchor="end" fill="currentColor" opacity=".7">{pts[pts.length - 1].date}</text>}
      </svg>
      {/* الرسمة من اليسار لليمين (الأقدم → الأحدث): نحط كل رقم عالجهة اللي بتوقع فيها نقطته، وكل جملة بتنقرأ عربي لحالها */}
      <figcaption className="flex justify-between text-[0.8rem] text-muted" dir="ltr">
        {(vals.indexOf(lo) <= vals.indexOf(hi)
          ? [['الأدنى', lo], ['الأعلى', hi]]
          : [['الأعلى', hi], ['الأدنى', lo]]
        ).map(([label, v]) => (
          <span key={label as string} dir="rtl">
            {label}: <bdi dir="ltr">{money(v as number, cur)}</bdi>
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

function Section({ g }: { g: Summary }) {
  const pts = totalSeries(g.watches, today())
  const tone = g.diff < 0 ? 'text-warn' : 'text-tq'
  const sign = g.diff < 0 ? '−' : '+'
  return (
    <>
      <section className="panel mt-4">
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <span className="text-[0.85rem] text-muted">إجمالي الشراء</span>
            <b className="block font-kufi text-[1.5rem]">{money(g.purchase, g.cur)}</b>
          </div>
          <div>
            <span className="text-[0.85rem] text-muted">القيمة الحالية</span>
            <b className="block font-kufi text-[1.5rem]">{money(g.current, g.cur)}</b>
          </div>
          <div className="col-span-2">
            <span className="text-[0.85rem] text-muted">الفرق</span>
            {g.compared > 0 ? (
              <b className={`block font-kufi text-[1.5rem] ${tone}`}>
                <span dir="ltr" className="inline-block">{sign}{money(Math.abs(g.diff), g.cur)}</span>
                {g.pct !== null && <span dir="ltr" className="ms-2 inline-block text-[1.1rem]">({sign}{Math.abs(g.pct).toFixed(1)}%)</span>}
              </b>
            ) : (
              <b className="block font-kufi text-[1.2rem] text-muted">—</b>
            )}
            {g.compared > 0 && g.compared < g.watches.length && (
              <span className="text-[0.8rem] text-muted">محسوب على {g.compared} من {g.watches.length} ساعات (اللي إلها سعر شراء وقيمة معاً)</span>
            )}
          </div>
        </div>
        <div className="mt-4">
          {pts.length ? <Chart pts={pts} cur={g.cur} /> : <p className="text-[0.9rem] text-muted">أضف سعر شراء أو قيمة تقديرية لساعة لتظهر هنا.</p>}
        </div>
      </section>

      <section className="panel mt-4">
        <h3 className="text-[1.05rem]">الساعات</h3>
        <ul className="m-0 mt-2 list-none divide-y divide-line p-0">
          {g.watches.map((w) => {
            const p = purchaseOf(w)
            const e = estimateOf(w)
            return (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <Link to={`/watch/${w.id}`} className="font-semibold text-ink">{w.brand} {w.model}</Link>
                  {w.ref && <div className="ltr text-[0.8rem] text-muted">{w.ref}</div>}
                  <div className="text-[0.85rem] text-muted">
                    شراء {p !== null ? money(p, g.cur) : '—'} · الآن {e !== null ? money(e, g.cur) : '—'}
                  </div>
                </div>
                <a className="btn btn-ghost px-3 py-1 text-[0.82rem]" href={chronoUrl(w)} target="_blank" rel="noopener noreferrer">شوف سعر السوق</a>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}

/** قيمة مجموعتي: كل عملة لحالها، والأرقام تقديرات المستخدم نفسه */
export function Value() {
  const { watches } = useStore()
  const groups = byCurrency(watches)
  const [sel, setSel] = useState('')
  const g = groups.find((x) => x.cur === sel) ?? groups[0]

  return (
    <>
      <Brand />
      <h2 className="mb-1 text-[1.6rem]">قيمة مجموعتي</h2>
      <p className="text-[0.88rem] text-muted">أرقامك خاصة فيك: ما بتظهر بالملف العام ولا ببطاقة المشاركة، وما بتنبعت للمساعد الذكي.</p>

      {!g ? (
        <div className="panel mt-4 text-center">
          <p>ما في ساعات بعد. أضف ساعة بسعر الشراء والقيمة لتشوف قيمة مجموعتك.</p>
          <Link to="/add" className="btn mt-2 inline-block">إضافة ساعة</Link>
        </div>
      ) : (
        <>
          {groups.length > 1 && (
            <div className="mt-3">
              <p className="text-[0.85rem] text-muted">عندك ساعات بعملات مختلفة. ما بنجمعها مع بعض، كل عملة لحالها:</p>
              <div className="mt-2 flex flex-wrap gap-2" role="tablist">
                {groups.map((x) => (
                  <button key={x.cur} role="tab" aria-selected={x.cur === g.cur} className={`btn btn-ghost px-3.5 py-1 ${x.cur === g.cur ? 'btn-on' : ''}`} onClick={() => setSel(x.cur)}>
                    {x.cur} ({x.watches.length})
                  </button>
                ))}
              </div>
            </div>
          )}
          <Section key={g.cur} g={g} />
          <p className="mt-4 text-[0.85rem] text-muted">تقديرات أدخلتها أنت، وليست تقييماً رسمياً.</p>
        </>
      )}
    </>
  )
}
