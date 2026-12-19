import type { Profile, Watch, WishItem } from '../types'
import { readStored, seedWatches, seedWishlist, WATCHES_KEY, WISHLIST_KEY } from './storage'

// بيانات النسخة القديمة المحفوظة على الجهاز (المراحل 1-2 والنموذج الأولي)
export const PROFILE_KEY = 'profile-v1'

export type LegacyData = { watches: Watch[]; wishlist: WishItem[]; profile: Partial<Profile> | null }

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** يقرأ بيانات الجهاز. لا يرجع شيئاً إذا كانت الأمثلة الافتراضية فقط (ما عدّلها المستخدم) */
export function readLegacy(): LegacyData {
  const watches = readStored<Watch[]>(WATCHES_KEY, () => [])
  const wishlist = readStored<WishItem[]>(WISHLIST_KEY, () => [])
  const profile = readStored<Partial<Profile> | null>(PROFILE_KEY, () => null)
  const hasProfile = !!profile && Boolean(profile.name || profile.handle || profile.bio)
  return {
    watches: Array.isArray(watches) && !same(watches, seedWatches()) ? watches : [],
    wishlist: Array.isArray(wishlist) && !same(wishlist, seedWishlist()) ? wishlist : [],
    profile: hasProfile ? profile : null,
  }
}

export const hasLegacy = (d: LegacyData) => d.watches.length > 0 || d.wishlist.length > 0 || d.profile !== null

export const importFlagKey = (uid: string) => `aqareb-import:${uid}`

// بعد ما يستورد حساب بيانات الجهاز، ما نعرضها على حساب ثاني بنفس الجهاز
export const CLAIM_KEY = 'aqareb-import-claimed'
