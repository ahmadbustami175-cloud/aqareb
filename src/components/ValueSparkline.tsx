import type { ValuePoint } from '../types'

const W = 320
const H = 64
const PAD = 6

/** رسمة صغيرة لإجمالي القيمة عبر الزمن (نفس بيانات صفحة «قيمة مجموعتي») بدون محاور ولا أرقام */
export function ValueSparkline({ pts }: { pts: ValuePoint[] }) {
  if (pts.length < 2) return null
  const vals = pts.map((p) => p.value)
  const lo = Math.min(...vals)
  const hi = Math.max(...vals)
  const t0 = new Date(pts[0].date).getTime()
  const t1 = new Date(pts[pts.length - 1].date).getTime()
  const x = (d: string) => (t1 === t0 ? W / 2 : PAD + ((new Date(d).getTime() - t0) / (t1 - t0)) * (W - PAD * 2))
  const y = (v: number) => (hi === lo ? H / 2 : PAD + (1 - (v - lo) / (hi - lo)) * (H - PAD * 2))
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ')
  const last = pts[pts.length - 1]
  const area = `${line} L${x(last.date).toFixed(1)} ${H} L${x(pts[0].date).toFixed(1)} ${H} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ltr block h-16 w-full" role="img" aria-label="تطور قيمة المجموعة عبر الزمن">
      <path d={area} fill="var(--color-gold)" opacity="0.12" />
      <path d={line} fill="none" stroke="var(--color-gold)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(last.date)} cy={y(last.value)} r="4" fill="var(--color-gold)" />
    </svg>
  )
}
