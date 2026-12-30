/* global GAME_CACHE, GAME_FILES */
// The Vite plugin prepends the version and the game's actual dependencies.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(GAME_CACHE)
    // Only Vite's hashed URLs are immutable across releases. Reuse the
    // browser cache for these, including the React bundle and game audio.
    await cache.addAll(GAME_FILES.map(url =>
      new Request(url, { cache: url.startsWith('/assets/') ? 'force-cache' : 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(name => name.startsWith('ea-climb-') && name !== GAME_CACHE)
    await Promise.all(old.map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  // Online navigations always preserve the server's status and current HTML.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/climb', { cacheName: GAME_CACHE })))
  } else if (GAME_FILES.includes(url.pathname) && url.pathname !== '/climb') {
    event.respondWith(caches.match(url.pathname, { cacheName: GAME_CACHE }).then(hit => hit || fetch(request)))
  }
})
