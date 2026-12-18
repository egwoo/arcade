'use strict';
// Keep the offline copy isolated from the other games on this GitHub Pages origin.
// The worker is installed from offline.js?v=N, with the same version as the scripts.
const version=new URL(self.location.href).searchParams.get('v');
const prefix='arcade-panic-picnic-';
const name=prefix+version;
const root=self.registration.scope;
const scripts=['ink','band','games','seconds','showdowns','weird','table','arena','midnight','encore','midway','funhouse','oddball','sideshow','studio','sports','afterdark','variety','cookbook','shuffle','picnic'];
const files=['./','manifest.webmanifest','art/frank.png',
  'fonts/titan.woff2','fonts/lilita.woff2','fonts/fredoka.woff2',
  ...scripts.map(s=>s+'.js?v='+version)].map(src=>new URL(src,root).href);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(name);
    await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting()
  })())
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
    }
    await self.clients.claim()
  })())
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(root))return;
  const page=req.url.split('?')[0];
  if(req.mode==='navigate'&&(page===root||page===root+'index.html')){
    // Always look for the latest release online. A failed request falls back to
    // the last complete set, including launches from bookmarked playtest links.
    event.respondWith(fetch(req,{cache:'no-cache'}).catch(async()=>{
      const cache=await caches.open(name);
      return (await cache.match(root))||Response.error()
    }))
  }else if(files.includes(req.url)){
    event.respondWith(caches.open(name).then(async cache=>(await cache.match(req))||fetch(req)))
  }
});
