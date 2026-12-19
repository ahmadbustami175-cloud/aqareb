export type Dial = { n: string; c: string; f: string }
export type Strap = { n: string; c?: string }

// ألوان الميناء: n الاسم، c لون الميناء، f لون الأرقام/العقارب
export const DIALS: Record<string, Dial> = {
  black: { n: 'أسود', c: '#14171c', f: '#e8e2d0' },
  white: { n: 'أبيض', c: '#f3f3ef', f: '#1b232c' },
  silver: { n: 'فضي', c: '#cdd2d9', f: '#1b232c' },
  gray: { n: 'رمادي', c: '#6b7280', f: '#f1f3f6' },
  blue: { n: 'أزرق كحلي', c: '#1f3f6e', f: '#e9eef5' },
  royal: { n: 'أزرق ملكي', c: '#1f5fc4', f: '#eef3fb' },
  sky: { n: 'أزرق سماوي', c: '#86bde3', f: '#10212f' },
  teal: { n: 'تركوازي', c: '#12898a', f: '#e6f6f5' },
  green: { n: 'أخضر', c: '#2b7a4b', f: '#e6f2ea' },
  olive: { n: 'زيتي', c: '#6b7a3a', f: '#f0f3e4' },
  champ: { n: 'شمبانيا', c: '#dcc89c', f: '#2a2418' },
  gold: { n: 'ذهبي', c: '#d0a640', f: '#2a2010' },
  orange: { n: 'برتقالي', c: '#d9732b', f: '#fff3e6' },
  salmon: { n: 'سلمون', c: '#e8a892', f: '#3a1f17' },
  burg: { n: 'عنابي', c: '#8a1f3a', f: '#f7e6ea' },
  violet: { n: 'بنفسجي', c: '#5b3a8c', f: '#f1ebf8' },
  brown: { n: 'بني', c: '#7a4a2a', f: '#f3e6d6' },
}

// الأساور: فولاذ (بدون لون) أو جلد بلون
export const STRAPS: Record<string, Strap> = {
  steel: { n: 'فولاذ' },
  brown: { n: 'جلد بني', c: '#7a4f2c' },
  black: { n: 'جلد أسود', c: '#2a2a30' },
  tan: { n: 'جلد عسلي', c: '#b8844a' },
  navy: { n: 'جلد كحلي', c: '#1b2f5f' },
  burg: { n: 'جلد عنابي', c: '#6a1d2c' },
  olive: { n: 'جلد زيتي', c: '#4d5a36' },
  gray: { n: 'جلد رمادي', c: '#7a7d84' },
}
