import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { getAllLimits, type AllLimits, type ModeLimits } from '../lib/ai'

function Card({ to, title, desc, info, failed }: { to: string; title: string; desc: string; info: ModeLimits | undefined; failed: boolean }) {
  const unit = info?.period === 'month' ? 'هالشهر' : 'اليوم'
  return (
    <Link to={to} className="panel block text-ink no-underline transition-colors hover:border-gold">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-[1.4rem] text-gold-text">{title}</h3>
          <p className="mt-1 text-[0.92rem] leading-7 text-muted">{desc}</p>
        </div>
        <span className="shrink-0 text-[1.4rem] text-gold-text" aria-hidden="true">‹</span>
      </div>
      <p className="mt-3 text-[0.88rem]" aria-live="polite">
        {info ? (
          <>
            <b className="font-kufi text-[1.2rem] text-gold-text">{info.remaining}</b> من {info.limit} أسئلة باقية {unit}
          </>
        ) : failed ? (
          <span className="text-muted">ما قدرنا نجيب العدّاد</span>
        ) : (
          <span className="text-muted">لحظة...</span>
        )}
      </p>
    </Link>
  )
}

/** اسأل عقارب: القائمة الرئيسية بخيارين كبار، كل واحد بيفتح صفحة كاملة */
export function AiHome() {
  const [lim, setLim] = useState<AllLimits | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    getAllLimits()
      .then((l) => alive && setLim(l))
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [])

  return (
    <>
      <Brand />
      <h2 className="text-[1.5rem]">اسأل عقارب</h2>
      <p className="mb-5 mt-1 text-[0.9rem] text-muted">اختار شو بدك تسأل، وعقارب بيجاوبك بالذكاء الاصطناعي.</p>
      <div className="space-y-4">
        <Card to="/ai/outfit" title="شو ألبس؟" desc="احكي لي عن مناسبتك وبرشّح لك ساعة من مجموعتك، وفيك تضيف صورة لإطلالتك." info={lim?.outfit} failed={failed} />
        <Card to="/ai/advisor" title="مستشار الساعات" desc="جاوب على كم سؤال سهل (ميزانيتك، مناسبتك، ذوقك) وبرشّح لك 3 ساعات تفكر تشتريها." info={lim?.advisor} failed={failed} />
      </div>
      <p className="mt-5 text-[0.8rem] text-muted">الأسئلة بتنبعت لخدمة Gemini من جوجل لتجاوب. الردود بالذكاء الاصطناعي وممكن تكون غير دقيقة.</p>
    </>
  )
}
