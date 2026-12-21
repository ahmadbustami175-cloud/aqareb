import { readStored, writeStored } from './storage'

// صور الساعات تبقى على هذا الجهاز فقط (localStorage)، ولا تُرفع إلى Firestore.
// نفصلها لكل مستخدم حتى لا يرى مستخدم آخر على نفس الجهاز صور غيره.
export type PhotoMap = Record<string, string>

const key = (uid: string) => `aqareb-photos-v1:${uid}`

export const loadPhotos = (uid: string): PhotoMap => readStored<PhotoMap>(key(uid), () => ({}))
export const savePhotos = (uid: string, m: PhotoMap) => writeStored(key(uid), m)

/** حذف صور هذا المستخدم من الجهاز (عند حذف الحساب) */
export const clearPhotos = (uid: string) => {
  try {
    localStorage.removeItem(key(uid))
  } catch {
    /* تجاهل */
  }
}
