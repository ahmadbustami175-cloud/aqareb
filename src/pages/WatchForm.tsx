import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { DIALS, STRAPS } from '../lib/catalog'
import { CURRENCIES, currencyOf, estimateOf, sortedHistory } from '../lib/valuation'
import { readPhoto } from '../lib/photo'
import { newId, today } from '../lib/watchUtils'
import { useStore } from '../storeContext'
import type { Watch, WishItem } from '../types'

type FormState = {
  brand: string
  model: string
  serial: string
  date: string
  price: string
  dial: string
  strap: string
  int: string
  last: string
  value: string
  currency: string
  ref: string
  box: boolean
  card: boolean
  inv: boolean
}

const empty: FormState = {
  brand: '', model: '', serial: '', date: '', price: '', dial: 'black', strap: 'steel',
  int: '5', last: '', value: '', currency: 'USD', ref: '', box: false, card: false, inv: false,
}

const fromWatch = (w: Watch): FormState => ({
  brand: w.brand, model: w.model, serial: w.serial, date: w.date, price: w.price ? String(w.price) : '',
  dial: w.dial, strap: w.strap || 'steel', int: String(w.int), last: w.last, value: estimateOf(w) != null ? String(estimateOf(w)) : '',
  currency: currencyOf(w), ref: w.ref ?? '',
  box: !!w.box?.box, card: !!w.box?.card, inv: !!w.box?.inv,
})

/** إضافة ساعة جديدة، أو تعديل ساعة موجودة (إذا فيه id بالرابط) */
export function WatchForm() {
  const { id } = useParams()
  const { watches, addWatch, updateWatch, removeWish } = useStore()
  const nav = useNavigate()
  const location = useLocation()
  const existing = id ? watches.find((w) => w.id === id) : undefined
  // قادمين من قائمة الأمنيات بزر "اشتريتها"
  const draft = (location.state as { draft?: WishItem } | null)?.draft

  const [f, setF] = useState<FormState>(() =>
    existing ? fromWatch(existing) : { ...empty, model: draft?.name ?? '', price: +(draft?.price ?? 0) > 0 ? String(+(draft?.price ?? 0)) : '' },
  )
  const [file, setFile] = useState<File | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (id && !existing) {
    return (
      <div className="panel text-center">
        <p>ما لقينا هالساعة.</p>
        <button className="btn" onClick={() => nav('/')}>رجوع للمجموعة</button>
      </div>
    )
  }

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!f.brand.trim() || !f.model.trim()) return setErr('اكتب الماركة والموديل أولاً.')
    if (!f.date) return setErr('اختر تاريخ الشراء.')
    setErr('')
    setBusy(true)
    const photo = await readPhoto(file)
    const box = { box: +f.box, card: +f.card, inv: +f.inv }
    const base = {
      brand: f.brand.trim(), model: f.model.trim(), serial: f.serial.trim(), date: f.date,
      price: +f.price || 0, dial: f.dial,
      strap: f.strap, int: +f.int || 5, last: f.last, box,
      currency: f.currency, ref: f.ref.trim(),
    }
    // القيمة التقديرية اختيارية: إذا تغيّرت نسجّلها بالسجل مع تاريخ اليوم
    const newVal = f.value.trim() === '' ? null : Math.max(0, +f.value || 0)
    const oldVal = existing ? estimateOf(existing) : null
    const valuePatch: Partial<Watch> = {}
    if (newVal !== null && newVal !== oldVal) {
      valuePatch.value = newVal
      const hist = existing ? sortedHistory(existing).filter((x) => x.date !== today()) : []
      valuePatch.valueHistory = [...hist, { date: today(), value: newVal }]
    }
    if (existing) {
      updateWatch(existing.id, { ...base, ...valuePatch, ...(photo ? { photo } : {}) })
      nav(`/watch/${existing.id}`)
    } else {
      addWatch({
        id: newId(), ...base, ...valuePatch, photo: photo || undefined, worn: [],
        services: f.last ? [{ date: f.last, note: 'آخر صيانة مسجّلة', cost: 0 }] : [],
      })
      if (draft) removeWish(draft.id)
      nav('/')
    }
  }

  const cancel = () => nav(existing ? `/watch/${existing.id}` : '/')

  return (
    <>
      <h2>{existing ? 'تعديل الساعة' : 'إضافة ساعة'}</h2>
      <form className="panel mt-4" onSubmit={submit} noValidate>
        <div className="fields">
          <label>
            الماركة
            <input value={f.brand} onChange={(e) => set('brand', e.target.value)} placeholder="مثال: Omega" />
          </label>
          <label>
            الموديل
            <input value={f.model} onChange={(e) => set('model', e.target.value)} placeholder="مثال: Seamaster 300" />
          </label>
          <label>
            الرقم التسلسلي
            <input className="ltr" value={f.serial} onChange={(e) => set('serial', e.target.value)} />
          </label>
          <label>
            تاريخ الشراء
            <input type="date" value={f.date} onChange={(e) => set('date', e.target.value)} />
          </label>
          <label>
            سعر الشراء (اختياري)
            <input type="number" min="0" step="any" inputMode="decimal" value={f.price} onChange={(e) => set('price', e.target.value)} />
          </label>
          <label>
            العملة
            <select value={f.currency} onChange={(e) => set('currency', e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
              ))}
            </select>
          </label>
          <label>
            الرقم المرجعي (اختياري)
            <input className="ltr" value={f.ref} onChange={(e) => set('ref', e.target.value)} placeholder="مثال: 311.30.42.30.01.005" />
          </label>
          <label>
            لون الميناء
            <select value={f.dial} onChange={(e) => set('dial', e.target.value)}>
              {Object.entries(DIALS).map(([k, v]) => (
                <option key={k} value={k}>{v.n}</option>
              ))}
            </select>
          </label>
          <label>
            السوار
            <select value={f.strap} onChange={(e) => set('strap', e.target.value)}>
              {Object.entries(STRAPS).map(([k, v]) => (
                <option key={k} value={k}>{v.n}</option>
              ))}
            </select>
          </label>
          <label>
            الصيانة كل (سنوات)
            <input type="number" min="1" value={f.int} onChange={(e) => set('int', e.target.value)} />
          </label>
          <label>
            تاريخ آخر صيانة (اختياري)
            <input type="date" value={f.last} onChange={(e) => set('last', e.target.value)} />
          </label>
          <label>
            {existing?.photo ? 'تغيير صورة الساعة (اختياري)' : 'صورة الساعة (بتخلي مجموعتك أحلى)'}
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          <label>
            القيمة الحالية التقديرية (اختياري)
            <input type="number" min="0" step="any" inputMode="decimal" placeholder="تقدير منّك، مو تقييم رسمي" value={f.value} onChange={(e) => set('value', e.target.value)} />
          </label>
          <div className="col-span-full flex flex-wrap gap-[18px]">
            {([['box', 'معي العلبة'], ['card', 'معي كرت الضمان'], ['inv', 'معي الفاتورة']] as const).map(([k, n]) => (
              <label key={k} className="flex items-center gap-1.5 text-base text-ink">
                <input type="checkbox" className="m-0 size-4 accent-gold" checked={f[k]} onChange={(e) => set(k, e.target.checked)} />
                {n}
              </label>
            ))}
          </div>
        </div>
        <p role="alert" className="min-h-6 text-warn">{err}</p>
        <div className="mt-2 flex flex-wrap gap-2.5">
          <button className="btn" type="submit" disabled={busy}>{existing ? 'حفظ التعديلات' : 'حفظ الساعة'}</button>
          <button className="btn btn-ghost" type="button" onClick={cancel}>إلغاء</button>
        </div>
      </form>
    </>
  )
}
