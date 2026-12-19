import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { money, newId } from '../lib/watchUtils'
import { useStore } from '../storeContext'

export function Wishlist() {
  const { wishlist, addWish, removeWish } = useStore()
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [price, setPrice] = useState('0')
  const [note, setNote] = useState('')

  const total = wishlist.reduce((a, x) => a + (+x.price || 0), 0)

  const add = () => {
    const n = name.trim()
    if (!n) return
    addWish({ id: newId(), name: n, price: +price || 0, note: note.trim() })
    setName('')
    setPrice('0')
    setNote('')
  }

  return (
    <>
      <Brand />
      <div className="gold-rule mb-6 flex flex-wrap gap-7 pb-[30px] pt-3.5">
        <div>
          <b className="block font-kufi text-[1.6rem] font-bold">{wishlist.length}</b>
          <span className="text-[0.85rem] text-muted">ساعات بالانتظار</span>
        </div>
        <div>
          <b className="block font-kufi text-[1.6rem] font-bold">{money(total)}</b>
          <span className="text-[0.85rem] text-muted">مجموع الأسعار المتوقعة</span>
        </div>
      </div>

      <form
        className="panel"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <div className="fields">
          <label>
            الساعة
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: Omega Seamaster 300" />
          </label>
          <label>
            السعر المتوقع ($)
            <input type="number" min="0" step="500" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label>
            ملاحظة
            <input value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>
        <button className="btn" type="submit">
          إضافة للقائمة
        </button>
      </form>

      {wishlist.length ? (
        <ul className="mt-[18px] list-none p-0">
          {wishlist.map((x) => (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2.5">
              <span>
                <b>{x.name}</b>
                {x.note ? '، ' + x.note : ''}
              </span>
              <span className="flex flex-wrap items-center gap-2">
                {money(x.price)}
                <button className="btn btn-ghost" onClick={() => nav('/add', { state: { draft: x } })}>
                  اشتريتها
                </button>
                <button className="btn btn-danger" onClick={() => removeWish(x.id)}>
                  حذف
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-bg mt-[18px] px-2.5 py-10 text-center text-muted">القائمة فاضية. أضف ساعة بتحلم فيها.</div>
      )}
    </>
  )
}
