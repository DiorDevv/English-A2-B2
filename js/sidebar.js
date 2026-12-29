/* ── Navigatsiya: yuqori panel havolalari va menyu (o'ngdan ochiladigan panel) ──
   Bosiladigan joyda data-go="<nom>" bo'lsa, GO[nom] ishlaydi; menyu ochiq bo'lsa avval yopiladi. */
let sbOpen=false;

const needLesson=fn=>()=>{if(currentLesson)fn();else window.toast('Avval dars oching','warning')};
const GO={
  home:showDashHome,
  stats:showDashStats,
  lessons(){window.location.hash='month-'+(window.__activeMonth||1)},
  resume(){runNext()},
  rank(){showLeaderboardModal()},
  achievements(){showAchievementsModal()},
  flashcards:needLesson(()=>showVocabCards()),
  srs(){srsReviewNow()},
  writing(){loadWriting()},
  grammar(){showGrammarCheck()},
  speaking:openSpeaking,
  shadowing:needLesson(()=>openDrill('shadow')),
  qa:needLesson(()=>openDrill('qa')),
  tutor(){openTutor()},
  ielts(){openIELTS()},
  mode(){toggleTheme()},
  settings(){showSettingsPanel()},
  admin(){window.location.href='/admin.html'},
  menu(){toggleDashSidebar()}
};
function showDashStats(){openDash('stats')}
function showDashHome(){openDash('home')}
function openDash(view){navigateTo(view==='stats'?'stats':'dashboard')}

/* Ochiq turgan dars bo'lmasa, oxirgi ochilgan darsning gapirish bosqichi */
function openSpeaking(){
  const id=(currentLesson&&currentLesson.id)||(gcl()||{}).id;
  if(!id){window.toast('Avval dars oching','warning');return}
  aiMode='speaking';
  openLesson(id,'gapirish');
}
/* Drill gapirish bosqichidagi panelda ochiladi: avval o'sha ekran */
function openDrill(type){openSpeaking();whenReady('speakStatus',()=>loadDrill(type))}

/* Dars yuklanib, ekran almashguncha: element ko'ringuncha kutiladi (ko'pi bilan 3 s) */
function whenReady(id,fn,left=30){
  if(document.getElementById(id)?.offsetParent)fn();
  else if(left)setTimeout(whenReady,100,id,fn,left-1);
}

document.addEventListener('click',e=>{
  const el=e.target.closest('[data-go]');
  if(!el||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  if(sbOpen&&el.dataset.go!=='menu')toggleDashSidebar();
  GO[el.dataset.go]();
});

function renderDashSidebar(){
  if(document.getElementById('sidebarPanel'))return;
  const u=gu()||{},isAdmin=u.role==='admin';
  const item=(go,ic,label,count)=>`<button type="button" class="sidebar-item" data-go="${go}">${icon(ic)}${label}${count!==undefined?`<span class="sidebar-count" data-count="${count}"></span>`:''}</button>`;
  const title=t=>`<div class="sidebar-section-title">${t}</div>`;
  const learning=isAdmin?'':`
    <button type="button" class="sidebar-item" id="dashDarslarToggle" aria-expanded="false" aria-controls="dashDarslarSub">${icon('book')}Darslar${icon('down','sidebar-item-arrow')}</button>
    <div class="sidebar-sub" id="dashDarslarSub">${[1,2,3,4].map(n=>`<a class="sidebar-item" href="#month-${n}">${CFG.monthTitle(n)}</a>`).join('')}</div>
    ${title('Takrorlash va yozish')}
    ${item('flashcards','cards','So\'z kartalari')}
    ${item('srs','repeat','Takrorlash','srs')}
    ${item('writing','pen','Yozish')}
    ${item('grammar','spell','Grammatikani tekshirish')}
    ${title('Gapirish')}
    ${item('speaking','mic','Gapirish')}
    ${item('shadowing','sound','Shadowing')}
    ${item('qa','question','Savol-javob')}`;
  const sb=document.createElement('div');
  sb.innerHTML=`
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <div class="sidebar-panel" id="sidebarPanel" role="dialog" aria-modal="true" aria-label="Menyu">
      <div class="sidebar-header">
        <div class="sidebar-user-info"><div class="sidebar-user-name">${esc(u.name||u.email||'English Learner')}</div><div class="sidebar-user-level" data-count="${isAdmin?'admin':'progress'}"></div></div>
        <button type="button" class="icon-btn" data-go="menu" aria-label="Menyuni yopish">${icon('x')}</button>
      </div>
      ${isAdmin?'':`<nav class="course-sw is-menu" aria-label="Kurs"><a href="/#dashboard" data-course="en" data-go="home" aria-current="true">Ingliz tili</a><a href="/ru.html" data-course="ru">Rus tili</a></nav>`}
      <nav class="sidebar-nav" aria-label="Hamma bo'limlar">
        ${item('home','home','Bosh sahifa')}
        ${item('stats','chart','Statistika')}
        ${item('achievements','medal','Yutuqlar','achievements')}
        ${item('rank','trophy','Reyting','level')}
        ${learning}
        ${title('Qo\'shimcha')}
        ${isAdmin?item('admin','shield','Admin panel'):''}
        <button type="button" class="sidebar-item" data-go="tutor" data-requires-ai>${icon('chat')}AI o'qituvchi</button>
        ${item('ielts','exam','IELTS Mock Test')}
        ${item('mode','contrast','Yorug\'/Qorong\'i rejim')}
        ${item('settings','settings','Sozlamalar')}
      </nav>
      <div class="sidebar-footer"><button type="button" class="sidebar-item" onclick="handleLogout()">${icon('logout')}Chiqish</button></div>
    </div>`;
  document.body.prepend(sb);
  document.getElementById('sidebarOverlay').addEventListener('click',toggleDashSidebar);
  document.getElementById('dashDarslarToggle')?.addEventListener('click',()=>setMonthsOpen(!document.getElementById('dashDarslarSub').classList.contains('open')));
  document.querySelectorAll('#dashDarslarSub a').forEach(a=>a.addEventListener('click',()=>{if(sbOpen)toggleDashSidebar()}));
  if(isAdmin)document.querySelectorAll('.top-bar [data-learner]').forEach(el=>{el.hidden=true});
  document.querySelectorAll('.top-bar [data-admin]').forEach(el=>{el.hidden=!isAdmin});
  updateSidebarActive();
}

/* Sonlar menyu ochilgan paytda o'qiladi: sahifa ochiq turganda eskirib qolmaydi */
function fillSidebarCounts(){
  const values={
    admin:()=>'Admin',
    progress:()=>`${getDone().length}/${ALL_LESSONS.length} dars, ${studyStreak().days} kun ketma-ket`,
    achievements:()=>{const a=getAchievementStats();return a.earned+'/'+a.total},
    level:()=>xpEngine.getLevel().title,
    srs:()=>reviewCount()||''
  };
  document.querySelectorAll('#sidebarPanel [data-count]').forEach(el=>{el.textContent=values[el.dataset.count]()});
}

function toggleDashSidebar(){
  const panel=document.getElementById('sidebarPanel'),overlay=document.getElementById('sidebarOverlay');
  if(!panel||!overlay)return;
  sbOpen=!sbOpen;
  if(sbOpen)fillSidebarCounts();
  panel.classList.toggle('open',sbOpen);
  overlay.classList.toggle('show',sbOpen);
  document.querySelectorAll('[aria-controls="sidebarPanel"]').forEach(b=>b.setAttribute('aria-expanded',sbOpen));
  document.body.style.overflow=sbOpen?'hidden':'';
  if(sbOpen){toggleDashSidebar.from=document.activeElement;panel.querySelector('.icon-btn').focus()}
  else if(panel.contains(document.activeElement)){
    const from=toggleDashSidebar.from;
    if(from&&from.isConnected&&from!==document.body)from.focus({preventScroll:true});else document.activeElement.blur();
  }
}
document.addEventListener('keydown',e=>{
  if(!sbOpen)return;
  if(e.key==='Escape')toggleDashSidebar();
  else if(e.key==='Tab')trapTab(document.getElementById('sidebarPanel'),e);
});

function setMonthsOpen(open){
  document.getElementById('dashDarslarSub')?.classList.toggle('open',open);
  document.getElementById('dashDarslarToggle')?.setAttribute('aria-expanded',open);
}

/* Hozirgi bo'limni menyuda va yuqori panelda belgilash */
function updateSidebarActive(){
  const route=parseRoute(window.location.hash),lessons=route.view==='month'||route.view==='lesson';
  const here=lessons?'lessons':route.view==='dashboard'?'home':route.view==='stats'?'stats':'';
  document.querySelectorAll('.sidebar-item,.top-link').forEach(el=>{
    const on=el.dataset.go===here||(lessons&&(el.id==='dashDarslarToggle'||(route.month&&el.getAttribute('href')==='#month-'+route.month)));
    el.classList.toggle('active',!!on);
    if(on&&el.id!=='dashDarslarToggle')el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  });
  setMonthsOpen(lessons);
}
window.addEventListener('hashchange',updateSidebarActive);

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',renderDashSidebar);
else renderDashSidebar();

/* Router birinchi oy yoki dars ochilganda chaqiradi */
function initApp(){
  if(typeof window.applyTtsSettings==='function')window.applyTtsSettings();
  window.lessonCardsRendered=true;
  fetchProgress().then(()=>{
    if(typeof checkAchievements==='function')checkAchievements();
    updateProgress();
    LessonPlayer.refresh(); // dars manzilidan kirilganda joy boshqa qurilmadan endi keldi
  }).catch(()=>{});
}
