const cacheName = 'star-hop-v4';
const assets = ['./','index.html','style.css','rules.js','game.js','icon.png','icon.svg','art.svg',
  'postcards.js','manifest.webmanifest',...['titan','fredoka','lilita'].map(f=>'../panic-picnic/fonts/'+f+'.woff2')];
self.addEventListener('install',event => event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(assets.map(path => new Request(path, {cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  const keys = await caches.keys();
  for (const key of keys) {
    if (key.startsWith('star-hop-') && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
  // Earlier releases serve the old menu even for a new query string.
  // Refresh only windows that explicitly opened the trip upgrade link.
  if (keys.some(key => key.startsWith('star-hop-') && key !== cacheName)) {
    const upgrade = new URL('./?trip=4',self.location).href;
    for (const client of await self.clients.matchAll({type:'window'})) {
      // Navigation can depend on this activation finishing.
      if (client.url === upgrade) client.navigate(self.registration.scope).catch(()=>{});
    }
  }
})()));
const urls = new Set(assets.map(path=>new URL(path,self.location).href));
self.addEventListener('fetch',event=>{
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.method !== 'GET' || !urls.has(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(url.href) || fetch(event.request)));
});
