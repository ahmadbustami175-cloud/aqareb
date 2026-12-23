import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../authContext'
import { makeShareCard } from '../lib/shareCard'
import { useTheme } from '../theme'
import { useStore } from '../storeContext'

type Card = { url: string; blob: Blob }

export function ShareCard() {
  const { watches, profile } = useStore()
  const { user } = useAuth()
  const { theme } = useTheme()
  const ownerName = (profile.name || user?.displayName || '').trim()
  const [showValue, setShowValue] = useState(false)
  const [showName, setShowName] = useState(false)
  const [card, setCard] = useState<Card | null>(null)
  const [failed, setFailed] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let alive = true
    makeShareCard(watches, showValue, showName ? ownerName : '')
      .then((r) => {
        if (alive) {
          setCard(r)
          setFailed(false)
        }
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [watches, showValue, showName, ownerName, theme])

  const send = async () => {
    if (!card) return
    const file = new File([card.blob], 'aqareb.png', { type: 'image/png' })
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'عقارب' })
        return
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return // المستخدم ألغى المشاركة
    }
    setMsg('المشاركة المباشرة مو متاحة هون. اضغط "حفظ الصورة" أو اضغط مطولاً على الصورة.')
  }

  const save = async () => {
    if (!card) return
    // داخل صفحة المعاينة على claude.ai التحميل المباشر ممنوع، فنستعمل ميزة "downloads" الخاصة بالمنصة
    try {
      const downloads = await window.claude?.use?.('downloads')
      if (downloads) {
        await downloads.save({ filename: 'aqareb.png', data: card.blob })
        setMsg('تم حفظ الصورة.')
        return
      }
    } catch (e) {
      const code = (e as { code?: string } | null)?.code
      if (code === 'declined') return setMsg('تم إلغاء الحفظ.')
      return setMsg('تعذّر حفظ الصورة هون. اضغط مطولاً على الصورة لحفظها.')
    }
    // خارج المنصة (متصفح عادي): تحميل عادي
    try {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(card.blob)
      a.download = 'aqareb.png'
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      setMsg('')
    } catch {
      setMsg('اضغط مطولاً على الصورة لحفظها.')
    }
  }

  return (
    <>
      <Link to="/" className="btn btn-ghost inline-block">رجوع</Link>
      <div className="panel mt-4 text-center">
        <h2>بطاقة المشاركة</h2>
        <p className="mb-[22px] mt-1 text-[0.88rem] text-muted">اضغط مطولاً على الصورة لحفظها، أو استخدم الأزرار.</p>
        {card ? (
          <img src={card.url} alt="بطاقة المجموعة" className="mx-auto w-full max-w-[420px] rounded-lg" />
        ) : (
          <div className="mx-auto flex aspect-[4/5] w-full max-w-[420px] items-center justify-center rounded-lg bg-page text-muted">
            {failed ? 'تعذّر إنشاء البطاقة' : 'عم أجهّز البطاقة...'}
          </div>
        )}
        <div className="my-3.5 flex flex-wrap justify-center gap-x-[18px] gap-y-2">
          <label className="flex items-center gap-1.5 text-base text-ink">
            <input type="checkbox" className="m-0 size-4 accent-gold" checked={showValue} onChange={(e) => setShowValue(e.target.checked)} />
            إظهار قيمة المجموعة
          </label>
          {ownerName && (
            <label className="flex items-center gap-1.5 text-base text-ink">
              <input type="checkbox" className="m-0 size-4 accent-gold" checked={showName} onChange={(e) => setShowName(e.target.checked)} />
              إظهار اسمي
            </label>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          <button className="btn" onClick={send} disabled={!card}>مشاركة</button>
          <button className="btn btn-ghost" onClick={save} disabled={!card}>حفظ الصورة</button>
        </div>
        <p className="mt-3 min-h-6 text-[0.88rem] text-muted" role="status">{msg}</p>
      </div>
    </>
  )
}
