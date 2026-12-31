const C='saldoteste-v10',F=['./','index.html','core.js','entrada.js','planos.js','ajuda.js','investir.js','app.js','montserrat.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('saldoteste-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* com internet confere a versão nova no servidor, sem misturar com arquivo antigo do navegador; sem internet usa a guardada */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
