const CACHE='eng-v34';
/* css/js manzillari sahifalardagidek ?v= bilan (scripts/bump-version.sh ikkalasini birga yangilaydi) */
const PRECACHE=[
  '/','/index.html','/login.html','/register.html','/offline.html',
  '/version.js','/manifest.json',
  '/icon-192.png',
  '/css/tokens.css?v=34','/css/base.css?v=34','/css/components.css?v=34','/css/shell.css?v=34','/css/legacy.css?v=34','/css/lesson.css?v=34','/css/home.css?v=34','/css/auth.css?v=34','/css/exam.css?v=34','/css/settings.css?v=34','/css/speaking.css?v=34',
  '/css/fonts/ll-sans.woff2','/css/fonts/ll-mark.woff2','/css/fonts/ll-ipa.woff2', // shrift manzilida ?v= yo'q: fayl o'zgarsa nomi o'zgaradi
  '/js/config.js?v=34','/js/api.js?v=34','/js/icons.js?v=34','/js/ui.js?v=34',
  '/js/achievements.js?v=34','/js/xp-system.js?v=34','/js/lessons-data.js?v=34',
  '/js/lesson-content.js?v=34','/js/lesson-state.js?v=34','/js/lesson-player.js?v=34','/js/lesson-steps.js?v=34','/js/lesson-practice.js?v=34','/js/speaking-view.js?v=34',
  '/js/state.js?v=34','/js/progress.js?v=34','/js/sync.js?v=34','/js/navigation.js?v=34',
  '/js/sidebar.js?v=34','/js/reminders.js?v=34','/js/theme.js?v=34','/js/settings.js?v=34',
  '/js/srs-flashcards.js?v=34','/js/drills.js?v=34','/js/grammar-checker.js?v=34',
  '/js/writing.js?v=34','/js/goals.js?v=34','/js/ielts.js?v=34','/js/dashboard.js?v=34','/js/home.js?v=34','/js/month-view.js?v=34','/js/stats-view.js?v=34',
  '/js/ai-tutor.js?v=34','/js/router.js?v=34','/js/daily-challenge.js?v=34',
  '/js/certificate.js?v=34','/js/bottom-nav.js?v=34',
  '/css/review.css?v=34','/js/storage-migrate.js?v=34','/js/review-view.js?v=34',
  // Rus tili kursi. Dars mazmuni (data/ru/lesson-*.json) bu yerda yo'q: ochilgan dars pastdagi fetch orqali keshga tushadi
  '/ru.html','/css/ru.css?v=34','/css/fonts/ll-cyr.woff2','/js/course.js?v=34',
  '/js/ru/ru-check.js?v=34','/js/ru/ru-speech.js?v=34','/js/ru/ru-state.js?v=34','/js/ru/ru-lesson.js?v=34','/js/ru/ru-home.js?v=34','/js/ru/ru-app.js?v=34',
  '/data/ru/course.json',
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
      // Birinchi tashrifda ochiq turgan sahifa ham shu worker orqali yuklasin: usiz u ochgan dars oflaynga saqlanmaydi.
      // Xavfsiz: fetch avval tarmoqdan oladi, sahifalar controllerchange'da qayta yuklanmaydi
      .then(()=>clients.claim())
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
