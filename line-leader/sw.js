// Keeps the game working with no signal: newest copy when online, saved copy when not.
const C = 'line-leader-1', F = ['./', 'style.css', 'questions.js', 'extras.js', 'art.js', 'sound.js', 'game.js', 'icon.svg', 'fonts/bowlby400.woff2', 'fonts/barlow600.woff2', 'fonts/barlow800.woff2']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))) })
self.addEventListener('activate', e => e.waitUntil(clients.claim()))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 2500))])
    .then(r => { const k = r.clone(); if (r.ok) e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); return r })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))))
})
