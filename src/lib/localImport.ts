import type { Profile, Watch, WishItem } from '../types'
import { readStored, seedWatches, seedWishlist, WATCHES_KEY, WISHLIST_KEY } from './storage'

// بيانات النسخة القديمة المحفوظة على الجهاز (المراحل 1-2 والنموذج الأولي)
export const PROFILE_KEY = 'profile-v1'

export type LegacyData = { watches: Watch[]; wishlist: WishItem[]; profile: Partial<Profile> | null }

// من الملف القديم ناخد الاسم والنبذة فقط. ما بننقل أي إعداد "عام" أو اسم مستعار أو متابعات.
const safeProfile = (p: Partial<Profile> | null): Partial<Profile> | null => {
  if (!p) return null
  const name = typeof p.name === 'string' ? p.name : ''
  const bio = typeof p.bio === 'string' ? p.bio : ''
  return name || bio ? { name, bio } : null
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** يقرأ بيانات الجهاز. لا يرجع شيئاً إذا كانت الأمثلة الافتراضية فقط (ما عدّلها المستخدم) */
export function readLegacy(): LegacyData {
  const watches = readStored<Watch[]>(WATCHES_KEY, () => [])
  const wishlist = readStored<WishItem[]>(WISHLIST_KEY, () => [])
  const profile = readStored<Partial<Profile> | null>(PROFILE_KEY, () => null)
  return {
    watches: Array.isArray(watches) ? watches.filter((w) => !seedWatches().some((s) => same(s, w))) : [],
    wishlist: Array.isArray(wishlist) ? wishlist.filter((x) => !seedWishlist().some((s) => same(s, x))) : [],
    profile: safeProfile(profile),
  }
}

export const hasLegacy = (d: LegacyData) => d.watches.length > 0 || d.wishlist.length > 0 || d.profile !== null

export const importFlagKey = (uid: string) => `aqareb-import:${uid}`

// بعد ما يستورد حساب بيانات الجهاز، ما نعرضها على حساب ثاني بنفس الجهاز
export const CLAIM_KEY = 'aqareb-import-claimed'

/** بيتحط لما يعدّل الضيف بياناته: بنعرض نقلها لأول حساب يسجّل دخول حتى لو الجهاز سبق وعرض النقل */
export const GUEST_PENDING_KEY = 'aqareb-guest-pending'
