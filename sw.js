// keeps the game on the phone so it opens without internet; the page comes from the internet first (so a new version shows on the next open), the saved copy only when offline; change C on every new version
const C='oasis-farm-v99',F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('oasis-farm-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const saved=q=>caches.match(q,{ignoreSearch:true});
self.addEventListener('fetch',e=>e.respondWith(e.request.mode!='navigate'?saved(e.request).then(r=>r||fetch(e.request)):
 fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>saved(e.request))));
