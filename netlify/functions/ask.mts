// دالة Netlify لتبويب «اسأل عقارب»: غلاف رفيع حول المنطق المشترك (shared/ask-core.ts).
// العدّادات والبلاغات بـ Netlify Blobs. مفتاح Gemini (GEMINI_API_KEY) من متغيرات Netlify فقط.
import { getStore } from '@netlify/blobs'
import { configure, handleAsk, type Reports, type Slots } from '../../shared/ask-core.ts'

let store: Slots | null = null
let reportStore: Reports | null = null

configure({
  env: process.env,
  slots: () => (store ??= getStore({ name: 'ai-usage', consistency: 'strong' }) as unknown as Slots),
  reports: () => (reportStore ??= getStore({ name: 'ai-reports', consistency: 'strong' }) as unknown as Reports),
  geminiTimeoutMs: 9_000, // Netlify بتقطع الدالة بعد ~10 ثواني
})

/** للاختبار المحلي فقط */
export const __setStore = (s: Slots) => {
  store = s
}
/** للاختبار المحلي فقط */
export const __setReports = (r: Reports) => {
  reportStore = r
}

export default (req: Request): Promise<Response> => handleAsk(req)

export const config = { path: '/api/ask' }
