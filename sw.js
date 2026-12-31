const C='saldoteste-v11',V=C.split('-v')[1],F=['./','index.html','core.js','entrada.js','planos.js','ajuda.js','investir.js','app.js','montserrat.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('saldoteste-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* com internet confere a versão nova no servidor, sem misturar com arquivo antigo do navegador; sem internet usa a guardada */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
/* internet lenta ou servidor com erro: em 4 segundos abre a cópia guardada. Arquivo de outra versão nunca é misturado */
const guardada=()=>{const v=new URL(e.request.url).searchParams.get('v');return caches.match(e.request,{ignoreSearch:!v||v===V})};
const rede=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r});
e.waitUntil(rede.catch(()=>{}));
e.respondWith((async()=>{try{const r=await Promise.race([rede,new Promise(f=>setTimeout(f,4000))]);return r&&r.ok?r:await guardada()||r||await rede}catch(x){return await guardada()||Response.error()}})())});
