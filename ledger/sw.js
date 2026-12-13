/* عهدتي service worker: network-first with cache bypass so a new build shows immediately */
const CACHE='ledger-20261213c';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var r=e.request;
  if(r.method!=='GET'||r.mode!=='navigate')return;
  var u=r.url+(r.url.indexOf('?')>-1?'&':'?')+'_='+Date.now();
  e.respondWith(fetch(u,{cache:'no-store'}).then(function(res){
    if(res&&res.ok){try{caches.open(CACHE).then(function(c){c.put(r,res.clone())})}catch(x){}}
    return res;
  }).catch(function(){ return caches.match(r).then(function(h){ return h || fetch(r); }) }));
});
