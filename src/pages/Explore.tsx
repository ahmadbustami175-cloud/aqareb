import { useEffect, useState } from 'react'
import { Brand } from '../components/Brand'
import { CollectorCard } from '../components/CollectorCard'
import { getPublic, listPublic, type PublicProfile } from '../lib/community'
import { useStore } from '../storeContext'

type Tab = 'new' | 'following'

export function Explore() {
  const { following, profile } = useStore()
  const [tab, setTab] = useState<Tab>('new')
  const [reload, setReload] = useState(0)
  const followKey = following.join(',')
  const key = `${tab}|${followKey}|${reload}`
  // النتيجة مرتبطة بالمفتاح: أي تغيير (تبويب، متابعة، تحديث) بيعتبرها "قيد التحميل" تلقائياً
  const [res, setRes] = useState<{ key: string; items: PublicProfile[]; err: boolean } | null>(null)
  const cur = res && res.key === key ? res : null
  const items = cur ? cur.items : null
  const err = cur?.err ? 'تعذّر تحميل المجموعات. تأكد من الإنترنت وجرّب مرة ثانية.' : ''

  useEffect(() => {
    let alive = true
    const run = async () => {
      if (tab === 'new') return listPublic(30)
      // اللي بتابعهم: ما بيظهر إلا اللي مجموعته عامة هلق
      const found = await Promise.all(followKey ? followKey.split(',').map((h) => getPublic(h).catch(() => null)) : [])
      return found.filter((x): x is PublicProfile => x !== null)
    }
    run()
      .then((list) => alive && setRes({ key, items: list, err: false }))
      .catch(() => alive && setRes({ key, items: [], err: true }))
    return () => {
      alive = false
    }
  }, [tab, followKey, key])

  return (
    <>
      <Brand />
      <h2 className="mb-1 text-[1.6rem]">استكشف</h2>
      <p className="mb-4 text-[0.88rem] text-muted">مجموعات الناس اللي اختاروا يشاركوها. بتشوف الماركة والموديل واللون فقط، بدون أسعار أو صور.</p>
      <div role="tablist" className="mb-4 flex gap-2">
        {([['new', 'الأحدث'], ['following', 'أتابعهم']] as const).map(([k, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`btn btn-ghost ${tab === k ? '!border-gold !text-gold-text' : ''}`} onClick={() => setTab(k)}>
            {n}
          </button>
        ))}
        <button className="btn btn-ghost ms-auto" onClick={() => setReload((n) => n + 1)}>تحديث</button>
      </div>
      {err && <p role="alert" className="text-warn">{err}</p>}
      {items === null ? (
        <p className="text-muted">عم نحمّل...</p>
      ) : items.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3.5">
          {items.map((p) => (
            <CollectorCard key={p.handle} p={p} mine={p.handle === profile.publicHandle} />
          ))}
        </div>
      ) : (
        !err && (
          <div className="empty-bg px-2.5 py-10 text-center text-muted">
            {tab === 'new' ? 'ما في مجموعات عامة بعد. كون أنت الأول: فعّل "اجعل مجموعتي عامة" من ملفي.' : 'ما عم تتابع حدا لسا، أو مجموعاتهم صارت خاصة.'}
          </div>
        )
      )}
    </>
  )
}
