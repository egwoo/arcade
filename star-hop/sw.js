const cacheName = 'star-hop-v1';
const assets = ['./','index.html','style.css','rules.js','game.js','icon.png','icon.svg','art.svg',
  'landscape.svg','manifest.webmanifest',...['titan','fredoka','lilita'].map(f=>'../panic-picnic/fonts/'+f+'.woff2')];
self.addEventListener('install',event => event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  for (const key of await caches.keys()) {
    if (key.startsWith('star-hop-') && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
})()));
const urls = new Set(assets.map(path=>new URL(path,self.location).href));
self.addEventListener('fetch',event=>{
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.method !== 'GET' || !urls.has(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(url.href) || fetch(event.request)));
});
