const CACHE = 'lamma-shell-v11-v21';
const ASSETS = ['./','./index.html','./style.css','./adventure.css','./family.css','./chess.css','./cinema.css','./arena.css','./v14.css','./art.js','./worlds.js','./family.js','./music.js','./chess-engine.js','./chess-ui.js','./cinema.js','./i18n.js','./app.js','./play.js','./rewards.js','./arena-engine.js','./arena.js','./xo.js','./g2048.js','./breaker.js','./colorsprint.js','./memoryduo.js','./v14.js','./hero.svg','./celestial.svg','./studio.svg','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lamma-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  const base=new URL('./',self.registration.scope);
  if(!url.href.startsWith(base.href))return;
  event.respondWith(fetch(req).then(async response=>{
    if(response.ok){try{const copy=response.clone();const cache=await caches.open(CACHE);await cache.put(req,copy);}catch{}}
    return response;
  }).catch(async()=>await caches.match(req)||(req.mode==='navigate'?await caches.match('./index.html'):Response.error())));
});
