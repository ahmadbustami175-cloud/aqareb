import { Link, useNavigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { Hero } from '../components/WatchArt'
import { due, dueInfo, money, toneClass, today, val } from '../lib/watchUtils'
import { byCurrency, currencyOf } from '../lib/valuation'
import { useStore } from '../storeContext'

export function Collection() {
  const { watches, updateWatch } = useStore()
  const nav = useNavigate()

  // لا نجمع عملات مختلفة: الأرقام هون للعملة الأكثر استخداماً، وباقي العملات بصفحة «قيمة مجموعتي»
  const groups = byCurrency(watches)
  const main = groups[0]
  const mainCur = main?.cur ?? 'USD'
  const mainWatches = main?.watches ?? []
  const total = mainWatches.reduce((a, w) => a + (+w.price || 0), 0)
  const cur = mainWatches.reduce((a, w) => a + val(w), 0)
  const pl = cur - total
  const top = [...watches].sort((a, b) => (b.worn || []).length - (a.worn || []).length)[0]
  const soon = watches
    .map((w) => ({ w, d: due(w) }))
    .filter((x): x is { w: typeof x.w; d: Date } => x.d !== null)
    .sort((a, b) => a.d.getTime() - b.d.getTime())[0]
  const todayWatch = watches.find((x) => (x.worn || []).includes(today()))

  const toggleWear = (id: string) => {
    const w = watches.find((x) => x.id === id)
    if (!w) return
    const t = today()
    const worn = w.worn || []
    updateWatch(id, { worn: worn.includes(t) ? worn.filter((d) => d !== t) : [...worn, t] })
  }

  return (
    <>
      <Brand />
      <button className="btn fixed bottom-[calc(72px+env(safe-area-inset-bottom,0px))] end-[18px] z-[4] px-5 py-3 shadow-[0_4px_14px_#0003]" onClick={() => nav('/add')}>
        + إضافة ساعة
      </button>
      <p className="mb-[22px] text-[0.88rem] text-muted">مجموعتك محفوظة بحسابك وبتوصلها من أي جهاز. صور الساعات بتضل على هالجهاز فقط.</p>

      <div className="mb-3.5 flex justify-center">
        <button className="btn btn-ghost" onClick={() => nav('/share')} disabled={!watches.length}>
          شارك مجموعتي
        </button>
        <Link to="/value" className="btn btn-ghost ms-2.5">قيمة مجموعتي</Link>
      </div>

      <section className="panel mb-5">
        <h2 className="text-[1.2rem]">ساعة اليوم</h2>
        {todayWatch ? (
          <div className="mt-2.5 flex items-center gap-3.5">
            <div className="w-[90px]">
              <Hero watch={todayWatch} hint={false} />
            </div>
            <div>
              <b>{todayWatch.brand}</b>
              <div className="text-[0.88rem] text-muted">{todayWatch.model}</div>
            </div>
          </div>
        ) : (
          <p className="mt-1.5 text-[0.88rem] text-muted">ما اخترت ساعة اليوم. اضغط "لبستها اليوم" على أي ساعة.</p>
        )}
      </section>

      <div className="gold-rule mb-6 flex flex-wrap gap-7 pb-[30px] pt-3.5">
        <Stat value={String(watches.length)} label="ساعات" />
        <Stat value={money(cur, mainCur)} label={groups.length > 1 ? `القيمة الحالية (${mainCur})` : 'القيمة الحالية'} />
        <Stat value={(pl < 0 ? '−' : '+') + money(Math.abs(pl), mainCur)} label="الربح أو الخسارة" tone={pl < 0 ? 'text-warn' : 'text-tq'} />
        {top && (top.worn || []).length > 0 && <Stat value={top.brand} label={`الأكثر لبساً (${top.worn.length} مرة)`} />}
        {soon && <Stat value={`${soon.w.brand} ${soon.w.model}`} label={dueInfo(soon.w).text} />}
      </div>

      {watches.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(165px,1fr))] gap-3.5">
          {watches.map((w) => {
            const info = dueInfo(w)
            const wornToday = (w.worn || []).includes(today())
            return (
              <div key={w.id}>
                <Link to={`/watch/${w.id}`} className="block overflow-hidden rounded-md border border-line bg-surface hover:border-gold">
                  <Hero watch={w} rounded="rounded-none" />
                  <div className="px-3 pb-3 pt-2.5 text-start">
                    <h3 className="m-0 font-display text-[1.2rem] font-bold">{w.brand}</h3>
                    <p className="m-0 text-[0.85rem] text-muted">{w.model}</p>
                    <p className={`m-0 text-[0.8rem] ${toneClass(info.tone) || 'text-muted'}`}>{info.text}</p>
                    <p className="m-0 text-[0.8rem] text-muted">لبستها {(w.worn || []).length} مرة</p>
                    <p className="m-0 text-[0.8rem] text-muted">القيمة {money(val(w), currencyOf(w))}</p>
                  </div>
                </Link>
                <button className={`btn btn-ghost mt-1.5 w-full px-2.5 py-1.5 ${wornToday ? 'btn-on' : ''}`} onClick={() => toggleWear(w.id)}>
                  {wornToday ? 'لبستها اليوم ✓' : 'لبستها اليوم'}
                </button>
              </div>
            )
          })}
        </div>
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
