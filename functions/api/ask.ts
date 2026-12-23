// دالة Cloudflare Pages Functions (العنوان: /api/ask): غلاف حول المنطق المشترك shared/ask-core.ts.
// المتغيرات (من لوحة Cloudflare، مش من الكود):
//   GEMINI_API_KEY            نوع Secret
//   VITE_FIREBASE_PROJECT_ID  (مضاف أصلاً للبناء، والدالة بتقرأه)
//   DB                        ربط (binding) لقاعدة D1، بتخزّن عدّادات الأسئلة والبلاغات (الجداول بـ cloudflare/schema.sql)
import { configure, handleAsk, type Env, type Reports, type Slots } from '../../shared/ask-core.ts'

// أنواع D1 الصغيرة اللي منحتاجها (بدون مكتبة إضافية)
type D1Result = { results?: Record<string, unknown>[]; meta: { changes?: number } }
type D1Stmt = { bind(...v: unknown[]): D1Stmt; run(): Promise<D1Result>; all(): Promise<D1Result> }
export type D1 = { prepare(sql: string): D1Stmt }

type PagesEnv = Env & { DB?: D1 }

/** حجز خانة سؤال ذرّي: INSERT ... DO NOTHING (إذا الخانة محجوزة ما بيتغير شي وchanges = 0)، مثل onlyIfNew بـ Netlify Blobs */
export const d1Slots = (db: D1): Slots => ({
  async set(key) {
    // دايماً onlyIfNew: حجز الخانة ما بيكتب فوق خانة موجودة
    const r = await db.prepare('INSERT INTO ai_slots (k) VALUES (?1) ON CONFLICT(k) DO NOTHING').bind(key).run()
    return { modified: (r.meta.changes ?? 0) === 1 }
  },
  async list({ prefix }) {
    const r = await db.prepare('SELECT k FROM ai_slots WHERE k >= ?1 AND k < ?2').bind(prefix, prefix + '\uffff').all()
    return { blobs: (r.results ?? []).map((x) => ({ key: String(x.k) })) }
  },
  async delete(key) {
    await db.prepare('DELETE FROM ai_slots WHERE k = ?1').bind(key).run()
  },
})

export const d1Reports = (db: D1): Reports => ({
  async setJSON(key, data) {
    await db.prepare('INSERT OR REPLACE INTO ai_reports (k, data) VALUES (?1, ?2)').bind(key, JSON.stringify(data)).run()
  },
  async list({ prefix }) {
    const r = await db.prepare('SELECT k FROM ai_reports WHERE k >= ?1 AND k < ?2').bind(prefix, prefix + '\uffff').all()
    return { blobs: (r.results ?? []).map((x) => ({ key: String(x.k) })) }
  },
})

/** نمرر للمنطق المتغيرات المطلوبة فقط. متغيرات الاختبار المحلي (محاكيات Firebase) بتنقبل بس من ملف .dev.vars المحلي (LOCAL_DEV=1)، فما بتشتغل بالإنتاج. */
const pickEnv = (env: PagesEnv): Env => {
  const out: Env = {
    GEMINI_API_KEY: env.GEMINI_API_KEY,
    VITE_FIREBASE_PROJECT_ID: env.VITE_FIREBASE_PROJECT_ID,
    FIREBASE_PROJECT_ID: env.FIREBASE_PROJECT_ID,
  }
  if (env.LOCAL_DEV === '1') {
    for (const k of ['FIREBASE_AUTH_EMULATOR_HOST', 'FIRESTORE_EMULATOR_HOST', 'GEMINI_BASE_URL']) out[k] = env[k]
  }
  return out
}

export const onRequest = async (context: { request: Request; env: PagesEnv }): Promise<Response> => {
  const { request, env } = context
  const db = env.DB
  if (!db) {
    console.error('missing D1 binding DB')
    return new Response(JSON.stringify({ error: 'server', message: 'خدمة الذكاء الاصطناعي مو جاهزة حالياً.' }), {
      status: 500,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    })
  }
  configure({ env: pickEnv(env), slots: () => d1Slots(db), reports: () => d1Reports(db), geminiTimeoutMs: 25_000 })
  return handleAsk(request)
}
