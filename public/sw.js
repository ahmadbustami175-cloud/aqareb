// عامل خدمة بسيط: يخزّن «هيكل التطبيق» فقط (الصفحة والسكربتات والتنسيقات والخطوط والأيقونات)
// ليفتح التطبيق بدون إنترنت. بيانات الساعات (Firestore) والذكاء الاصطناعي (/api) ما بتتخزن أبداً.
const CACHE = 'aqareb-shell-v2'
const PRECACHE = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png']

/** يقرأ صفحة التطبيق ويخزّن ملفاتها (سكربتات، تنسيقات، وخطوط woff2 المذكورة بالتنسيقات) لحظة التثبيت */
async function precacheShell() {
  const cache = await caches.open(CACHE)
  await cache.addAll(PRECACHE)
  const html = await (await cache.match('/')).text()
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
  const fonts = []
  for (const a of assets.filter((x) => x.endsWith('.css'))) {
    const css = await (await fetch(a)).text()
    fonts.push(...[...css.matchAll(/url\(["']?(\/assets\/[^)"']+\.woff2)["']?\)/g)].map((m) => m[1]))
  }
  await cache.addAll([...new Set([...assets, ...fonts])])
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

const isShellAsset = (url) => /\.(?:js|css|woff2?|png|svg|ico|webmanifest)$/.test(url.pathname)

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  // نتجاهل: غير GET، مواقع ثانية (Firebase/Google/Gemini)، والدالة /api
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  // التنقل (فتح الصفحة): الشبكة أولاً حتى تصل التحديثات، وإذا ما في إنترنت نفتح النسخة المخزّنة
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname === '/') caches.open(CACHE).then((c) => c.put('/', res.clone()))
          return res
        })
        .catch(() => caches.match('/', { ignoreVary: true }).then((r) => r || Response.error())),
    )
    return
  }

  // الملفات الثابتة: المخزّن أولاً (أسماء الملفات فيها بصمة، فما بتتغير)، وإلا من الشبكة ونخزّنها
  if (isShellAsset(url)) {
    event.respondWith(
      caches.match(req, { ignoreVary: true }).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()))
            return res
          }),
      ),
    )
  }
})
