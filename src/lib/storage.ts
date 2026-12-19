import type { Watch, WishItem } from '../types'

// نفس مفاتيح النموذج الأولي، فبياناتك القديمة تظهر تلقائياً
export const WATCHES_KEY = 'watches-v1'
export const WISHLIST_KEY = 'wishlist-v1'

export function seedWatches(): Watch[] {
  return [
    {
      id: 'a1', brand: 'Omega', model: 'Speedmaster Professional', serial: 'SAMPLE-1001',
      date: '2019-03-14', price: 6500, dial: 'black', int: 5, last: '2022-05-10', value: 7400,
      worn: ['2026-11-20', '2026-11-28', '2026-12-01'], box: { box: 1, card: 1, inv: 1 },
      services: [{ date: '2022-05-10', note: 'صيانة شاملة وتغيير الأختام', cost: 620 }],
    },
    {
      id: 'a2', brand: 'Rolex', model: 'Datejust 36', serial: 'SAMPLE-1002',
      date: '2016-09-02', price: 7800, dial: 'champ', int: 7, last: '', value: 11500,
      worn: ['2026-12-03'], box: { box: 1, card: 0, inv: 0 }, services: [],
    },
    {
      id: 'a3', brand: 'Tudor', model: 'Black Bay 58', serial: 'SAMPLE-1003',
      date: '2021-11-20', price: 3900, dial: 'green', int: 5, last: '', strap: 'brown', value: 3700,
      worn: [], box: { box: 1, card: 1, inv: 0 }, services: [],
    },
  ]
}

export function seedWishlist(): WishItem[] {
  return [{ id: 'w1', name: 'Rolex GMT-Master II', price: 15000, note: 'ميناء أسود' }]
}

export function readStored<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T
  } catch {
    // بيانات تالفة أو التخزين غير متاح: نرجع للقيم الافتراضية
  }
  return fallback()
}

export function writeStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // التخزين ممتلئ أو غير متاح: نتجاهل بهدوء
  }
}
