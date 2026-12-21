import { deleteUser, GoogleAuthProvider, reauthenticateWithPopup, type User } from 'firebase/auth'
import { collection, doc, getDocs, writeBatch, type Firestore } from 'firebase/firestore'
import { db } from './firebase'
import { importFlagKey } from './localImport'
import { clearPhotos } from './photos'

/** مجموعات المستخدم الفرعية اللي لازم تنحذف بالكامل */
const SUBCOLLECTIONS = ['watches', 'wishlist', 'following']

async function deleteMany(fs: Firestore, refs: ReturnType<typeof doc>[]) {
  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(fs)
    refs.slice(i, i + 400).forEach((r) => batch.delete(r))
    await batch.commit()
  }
}

/**
 * حذف حساب المستخدم وكل بياناته نهائياً:
 * الصفحة العامة والاسم المستعار، الساعات، الأمنيات، المتابعات، الملف، صور الجهاز، وحساب الدخول نفسه.
 * يرجع رسالة خطأ بالعربي، أو null إذا نجح (أو أُلغي بإغلاق نافذة جوجل).
 */
export async function deleteAccount(user: User, publicHandle: string): Promise<string | null> {
  if (!db) return 'إعدادات Firebase ناقصة.'
  try {
    // لازم تسجيل دخول حديث قبل حذف الحساب: نطلب من المستخدم يأكّد بحساب جوجل
    try {
      await reauthenticateWithPopup(user, new GoogleAuthProvider())
    } catch (e) {
      const code = (e as { code?: string }).code ?? ''
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null
      if (code === 'auth/user-mismatch') return 'لازم تأكّد بنفس حساب جوجل اللي دخلت فيه.'
      return 'ما قدرنا نتأكد من هويتك. جرّب مرة ثانية.'
    }
    const uid = user.uid
    // 1) الصفحة العامة والاسم المستعار (قبل ما نحذف الملف، لأن القواعد بتتحقق من ملكية الاسم)
    if (publicHandle) await deleteMany(db, [doc(db, 'publicProfiles', publicHandle), doc(db, 'handleOwners', publicHandle)])
    // 2) بيانات المستخدم
    for (const name of SUBCOLLECTIONS) {
      const snap = await getDocs(collection(db, 'users', uid, name))
      await deleteMany(db, snap.docs.map((d) => d.ref))
    }
    await deleteMany(db, [doc(db, 'users', uid, 'profile', 'main')])
    // 3) من الجهاز
    clearPhotos(uid)
    try {
      localStorage.removeItem(importFlagKey(uid))
    } catch {
      /* تجاهل */
    }
    // 4) حساب الدخول (آخر خطوة)
    await deleteUser(user)
    return null
  } catch {
    return 'ما اكتمل حذف الحساب. جرّب مرة ثانية، وإذا بقي الخطأ تواصل معنا.'
  }
}
