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
    document.querySelectorAll(DIALOGS).forEach(el=>safe(()=>dismissDialog(el)));
  }

  function applyRoute(){
    if(_routing){_again=true;return}
    _routing=true;
    try{_applyRoute()}finally{_routing=false;if(_again){_again=false;applyRoute()}}
  }

  function _applyRoute(){
    /* Har o'tish yangi raqam oladi: oldingi o'tishning kechikkan ishi (dars yuklanishi, animatsiya,
       dashboard javobi) alive() orqali o'zini to'xtatadi */
    const seq=++_seq,alive=()=>seq===_seq,here=window.location.hash;
    const route=parseRoute(here);
    if(_lockPulled!==here)_lockPulled='';
    const redirect=hash=>window.location.replace(hash);
    if(route.redirect){redirect(route.redirect);return}


    if(route.view==='dashboard'||route.view==='stats'||route.view==='admin'){
      if(route.view==='admin'&&typeof rA==='function'){if(typeof viewTransition==='function')viewTransition('root');rA()}
      else if(typeof rD==='function')rD(alive);
      if(typeof updateSidebarActive==='function')updateSidebarActive();
      return;
    }

    /* Admin darslarga kirmaydi */
    if(typeof isAdminUser==='function'&&isAdminUser()){redirect('#dashboard');return}

    if(route.view==='review'){
      if(typeof viewTransition==='function')viewTransition('root');
      ReviewView.show(alive);
      if(typeof updateSidebarActive==='function')updateSidebarActive();
      return;
    }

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
      renderMonth(month);
      window.scrollTo(0,0);
      // initApp server nusxasini so'ragan: kelgach qatorlar yangilanadi
      if(needsInit)fetchProgress().then(()=>{if(alive())renderMonth(month)});
    }
  }

  window.addEventListener('hashchange',()=>{closeOverlays();applyRoute()});
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',applyRoute);
  }else{
    applyRoute();
  }
})();
