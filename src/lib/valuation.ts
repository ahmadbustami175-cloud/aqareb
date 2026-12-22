import type { ValuePoint, Watch } from '../types'

/** العملات المتاحة (الافتراضي دولار). كل ساعة بعملتها، ولا نجمع عملات مختلفة أبداً. */
export const CURRENCIES = [
  { code: 'USD', name: 'دولار أمريكي' },
  { code: 'EUR', name: 'يورو' },
  { code: 'GBP', name: 'جنيه إسترليني' },
  { code: 'CHF', name: 'فرنك سويسري' },
  { code: 'AED', name: 'درهم إماراتي' },
  { code: 'SAR', name: 'ريال سعودي' },
  { code: 'JOD', name: 'دينار أردني' },
  { code: 'KWD', name: 'دينار كويتي' },
  { code: 'QAR', name: 'ريال قطري' },
  { code: 'EGP', name: 'جنيه مصري' },
] as const

export const currencyOf = (w: Watch): string => (w.currency && CURRENCIES.some((c) => c.code === w.currency) ? w.currency : 'USD')

/** مبلغ بعملته، معزول يسار-لليمين حتى ما ينقلب ترتيبه داخل الجمل العربية */
export function fmtMoney(n: number | string, cur = 'USD'): string {
  const v = Math.round(+n || 0)
  let s: string
  try {
    s = new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, currencyDisplay: cur === 'USD' || cur === 'EUR' || cur === 'GBP' ? 'narrowSymbol' : 'code', maximumFractionDigits: 0 }).format(v)
  } catch {
    s = `${cur} ${v.toLocaleString('en-US')}`
  }
  return '\u2066' + s.replace(/\u00a0/g, ' ') + '\u2069'
}

const positive = (n: unknown): n is number => typeof n === 'number' && isFinite(n) && n > 0

/** سعر الشراء إن كان مُدخلاً (صفر = غير مُدخل) */
export const purchaseOf = (w: Watch): number | null => (positive(+w.price) ? +w.price : null)

export const sortedHistory = (w: Watch): ValuePoint[] => [...(w.valueHistory ?? [])].sort((a, b) => a.date.localeCompare(b.date))

/** آخر قيمة تقديرية أدخلها المستخدم (من السجل، أو الحقل القديم)، أو null إذا ما في */
export function estimateOf(w: Watch): number | null {
  const h = sortedHistory(w)
  if (h.length) return h[h.length - 1].value
  const v = w.value
  return v != null && String(v) !== '' && +v > 0 ? +v : null
}

/** نقاط قيمة الساعة عبر الزمن: الشراء ثم كل تحديث. */
export function pointsOf(w: Watch, today: string): ValuePoint[] {
  const pts: ValuePoint[] = []
  const p = purchaseOf(w)
  if (p !== null && w.date) pts.push({ date: w.date, value: p })
  const h = sortedHistory(w)
  if (h.length) pts.push(...h)
  else {
    const e = estimateOf(w)
    if (e !== null && e !== p) pts.push({ date: today, value: e }) // قيمة قديمة بدون تاريخ: نعتبرها اليوم
  }
  return pts.sort((a, b) => a.date.localeCompare(b.date))
}

export type Summary = {
  cur: string
  watches: Watch[]
  /** مجموع أسعار الشراء المُدخلة */
  purchase: number
  /** مجموع القيم الحالية للساعات اللي إلها قيمة */
  current: number
  /** الفرق محسوب فقط على الساعات اللي إلها سعر شراء وقيمة معاً */
  diff: number
  pct: number | null
  /** عدد الساعات المستخدمة بالفرق */
  compared: number
  missing: number
}

export function summarizeCurrency(cur: string, ws: Watch[]): Summary {
  let purchase = 0
  let current = 0
  let diff = 0
  let base = 0
  let compared = 0
  let missing = 0
  for (const w of ws) {
    const p = purchaseOf(w)
    const e = estimateOf(w)
    if (p !== null) purchase += p
    if (e !== null) current += e
    if (p !== null && e !== null) {
      diff += e - p
      base += p
      compared++
    }
    if (p === null && e === null) missing++
  }
  return { cur, watches: ws, purchase, current, diff, pct: base > 0 ? (diff / base) * 100 : null, compared, missing }
}

/** نجمّع حسب العملة: كل عملة لحالها */
export function byCurrency(ws: Watch[]): Summary[] {
  const m = new Map<string, Watch[]>()
  for (const w of ws) m.set(currencyOf(w), [...(m.get(currencyOf(w)) ?? []), w])
  return [...m.entries()].map(([c, l]) => summarizeCurrency(c, l)).sort((a, b) => b.watches.length - a.watches.length)
}

/** إجمالي قيمة المجموعة (بعملة وحدة) عند كل تاريخ فيه تغيير */
export function totalSeries(ws: Watch[], today: string): ValuePoint[] {
  const all = ws.map((w) => pointsOf(w, today)).filter((p) => p.length)
  const dates = [...new Set(all.flatMap((p) => p.map((x) => x.date)))].sort()
  return dates.map((d) => ({
    date: d,
    value: all.reduce((sum, pts) => {
      const last = [...pts].reverse().find((x) => x.date <= d)
      return sum + (last ? last.value : 0)
    }, 0),
  }))
}

/** رابط بحث Chrono24 بالماركة والموديل فقط (يفتح بتبويب جديد، ما بنسحب أي بيانات من الموقع) */
export const chronoUrl = (w: Watch): string =>
  'https://www.chrono24.com/search/index.htm?query=' + encodeURIComponent(`${w.brand} ${w.model}`.trim())
