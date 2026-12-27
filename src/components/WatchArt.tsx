import { useEffect, useId, useState, type CSSProperties } from 'react'
import { DIALS } from '../lib/catalog'
import { bareWatchImageUrl, cachedBareWatchImage, cachedWatchImage, HUB, isLeather, WATCH_VIEW, watchImageUrl } from '../lib/watchImage'
import type { Watch } from '../types'

/** رسم الساعة الافتراضية بلون الميناء والسوار */
export function WatchArt({ dial, strap, width, className = '' }: { dial: string; strap?: string; width: number | string; className?: string }) {
  const sk = strap || 'steel'
  const [url, setUrl] = useState<string | undefined>(() => cachedWatchImage(dial, sk))

  useEffect(() => {
    let alive = true
    watchImageUrl(dial, sk).then((u) => alive && setUrl(u)).catch(() => {})
    return () => {
      alive = false
    }
  }, [dial, sk])

  // أثناء تغيير اللون نُبقي الصورة السابقة حتى تجهز الجديدة (بدون وميض)
  const cur = cachedWatchImage(dial, sk) ?? url
  if (!cur) return <div style={{ width, aspectRatio: '832 / 1248' }} className={className} aria-hidden="true" />
  return <img src={cur} alt="" style={{ width, height: 'auto' }} className={`shrink-0 ${className}`} />
}

/** صورة الساعة: صورة المستخدم إن وُجدت، وإلا الرسم الافتراضي */
export function Hero({ watch, rounded = 'rounded-lg', hint = true }: { watch: Watch; rounded?: string; hint?: boolean }) {
  if (watch.photo) {
    return <img src={watch.photo} alt={`${watch.brand} ${watch.model}`} className={`block aspect-[4/5] w-full bg-page object-cover ${rounded}`} />
  }
  return (
    <div className={`hero-bg flex aspect-[4/5] w-full flex-col items-center justify-center gap-2.5 ${rounded}`}>
      <WatchArt dial={watch.dial} strap={watch.strap} width="62%" />
      {hint && <small className="text-[0.74rem] text-muted">أضف صورة ساعتك</small>}
    </div>
  )
}

/** زاوية عقرب الساعات والدقايق (بالدرجات، من الـ12 مع عقارب الساعة) للوقت الحالي */
function clockAngles(d: Date) {
  const m = d.getMinutes() + d.getSeconds() / 60
  return { hour: ((d.getHours() % 12) + m / 60) * 30, minute: m * 6 }
}

const ZOOM = 1.75

type HandVars = CSSProperties & { '--from': string; '--to': string }

/** عقرب على شكل ورقة (مدبّب): نصفه فاتح ونصفه غامق لإحساس بالعمق. الاتجاه لفوق، والمحور بالنقطة (0,0) */
function Hand({ len, width, tail, from, to, light, dark, edge, shadow }: { len: number; width: number; tail: number; from: number; to: number; light: string; dark: string; edge: string; shadow: string }) {
  const style: HandVars = { '--from': `${from}deg`, '--to': `${to}deg` }
  const hw = width / 2
  const shoulder = -len * 0.14
  return (
    <g className="hand" style={style} filter={`url(#${shadow})`}>
      <path d={`M0 ${tail} L${-hw} ${shoulder} L0 ${-len} Z`} fill={light} stroke={edge} strokeWidth="0.6" strokeLinejoin="round" />
      <path d={`M0 ${tail} L${hw} ${shoulder} L0 ${-len} Z`} fill={dark} stroke={edge} strokeWidth="0.6" strokeLinejoin="round" />
    </g>
  )
}

/**
 * «ساعة اليوم» الكبيرة: صورة الساعة بدون عقارب، وفوقها عقربين SVG بيدوروا مرة وحدة للوقت الحقيقي لما تفتح الصفحة.
 * إذا الساعة إلها صورة من المستخدم بنعرضها كما هي (ما بنقدر نحرّك عقارب صورة).
 */
export function LiveWatch({ watch }: { watch: Watch }) {
  const sk = watch.strap || 'steel'
  const uid = useId().replace(/:/g, '')
  const [url, setUrl] = useState<string | undefined>(() => cachedBareWatchImage(watch.dial, sk))
  const [now] = useState(() => new Date())
  useEffect(() => {
    if (watch.photo) return
    let alive = true
    bareWatchImageUrl(watch.dial, sk).then((u) => alive && setUrl(u)).catch(() => {})
    return () => {
      alive = false
    }
  }, [watch.dial, watch.photo, sk])

  if (watch.photo) {
    return <img src={watch.photo} alt={`${watch.brand} ${watch.model}`} className="block size-full object-cover" />
  }
  const cur = cachedBareWatchImage(watch.dial, sk) ?? url
  const hub = isLeather(sk) ? HUB.leather : HUB.steel
  const { hour, minute } = clockAngles(now)
  const dial = DIALS[watch.dial] ?? DIALS.black
  const lum = (h: string) => 0.3 * parseInt(h.slice(1, 3), 16) + 0.59 * parseInt(h.slice(3, 5), 16) + 0.11 * parseInt(h.slice(5, 7), 16)
  // ميناء فاتح: عقارب غامقة (نفس منطق تلوين الصورة)، وإلا عقارب فضية
  const dk = lum(dial.c) > 140
  const c = dk ? { light: '#3b4654', dark: dial.f, edge: '#0e141b' } : { light: '#f7f9fb', dark: '#aeb6c1', edge: '#6f7885' }
  return (
    <div className="relative size-full overflow-hidden">
      {/* الصورة أكبر من الإطار ومتمركزة على الميناء: الميناء كبير والسوار مقصوص من فوق وتحت */}
      <div
        className="absolute"
        style={{
          height: `${ZOOM * 100}%`,
          aspectRatio: `${WATCH_VIEW.w} / ${WATCH_VIEW.h}`,
          left: '50%',
          top: `${50 - ZOOM * 100 * (hub.y / WATCH_VIEW.h)}%`,
          transform: `translateX(-${(hub.x / WATCH_VIEW.w) * 100}%)`,
        }}
      >
        {cur && <img src={cur} alt={`${watch.brand} ${watch.model}`} className="absolute inset-0 block size-full" />}
        {cur && (
          <svg viewBox={`0 0 ${WATCH_VIEW.w} ${WATCH_VIEW.h}`} className="absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <filter id={`${uid}s`} x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1.2" dy="2.2" stdDeviation="1.6" floodColor="#000" floodOpacity="0.38" />
              </filter>
              <radialGradient id={`${uid}c`} cx="40%" cy="35%" r="70%">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#9aa3af" />
              </radialGradient>
            </defs>
            <g transform={`translate(${hub.x} ${hub.y})`}>
              <Hand len={100} width={15} tail={17} from={0} to={hour} shadow={`${uid}s`} {...c} />
              <Hand len={162} width={12.5} tail={20} from={0} to={minute + 360} shadow={`${uid}s`} {...c} />
              <circle r="14.5" fill={`url(#${uid}c)`} stroke="#6f7885" strokeWidth="1" />
              <circle r="4.2" fill="#2a313b" />
            </g>
          </svg>
        )}
      </div>
    </div>
  )
}
