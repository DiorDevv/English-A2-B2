const CACHE='eng-v29';
const PRECACHE=[
  '/','/index.html','/login.html','/register.html','/offline.html',
  '/version.js','/manifest.json',
  '/css/style.css','/css/auth.css',
  '/js/api.js','/js/router.js','/js/dashboard.js','/js/modal.js',
  '/js/state.js','/js/progress.js','/js/sync.js','/js/navigation.js',
  '/js/sidebar.js','/js/reminders.js','/js/theme.js',
  '/js/lessons-data.js','/js/xp-system.js','/js/achievements.js',
  '/js/goals.js','/js/writing.js','/js/grammar-checker.js','/js/ai-tutor.js',
  '/js/drills.js','/js/srs-flashcards.js','/js/ielts.js',
  '/js/speaking-view.js','/js/lesson-view.js','/js/config.js','/js/store.js',
  '/js/bottom-nav.js','/js/daily-challenge.js','/js/certificate.js'
];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(c=>c.addAll(PRECACHE)).catch(()=>{})
  );
});
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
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
        if(isDoc)return caches.match('/offline.html');
        return new Response('',{status:503,statusText:'Offline'});
      })
    )
  );
});

/* Open (or focus) the app when a reminder notification is clicked */
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'/';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus'in c){c.navigate(url).catch(()=>{});return c.focus()}}
    return clients.openWindow(url);
  }));
});
