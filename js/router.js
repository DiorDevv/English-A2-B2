/* ── SPA Router ── */
var LESSONS=[];
(function(){
  const monthMeta={
    1:{title:'1-oy: Poydevor',heading:'A2 dan B1 ga<br>6 ta asosiy dars',desc:'Present, Past, Future zamonlari va modal fe\'llar — ingliz tilining poydevori.'},
    2:{title:'2-oy: Qurilish',heading:'B1 darajasiga<br>4 ta muhim dars',desc:'Present Perfect, Passive Voice, Conditionals 0,1,2 — B1 darajasiga qadam.'},
    3:{title:'3-oy: Tezlashtirish',heading:'B1+ dan B2 ga<br>4 ta rivojlangan dars',desc:'Bog\'lovchilar, Reported Speech va Relative Clauses — nutqingizni boyiting.'},
    4:{title:'4-oy: B2 Mastery',heading:'B2 darajasiga<br>2 ta yakunlovchi dars',desc:'Type 3 Conditional, Advanced Modals — ingliz tilini mukammal bilish.'}
  };
  const navLinks={1:['','#month-2'],2:['#month-1','#month-3'],3:['#month-2','#month-4'],4:['#month-3','']};

  function getLessonMonth(id){
    const l=(window.ALL_LESSONS_DATA||[]).find(x=>x.id===id);
    return l?(l.month||l.m||1):1;
  }

  window.navigateTo=function(h){window.location.hash=h};
  window.showDashboard=function(){window.location.hash='dashboard'};
  window.goHome=function(){
    const m=window.__activeMonth||1;
    window.location.hash='month-'+m;
  };
  window.openLessonByHash=function(id){window.location.hash='lesson-'+id};

  function applyRoute(){
    const hash=window.location.hash.slice(1)||'';
    const root=document.getElementById('root');
    const home=document.getElementById('home');
    const lesson=document.getElementById('lesson');

    const allLessons=window.ALL_LESSONS_DATA||[];

    /* Dashboard */
    if(!hash||hash==='dashboard'||hash==='admin'){
      if(root)root.style.display='';
      if(home)home.style.display='none';
      if(lesson)lesson.style.display='none';
      if(typeof rD==='function'){
        if(hash==='admin'&&typeof rA==='function')rA();
        else rU();
      }
      if(typeof updateSidebarActive==='function')updateSidebarActive();
      return;
    }

    /* Lesson routes */
    let month,lessonId;
    if(hash.startsWith('month-')){
      month=parseInt(hash.replace('month-',''));
    }else if(hash.startsWith('lesson-')){
      lessonId=parseInt(hash.replace('lesson-',''));
      month=getLessonMonth(lessonId);
    }
    if(!month||month<1||month>4)month=1;
    if(lessonId&&!allLessons.find(x=>x.id===lessonId)){lessonId=null}

    window.__activeMonth=month;
    LESSONS=allLessons.filter(l=>(l.month||l.m)===month);
    if(typeof window.LESSONS==='undefined')window.LESSONS=LESSONS;

    if(home)home.style.display='';
    if(lesson)lesson.style.display='none';
    if(root)root.style.display='none';

    /* Update hero */
    const meta=monthMeta[month];
    if(home){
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
          (links[0]?`<a href="${links[0]}" class="month-nav-btn" style="color:var(--text3);border-color:var(--border2)">← ${monthMeta[month-1]?.title}:</a>`:'')+
          `<a href="#dashboard" onclick="_dashView='home'" class="month-nav-btn" style="color:var(--gold);border-color:rgba(201,169,110,.25)">🏠 Bosh sahifa</a>`+
          (links[1]?`<a href="${links[1]}" class="month-nav-btn" style="color:var(--amber);border-color:rgba(240,180,41,.25)">${monthMeta[month+1]?.title}: →</a>`:'');
      }
    }

    if(typeof updateSidebarActive==='function')updateSidebarActive();

    /* initApp renders lesson cards, then open lesson if hash has lesson id */
    if(lessonId){
      if(typeof isLessonLocked==='function'&&isLessonLocked(lessonId)){
        window.toast?.('🔒 Avval '+(lessonId-1)+'-darsni tugating','warning');
        window.location.hash='month-'+month;
        return;
      }
      if(typeof initApp==='function')initApp();
      setTimeout(()=>{
        if(typeof openLesson==='function')openLesson(lessonId);
      },200);
    }else{
      if(typeof initApp==='function')initApp();
    }
  }

  window.addEventListener('hashchange',applyRoute);
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',applyRoute);
  }else{
    applyRoute();
  }
})();
