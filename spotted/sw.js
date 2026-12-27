// Keeps the hunt working with no signal: newest copy when online, saved copy when not.
const C = 'spotted-1', F = ['./', 'icon.svg']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))) })
self.addEventListener('activate', e => e.waitUntil(clients.claim()))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 4000))])
    .then(r => { const k = r.clone(); if (r.ok) e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); return r })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))))
})
