import { money, val } from './watchUtils'
import { watchCanvas, WATCH_ASPECT } from './watchImage'
import type { Watch } from '../types'

/** ألوان البطاقة بتنقرأ من نفس متغيرات التصميم (src/index.css) عشان تضل بمكان واحد */
function palette() {
  const st = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => st.getPropertyValue(name).trim() || fallback
  return {
    GOLD: v('--color-gold', '#b8943f'),
    GOLD_TEXT: v('--color-gold-text', '#8a6a1f'),
    PAGE: v('--color-page', '#ffffff'),
    SURFACE: v('--color-surface', '#ffffff'),
    LINE: v('--color-line', '#e6dcc3'),
    MUTED: v('--color-muted', '#666666'),
    INK: v('--color-ink', '#111111'),
  }
}

/** عدد الساعات بصيغة عربية صحيحة: ساعة، ساعتان، 3 ساعات... 11 ساعة */
function countLabel(n: number): string {
  if (n === 0) return 'لا ساعات بعد'
  if (n === 1) return 'ساعة واحدة'
  if (n === 2) return 'ساعتان'
  return n <= 10 ? `${n} ساعات` : `${n} ساعة`
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/** نرسم البطاقة على canvas بحجم 1080×1350 (مناسب لإنستغرام وواتساب) */
export async function makeShareCard(watches: Watch[], showValue: boolean, ownerName = ''): Promise<{ url: string; blob: Blob }> {
  const cv = document.createElement('canvas')
  cv.width = 1080
  cv.height = 1350
  const c = cv.getContext('2d')
  if (!c) throw new Error('canvas غير متاح')

  // نتأكد أن الخطوط جاهزة قبل الرسم (مع النص العربي نفسه)
  try {
    await Promise.all([
      document.fonts.load('700 90px "Reem Kufi"', 'عقارب'),
      document.fonts.load('700 90px Amiri', 'ساعة'),
      document.fonts.load('30px Cairo', 'ساعة'),
    ])
  } catch {
    // لو فشل تحميل الخط نكمل بالخط الاحتياطي
  }

  const { GOLD, GOLD_TEXT, PAGE, SURFACE, LINE, MUTED, INK } = palette()
  c.fillStyle = PAGE
  c.fillRect(0, 0, 1080, 1350)

  // زخرفة هندسية خفيفة بالخلفية
  c.save()
  c.globalAlpha = 0.09
  c.strokeStyle = GOLD
  c.lineWidth = 1.5
  for (let gx = 0; gx < 1080; gx += 90) {
    for (let gy = 0; gy < 1350; gy += 90) {
      c.strokeRect(gx + 20, gy + 20, 50, 50)
      c.save()
      c.translate(gx + 45, gy + 45)
      c.rotate(Math.PI / 4)
      c.strokeRect(-25, -25, 50, 50)
      c.restore()
    }
  }
  c.restore()

  // إطار ذهبي مزدوج
  c.strokeStyle = GOLD
  c.lineWidth = 3
  c.strokeRect(28, 28, 1024, 1294)
  c.globalAlpha = 0.4
  c.lineWidth = 1.5
  c.strokeRect(42, 42, 996, 1266)
  c.globalAlpha = 1

  c.direction = 'rtl'
  c.textAlign = 'center'
  c.fillStyle = GOLD_TEXT
  c.font = '700 110px "Reem Kufi", Amiri, serif'
  c.fillText('عقارب', 540, 190)
  c.fillStyle = MUTED
  c.font = '34px Cairo, sans-serif'
  c.fillText(ownerName ? `مجموعة ${ownerName}` : 'ساعاتك الفاخرة بمكان واحد', 540, 250, 900)

  // شبكة الساعات: حتى 6 ساعات، 3 بكل صف
  const list = watches.slice(0, 6)
  const cw = 300
  const ch = 400
  const gap = (1080 - 3 * cw) / 4
  const rows = Math.ceil(list.length / 3)
  const y0 = 300 + (900 - (rows * ch + (rows - 1) * 30)) / 2
  for (let i = 0; i < list.length; i++) {
    const w = list[i]
    const row = Math.floor(i / 3)
    const cnt = Math.min(3, list.length - row * 3)
    const x = (1080 - (cnt * cw + (cnt - 1) * gap)) / 2 + (i % 3) * (cw + gap)
    const y = y0 + row * (ch + 30)
    c.fillStyle = SURFACE
    c.fillRect(x, y, cw, ch)
    c.strokeStyle = LINE
    c.lineWidth = 2
    c.strokeRect(x, y, cw, ch)
    if (w.photo) {
      const im = await loadImage(w.photo)
      if (im) {
        const s = Math.max(cw / im.width, 300 / im.height)
        const sw = cw / s
        const sh = 300 / s
        c.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, cw, 300)
      }
    } else {
      const wc = await watchCanvas(w.dial, w.strap || 'steel')
      if (wc) {
        const hh = 300
        const ww = hh * WATCH_ASPECT
        c.drawImage(wc, x + (cw - ww) / 2, y, ww, hh)
      }
    }
    c.fillStyle = INK
    c.font = '700 34px Amiri, serif'
    c.fillText(w.brand, x + cw / 2, y + 345, cw - 20)
    c.fillStyle = MUTED
    c.font = '24px Cairo, sans-serif'
    c.fillText(w.model, x + cw / 2, y + 380, cw - 20)
  }

  const total = watches.reduce((a, w) => a + val(w), 0)
  c.fillStyle = GOLD_TEXT
  c.font = '700 40px "Reem Kufi", Amiri, serif'
  c.fillText(`${countLabel(watches.length)}` + (showValue ? `، القيمة ${money(total)}` : ''), 540, 1215)

  // شعار صغير أسفل البطاقة
  c.save()
  c.strokeStyle = GOLD
  c.lineWidth = 2.5
  c.translate(540, 1252)
  c.strokeRect(-12, -12, 24, 24)
  c.rotate(Math.PI / 4)
  c.strokeRect(-12, -12, 24, 24)
  c.restore()
  c.fillStyle = GOLD_TEXT
  c.font = '700 30px "Reem Kufi", Amiri, serif'
  c.fillText('عقارب', 540, 1296)

  const blob = await new Promise<Blob | null>((r) => cv.toBlob(r, 'image/png'))
  if (!blob) throw new Error('تعذّر إنشاء الصورة')
  return { url: cv.toDataURL('image/png'), blob }
}
