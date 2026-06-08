const CACHE='eng-v15';
const PRECACHE=[
  '/','/index.html','/version.js','/manifest.json',
  '/css/style.css',
  '/js/api.js','/js/router.js','/js/app.js','/js/dashboard.js',
  '/js/lessons-data.js','/js/xp-system.js','/js/achievements.js',
  '/js/goals.js','/js/writing.js','/js/grammar-checker.js','/js/ai-tutor.js'
];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(c=>c.addAll(PRECACHE)).catch(()=>{})
  );
});
self.addEventListener('activate',e=>{
  e.waitUntil(Promise.all([
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch',e=>{
  const{request}=e;
  if(request.method!=='GET')return;
  if(request.url.includes('/api/'))return;
  const isDoc=request.destination==='document';
  e.respondWith(
    fetch(request).then(resp=>{
      if(resp.ok){
        const clone=resp.clone();
        caches.open(CACHE).then(c=>c.put(request,clone)).catch(()=>{});
      }
      return resp;
    }).catch(()=>
      caches.match(request).then(cached=>{
        if(cached)return cached;
        if(isDoc)return caches.match('/');
        return new Response('',{status:503,statusText:'Offline'});
      })
    )
  );
});
