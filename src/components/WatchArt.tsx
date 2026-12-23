import { useEffect, useState } from 'react'
import { cachedWatchImage, watchImageUrl } from '../lib/watchImage'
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
