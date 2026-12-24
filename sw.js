/* newest files when online, saved copies when the connection drops */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin||r.headers.has('range'))return;
 e.respondWith(fetch(r).then(res=>{if(res.status==200){const c=res.clone();caches.open('ramd').then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r)))});
