/**
 * المتصفحات الداخلية للتطبيقات (إنستغرام، فيسبوك/ماسنجر، تيك توك، سناب شات، لاين).
 * جوجل بتمنع تسجيل الدخول منها (disallowed_useragent)، فلازم المستخدم يفتح الرابط بمتصفح الجهاز.
 */
const PATTERNS: [string, RegExp][] = [
  ['إنستغرام', /Instagram/i],
  ['فيسبوك', /FBAN|FBAV|FB_IAB|FBIOS|Facebook/i],
  ['تيك توك', /TikTok|musical_ly|BytedanceWebview/i],
  ['سناب شات', /Snapchat/i],
  ['لاين', /\bLine\/\d/i],
]

/** اسم التطبيق إذا كان المتصفح داخلياً، وإلا null */
export function detectInAppBrowser(ua: string = typeof navigator === 'undefined' ? '' : navigator.userAgent): string | null {
  return PATTERNS.find(([, re]) => re.test(ua))?.[0] ?? null
}

/** رابط التطبيق بدون أي جزء إضافي، ليُفتح بالمتصفح */
export const appUrl = () => `${location.origin}${location.pathname}`

/** نسخ للحافظة، مع بديل للمتصفحات الداخلية اللي بتمنع navigator.clipboard */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    ta.setSelectionRange(0, text.length)
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    ta.remove()
    return ok
  }
}
