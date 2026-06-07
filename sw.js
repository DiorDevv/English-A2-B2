importScripts('/version.js');
const CACHE='english-v'+APP_VER;
const STATIC=[
  '/','/login.html','/register.html',
  '/admin.html',
  '/month1.html','/month2.html','/month3.html','/month4.html',
  '/css/style.css?v='+APP_VER,
  '/js/api.js?v='+APP_VER,'/js/achievements.js?v='+APP_VER,'/js/xp-system.js?v='+APP_VER,'/js/app.js?v='+APP_VER,'/js/dashboard.js?v='+APP_VER,
   '/js/grammar-checker.js?v='+APP_VER,'/js/writing.js?v='+APP_VER,'/js/goals.js?v='+APP_VER,'/js/ai-tutor.js?v='+APP_VER,
  '/js/lessons-data.js?v='+APP_VER,
  '/manifest.json','/icon-192.png','/icon-512.png',
  '/offline.html'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('message',e=>{
  if(e.data==='skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(url.pathname.startsWith('/api/')) return;
  if(url.pathname.startsWith('/audio/')) return;
  if(e.request.method!=='GET') return;
  e.respondWith(
    caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
      if(res.ok&&res.type==='basic'){
        const clone=res.clone();
        caches.open(CACHE).then(c=>c.put(e.request,clone));
      }
      return res;
    }).catch(()=>caches.match('/offline.html')))
  );
});