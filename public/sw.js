// Art Music service worker: sayt tez ochilsin va internet uzilsa ham interfeys ko'rinsin.
// Sahifalar — avval tarmoqdan (yangilanishlar darhol), uzilsa keshdan.
// JS/CSS/rasmlar — keshdan darhol, fonda yangilanadi.
// Audio fayllar keshlanmaydi (katta, va brauzer ularni qismlab — Range so'rov bilan yuklaydi).
const CACHE = 'am-v2'
const SCOPE = self.registration.scope // masalan https://chaseredit.github.io/art-music/

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([SCOPE, `${SCOPE}manifest.webmanifest`, `${SCOPE}logo.png`, `${SCOPE}icons/icon-192.png`]).catch(() => {})))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (req.headers.has('range') || /\.(m4a|mp3|wav|ogg|flac|aac)$/i.test(url.pathname)) return // audio — to'g'ridan-to'g'ri

  // Admin e'lon qilgan sozlamalar — har doim tarmoqdan (yangilanish darhol ko'rinsin)
  if (url.pathname.endsWith('/site-data.json')) return

  // Sahifa (navigatsiya): tarmoq, uzilsa — keshdagi bosh sahifa (SPA)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(SCOPE, copy)); return res })
        .catch(() => caches.match(SCOPE)),
    )
    return
  }

  // O'z domenimiz va Google shriftlari: kesh + fonda yangilash
  const cacheable = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)
  if (!cacheable) return
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(req)
      const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res }).catch(() => hit)
      return hit || net
    }),
  )
})
