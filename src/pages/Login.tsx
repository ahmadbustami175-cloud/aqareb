import { useState } from 'react'
import { Brand } from '../components/Brand'
import { useAuth } from '../authContext'
import { ThemeToggle } from '../components/ThemeToggle'
import { appUrl, copyText, detectInAppBrowser } from '../lib/inAppBrowser'

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

/** شاشة تسجيل الدخول */
export function Login() {
  const { signIn, startGuest } = useAuth()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState<'yes' | 'no' | ''>('')
  // المتصفح الداخلي (إنستغرام، فيسبوك...): جوجل بتمنع الدخول منه، فما منعرض الزر
  const inApp = detectInAppBrowser()
  const url = appUrl()

  const copy = async () => setCopied((await copyText(url)) ? 'yes' : 'no')

  const go = async () => {
    setBusy(true)
    setErr('')
    const e = await signIn()
    if (e) setErr(e)
    setBusy(false)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center px-[18px] py-10">
      <div className="absolute left-3 top-3" style={{ marginTop: 'env(safe-area-inset-top, 0px)' }}>
        <ThemeToggle />
      </div>
      <Brand />
      <section className="panel text-center">
        <h2 className="text-[1.4rem]">أهلاً فيك</h2>
        <p className="mb-6 mt-2 text-[0.95rem] text-muted">
          سجّل دخولك بحساب جوجل لتنحفظ مجموعتك بحسابك وتوصلها من أي جهاز. كل واحد بيشوف مجموعته هو بس.
        </p>
        {inApp ? (
          <div role="alert" className="rounded border border-gold p-4 text-start">
            <h3 className="font-display text-[1.2rem] text-gold-text">افتح عقارب من المتصفح لتسجيل الدخول</h3>
            <p className="mt-2 text-[0.92rem] leading-7">
              جوجل بتمنع تسجيل الدخول من متصفح {inApp} الداخلي. اضغط النقاط الثلاث ⋮ ثم «افتح في المتصفح» (أو انسخ الرابط والصقه بمتصفحك).
            </p>
            <p className="ltr mt-3 select-all break-all rounded border border-line bg-page px-3 py-2 text-[0.85rem] text-muted">{url}</p>
            <button className="btn mt-3 w-full" onClick={copy}>
              {copied === 'yes' ? 'اننسخ الرابط ✓' : 'نسخ الرابط'}
            </button>
            {copied === 'no' && <p className="mt-2 text-[0.85rem] text-warn">ما زبط النسخ تلقائياً. اضغط مطولاً على الرابط فوق وانسخه.</p>}
          </div>
        ) : (
          <>
            <button
              className="mx-auto flex w-full max-w-[320px] items-center justify-center gap-3 rounded border border-field bg-white px-[18px] py-[11px] font-semibold text-[#1f1f1f] hover:bg-[#f6f3ea]"
              onClick={go}
              disabled={busy}
            >
              <GoogleG />
              {busy ? 'عم نفتح نافذة جوجل...' : 'الدخول بحساب Google'}
            </button>
            <p role="alert" className="mt-4 min-h-6 text-[0.88rem] text-warn">{err}</p>
          </>
        )}
        <button className="btn btn-ghost mx-auto mt-1 w-full max-w-[320px]" onClick={startGuest}>جرّب بدون حساب</button>
        <p className="mt-2 text-[0.8rem] text-muted">بوضع التجربة بياناتك بتضل على هالجهاز فقط، وميزات المجتمع و«شو ألبس؟» بتحتاج حساب.</p>
      </section>
      <p className="mt-5 text-center text-[0.8rem] text-muted">صور الساعات بتضل على جهازك فقط.{' '}
        <a className="text-gold-text underline" href="/privacy.html">سياسة الخصوصية</a>
      </p>
    </main>
  )
}
