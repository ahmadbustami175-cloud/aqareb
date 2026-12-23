import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ReportDialog } from '../components/ReportDialog'
import { WatchArt } from '../components/WatchArt'
import { DIALS, STRAPS } from '../lib/catalog'
import { getPublic, type PublicProfile } from '../lib/community'
import { countWord } from '../lib/watchUtils'
import { useStore } from '../storeContext'

/** صفحة جامع ساعات: ساعاته (ماركة، موديل، لون الميناء، السوار) بدون أسعار أو صور */
export function Collector() {
  const { handle = '' } = useParams()
  const { profile, following, follow, unfollow } = useStore()
  // النتيجة مرتبطة باسم الصفحة: لما يتغير الاسم، النتيجة القديمة بتصير "قيد التحميل" تلقائياً
  const [res, setRes] = useState<{ handle: string; data: PublicProfile | null; err: boolean } | null>(null)
  const [reporting, setReporting] = useState(false)
  const key = handle.toLowerCase()
  const cur = res && res.handle === key ? res : null
  const data = cur ? cur.data : undefined
  const err = cur?.err ?? false

  useEffect(() => {
    let alive = true
    getPublic(key)
      .then((p) => alive && setRes({ handle: key, data: p, err: false }))
      .catch(() => alive && setRes({ handle: key, data: null, err: true }))
    return () => {
      alive = false
    }
  }, [key])

  const mine = !!profile.publicHandle && profile.publicHandle === handle.toLowerCase()
  const followed = following.includes(handle.toLowerCase())

  return (
    <>
      <Link to="/explore" className="btn btn-ghost inline-block">رجوع للاستكشاف</Link>
      {data === undefined ? (
        <p className="mt-4 text-muted">عم نحمّل...</p>
      ) : data === null ? (
        <div className="panel mt-4 text-center">
          <p role={err ? 'alert' : undefined} className={err ? 'text-warn' : ''}>
            {err ? 'تعذّر تحميل المجموعة. جرّب مرة ثانية.' : 'هالمجموعة مش عامة أو انحذفت.'}
          </p>
        </div>
      ) : (
        <div className="panel mt-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2>{data.displayName}</h2>
              <div className="ltr text-[0.9rem] text-muted">@{data.handle}</div>
              <div className="text-[0.85rem] text-muted">{countWord(data.watchCount, ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'])}</div>
            </div>
            {mine ? (
              <span className="text-[0.9rem] text-gold-text">هاي مجموعتك، هيك بيشوفها الناس</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button className={`btn btn-ghost ${followed ? 'btn-on' : ''}`} onClick={() => (followed ? unfollow(data.handle) : follow(data.handle))}>
                  {followed ? 'تتابعه ✓' : 'تابع'}
                </button>
                <button className="btn btn-danger" onClick={() => setReporting(true)}>إبلاغ</button>
              </div>
            )}
          </div>

          {data.watches.length ? (
            <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(145px,1fr))] gap-3.5">
              {data.watches.map((w, i) => (
                <div key={i} className="overflow-hidden rounded-md border border-line bg-page">
                  <div className="hero-bg flex aspect-[4/5] items-center justify-center">
                    <WatchArt dial={w.dial} strap={w.strap} width="62%" />
                  </div>
                  <div className="px-3 pb-3 pt-2.5 text-start">
                    <h3 className="m-0 font-display text-[1.2rem] font-bold">{w.brand}</h3>
                    <p className="m-0 text-[0.85rem] text-muted">{w.model}</p>
                    <p className="m-0 text-[0.8rem] text-muted">
                      ميناء {DIALS[w.dial]?.n ?? '—'}، {STRAPS[w.strap]?.n ?? '—'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-bg mt-5 px-2.5 py-10 text-center text-muted">ما في ساعات بالمجموعة بعد.</div>
          )}
        </div>
      )}
      {reporting && data && <ReportDialog handle={data.handle} onClose={() => setReporting(false)} />}
    </>
  )
}
