import steelUrl from '../assets/base-watch.png'
import leatherUrl from '../assets/base-watch-leather.png'
import steelBareUrl from '../assets/base-watch-bare.png'
import leatherBareUrl from '../assets/base-watch-leather-bare.png'
import { DIALS, STRAPS } from './catalog'

// نفس خوارزمية إعادة التلوين في النموذج الأولي:
// نرسم الصورة الأساسية على canvas، ثم نغيّر لون الميناء (والسوار الجلدي) بكسل ببكسل.
const CW = 520
const CH = 780
// مركز الميناء ونصف قطره (بإحداثيات الـ canvas) لكل صورة أساسية
const GEO = {
  steel: { cx: 248.1, cy: 358.8, rr: 176 },
  leather: { cx: 255.4, cy: 366.6, rr: 175 },
}

/** مركز العقارب (المحور) بإحداثيات الـ canvas، لكل صورة أساسية (نفس إحداثيات GEO ومقاس 520×780) */
export const HUB = {
  steel: { x: 250.94, y: 360.31 },
  leather: { x: 255.7, y: 367.65 },
}
export const WATCH_VIEW = { w: CW, h: CH }
export const isLeather = (strap: string) => !!(STRAPS[strap] ?? STRAPS.steel).c

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('تعذّر تحميل صورة الساعة'))
    img.src = src
  })
}

let basesPromise: Promise<{ steel: HTMLImageElement; leather: HTMLImageElement }> | null = null
export function loadBases() {
  basesPromise ??= Promise.all([loadImage(steelUrl), loadImage(leatherUrl)]).then(([steel, leather]) => ({ steel, leather }))
  return basesPromise
}

// نسخة «بدون عقارب» (للحركة): بتتحمّل بس لما تنطلب
let bareBasesPromise: Promise<Bases> | null = null
export function loadBareBases(): Promise<Bases> {
  bareBasesPromise ??= Promise.all([loadImage(steelBareUrl), loadImage(leatherBareUrl)]).then(([steel, leather]) => ({ steel, leather }))
  return bareBasesPromise
}

const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

type Bases = { steel: HTMLImageElement; leather: HTMLImageElement }

function buildCanvas(bases: Bases, dk: string, sk: string): HTMLCanvasElement | null {
  const d = DIALS[dk] ?? DIALS.black
  const sp = STRAPS[sk] ?? STRAPS.steel
  const lea = !!sp.c
  const ge = lea ? GEO.leather : GEO.steel
  const cv = document.createElement('canvas')
  cv.width = CW
  cv.height = CH
  const c = cv.getContext('2d', { willReadFrequently: true })
  if (!c) return null
  c.drawImage(lea ? bases.leather : bases.steel, 0, 0, CW, CH)
  const id = c.getImageData(0, 0, CW, CH)
  const p = id.data
  const t = hx(d.c)
  const f = hx(d.f)
  const st = sp.c ? hx(sp.c) : null
  const light = 0.3 * t[0] + 0.59 * t[1] + 0.11 * t[2] > 140
  const r2 = ge.rr * ge.rr
  const qlo = light ? 0.9 : 0.75
  const qhi = light ? 1.03 : 1.45
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 8) continue
    const r = p[i], g = p[i + 1], b = p[i + 2]
    const w = cl((b - r - 10) / 30, 0, 1)
    const l = 0.3 * r + 0.59 * g + 0.11 * b
    const x = ((i / 4) % CW) - ge.cx
    const y = Math.floor(i / 4 / CW) - ge.cy
    if (x * x + y * y < r2) {
      let dr = r, dg = g, db = b, hr = r, hg = g, hb = b
      if (dk !== 'blue') {
        const q = cl(1 + (l / 34 - 1) * 0.55, qlo, qhi)
        dr = Math.min(255, t[0] * q)
        dg = Math.min(255, t[1] * q)
        db = Math.min(255, t[2] * q)
      }
      if (light) {
        const q = 0.5 + 0.5 * Math.min(1, l / 230)
        hr = f[0] * q
        hg = f[1] * q
        hb = f[2] * q
      }
      p[i] = hr + (dr - hr) * w
      p[i + 1] = hg + (dg - hg) * w
      p[i + 2] = hb + (db - hb) * w
    } else if (w > 0 && lea && st && sk !== 'navy') {
      const q = cl(1 + (l / 55 - 1) * 0.75, 0.4, 1.7)
      p[i] = r + (Math.min(255, st[0] * q) - r) * w
      p[i + 1] = g + (Math.min(255, st[1] * q) - g) * w
      p[i + 2] = b + (Math.min(255, st[2] * q) - b) * w
    }
  }
  c.putImageData(id, 0, 0)
  return cv
}

const cache = new Map<string, string>()

/** صورة ساعة بلون الميناء والسوار المطلوبين (مع تخزين مؤقت) */
export async function watchImageUrl(dial: string, strap: string): Promise<string> {
  const key = dial + '|' + strap
  const hit = cache.get(key)
  if (hit) return hit
  const url = buildCanvas(await loadBases(), dial, strap)?.toDataURL('image/png') ?? ''
  if (url) cache.set(key, url)
  return url
}

const bareCache = new Map<string, string>()

/** نفس الصورة بس بدون العقارب المرسومة (العقارب بتنرسم فوقها SVG وبتتحرك) */
export async function bareWatchImageUrl(dial: string, strap: string): Promise<string> {
  const key = dial + '|' + strap
  const hit = bareCache.get(key)
  if (hit) return hit
  const url = buildCanvas(await loadBareBases(), dial, strap)?.toDataURL('image/png') ?? ''
  if (url) bareCache.set(key, url)
  return url
}
export const cachedBareWatchImage = (dial: string, strap: string) => bareCache.get(dial + '|' + strap)

export const cachedWatchImage = (dial: string, strap: string) => cache.get(dial + '|' + strap)

/** نفس الصورة لكن كـ canvas (تُستعمل لرسم بطاقة المشاركة) */
export async function watchCanvas(dial: string, strap: string): Promise<HTMLCanvasElement | null> {
  return buildCanvas(await loadBases(), dial, strap)
}

export const WATCH_ASPECT = 832 / 1248
