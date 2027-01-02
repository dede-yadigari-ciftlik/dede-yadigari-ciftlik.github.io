const V='62c8de1fd6',L=['./','oyun.js?v=62c8de1fd6','sunucu.js?v=62c8de1fd6','supabase.js?v=62c8de1fd6','mahalleler.json','uc1.json?v=0d9eb412be','uc2.json?v=0d9eb412be','uc3.json?v=c4542433b8','uc4.json?v=c80ac252f4','uc5.json?v=82d60a09cd','uc6.json?v=475d7dfa3d','uc7.json?v=56d08109d5','baloo-latin.woff2','baloo-latin-ext.woff2','ikon-192.png','logo.svg','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(L)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){if(!/\/(index\.html)?$/.test(u.pathname))return;e.respondWith(fetch(u.href,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put('./',c)))}return r}).catch(()=>caches.match('./')));return}
 if(u.pathname.endsWith('ayar.js')){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)));return r}).catch(()=>caches.match(e.request)));return}
 if(/\/(konak|film|park|sahne|ilkhafta|kopek|kahve|hal|yaris|kisi)\//.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r})));return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
