const CACHE='eng-v38';
/* Ochilgan darslar versiyadan qat'i nazar shu yerda: yangilanishda oflayn nusxasi yo'qolmaydi. Har dars bitta nusxa (kalit: ?siz manzil),
   tarmoqdan olinganda yangilanadi. O'chirilgan dars: 404 da yoki activate'da course.json bo'yicha tozalanadi */
const DARS='eng-darslar';
const isLesson=path=>/^\/data\/(ru\/lesson-[\w.-]+|lessons)\.json$/.test(path);
/* css/js manzillari sahifalardagidek ?v= bilan (scripts/bump-version.sh ikkalasini birga yangilaydi) */
const PRECACHE=[
  '/','/index.html','/login.html','/register.html','/offline.html',
  '/version.js','/manifest.json',
  '/icon-192.png',
  '/css/tokens.css?v=38','/css/base.css?v=38','/css/components.css?v=38','/css/shell.css?v=38','/css/legacy.css?v=38','/css/lesson.css?v=38','/css/home.css?v=38','/css/auth.css?v=38','/css/exam.css?v=38','/css/settings.css?v=38','/css/speaking.css?v=38',
  '/css/fonts/ll-sans.woff2','/css/fonts/ll-mark.woff2','/css/fonts/ll-ipa.woff2', // shrift manzilida ?v= yo'q: fayl o'zgarsa nomi o'zgaradi
  '/js/config.js?v=38','/js/api.js?v=38','/js/icons.js?v=38','/js/ui.js?v=38',
  '/js/achievements.js?v=38','/js/xp-system.js?v=38','/js/lessons-data.js?v=38',
  '/js/lesson-content.js?v=38','/js/lesson-state.js?v=38','/js/lesson-player.js?v=38','/js/lesson-steps.js?v=38','/js/lesson-practice.js?v=38','/js/speaking-view.js?v=38',
  '/js/state.js?v=38','/js/progress.js?v=38','/js/sync.js?v=38','/js/navigation.js?v=38',
  '/js/sidebar.js?v=38','/js/reminders.js?v=38','/js/theme.js?v=38','/js/settings.js?v=38',
  '/js/srs-flashcards.js?v=38','/js/drills.js?v=38','/js/grammar-checker.js?v=38',
  '/js/writing.js?v=38','/js/goals.js?v=38','/js/ielts.js?v=38','/js/dashboard.js?v=38','/js/home.js?v=38','/js/month-view.js?v=38','/js/stats-view.js?v=38',
  '/js/ai-tutor.js?v=38','/js/router.js?v=38','/js/daily-challenge.js?v=38',
  '/js/certificate.js?v=38','/js/bottom-nav.js?v=38',
  '/css/review.css?v=38','/js/storage-migrate.js?v=38','/js/review-view.js?v=38',
  // Rus tili kursi. Dars mazmuni (data/ru/lesson-*.json) bu yerda yo'q: ochilgan dars pastdagi fetch orqali keshga tushadi
  '/ru.html','/css/ru.css?v=38','/css/fonts/ll-cyr.woff2','/js/course.js?v=38',
  '/js/ru/ru-check.js?v=38','/js/ru/ru-speech.js?v=38','/js/ru/ru-state.js?v=38','/js/ru/ru-read.js?v=38','/js/ru/ru-lesson.js?v=38','/js/ru/ru-home.js?v=38','/js/ru/ru-tools.js?v=38','/js/ru/ru-app.js?v=38',
  '/data/ru/course.json','/data/ru/grammatika.json','/data/ru/lugat.json','/data/ru/suhbatlar.json',
  '/data/lessons-month-1.json','/data/lessons-month-2.json','/data/lessons-month-3.json','/data/lessons-month-4.json'
];
self.addEventListener('install',e=>{
  self.skipWaiting();
  // bittasi yuklanmasa qolganlari baribir saqlansin; 'reload' — brauzer HTTP keshidagi eski nusxa olinmasin
  e.waitUntil(
    caches.open(CACHE).then(c=>Promise.allSettled(PRECACHE.map(url=>c.add(new Request(url,{cache:'reload'})))))
  );
});
/* Eski eng-vNN dan darslarni ko'chirish. Yangi nusxa bori ustiga yozilmaydi. Oldindan yuklanadigan mazmun (oylar, course.json)
   o'rnatishda yuklanmay qolgan bo'lsa, u ham eskisidan olinadi */
async function keepLessons(old){
  const dars=await caches.open(DARS),now=await caches.open(CACHE);
  for(const name of old.sort((a,b)=>b.replace(/\D/g,'')-a.replace(/\D/g,''))){ // avval eng yangisi
    const from=await caches.open(name);
    for(const req of await from.keys()){
      const path=new URL(req.url).pathname,to=isLesson(path)?dars:now;
      if(!path.startsWith('/data/'))continue;
      try{if(!await to.match(path))await to.put(path,await from.match(req))}catch(err){/* bittasi ko'chmasa qolganlari ko'chsin */}
    }
  }
  const course=await now.match('/data/ru/course.json');
  if(!course)return;
  const ids=(await course.json()).stages.flatMap(s=>(s.lessons||[]).map(l=>String(l.id)));
  if(!ids.length)return;
  for(const req of await dars.keys()){
    const m=new URL(req.url).pathname.match(/\/ru\/lesson-(.+)\.json$/);
    if(m&&!ids.includes(m[1]))await dars.delete(req);
  }
}
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(async keys=>{
      const old=keys.filter(k=>k!==CACHE&&k!==DARS);
      await keepLessons(old.filter(k=>/^eng-v\d+$/.test(k))).catch(()=>{});
      await Promise.all(old.map(k=>caches.delete(k)));
    })
      // Birinchi tashrifda ochiq turgan sahifa ham shu worker orqali yuklasin: usiz u ochgan dars oflaynga saqlanmaydi.
      // Xavfsiz: fetch avval tarmoqdan oladi, sahifalar controllerchange'da qayta yuklanmaydi
      .then(()=>clients.claim())
  );
});
self.addEventListener('fetch',e=>{
  const{request}=e;
  if(request.method!=='GET')return;
  if(request.url.includes('/api/'))return;
  const isDoc=request.destination==='document',url=new URL(request.url),path=url.origin===self.location.origin&&isLesson(url.pathname)?url.pathname:'';
  e.respondWith(
    fetch(request).then(resp=>{
      if(path){
        const clone=resp.clone(),gone=resp.status===404||resp.status===410,json=/json/.test(resp.headers.get('content-type')||''); // Wi-Fi kirish sahifasi dars o'rniga yozilmasin
        if(gone||resp.ok&&json)caches.open(DARS).then(c=>gone?c.delete(path):c.put(path,clone)).catch(()=>{});
      }else if(resp.ok){
        const clone=resp.clone();
        caches.open(CACHE).then(c=>c.put(request,clone)).catch(()=>{});
      }
      return resp;
    }).catch(()=>
      (path?caches.open(DARS).then(c=>c.match(path)):Promise.resolve()).then(hit=>hit||caches.match(request)).then(cached=>{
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
