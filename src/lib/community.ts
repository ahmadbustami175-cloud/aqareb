import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, writeBatch,
  type Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Profile, Watch } from '../types'

/** ملخص ساعة بالصفحة العامة: الماركة والموديل ولون الميناء والسوار فقط (بدون سعر أو صورة أو رقم تسلسلي) */
export type PublicWatch = { brand: string; model: string; dial: string; strap: string }

export type PublicProfile = {
  handle: string
  displayName: string
  watchCount: number
  watches: PublicWatch[]
  publishedAt?: Timestamp
}

export const NAME_MAX = 60
const MAX_WATCHES = 200

export const normalizeHandle = (s: string) => s.trim().replace(/^@/, '').toLowerCase()

/** رسالة خطأ إن كان الاسم المستعار غير صالح، وإلا null */
export function handleError(h: string): string | null {
  if (!/^[a-z0-9._]{3,20}$/.test(h)) return 'الاسم المستعار: حروف إنجليزية صغيرة وأرقام ونقطة وشرطة سفلية فقط، من 3 إلى 20 خانة.'
  if (!/[a-z0-9]/.test(h)) return 'لازم يحتوي على حرف أو رقم.'
  if (/^__.*__$/.test(h)) return 'هالاسم مش مسموح، جرّب اسم ثاني.'
  return null
}

export function summarize(watches: Watch[]): PublicWatch[] {
  return watches.slice(0, MAX_WATCHES).map((w) => ({
    brand: String(w.brand).slice(0, 60),
    model: String(w.model).slice(0, 80),
    dial: w.dial,
    strap: w.strap || 'steel',
  }))
}

const publicBody = (handle: string, name: string, watches: Watch[]) => ({
  handle,
  displayName: name.trim().slice(0, NAME_MAX),
  watchCount: Math.min(watches.length, MAX_WATCHES),
  watches: summarize(watches),
})

const d = () => {
  if (!db) throw new Error('Firebase غير مهيّأ')
  return db
}

/**
 * حفظ الاسم الظاهر والاسم المستعار. حجز الاسم المستعار الجديد وتحرير القديم بعملية واحدة (batch).
 * إذا كان الاسم محجوز لحدا ثاني، القواعد بترفض العملية كلها.
 */
export async function saveIdentity(uid: string, cur: Profile, name: string, handle: string, watches: Watch[]) {
  const fs = d()
  const batch = writeBatch(fs)
  const profRef = doc(fs, 'users', uid, 'profile', 'main')
  const oldH = cur.publicHandle
  if (handle !== oldH) {
    if (handle) batch.set(doc(fs, 'handleOwners', handle), { uid })
    if (oldH) {
      batch.delete(doc(fs, 'handleOwners', oldH))
      if (cur.isPublic) batch.delete(doc(fs, 'publicProfiles', oldH))
    }
    if (handle && cur.isPublic) {
      batch.set(doc(fs, 'publicProfiles', handle), { ...publicBody(handle, name, watches), publishedAt: serverTimestamp(), updatedAt: serverTimestamp() })
    }
  } else if (handle && cur.isPublic) {
    batch.set(doc(fs, 'publicProfiles', handle), { displayName: name.trim().slice(0, NAME_MAX), updatedAt: serverTimestamp() }, { merge: true })
  }
  batch.set(profRef, { name: name.trim(), publicHandle: handle, isPublic: cur.isPublic && !!handle }, { merge: true })
  await batch.commit()
}

/** جعل المجموعة عامة أو خاصة */
export async function setPublic(uid: string, cur: Profile, watches: Watch[], on: boolean) {
  const fs = d()
  const h = cur.publicHandle
  if (!h) throw new Error('no-handle')
  const batch = writeBatch(fs)
  if (on) {
    batch.set(doc(fs, 'publicProfiles', h), { ...publicBody(h, cur.name, watches), publishedAt: serverTimestamp(), updatedAt: serverTimestamp() })
  } else {
    batch.delete(doc(fs, 'publicProfiles', h))
  }
  batch.set(doc(fs, 'users', uid, 'profile', 'main'), { isPublic: on }, { merge: true })
  await batch.commit()
}

/** تحديث الصفحة العامة تلقائياً لما تتغير الساعات (فقط وهي عامة) */
export async function syncPublic(cur: Profile, watches: Watch[]) {
  const h = cur.publicHandle
  await setDoc(doc(d(), 'publicProfiles', h), { ...publicBody(h, cur.name, watches), updatedAt: serverTimestamp() }, { merge: true })
}

const toPublic = (data: Record<string, unknown>): PublicProfile => ({
  handle: String(data.handle ?? ''),
  displayName: String(data.displayName ?? ''),
  watchCount: Number(data.watchCount ?? 0),
  watches: Array.isArray(data.watches) ? (data.watches as PublicWatch[]) : [],
  publishedAt: data.publishedAt as Timestamp | undefined,
})

/** أحدث المجموعات العامة */
export async function listPublic(max = 30): Promise<PublicProfile[]> {
  const snap = await getDocs(query(collection(d(), 'publicProfiles'), orderBy('publishedAt', 'desc'), limit(max)))
  return snap.docs.map((s) => toPublic(s.data()))
}

export async function getPublic(handle: string): Promise<PublicProfile | null> {
  const snap = await getDoc(doc(d(), 'publicProfiles', handle))
  return snap.exists() ? toPublic(snap.data()) : null
}

export const REPORT_REASONS = {
  abusive_content: 'محتوى مسيء',
  abusive_name: 'اسم أو اسم مستعار مسيء',
  impersonation: 'انتحال شخصية',
  other: 'سبب آخر',
} as const
export type ReportReason = keyof typeof REPORT_REASONS

/** بلاغ بيتخزن بمجموعة reports لتراجعه من Firebase Console (ما حدا بيقدر يقراه من التطبيق) */
export async function sendReport(uid: string, handle: string, reason: ReportReason, note: string) {
  await addDoc(collection(d(), 'reports'), { handle, reporterUid: uid, reason, note: note.trim().slice(0, 300), createdAt: serverTimestamp() })
}

export const followDoc = (uid: string, handle: string) => doc(d(), 'users', uid, 'following', handle)
export const unfollowHandle = (uid: string, handle: string) => deleteDoc(followDoc(uid, handle))
export const followHandle = (uid: string, handle: string) => setDoc(followDoc(uid, handle), { handle, followedAt: Date.now() })
