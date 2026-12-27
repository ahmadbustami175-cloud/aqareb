import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../authContext'
import { Brand } from '../components/Brand'
import { deleteAccount } from '../lib/deleteAccount'
import { handleError, NAME_MAX, normalizeHandle, saveIdentity, setPublic } from '../lib/community'
import { ThemePicker } from '../components/ThemeToggle'
import { countWord } from '../lib/watchUtils'
import { useStore } from '../storeContext'

/** ملفي: الاسم، الاسم المستعار، ومفتاح "اجعل مجموعتي عامة" (مطفي افتراضياً) */
export function Profile() {
  const { guest } = useStore()
  return guest ? <GuestProfile /> : <AccountProfile />
}

/** ملف الضيف: الاسم والنبذة محلياً فقط */
function GuestProfile() {
  const { profile, updateProfile } = useStore()
  const { exitGuest } = useAuth()
  const [name, setName] = useState(profile.name)
  const [saved, setSaved] = useState(false)
  return (
    <>
      <Brand />
      <h2 className="mb-4 text-[1.6rem]">ملفي</h2>
      <section className="panel">
        <h2 className="text-[1.2rem]">معلوماتي</h2>
        <div className="fields">
          <label>
            الاسم الظاهر
            <input value={name} maxLength={NAME_MAX} onChange={(e) => { setName(e.target.value); setSaved(false) }} />
          </label>
        </div>
        <p role="status" className="min-h-6 text-[0.9rem] text-tq">{saved ? 'انحفظ على هذا الجهاز.' : ''}</p>
        <button className="btn" onClick={() => { updateProfile({ name: name.trim() }); setSaved(true) }} disabled={name.trim() === profile.name}>حفظ</button>
      </section>
      <section className="panel mt-4">
        <h2 className="text-[1.2rem]">المظهر</h2>
        <ThemePicker />
      </section>
      <section className="panel mt-4">
        <h2 className="text-[1.2rem]">الحساب</h2>
        <p className="mt-2 text-[0.92rem] text-muted">أنت بوضع التجربة: مجموعتك محفوظة على هالجهاز فقط. سجّل دخول لتحفظها بحسابك وتوصلها من أي جهاز وتستخدم المجتمع و«شو ألبس؟». صور الساعات بتضل على هالجهاز.</p>
        <button className="btn mt-3" onClick={exitGuest}>سجّل دخول للحفظ</button>
        <p className="mt-3 text-[0.85rem] text-muted"><a className="text-gold-text underline" href="/privacy.html">سياسة الخصوصية</a></p>
      </section>
    </>
  )
}

function AccountProfile() {
  const { uid, profile, watches, notifyError } = useStore()
  const { user } = useAuth()
  const [delOpen, setDelOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [delErr, setDelErr] = useState('')
  const [name, setName] = useState(profile.name)
  const [handle, setHandle] = useState(profile.publicHandle)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  const h = normalizeHandle(handle)
  const dirty = name.trim() !== profile.name || h !== profile.publicHandle
  const canPublish = !!profile.publicHandle && !!profile.name.trim() && !dirty

  const save = async () => {
    setMsg(null)
    if (!name.trim()) return setMsg({ ok: false, text: 'اكتب الاسم الظاهر أولاً.' })
    if (h) {
      const e = handleError(h)
      if (e) return setMsg({ ok: false, text: e })
    } else if (profile.isPublic) {
      return setMsg({ ok: false, text: 'لازم يضل عندك اسم مستعار طالما مجموعتك عامة. اطفي "عامة" أولاً.' })
    }
    setSaving(true)
    try {
      await saveIdentity(uid, profile, name, h, watches)
      setHandle(h)
      setMsg({ ok: true, text: 'انحفظ.' })
    } catch {
      // الرفض من القواعد غالباً معناه الاسم المستعار محجوز لحدا ثاني
      setMsg({ ok: false, text: 'ما قدرنا نحفظ. غالباً الاسم المستعار "' + h + '" محجوز لحدا ثاني، جرّب اسم ثاني.' })
    }
    setSaving(false)
  }

  const toggle = async (on: boolean) => {
    setBusy(true)
    try {
      await setPublic(uid, profile, watches, on)
      setConfirming(false)
    } catch {
      notifyError(on ? 'تعذّر نشر مجموعتك. جرّب مرة ثانية.' : 'تعذّر إخفاء مجموعتك. جرّب مرة ثانية.')
    }
    setBusy(false)
  }

  const removeAccount = async () => {
    if (!user) return
    setDeleting(true)
    setDelErr('')
    const e = await deleteAccount(user, profile.publicHandle)
    if (e) setDelErr(e)
    setDeleting(false) // عند النجاح بيتسجّل الخروج تلقائياً وبترجع شاشة الدخول
  }

  return (
    <>
      <Brand />
      <h2 className="mb-4 text-[1.6rem]">ملفي</h2>

      <section className="panel">
        <h2 className="text-[1.2rem]">معلوماتي</h2>
        <div className="fields">
          <label>
            الاسم الظاهر
            <input value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            الاسم المستعار (للصفحة العامة)
            <input className="ltr" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="username" autoCapitalize="none" spellCheck={false} />
          </label>
        </div>
        <p className="text-[0.82rem] text-muted">الاسم المستعار: حروف إنجليزية وأرقام ونقطة وشرطة سفلية، من 3 إلى 20 خانة، وما بيتكرر عند حدا.</p>
        <p role="status" className={`min-h-6 text-[0.9rem] ${msg?.ok ? 'text-tq' : 'text-warn'}`}>{msg?.text}</p>
        <button className="btn" onClick={save} disabled={saving || !dirty}>{saving ? 'عم نحفظ...' : 'حفظ'}</button>
      </section>

      <section className="panel mt-4">
        <h2 className="text-[1.2rem]">المظهر</h2>
        <ThemePicker />
      </section>

      <section className="panel mt-4">
        <h2 className="text-[1.2rem]">مجموعتك</h2>
        <p className="mt-2 text-[0.92rem] text-muted">مجموعتك محفوظة بحسابك وبتوصلها من أي جهاز. صور الساعات بتضل على هالجهاز فقط.</p>
      </section>

      <section className="panel mt-4">
        <h2 className="text-[1.2rem]">الخصوصية</h2>
        <p className="mt-2 text-[0.95rem]">
          {profile.isPublic ? (
            <>مجموعتك <b className="text-gold-text">عامة</b>. الناس المسجّلين بيقدروا يشوفوها.</>
          ) : (
            <>مجموعتك <b className="text-gold-text">خاصة</b>. ما حدا بيشوفها غيرك.</>
          )}
        </p>

        <label className={`mt-3 flex items-center gap-2 text-base text-ink ${!canPublish && !profile.isPublic ? 'opacity-60' : ''}`}>
          <input
            type="checkbox"
            role="switch"
            className="m-0 size-5 accent-gold"
            checked={profile.isPublic || confirming}
            disabled={busy || (!canPublish && !profile.isPublic)}
            onChange={(e) => {
              if (e.target.checked) setConfirming(true)
              else if (confirming) setConfirming(false)
              else void toggle(false)
            }}
          />
          اجعل مجموعتي عامة
        </label>
        {!canPublish && !profile.isPublic && (
          <p className="mt-2 text-[0.82rem] text-muted">احفظ الاسم الظاهر والاسم المستعار أولاً عشان تقدر تفعّلها.</p>
        )}

        {confirming && !profile.isPublic && (
          <div className="mt-4 rounded border border-gold p-3.5">
            <b>رح يصير عام للناس المسجّلين:</b>
            <ul className="my-2 list-disc ps-5 text-[0.92rem]">
              <li>الاسم الظاهر: <b>{profile.name}</b></li>
              <li>الاسم المستعار: <b className="ltr inline-block">@{profile.publicHandle}</b></li>
              <li>قائمة ساعاتك ({countWord(watches.length, ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'])}): الماركة والموديل ولون الميناء والسوار فقط</li>
            </ul>
            <b>ما رح يظهر أبداً:</b>
            <p className="my-1 text-[0.92rem] text-muted">الإيميل، الأسعار والقيمة، الصور، الأرقام التسلسلية، أيام اللبس، والصيانة.</p>
            <p className="my-1 text-[0.85rem] text-muted">بتقدر ترجّعها خاصة بأي وقت.</p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <button className="btn" onClick={() => void toggle(true)} disabled={busy}>{busy ? 'عم أنشر...' : 'تأكيد وجعلها عامة'}</button>
              <button className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={busy}>إلغاء</button>
            </div>
          </div>
        )}

        {profile.isPublic && profile.publicHandle && (
          <Link to={`/u/${profile.publicHandle}`} className="btn btn-ghost mt-4 inline-block">شوف صفحتي كما يراها الناس</Link>
        )}
      </section>

      <section className="panel mt-4">
        <h2 className="text-[1.2rem]">حذف الحساب</h2>
        <p className="mt-2 text-[0.92rem] text-muted">
          بتقدر تحذف حسابك وكل بياناتك نهائياً بأي وقت. تفاصيل أكتر بـ <a className="text-gold-text underline" href="/privacy.html">سياسة الخصوصية</a>.
        </p>
        {!delOpen ? (
          <button className="btn btn-danger mt-3" onClick={() => setDelOpen(true)}>حذف حسابي</button>
        ) : (
          <div className="mt-3 rounded border border-warn p-3.5">
            <b className="text-warn">رح ينحذف نهائياً وما في رجعة:</b>
            <ul className="my-2 list-disc ps-5 text-[0.92rem]">
              <li>كل ساعاتك وقائمة أمنياتك وملفك ({countWord(watches.length, ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'])})</li>
              <li>صفحتك العامة واسمك المستعار (إن وُجدت)</li>
              <li>المتابعات، وصور الساعات من هذا الجهاز</li>
              <li>حساب الدخول نفسه</li>
            </ul>
            <p className="text-[0.85rem] text-muted">رح نطلب منك تأكيد بحساب جوجل قبل الحذف.</p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <button className="btn btn-danger" onClick={() => void removeAccount()} disabled={deleting}>
                {deleting ? 'عم نحذف...' : 'نعم، احذف حسابي وبياناتي'}
              </button>
              <button className="btn btn-ghost" onClick={() => setDelOpen(false)} disabled={deleting}>تراجع</button>
            </div>
            {delErr && <p role="alert" className="mt-3 text-[0.9rem] text-warn">{delErr}</p>}
          </div>
        )}
      </section>
    </>
  )
}
