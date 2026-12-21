import { auth } from './firebase'

export type AiLimits = { remaining: number; limit: number }
export type AiResult = { ok: true; answer: string } & AiLimits

/** خطأ برسالة جاهزة بالعربي، ومعها العدّاد إن رجع من السيرفر */
export class AiError extends Error {
  remaining?: number
  constructor(message: string, remaining?: number) {
    super(message)
    this.remaining = remaining
  }
}

const NET = 'ما قدرنا نوصل للخدمة. تأكد من الإنترنت وجرّب من جديد.'

async function call(init: (token: string) => RequestInit) {
  const token = await auth?.currentUser?.getIdToken()
  if (!token) throw new AiError('لازم تسجل دخولك أولاً.')
  let res: Response
  try {
    res = await fetch('/api/ask', init(token))
  } catch {
    throw new AiError(NET)
  }
  let data: Record<string, unknown> = {}
  try {
    data = (await res.json()) as Record<string, unknown>
  } catch {
    // ما رجع JSON (مثلاً الدالة مو منشورة)
    throw new AiError(res.status === 404 ? 'خدمة «شو ألبس؟» مو متوفرة على هالنسخة.' : NET)
  }
  if (!res.ok) {
    throw new AiError(typeof data.message === 'string' ? data.message : NET, typeof data.remaining === 'number' ? data.remaining : undefined)
  }
  return data
}

export async function getLimits(): Promise<AiLimits> {
  const d = await call((t) => ({ headers: { authorization: `Bearer ${t}` } }))
  return { remaining: d.remaining as number, limit: d.limit as number }
}

export async function ask(question: string, image: { mime: string; data: string } | null): Promise<AiResult> {
  const d = await call((t) => ({
    method: 'POST',
    headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' },
    body: JSON.stringify({ question, image }),
  }))
  return { ok: true, answer: d.answer as string, remaining: d.remaining as number, limit: d.limit as number }
}

export const REPORT_REASONS = {
  inappropriate: 'رد غير لائق أو مسيء',
  inaccurate: 'معلومة غير دقيقة',
  irrelevant: 'رد ما إله علاقة بسؤالي',
  other: 'سبب آخر',
} as const
export type ReportReason = keyof typeof REPORT_REASONS

/** بلاغ عن رد الذكاء الاصطناعي: بينحفظ عند صاحب التطبيق للمراجعة، ولا بيحسب من أسئلتك */
export async function reportAnswer(question: string, answer: string, reason: ReportReason, note: string): Promise<void> {
  await call((t) => ({
    method: 'POST',
    headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' },
    body: JSON.stringify({ report: { reason, note, question, answer } }),
  }))
}

const MAX_BYTES = 900_000

/**
 * يصغّر صورة الإطلالة قبل إرسالها (أقل من 1 ميغابايت) ويرجعها base64.
 * الصورة بتنرسل للسؤال بس، ولا تنحفظ بأي مكان.
 */
export function prepareImage(file: File): Promise<{ mime: string; data: string; preview: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      let side = 1280
      let q = 0.82
      for (let i = 0; i < 8; i++) {
        const k = Math.min(1, side / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.max(1, Math.round(img.width * k))
        c.height = Math.max(1, Math.round(img.height * k))
        c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height)
        const dataUrl = c.toDataURL('image/jpeg', q)
        const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
        if (b64.length * 0.75 <= MAX_BYTES) return resolve({ mime: 'image/jpeg', data: b64, preview: dataUrl })
        side = Math.round(side * 0.75)
        q = Math.max(0.5, q - 0.06)
      }
      reject(new Error('big'))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('bad'))
    }
    img.src = url
  })
}
