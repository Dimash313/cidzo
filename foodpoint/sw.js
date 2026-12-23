const version = 'fp-v2'
const core = [
  './',
  './index.html',
  './admin.html',
  './kitchen.html',
  './qr.js',
  './assets/together1024.webp',
  './assets/together2000.webp',
  './assets/r-cyrillic.woff2',
  './assets/currency.woff2',
  './assets/kz.woff2',
  './assets/r-latin.woff2',
  './assets/r-cyrillic-ext.woff2',
  './style.css',
  './app.js',
  './company.js',
  './staff.js',
  './checkout.js',
  './main.js',
  './menu.js',
  './icons.js',
  './assets/logo.jpg',
  './assets/basic.woff2',
  './assets/ru.woff2',
  ...Array.from({ length: 25 }, (_, i) => './assets/' + i + '.webp'),
]
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(core))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith('fp-v') && name !== version)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope) || req.url.includes('/api/'))
    return
  if (req.url.includes('/assets/') && !req.url.includes('?')) {
    event.respondWith(caches.open(version).then(async (c) => (await c.match(req)) || fetch(req)))
    return
  }
  event.respondWith(
    fetch(req)
      .then(async (result) => {
        if (result.ok && !req.url.includes('?')) {
          let cache = await caches.open(version)
          await cache.put(req, result.clone()).catch(() => {})
        }
        return result
      })
      .catch(async () => (await caches.match(req)) || Response.error()),
  )
})
