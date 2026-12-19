import type { Watch } from '../types'

export const today = () => new Date().toISOString().slice(0, 10)

/** القيمة الحالية، وإن لم تُحدَّد فسعر الشراء */
export const val = (w: Watch) => (w.value != null && String(w.value) !== '' ? +w.value : +w.price || 0)

// نعزل المبلغ كنص يسار-لليمين حتى تبقى علامة $ قبل الرقم داخل الجمل العربية
export const money = (n: number | string) => '\u2066$' + (+n || 0).toLocaleString('en-US') + '\u2069'

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5)

/** موعد الصيانة القادمة */
export function due(w: Watch): Date | null {
  const b = new Date(w.last || w.date)
  if (isNaN(b.getTime())) return null
  b.setFullYear(b.getFullYear() + (+w.int || 5))
  return b
}

export type DueInfo = { text: string; tone: '' | 'warn' | 'soon' }

export function dueInfo(w: Watch): DueInfo {
  const d = due(w)
  if (!d) return { text: '—', tone: '' }
  const days = (d.getTime() - Date.now()) / 864e5
  const s = d.toISOString().slice(0, 7)
  if (days < 0) return { text: 'الصيانة متأخرة منذ ' + s, tone: 'warn' }
  if (days < 180) return { text: 'الصيانة قريباً: ' + s, tone: 'soon' }
  return { text: 'الصيانة القادمة: ' + s, tone: '' }
}

export const toneClass = (t: DueInfo['tone']) => (t === 'warn' ? 'text-warn' : t === 'soon' ? 'text-soon' : '')

/** عدد مع المعدود بصيغة عربية صحيحة: [مفرد, مثنى, جمع (3-10), بعد العشرة] */
export function countWord(n: number, forms: [string, string, string, string]): string {
  if (n === 1) return forms[0]
  if (n === 2) return forms[1]
  return `${n} ${n >= 3 && n <= 10 ? forms[2] : forms[3]}`
}
