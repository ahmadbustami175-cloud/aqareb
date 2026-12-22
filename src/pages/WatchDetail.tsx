import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Hero } from '../components/WatchArt'
import { DIALS, STRAPS } from '../lib/catalog'
import { readPhoto } from '../lib/photo'
import { dueInfo, money, toneClass, today } from '../lib/watchUtils'
import { chronoUrl, currencyOf, estimateOf, purchaseOf, sortedHistory } from '../lib/valuation'
import { useStore } from '../storeContext'

export function WatchDetail() {
  const { id } = useParams()
  const { watches, updateWatch, removeWatch } = useStore()
  const nav = useNavigate()
  const w = watches.find((x) => x.id === id)

  const [armed, setArmed] = useState(false)
  const [nowVal, setNowVal] = useState('')
  const [sDate, setSDate] = useState('')
  const [sNote, setSNote] = useState('')
  const [sCost, setSCost] = useState('')

  if (!w) {
    return (
      <div className="panel text-center">
        <p>ما لقينا هالساعة.</p>
        <button className="btn" onClick={() => nav('/')}>رجوع للمجموعة</button>
      </div>
    )
  }

  const info = dueInfo(w)
  const worn = w.worn || []
  const wornToday = worn.includes(today())
  const services = [...(w.services || [])].sort((a, b) => b.date.localeCompare(a.date))
  const cur = currencyOf(w)
  const price = purchaseOf(w)
  const est = estimateOf(w)
  const diff = price !== null && est !== null ? est - price : null
  const history = sortedHistory(w).reverse()

  const toggleWear = () => updateWatch(w.id, { worn: wornToday ? worn.filter((d) => d !== today()) : [...worn, today()] })
  const setPhoto = async (file: File | undefined) => {
    const p = await readPhoto(file)
    if (p) updateWatch(w.id, { photo: p })
  }
  const saveValue = () => {
    if (nowVal.trim() === '') return
    const n = +nowVal
    if (!isFinite(n) || n < 0) return
    // كل تحديث بينحفظ بالسجل مع تاريخ اليوم (تحديثان بنفس اليوم = الأخير بيحل محل الأول)
    const hist = sortedHistory(w).filter((x) => x.date !== today())
    updateWatch(w.id, { value: n, valueHistory: [...hist, { date: today(), value: n }] })
    setNowVal('')
  }
  const addService = () => {
    if (!sDate) return
    updateWatch(w.id, {
      services: [...(w.services || []), { date: sDate, note: sNote.trim() || 'صيانة', cost: +sCost || 0 }],
      last: !w.last || sDate > w.last ? sDate : w.last,
    })
    setSDate('')
    setSNote('')
    setSCost('')
  }

  return (
    <>
      <Link to="/" className="btn btn-ghost inline-block">رجوع للمجموعة</Link>
      <div className="panel mt-4">
        <div className="mx-auto mb-[18px] max-w-[360px]">
          <Hero watch={w} />
          <label className={`btn mt-2 block cursor-pointer text-center text-gold-ink ${w.photo ? 'btn-ghost !text-ink' : ''}`}>
            {w.photo ? 'تغيير الصورة' : 'إضافة صورة'}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const input = e.currentTarget
                setPhoto(input.files?.[0]).finally(() => {
                  input.value = '' // نصفّر الاختيار حتى يشتغل رفع نفس الملف مرة ثانية
                })
              }}
            />
          </label>
          {w.photo && (
            <button className="btn btn-danger mt-2 block w-full" onClick={() => updateWatch(w.id, { photo: undefined })}>
              حذف الصورة والرجوع للساعة الافتراضية
            </button>
          )}
        </div>

        <div className="fields mx-auto max-w-[360px]">
          <label>
            لون الميناء
            <select value={w.dial} onChange={(e) => updateWatch(w.id, { dial: e.target.value })}>
              {Object.entries(DIALS).map(([k, v]) => <option key={k} value={k}>{v.n}</option>)}
            </select>
          </label>
          <label>
            السوار
            <select value={w.strap || 'steel'} onChange={(e) => updateWatch(w.id, { strap: e.target.value })}>
              {Object.entries(STRAPS).map(([k, v]) => <option key={k} value={k}>{v.n}</option>)}
            </select>
          </label>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2>{w.brand}</h2>
            <div>{w.model}</div>
            <div className={toneClass(info.tone)}>{info.text}</div>
          </div>
          <Link to={`/edit/${w.id}`} className="btn btn-ghost">تعديل</Link>
        </div>

        <dl className="my-[18px] grid grid-cols-[auto_1fr] gap-x-[18px] gap-y-1">
          <dt className="text-muted">الرقم التسلسلي</dt><dd className="ltr m-0">{w.serial || '—'}</dd>
          <dt className="text-muted">تاريخ الشراء</dt><dd className="m-0">{w.date}</dd>
          {w.ref && <><dt className="text-muted">الرقم المرجعي</dt><dd className="ltr m-0">{w.ref}</dd></>}
          <dt className="text-muted">سعر الشراء</dt><dd className="m-0">{price !== null ? money(price, cur) : '—'}</dd>
          <dt className="text-muted">دورة الصيانة</dt><dd className="m-0">كل {w.int} سنوات</dd>
          <dt className="text-muted">القيمة الحالية</dt>
          <dd className="m-0">
            {est !== null ? money(est, cur) : '—'}
            {diff !== null && <span className={diff < 0 ? 'text-warn' : ''}> ({diff < 0 ? '−' : '+'}{money(Math.abs(diff), cur)})</span>}
          </dd>
          <dt className="text-muted">مرات اللبس</dt>
          <dd className="m-0">{worn.length}{worn.length ? ` (آخر مرة ${[...worn].sort().pop()})` : ''}</dd>
        </dl>

        <div className="mb-5">
          <button className="btn" onClick={toggleWear}>{wornToday ? 'ألغِ لبس اليوم' : 'لبستها اليوم'}</button>
        </div>

        <h2 className="text-[1.3rem]">تحديث القيمة</h2>
        <div className="mb-5 mt-2 flex flex-wrap items-end gap-2.5">
          <label className="min-w-[180px] flex-1">
            تقدير السعر اليوم ({cur})
            <input type="number" min="0" step="any" inputMode="decimal" placeholder={est !== null ? String(est) : ''} value={nowVal} onChange={(e) => setNowVal(e.target.value)} />
          </label>
          <button className="btn btn-ghost" onClick={saveValue} disabled={nowVal.trim() === ''}>تحديث القيمة</button>
          <a className="btn btn-ghost" href={chronoUrl(w)} target="_blank" rel="noopener noreferrer">شوف سعر السوق</a>
        </div>
        {history.length > 0 && (
          <ul className="-mt-2 mb-5 list-none space-y-0.5 p-0 text-[0.9rem] text-muted">
            {history.map((h) => (
              <li key={h.date}>{h.date}: <span className="text-ink">{money(h.value, cur)}</span></li>
            ))}
          </ul>
        )}
        <p className="-mt-3 mb-5 text-[0.8rem] text-muted">تقديرات أدخلتها أنت، وليست تقييماً رسمياً.</p>

        <h2 className="text-[1.3rem]">العلبة والأوراق</h2>
        <div className="mb-5 mt-2.5 flex flex-wrap gap-[18px]">
          {([['box', 'العلبة'], ['card', 'كرت الضمان'], ['inv', 'الفاتورة']] as const).map(([k, n]) => (
            <label key={k} className="flex items-center gap-1.5 text-base text-ink">
              <input
                type="checkbox"
                className="m-0 size-4 accent-gold"
                checked={!!w.box?.[k]}
                onChange={(e) => updateWatch(w.id, { box: { ...w.box, [k]: +e.target.checked } })}
              />
              {n}
            </label>
          ))}
        </div>

        <h2 className="text-[1.3rem]">سجل الصيانة</h2>
        {services.length ? (
          <ul className="mb-[18px] mt-2.5 list-none p-0">
            {services.map((s, i) => (
              <li key={i} className="flex justify-between gap-3 border-b border-line py-2.5">
                <span>{s.date}: {s.note}</span>
                <span>{s.cost ? money(s.cost) : ''}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-[22px] mt-1 text-[0.88rem] text-muted">ما في صيانة مسجّلة. سجّل أول صيانة من هون.</p>
        )}
        <div className="fields">
          <label>تاريخ الصيانة<input type="date" value={sDate} onChange={(e) => setSDate(e.target.value)} /></label>
          <label>ماذا تم؟<input placeholder="مثال: تنظيف وزيت" value={sNote} onChange={(e) => setSNote(e.target.value)} /></label>
          <label>التكلفة ($)<input type="number" min="0" step="50" value={sCost} onChange={(e) => setSCost(e.target.value)} /></label>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button className="btn" onClick={addService}>إضافة صيانة</button>
          {armed ? (
            <>
              <button className="btn btn-danger" onClick={() => { removeWatch(w.id); nav('/') }}>تأكيد حذف الساعة</button>
              <button className="btn btn-ghost" onClick={() => setArmed(false)}>تراجع</button>
            </>
          ) : (
            <button className="btn btn-danger" onClick={() => setArmed(true)}>حذف الساعة</button>
          )}
        </div>
      </div>
    </>
  )
}
