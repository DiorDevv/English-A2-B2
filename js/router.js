/* ── SPA Router ── */
var LESSONS=[];
(function(){
  const monthMeta={
    1:{title:CFG.monthTitle(1),heading:'A1 dan A2 ga<br>7 ta asosiy dars',desc:'Gap tuzilishi, Present, Past zamonlari, Articles va Prepositions — ingliz tilining poydevori.'},
    2:{title:CFG.monthTitle(2),heading:'A2 dan B1 ga<br>6 ta muhim dars',desc:'Future, Modal fe\'llar, Present Perfect, Adjectives — B1 darajasiga qadam.'},
    3:{title:CFG.monthTitle(3),heading:'B1 dan B1+ ga<br>5 ta puxta dars',desc:'Quantifiers, Passive Voice, Conditionals, Past Perfect, Reported Speech — grammatikani puxtalash.'},
    4:{title:CFG.monthTitle(4),heading:'B1+ dan B2 ga<br>4 ta yakunlovchi dars',desc:'Relative Clauses, Linking Words, Type 3 Conditional, Advanced Modals — yakuniy daraja.'}
  };
  const navLinks={1:['','#month-2'],2:['#month-1','#month-3'],3:['#month-2','#month-4'],4:['#month-3','']};
  const safeMonthMeta=(n)=>monthMeta[n]||{title:''};
  let _lastMonth=0,_pendingRoute=0,_routing=false;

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
    _pendingRoute++;
    if(_routing) return;
    _routing=true;
    _pendingRoute=0;
    try{_applyRoute()}finally{_routing=false;if(_pendingRoute)applyRoute()}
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
    const hash=window.location.hash.slice(1)||'';
    const allLessons=window.ALL_LESSONS_DATA||[];

    /* Dashboard */
    if(!hash||hash==='dashboard'||hash==='admin'){
      if(hash==='admin'&&typeof rA==='function'){if(typeof viewTransition==='function')viewTransition('root');rA()}
      else if(typeof rD==='function')rD();
      if(typeof updateSidebarActive==='function')updateSidebarActive();
      return;
    }

    /* Unknown routes fall back to the dashboard */
    if(!/^(month|lesson)-\d+$/.test(hash)){
      window.location.replace('#dashboard');
      return;
    }

    /* Admin cannot access lessons */
    if(hash.startsWith('month-')||hash.startsWith('lesson-')){
      try{
        const _u=JSON.parse(localStorage.getItem('eng_user')||localStorage.getItem('user'));
        if(_u&&_u.role==='admin'){
          window.location.hash='dashboard';
          return;
        }
      }catch(e){}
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
    const monthChanged=month!==_lastMonth;
    _lastMonth=month;
    LESSONS=allLessons.filter(l=>(l.month||l.m)===month);
    window.LESSONS=LESSONS;

    if(typeof updateSidebarActive==='function')updateSidebarActive();

    const needsInit=monthChanged||typeof window.lessonCardsRendered==='undefined';

    if(lessonId){
      if(typeof isLessonLocked==='function'&&isLessonLocked(lessonId)){
        window.toast?.('🔒 Avval '+(lessonId-1)+'-darsni tugating','warning');
        window.location.hash='month-'+month;
        return;
      }
      if(needsInit&&typeof initApp==='function')initApp();
      if(typeof openLesson==='function')openLesson(lessonId);
    }else{
      if(typeof viewTransition==='function')viewTransition('home');
      updateHero(month);
      if(needsInit&&typeof initApp==='function')initApp();
      if(typeof renderLessonCards==='function')renderLessonCards();
    }
  }

  window.addEventListener('hashchange',applyRoute);
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',applyRoute);
  }else{
    applyRoute();
  }
})();
