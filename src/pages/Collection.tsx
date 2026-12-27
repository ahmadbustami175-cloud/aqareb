import { Link, useNavigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { ValueSparkline } from '../components/ValueSparkline'
import { Hero, LiveWatch } from '../components/WatchArt'
import { due, dueInfo, money, toneClass, today, val } from '../lib/watchUtils'
import { byCurrency, currencyOf, totalSeries } from '../lib/valuation'
import { useStore } from '../storeContext'
import type { Watch } from '../types'

const wornOn = (w: Watch, day: string) => (w.worn || []).includes(day)
const lastWorn = (w: Watch) => [...(w.worn || [])].sort().pop() ?? ''

export function Collection() {
  const { watches, updateWatch } = useStore()
  const nav = useNavigate()
  const day = today()

  // لا نجمع عملات مختلفة: الأرقام هون للعملة الأكثر استخداماً، وباقي العملات بصفحة «قيمة مجموعتي»
  const groups = byCurrency(watches)
  const main = groups[0]
  const mainCur = main?.cur ?? 'USD'
  const mainWatches = main?.watches ?? []
  const total = mainWatches.reduce((a, w) => a + (+w.price || 0), 0)
  const cur = mainWatches.reduce((a, w) => a + val(w), 0)
  const pl = cur - total
  const pct = total > 0 ? (pl / total) * 100 : null
  const series = totalSeries(mainWatches, day)
  const top = [...watches].sort((a, b) => (b.worn || []).length - (a.worn || []).length)[0]
  const soon = watches
    .map((w) => ({ w, d: due(w) }))
    .filter((x): x is { w: typeof x.w; d: Date } => x.d !== null)
    .sort((a, b) => a.d.getTime() - b.d.getTime())[0]

  // ساعة اليوم: اللي لبستها اليوم؛ وإذا ما لبست شي نقترح الساعة اللي صار لها أطول وقت ما انلبست (فما بيطلع الكرت فاضي أبداً)
  const wornTodayWatch = watches.find((w) => wornOn(w, day))
  const pick = wornTodayWatch ?? [...watches].sort((a, b) => lastWorn(a).localeCompare(lastWorn(b)))[0]
  const rest = watches.filter((w) => w.id !== pick?.id)

  const toggleWear = (id: string) => {
    const w = watches.find((x) => x.id === id)
    if (!w) return
    const worn = w.worn || []
    updateWatch(id, { worn: worn.includes(day) ? worn.filter((d) => d !== day) : [...worn, day] })
  }

  return (
    <>
      <Brand compact />
      <button className="btn fixed bottom-[calc(72px+env(safe-area-inset-bottom,0px))] end-[18px] z-[4] px-5 py-3 shadow-[0_4px_14px_#0003]" onClick={() => nav('/add')}>
        + إضافة ساعة
      </button>

      {pick && (
        <section aria-label="ساعة اليوم" className="mx-auto mb-4 max-w-[520px]">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-[1.15rem]">ساعة اليوم</h2>
            {!wornTodayWatch && <span className="text-[0.8rem] text-muted">اقتراح لليوم</span>}
          </div>
          <Link to={`/watch/${pick.id}`} className="hero-bg relative block aspect-[6/5] overflow-hidden rounded-lg border border-line" aria-label={`${pick.brand} ${pick.model}`}>
            <LiveWatch watch={pick} />
          </Link>
          <div className="mt-3 text-center">
            <h3 className="m-0 font-display text-[1.7rem] font-bold leading-tight">{pick.brand}</h3>
            <p className="m-0 text-[0.95rem] text-muted">{pick.model}</p>
          </div>
          <button className={`btn mt-3 w-full py-3.5 text-[1.05rem] ${wornTodayWatch ? 'btn-ghost btn-on' : ''}`} onClick={() => toggleWear(pick.id)}>
            {wornTodayWatch ? 'لبستها اليوم ✓' : 'لبستها اليوم'}
          </button>
        </section>
      )}

      {watches.length > 0 && (
        <>
          <Link to="/value" className="panel mx-auto mb-4 block max-w-[520px] text-ink no-underline" aria-label="قيمة مجموعتي: التفاصيل">
            <div className="flex items-center justify-between">
              <span className="text-[0.9rem] text-muted">{groups.length > 1 ? `قيمة مجموعتي (${mainCur})` : 'قيمة مجموعتي'}</span>
              <span className="text-[0.8rem] text-gold-text">التفاصيل ←</span>
            </div>
            <b className="mt-1 block font-kufi text-[2.6rem] font-bold leading-tight">{money(cur, mainCur)}</b>
            <b className={`block font-kufi text-[1.15rem] ${pl < 0 ? 'text-warn' : 'text-tq'}`}>
              <span dir="ltr" className="inline-block">
                {pl < 0 ? '−' : '+'}
                {money(Math.abs(pl), mainCur)}
              </span>
              {pct !== null && (
                <span dir="ltr" className="ms-2 inline-block text-[0.95rem]">
                  ({pl < 0 ? '−' : '+'}
                  {Math.abs(pct).toFixed(1)}%)
                </span>
              )}
            </b>
            <div className="mt-2">
              <ValueSparkline pts={series} />
            </div>
          </Link>

          <div className="mb-3.5 flex justify-center">
            <button className="btn btn-ghost" onClick={() => nav('/share')}>
              شارك مجموعتي
            </button>
          </div>

          <div className="gold-rule mb-6 flex flex-wrap gap-7 pb-[30px] pt-3.5">
            <Stat value={String(watches.length)} label="ساعات" />
            {top && (top.worn || []).length > 0 && <Stat value={top.brand} label={`الأكثر لبساً (${top.worn.length} مرة)`} />}
            {soon && <Stat value={`${soon.w.brand} ${soon.w.model}`} label={dueInfo(soon.w).text} />}
          </div>
        </>
      )}

      {watches.length ? (
        rest.length > 0 && (
          <>
            <h2 className="mb-3 text-[1.15rem]">باقي ساعاتك</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(165px,1fr))] gap-3.5">
              {rest.map((w) => {
                const info = dueInfo(w)
                const worn = wornOn(w, day)
                return (
                  <div key={w.id}>
                    <Link to={`/watch/${w.id}`} className="block overflow-hidden rounded-md border border-line bg-surface hover:border-gold">
                      <Hero watch={w} rounded="rounded-none" hint={false} />
                      <div className="px-3 pb-3 pt-2.5 text-start">
                        <h3 className="m-0 font-display text-[1.2rem] font-bold">{w.brand}</h3>
                        <p className="m-0 text-[0.85rem] text-muted">{w.model}</p>
                        <p className={`m-0 text-[0.8rem] ${toneClass(info.tone) || 'text-muted'}`}>{info.text}</p>
                        <p className="m-0 text-[0.8rem] text-muted">لبستها {(w.worn || []).length} مرة</p>
                        <p className="m-0 text-[0.8rem] text-muted">القيمة {money(val(w), currencyOf(w))}</p>
                      </div>
                    </Link>
                    <button className={`btn btn-ghost mt-1.5 w-full px-2.5 py-1.5 ${worn ? 'btn-on' : ''}`} onClick={() => toggleWear(w.id)}>
                      {worn ? 'لبستها اليوم ✓' : 'لبستها اليوم'}
                    </button>
                  </div>
                )
              })}
            </div>
          </>
        )
      ) : (
        <div className="empty-bg px-2.5 py-10 text-center text-muted">ما في ساعات بعد. أضف أول ساعة بمجموعتك.</div>
      )}
    </>
  )
}

function Stat({ value, label, tone = 'text-ink' }: { value: string; label: string; tone?: string }) {
  return (
    <div>
      <b className={`block font-kufi text-[1.6rem] font-bold ${tone}`}>{value}</b>
      <span className="text-[0.85rem] text-muted">{label}</span>
    </div>
  )
}
