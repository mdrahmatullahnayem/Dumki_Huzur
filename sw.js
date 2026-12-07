const V='dumki-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return; // YouTube ইত্যাদি ক্যাশ করবে না
  if(e.request.mode==='navigate'||/\.html?$/i.test(url.pathname)){
    e.respondWith(fetch(e.request).then(r=>{
      const c=r.clone();caches.open(V).then(cc=>cc.put(e.request,c));return r;
    }).catch(()=>caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok)caches.open(V).then(cc=>cc.put(e.request,res.clone()));return res;
  })));
});