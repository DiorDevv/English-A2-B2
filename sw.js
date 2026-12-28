const CACHE='eng-v32';
/* css/js manzillari sahifalardagidek ?v= bilan (scripts/bump-version.sh ikkalasini birga yangilaydi) */
const PRECACHE=[
  '/','/index.html','/login.html','/register.html','/offline.html',
  '/version.js','/manifest.json',
  '/icon-192.png',
  '/css/tokens.css?v=32','/css/base.css?v=32','/css/components.css?v=32','/css/shell.css?v=32','/css/legacy.css?v=32','/css/lesson.css?v=32','/css/home.css?v=32','/css/auth.css?v=32','/css/exam.css?v=32','/css/settings.css?v=32','/css/speaking.css?v=32',
  '/css/fonts/ll-sans.woff2','/css/fonts/ll-mark.woff2','/css/fonts/ll-ipa.woff2', // shrift manzilida ?v= yo'q: fayl o'zgarsa nomi o'zgaradi
  '/js/config.js?v=32','/js/api.js?v=32','/js/icons.js?v=32','/js/ui.js?v=32',
  '/js/achievements.js?v=32','/js/xp-system.js?v=32','/js/lessons-data.js?v=32',
  '/js/lesson-content.js?v=32','/js/lesson-state.js?v=32','/js/lesson-player.js?v=32','/js/lesson-steps.js?v=32','/js/lesson-practice.js?v=32','/js/speaking-view.js?v=32',
  '/js/state.js?v=32','/js/progress.js?v=32','/js/sync.js?v=32','/js/navigation.js?v=32',
  '/js/sidebar.js?v=32','/js/reminders.js?v=32','/js/theme.js?v=32','/js/settings.js?v=32',
  '/js/srs-flashcards.js?v=32','/js/drills.js?v=32','/js/grammar-checker.js?v=32',
  '/js/writing.js?v=32','/js/goals.js?v=32','/js/ielts.js?v=32','/js/dashboard.js?v=32','/js/home.js?v=32','/js/month-view.js?v=32','/js/stats-view.js?v=32',
  '/js/ai-tutor.js?v=32','/js/router.js?v=32','/js/daily-challenge.js?v=32',
  '/js/certificate.js?v=32','/js/bottom-nav.js?v=32',
  '/css/review.css?v=32','/js/storage-migrate.js?v=32','/js/review-view.js?v=32',
  '/data/lessons-month-1.json','/data/lessons-month-2.json','/data/lessons-month-3.json','/data/lessons-month-4.json'
];
self.addEventListener('install',e=>{
  self.skipWaiting();
  // bittasi yuklanmasa qolganlari baribir saqlansin; 'reload' — brauzer HTTP keshidagi eski nusxa olinmasin
  e.waitUntil(
    caches.open(CACHE).then(c=>Promise.allSettled(PRECACHE.map(url=>c.add(new Request(url,{cache:'reload'})))))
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
