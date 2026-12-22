export type Service = { date: string; note: string; cost: number }

export type ValuePoint = { date: string; value: number }

export type Watch = {
  id: string
  brand: string
  model: string
  serial: string
  /** تاريخ الشراء YYYY-MM-DD */
  date: string
  price: number
  /** القيمة الحالية التقديرية */
  value?: number
  dial: string
  strap?: string
  /** كل كم سنة صيانة */
  int: number
  /** تاريخ آخر صيانة */
  last: string
  /** صورة الساعة (data URL) */
  photo?: string
  /** الأيام التي لُبست فيها (YYYY-MM-DD) */
  worn: string[]
  box: { box: number; card: number; inv: number }
  services: Service[]
  /** عملة الأسعار (الافتراضي USD) */
  currency?: string
  /** الرقم المرجعي للموديل (اختياري، خاص) */
  ref?: string
  /** سجل تحديثات القيمة التقديرية (خاص بصاحب الحساب) */
  valueHistory?: ValuePoint[]
  /** وقت الإضافة (لترتيب الساعات) */
  createdAt?: number
}

export type WishItem = { id: string; name: string; price: number; note: string }

/**
 * ملف المستخدم الخاص: users/{uid}/profile/main
 * publicHandle = الاسم المستعار المحجوز لك، وisPublic = هل مجموعتك عامة (الافتراضي: لا).
 */
export type Profile = {
  name: string
  bio: string
  ar: boolean
  publicHandle: string
  isPublic: boolean
}

export const emptyProfile = (name = ''): Profile => ({ name, bio: '', ar: false, publicHandle: '', isPublic: false })
