/* ── SPA Router ──
   Yagona manba: location.hash. Ekran faqat applyRoute() ichidan chiziladi (hashchange va birinchi yuklanish);
   tugmalar faqat manzilni o'zgartiradi. Yo'naltirish (noma'lum manzil, qulf, admin) location.replace bilan:
   tarixga yozuv qo'shilmaydi, orqaga tugmasi tuzoqqa tushmaydi. */
var LESSONS=[];

/* Sof funksiya: '#lesson-2/mashq' → {view:'lesson',lessonId:2,step:'mashq'}.
   view: dashboard | admin | month | lesson | review | stats. step:null = Boshlash.
   redirect bo'lsa manzil noto'g'ri yoki ortiqcha: uning o'rniga shu hash qo'yiladi */
function parseRoute(hash){
  const h=String(hash==null?'':hash).replace(/^#/,'');
  if(!h||h==='dashboard')return{view:'dashboard'};
  if(h==='admin'||h==='review'||h==='stats')return{view:h};
  let m=/^month-(\d+)$/.exec(h);
  if(m){
    const month=Number(m[1]);
    if(month>=1&&month<=4)return String(month)===m[1]?{view:'month',month}:{view:'month',month,redirect:'#month-'+month};
    return{view:'month',month:1,redirect:'#month-1'};
  }
  m=/^lesson-(\d+)(?:\/(.*))?$/.exec(h);
  if(m){
    const lessonId=Number(m[1]);
    if(!(lessonId>=1&&lessonId<=LESSON_COUNT))return{view:'month',month:1,redirect:'#month-1'};
    const known=m[2]!==undefined&&LESSON_STEPS.indexOf(m[2])>0; // 'boshlash' manzili slug'siz yoziladi
    const route={view:'lesson',lessonId,step:known?m[2]:null},canon=lessonHash(lessonId,route.step);
    if('#'+h!==canon)route.redirect=canon;
    return route;
  }
  return{view:'dashboard',redirect:'#dashboard'};
}
function lessonHash(id,step){return '#lesson-'+id+(LESSON_STEPS.indexOf(step)>0?'/'+step:'')}

(function(){
  const monthMeta={
    1:{title:CFG.monthTitle(1),heading:'A1 dan A2 ga<br>7 ta asosiy dars',desc:'Gap tuzilishi, Present, Past zamonlari, Articles va Prepositions — ingliz tilining poydevori.'},
    2:{title:CFG.monthTitle(2),heading:'A2 dan B1 ga<br>6 ta muhim dars',desc:'Future, Modal fe\'llar, Present Perfect, Adjectives — B1 darajasiga qadam.'},
    3:{title:CFG.monthTitle(3),heading:'B1 dan B1+ ga<br>5 ta puxta dars',desc:'Quantifiers, Passive Voice, Conditionals, Past Perfect, Reported Speech — grammatikani puxtalash.'},
    4:{title:CFG.monthTitle(4),heading:'B1+ dan B2 ga<br>4 ta yakunlovchi dars',desc:'Relative Clauses, Linking Words, Type 3 Conditional, Advanced Modals — yakuniy daraja.'}
  };
  const navLinks={1:['','#month-2'],2:['#month-1','#month-3'],3:['#month-2','#month-4'],4:['#month-3','']};
  const safeMonthMeta=(n)=>monthMeta[n]||{title:''};
  let _lastMonth=0,_seq=0,_routing=false,_again=false,_lockPulled='';

  function getLessonMonth(id){
    const l=(window.ALL_LESSONS_DATA||[]).find(x=>x.id===id);
    return l?(l.month||l.m||1):1;
  }

  /* h '#'siz. Manzil o'zgarmasa hashchange kelmaydi, shuning uchun ekran to'g'ridan-to'g'ri qayta chiziladi */
  window.navigateTo=function(h){
    if(window.location.hash==='#'+h)applyRoute();
    else window.location.hash=h;
  };
  window.showDashboard=function(){window.location.hash='dashboard'};
  window.goHome=function(){
    const m=window.__activeMonth||1;
    window.location.hash='month-'+m;
  };
  window.openLessonByHash=function(id){window.location.hash='lesson-'+id};

  /* Manzil almashganda ochiq oyna va modallar yopiladi: aks holda (telefonda orqaga bosilganda)
     modal ochiq turib, ostida sahifa almashadi */
  function closeOverlays(){
    const safe=fn=>{try{fn()}catch(e){console.warn(e)}};
    safe(()=>{if(typeof closeTutor==='function')closeTutor()});
    safe(()=>{if(typeof sbOpen!=='undefined'&&sbOpen)toggleDashSidebar()});
    safe(()=>{if(typeof sidebarOpen!=='undefined'&&sidebarOpen)toggleSidebar()});
    document.querySelectorAll('body > [id$="Modal"], body > .daily-overlay').forEach(el=>safe(()=>{
      el.dispatchEvent(new MouseEvent('click')); // fonga bosilgandek: oynaning o'z yopish yo'li ishlaydi
      if(el.isConnected)el.remove();
    }));
  }

  function applyRoute(){
    if(_routing){_again=true;return}
    _routing=true;
    try{_applyRoute()}finally{_routing=false;if(_again){_again=false;applyRoute()}}
  }

  function updateHero(month){
    const home=document.getElementById('home');
    if(!home)return;
    const meta=monthMeta[month];
    const ey=home.querySelector('.eyebrow');
    if(ey)ey.textContent='◆ '+meta.title;
    const h1=home.querySelector('h1');
    if(h1)h1.innerHTML=meta.heading;
    const p=home.querySelector('.home-hero>p');
    if(p)p.textContent=meta.desc;
    const nav=home.querySelector('.month-nav');
    if(nav){
      const links=navLinks[month];
      nav.innerHTML=
        (links[0]?`<a href="${links[0]}" class="month-nav-btn" style="color:var(--text3);border-color:var(--border2)">← ${safeMonthMeta(month-1).title}</a>`:'')+
        `<a href="#dashboard" onclick="window._dashView='home'" class="month-nav-btn" style="color:var(--gold);border-color:rgba(201,169,110,.25)">🏠 Bosh sahifa</a>`+
        (links[1]?`<a href="${links[1]}" class="month-nav-btn" style="color:var(--amber);border-color:rgba(240,180,41,.25)">${safeMonthMeta(month+1).title} →</a>`:'');
    }
  }

  function _applyRoute(){
    /* Har o'tish yangi raqam oladi: oldingi o'tishning kechikkan ishi (dars yuklanishi, animatsiya,
       dashboard javobi) alive() orqali o'zini to'xtatadi */
    const seq=++_seq,alive=()=>seq===_seq,here=window.location.hash;
    const route=parseRoute(here);
    if(_lockPulled!==here)_lockPulled='';
    const redirect=hash=>window.location.replace(hash);
    if(route.redirect){redirect(route.redirect);return}

    if(route.view==='review'||route.view==='stats'){redirect('#dashboard');return} // bu ekranlar hali yo'q

    if(route.view==='dashboard'||route.view==='admin'){
      if(route.view==='admin'&&typeof rA==='function'){if(typeof viewTransition==='function')viewTransition('root');rA()}
      else if(typeof rD==='function')rD(alive);
      if(typeof updateSidebarActive==='function')updateSidebarActive();
      return;
    }

    /* Admin darslarga kirmaydi */
    if(typeof isAdminUser==='function'&&isAdminUser()){redirect('#dashboard');return}

    const allLessons=window.ALL_LESSONS_DATA||[];
    let lessonId=route.view==='lesson'?route.lessonId:null;
    if(lessonId&&!allLessons.find(x=>x.id===lessonId)){redirect('#month-1');return}
    const month=lessonId?getLessonMonth(lessonId):route.month;

    if(lessonId&&typeof isLessonLocked==='function'&&isLessonLocked(lessonId)){
      /* Qulf lokal nusxadan aniqlanadi. Server nusxasi eskirgan bo'lsa (yangi brauzer yoki dars boshqa
         qurilmada ochilgan), avval u olinadi; shu manzil uchun bir marta */
      if(_lockPulled!==here&&typeof pullStale==='function'&&pullStale()&&typeof fetchProgress==='function'){
        _lockPulled=here;
        fetchProgress().then(()=>{if(alive())applyRoute()});
        return;
      }
      window.toast?.('🔒 Avval '+(lessonId-1)+'-darsni tugating','warning');
      redirect('#month-'+month);
      return;
    }

    window.__activeMonth=month;
    const monthChanged=month!==_lastMonth;
    _lastMonth=month;
    LESSONS=allLessons.filter(l=>(l.month||l.m)===month);
    window.LESSONS=LESSONS;

    if(typeof updateSidebarActive==='function')updateSidebarActive();

    const needsInit=monthChanged||typeof window.lessonCardsRendered==='undefined';
    if(needsInit&&typeof initApp==='function')initApp();

    if(lessonId){
      if(typeof showLesson==='function')showLesson(lessonId,route.step,alive);
    }else{
      if(typeof viewTransition==='function')viewTransition('home');
      updateHero(month);
      if(typeof renderLessonCards==='function')renderLessonCards();
    }
  }

  window.addEventListener('hashchange',()=>{closeOverlays();applyRoute()});
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',applyRoute);
  }else{
    applyRoute();
  }
})();
