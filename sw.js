// Pausoz pauso: uso senza internet.
// Pagina: prima la rete (così gli aggiornamenti arrivano), altrimenti la copia salvata.
// File con ?h=impronta (audio, indice): prima la copia salvata, perché quell'indirizzo cambia quando cambia il file.
const C='pausoz',SHELL=['./','manifest.webmanifest','icona-192.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await Promise.all(SHELL.map(async u=>{try{const r=await fetch(u,{cache:'no-cache'});if(r.ok)await c.put(u,r)}catch{}}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const netFirst=async(e,key)=>{const c=await caches.open(C),old=await c.match(key);
 const net=fetch(e.request.mode=='navigate'?new Request(e.request.url,{cache:'no-cache'}):e.request).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));
 if(!old)return net;
 return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(k=>setTimeout(()=>k(old),4000))])};
const cacheFirst=async(e)=>{const c=await caches.open(C),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok||r.type=='opaque')e.waitUntil(c.put(e.request,r.clone()));return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(cacheFirst(e));
 if(u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;
 if(e.request.mode=='navigate')return e.respondWith(netFirst(e,'./'));
 if(u.searchParams.has('h'))return e.respondWith(cacheFirst(e));
 e.respondWith(netFirst(e,e.request))});
