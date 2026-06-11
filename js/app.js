const ALL_LESSONS=window.ALL_LESSONS_DATA||[];
let currentLesson=null,currentTab='theory',chatHistory=[],quizAnswers={},quizSubmitted=false;
function jsStr(s){return s.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n').replace(/\r/g,'\\r')}
let aiMode='chat',isSpeaking=false,recognitionActive=false,currentRecognition=null;
let ttsVoiceIdx=0,autoRead=false,speakRecognition=null,speakTranscript='';
let _lastSpeakId=null;
let mediaRecorder=null,audioChunks=[],audioUrl=null;
let speakTimer=null,speakSeconds=0,silenceTimer=null,speakWordCount=0;
let speakStartTime=0,speakPaused=false;



function celebrate(){
  const el=document.createElement('div');
  el.className='celebration';
  const colors=['#C9A96E','#4ADE80','#2DD4B0','#F07A5A','#9B8FE8','#F0B429'];
  for(let i=0;i<80;i++){
    const p=document.createElement('div');
    p.className='confetti';
    p.style.left=Math.random()*100+'%';
    p.style.background=colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDuration=(2+Math.random()*2)+'s';
    p.style.animationDelay=Math.random()*1.5+'s';
    p.style.width=(4+Math.random()*6)+'px';
    p.style.height=(4+Math.random()*6)+'px';
    const shapes=['50%','2px','4px'];
    p.style.borderRadius=shapes[Math.floor(Math.random()*shapes.length)];
    el.appendChild(p);
  }
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),4000);
}

function getDate(){return new Date().toLocaleDateString('uz-UZ')}
function xpAward(key, detail, pct) {
  if (typeof xpEngine === 'undefined' || !xpEngine.RULES[key]) return 0;
  const r = xpEngine.RULES[key];
  let amt = r.amount;
  if (r.scale && pct !== undefined) {
    if (pct <= 0) amt = 0;
    else if (pct >= 100) amt = 15;
    else if (pct >= 80) amt = 10;
    else if (pct >= 60) amt = 6;
    else if (pct >= 40) amt = 3;
    else if (pct >= 20) amt = 1;
    else amt = 0;
  } else if (r.scalePerf && pct !== undefined) {
    amt = Math.round(r.amount * Math.max(0, Math.min(100, pct)) / 100);
  }
  if (amt <= 0) return 0;
  const lid = (typeof currentLesson !== 'undefined' && currentLesson) ? currentLesson.id : null;
  const awarded = lid ? xpEngine.awardOnce(lid, key, r.source, amt, detail || r.desc) : xpEngine.award(r.source, amt, detail || r.desc);
  if (awarded > 0) markDirty();
  return awarded;
}
const months=[
  {n:1,cls:'mh-1',title:'Asos — Gap tuzilishi, Present, Past, Articles',goal:'A1 → A2'},
  {n:2,cls:'mh-2',title:'Rivojlanish — Future, Modals, Perfect, Adjectives',goal:'A2+ → B1'},
  {n:3,cls:'mh-3',title:'Chuqurlashtirish — Quantifiers, Passive, Conditionals',goal:'B1'},
  {n:4,cls:'mh-4',title:'B2 Mustahkamlash — Advanced, Yakuniy',goal:'B2 / IELTS 5.5+'},
];


const LS=window.P||'eng_';
function getDone(){return gll('done')||[]}
function setDone(id){const d=getDone();if(!d.includes(id)){d.push(id);sll('done',d);recordActivity('lesson');}updateProgress();renderLessonHeader();updateNavBtns()}
function isDone(id){return getDone().includes(id)}
function getSpeakDone(){return gll('speakDone')||[]}
function setSpeakDone(id){const d=getSpeakDone();if(!d.includes(id)){d.push(id);sll('speakDone',d)}}
function isSpeakDone(id){return getSpeakDone().includes(id)}
function getStartLesson(){
  const s=localStorage.getItem('eng_startLesson');
  if(s)return parseInt(s);
  const done=getDone();
  return done.length?Math.max(...done):1;
}
function isLessonLocked(id){
  const start=getStartLesson();
  if(id<=start)return false;
  return !isDone(id-1);
}
function isMonthUnlocked(n){
  if(n<=1)return true;
  const start=getStartLesson();
  const lastId=[0,7,13,18,22][n-1];
  if(lastId<=start)return true;
  return isDone(lastId);
}
function getStats(){return gll('appStats')||{}}
function saveStats(s){sll('appStats',s)}
function recordActivity(type){
  const t=new Date().toISOString().split('T')[0];
  const s=getStats();
  if(!s.activity)s.activity={};
  if(!s.activity[t])s.activity[t]={lessonsDone:0,quizzesPassed:0,quizAttempts:0,speakingCount:0};
  if(type==='lesson')s.activity[t].lessonsDone++;
  if(type==='quiz')s.activity[t].quizzesPassed++;
  if(type==='speaking')s.activity[t].speakingCount++;
  if(!s.startDate)s.startDate=t;
  saveStats(s);
}
function recordScore(id,score){
  const s=getStats();
  if(!s.scores)s.scores={};
  if(!s.scores[id]||s.scores[id]<score)s.scores[id]=score;
  saveStats(s);
}
function getStreak(){
  const s=getStats();
  if(!s.activity)return 0;
  let streak=0;const today=new Date();
  for(let i=0;;i++){
    const d=new Date(today);
    d.setDate(d.getDate()-i);
    const key=d.toISOString().split('T')[0];
    if(s.activity[key])streak++;else break;
  }
  return streak;
}
function getWeekActivity(){
  const s=getStats(),days=[];const dn=['Yak','Du','Se','Chor','Pay','Jum','Shan'];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    const k=d.toISOString().split('T')[0];
    const dd=s.activity?.[k];
    days.push({label:dn[d.getDay()],count:dd?dd.lessonsDone+dd.quizzesPassed:0});
  }
  return days;
}
function getMonthStats(){
  const s=getStats(),sc=s.scores||{};
  const ms=[{n:1,total:0,cnt:0},{n:2,total:0,cnt:0},{n:3,total:0,cnt:0},{n:4,total:0,cnt:0}];
  Object.entries(sc).forEach(([id,score]) => {
    const m=ALL_LESSONS.find(l=>l.id===parseInt(id))?.month||1;
    const x=ms.find(x=>x.n===m);if(x){x.total+=score;x.cnt++;}
  });
  return ms.map(m=>({...m,avg:m.cnt?Math.round(m.total/m.cnt):0}));
}
function updateProgress(){
  if(!ALL_LESSONS.length) return;
  const done=getDone().length;
  const pct=Math.round(done/ALL_LESSONS.length*100);
  const pf=document.getElementById('progressFill');
  if(pf) pf.style.width=pct+'%';
  document.querySelectorAll('.lc-done').forEach(el=>{
    const id=parseInt(el.closest('.lesson-card').dataset.id);
    el.classList.toggle('show',isDone(id));
  });
}

function renderLessonCards(){
  const container=document.getElementById('lesson-cards-container');
  if(!container) return;
  const currentMonth=window.__activeMonth||1;
  if(container.dataset.month===String(currentMonth)&&container.children.length)return;
  container.dataset.month=currentMonth;
  container.innerHTML='';
  months.forEach(m=>{
    const ls=LESSONS.filter(l=>l.month===m.n);
    if(ls.length===0) return;
    const sec=document.createElement('div');
    sec.className='month-section';
    sec.innerHTML=`
      <div class="month-head ${m.cls}">
        <span class="mh-badge">${m.n}-oy</span>
        <span class="mh-title">${m.title}</span>
        <span class="mh-goal">${m.goal}</span>
      </div>
      <div class="lesson-grid">
        ${ls.map(l=>{
          const locked=isLessonLocked(l.id);
          return `
          <div class="lesson-card lc-${l.color} ${locked?'lc-locked':''}" data-id="${l.id}" onclick="${locked?'window.toast(\'🔒 Avval '+(l.id-1)+'-darsni tugating\',\'warning\')':'openLesson('+l.id+')'}">
            <div class="lc-top">
              <div class="lc-icon" style="background:${window.colorMap[l.color]}22">${locked?'🔒':l.icon}</div>
              <span class="lc-num" style="color:${window.colorMap[l.color]}">${l.week}</span>
              <div class="lc-done ${isDone(l.id)?'show':''}">✓</div>
            </div>
            <div class="lc-title">${l.title}</div>
            <div class="lc-sub">${l.uzbekTitle}</div>
            <div class="lc-meta">
              <span class="lc-chip">${l.level}</span>
              <span class="lc-chip">${l.duration}</span>
              <span class="lc-chip">${(l.objectives||[]).length} maqsad</span>
            </div>
            ${locked?'<div class="lc-lock-overlay"><div class="lc-lock-icon">🔒</div><div class="lc-lock-text">Avval '+(l.id-1)+'-darsni tugating</div></div>':''}
          </div>`;
        }).join('')}
      </div>
    `;
    container.appendChild(sec);
  });
  updateProgress();
}

async function openLesson(id){
  try{const _u=JSON.parse(localStorage.getItem('eng_user')||localStorage.getItem('user'));if(_u&&_u.role==='admin'){window.location.hash='dashboard';return}}catch(e){}
  if(isLessonLocked(id)){window.toast('🔒 Avval '+(id-1)+'-darsni tugating','warning');return;}
  const prevId=currentLesson?.id;
  if(typeof getLesson==='function'){
    try{currentLesson=await getLesson(id);}catch(e){}
  }
  if(!currentLesson) currentLesson=LESSONS.find(l=>l.id===id);
  if(!currentLesson) return;
  history.replaceState(null,'','#lesson-'+id);
  if(prevId!==id){
    if(typeof stopRecognition==='function')stopRecognition();
    chatHistory=[];quizAnswers={};quizSubmitted=false;
  }
  viewTransition('lesson');
  window.scrollTo(0,0);
  const body=document.getElementById('lessonBody');
  const render=()=>{
    renderLessonHeader();renderObjectives();
    const firstTab=document.querySelector('.tab');
    switchTab('theory',firstTab);updateNavBtns();updateProgress();
    scl({id:currentLesson.id,title:currentLesson.title});
    af('/progress/current-lesson',{method:'POST',body:JSON.stringify({lessonId:currentLesson.id,lessonTitle:currentLesson.title})},{silent:true}).catch(()=>{});
    if(body)body.classList.remove('lesson-fade');
  };
  if(prevId&&prevId!==id&&body){
    body.classList.add('lesson-fade');
    setTimeout(render,220);
  }else{
    render();
  }
}



window.applyTtsSettings=function(){
  const s=window.gst?.();
  if(!s)return;
  if(typeof s.ttsVoiceIdx==='number')ttsVoiceIdx=s.ttsVoiceIdx;
  if(typeof s.ttsRate==='number')window.__speakRate=s.ttsRate;
  if(typeof s.ttsPitch==='number')window.__speakPitch=s.ttsPitch;
  if(typeof s.autoRead==='boolean'){autoRead=s.autoRead;const b=document.getElementById('autoReadBtn');if(b)b.classList.toggle('active',autoRead)}
};



let _st=null,_syncing=false,_dirty=false;
function markDirty(){_dirty=true;if(!_syncing)syncNow()}
function syncNow(){
  if(_syncing)return;
  _syncing=true;_dirty=false;
  sp().finally(()=>{_syncing=false;if(_dirty)syncNow()});
}
let _syncRetries=0;
const _syncInterval=setInterval(()=>{if(_dirty&&!_syncing){_syncRetries++;if(_syncRetries>10){_dirty=false;_syncRetries=0;console.warn('Sync: max retries reached, resetting');}else syncNow()}},10000);
window.addEventListener('beforeunload',()=>{clearInterval(_syncInterval)});
window.addEventListener('storage',e=>{
  if(e.key===LS+'done'||e.key===LS+'appStats'||e.key===LS+'speakHistory'){
    updateProgress?.();
    if(typeof renderLessonHeader==='function')renderLessonHeader();
  }
});

async function sp(){
  _st=null;
  const t=gt();
  if(!t)return;
  const n = typeof checkAchievements==='function'?checkAchievements().length:0;
  if (n) {
    window.toast('🏆 ' + n + ' ta yangi yutuq!', 'success', 4000);
    celebrate();
  }
  try{await af('/progress',{method:'POST',body:JSON.stringify({done:getDone(),stats:getStats(),speakHistory:getSpeakHistory(),currentLesson:gcl(),xp:typeof getXP==='function'?getXP():undefined,achievements:typeof getAchievements==='function'?getAchievements():undefined})},{silent:true})}catch(e){console.error('Progress save error:',e)}
}

async function fetchProgress(){
  const t=gt();
  if(!t)return;
  try{
    const d=await af('/progress',{},{silent:true});
    if(d&&d.startLesson){
      const oldStart=parseInt(localStorage.getItem('eng_startLesson'))||1;
      if(d.startLesson<oldStart){
        localStorage.setItem('eng_startLesson',String(d.startLesson));
        const done=getDone().filter(id=>id<d.startLesson);
        localStorage.setItem(LS+'done',JSON.stringify(done));
        if(d.xp!==undefined)localStorage.setItem('eng_xp',String(d.xp));
        localStorage.removeItem('eng_xpDaily');
        try{
          const claims=JSON.parse(localStorage.getItem('eng_xpClaims')||'{}');
          for(const key of Object.keys(claims)){
            const lid=parseInt(key.split('_')[0]);
            if(!isNaN(lid)&&lid>=d.startLesson)delete claims[key];
          }
          localStorage.setItem('eng_xpClaims',JSON.stringify(claims));
        }catch(_){localStorage.removeItem('eng_xpClaims')}
      }else{
        localStorage.setItem('eng_startLesson',String(d.startLesson));
      }
    }
    if(d){
      const sd=d.done&&Array.isArray(d.done)?d.done:(d.progress&&d.progress.done?d.progress.done:[]);
      if(sd.length){const l=getDone();localStorage.setItem(LS+'done',JSON.stringify([...new Set([...l,...sd])]))}
    }
    if(d&&d.progress){
      const p=d.progress;
      if(p.stats&&Object.keys(p.stats).length)localStorage.setItem(LS+'appStats',JSON.stringify(p.stats));
      if(p.speakHistory&&p.speakHistory.length)localStorage.setItem(LS+'speakHistory',JSON.stringify(p.speakHistory));
      if(p.currentLesson&&p.currentLesson.id)localStorage.setItem(LS+'cl',JSON.stringify(p.currentLesson));
    }
    if(d&&d.xp!==undefined)localStorage.setItem('eng_xp',String(d.xp));
    if(d&&d.achievements&&Array.isArray(d.achievements))localStorage.setItem('eng_achievements',JSON.stringify(d.achievements));
  }catch(e){console.error('fetchProgress error:',e)}
}

(function(){
  const _sD=setDone;
  setDone=function(id){
    if (!isSpeakDone(id)) {
      const sh = getSpeakHistory();
      const hasSpeaking = sh.some(h => h.lessonId === id);
      if (!hasSpeaking) {
        if (!confirm(`⚠️ Bu dars uchun speaking mashqi bajarilmagan. Ingliz tilida gapirish amaliyotsiz rivojlanmaydi. Davom etasizmi?`)) return false;
      }
      setSpeakDone(id);
    }
    const wasDone = isDone(id);
    _sD(id);markDirty();
    if (!wasDone) {
      xpAward('lessonDone', ALL_LESSONS.find(l=>l.id===id)?.title + ' — dars tugatildi');
      const sl = parseInt(localStorage.getItem('eng_startLesson')) || 1;
      if (sl > 0 && id >= sl) {
        const next = id + 1;
        localStorage.setItem('eng_startLesson', String(next));
        af('/progress/update-start-lesson', {method:'PUT', body:JSON.stringify({startLesson: next})}, {silent:true}).catch(()=>{});
      }
    }
    updateNavBtns();
    if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}
    return true;};
  const _sS=saveStats;
  saveStats=function(s){_sS(s);markDirty()};
  const _sSH=saveSpeakHistory;
  saveSpeakHistory=function(t,d,w,id){_sSH(t,d,w,id);markDirty();if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}};
})();

function viewTransition(target){
  const views=['root','home','lesson'];
  views.forEach(v=>{
    const el=document.getElementById(v);
    if(!el)return;
    el.classList.remove('view-active','view-exit','view-enter');
    if(v===target){
      el.style.display='block';
      el.style.opacity='0';
      el.style.transition='none';
      requestAnimationFrame(()=>{
        el.classList.add('view-enter');
        el.style.opacity='';
        el.style.transition='';
        requestAnimationFrame(()=>{
          el.classList.remove('view-enter');
          el.classList.add('view-active');
        });
      });
    }else{
      el.classList.add('view-exit');
      setTimeout(()=>{
        el.style.display='none';
        el.classList.remove('view-exit');
      },250);
    }
  });
}



function prevLesson(){
  if(!currentLesson||currentLesson.id<=1)return;
  window.location.hash='lesson-'+(currentLesson.id-1);
}

function nextLesson(){
  if(!currentLesson||currentLesson.id>=22)return;
  const nextId=currentLesson.id+1;
  if(isLessonLocked(nextId)){window.toast('🔒 Avval '+currentLesson.id+'-darsni tugating','warning');return;}
  window.location.hash='lesson-'+nextId;
}

function updateNavBtns(){
  const p=document.getElementById('prevBtn'),n=document.getElementById('nextBtn');
  if(p)p.disabled=!currentLesson||currentLesson.id<=1;
  if(n)n.disabled=!currentLesson||currentLesson.id>=22||isLessonLocked(currentLesson.id+1);
}

function toggleDone(){
  if(!currentLesson)return;
  const id=currentLesson.id;
  if(isDone(id)){
    if(isLessonLocked(id+1)){
      const next=id+1;
      localStorage.setItem('eng_startLesson',String(next));
      af('/progress/update-start-lesson',{method:'PUT',body:JSON.stringify({startLesson:next})},{silent:true}).catch(()=>{});
      markDirty();updateNavBtns();nextLesson();window.toast('Dars tugatildi! 🎉','success');
    }else{
      const done=getDone(),idx=done.indexOf(id);
      if(idx>-1){done.splice(idx,1);localStorage.setItem(LS+'done',JSON.stringify(done));}
      markDirty();
      updateProgress();renderLessonHeader();updateNavBtns();
      const btn=document.querySelector('.mark-done-btn');
      if(btn){btn.classList.remove('done');btn.innerHTML='✓ Darsni tugatdim deb belgilash';window.toast('Belgi olib tashlandi','warning');}
    }
  }else{
    if(!setDone(id))return;
    if(id<22)nextLesson();
    const btn=document.querySelector('.mark-done-btn');
    if(btn){btn.classList.add('done');btn.innerHTML='✓ Tugatildi — Qayta belgilash';window.toast('Dars tugatildi! 🎉','success');}
  }
}

/* === Sidebar === */
let sidebarOpen=false;

function renderSidebar(){
  if(document.getElementById('sidebarToggle')||document.getElementById('dashSidebarToggle'))return;
  const u=gu();
  const done=getDone();
  const s=getStats();
  const streak=getStreak();
  const speakCount=getSpeakHistory().length;
  const sb=document.createElement('div');
  sb.innerHTML=`
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <button class="sidebar-toggle" id="sidebarToggle" onclick="toggleSidebar()">☰</button>
    <div class="sidebar-panel" id="sidebarPanel">
      <div class="sidebar-header">
        <div class="sidebar-user">
          <div class="sidebar-avatar">${u?(u.name||u.email||'U')[0].toUpperCase():'U'}</div>
          <div class="sidebar-user-info">
            <div class="sidebar-user-name">${window.esc(u?.name||u?.email||'English Learner')}</div>
            <div class="sidebar-user-level"><span>${done.length}/${ALL_LESSONS.length} dars</span><span>·</span><span>🔥 ${streak} kun</span></div>
          </div>
        </div>
      </div>
      <nav class="sidebar-nav">
        <div class="sidebar-section-title">Navigatsiya</div>
        <a class="sidebar-item" href="#dashboard"><span class="sidebar-item-icon">🏠</span>Bosh sahifa</a>
        <button class="sidebar-item" onclick="toggleSidebar();showDashboard()"><span class="sidebar-item-icon">📊</span>Statistika</button>

        <button class="sidebar-item" id="darslarToggle" onclick="toggleDarslar()">
          <span class="sidebar-item-icon">📚</span>Darslar
          <span class="sidebar-item-arrow" id="darslarArrow">▶</span>
        </button>
        <div class="sidebar-sub" id="darslarSub">
          ${[{n:1,t:'1-oy: Asos',p:'#month-1'},{n:2,t:'2-oy: Rivojlanish',p:'#month-2'},{n:3,t:'3-oy: Chuqurlashtirish',p:'#month-3'},{n:4,t:'4-oy: Mustahkamlash',p:'#month-4'}].map(m=>{
            const unlocked=isMonthUnlocked(m.n);
            const lastId=[0,7,13,18,22][m.n-1];
            return unlocked
              ? `<a class="sidebar-sub-item" href="${m.p}"><span style="font-size:14px">${['📗','📗','📕','📙'][m.n-1]}</span>${m.t}</a>`
              : `<a class="sidebar-sub-item sb-locked" onclick="event.preventDefault();window.toast('🔒 Avval ${lastId}-darsni tugating','warning')" href="#"><span style="font-size:14px">🔒</span>${m.t}</a>`
          }).join('')}
        </div>

        <button class="sidebar-item" onclick="toggleSidebar();showSettings()"><span class="sidebar-item-icon">⚙️</span>Sozlamalar</button>
        <button class="sidebar-item" onclick="toggleSidebar();if(typeof showAchievementsModal==='function')showAchievementsModal()"><span class="sidebar-item-icon">🏆</span>Yutuqlar <span style="margin-left:auto;font-size:10px;background:var(--bg4);padding:2px 8px;border-radius:8px;color:var(--gold)">${typeof getAchievementStats==='function'?getAchievementStats().earned+'/'+getAchievementStats().total:'0/0'}</span></button>
        <button class="sidebar-item" onclick="toggleSidebar();if(typeof showLeaderboardModal==='function')showLeaderboardModal()"><span class="sidebar-item-icon">📋</span>Reyting <span style="margin-left:auto;font-size:10px;background:rgba(201,169,110,.08);padding:2px 8px;border-radius:8px;color:var(--gold)">⭐ ${typeof getXP==='function'?getXP():0}</span></button>

        <div class="sidebar-section-title">O'yinlar</div>
        <button class="sidebar-item" onclick="toggleSidebar();if(currentLesson)showVocabCards();else window.toast('Avval dars oching','warning')"><span class="sidebar-item-icon">🃏</span>Flashcards</button>
        <button class="sidebar-item" onclick="toggleSidebar();if(currentLesson)srsReviewNow();else window.toast('Avval dars oching','warning')"><span class="sidebar-item-icon">🧠</span>Spaced Repetition<span class="sidebar-count green">${srsDueCount()}</span></button>
        <button class="sidebar-item" onclick="toggleSidebar();if(typeof loadWriting==='function')loadWriting();else window.toast('Writing yuklanmadi','warning')"><span class="sidebar-item-icon">✍️</span>Writing</button>
        <button class="sidebar-item" onclick="toggleSidebar();if(typeof showGrammarCheck==='function')showGrammarCheck();else window.toast('Grammar yuklanmadi','warning')"><span class="sidebar-item-icon">📝</span>Grammar Check</button>

        <div class="sidebar-section-title">Speaking</div>
        <button class="sidebar-item" onclick="toggleSidebar();if(currentLesson){switchTab('ai',document.querySelectorAll('.tab')[3]);switchAIMode('speaking');renderAI();}else window.toast('Avval dars oching','warning')"><span class="sidebar-item-icon">🎤</span>Speaking mashg'ulot</button>
        <button class="sidebar-item" onclick="toggleSidebar();if(currentLesson)loadDrill('shadow');else window.toast('Avval dars oching','warning')"><span class="sidebar-item-icon">🔊</span>Shadowing</button>
        <button class="sidebar-item" onclick="toggleSidebar();if(currentLesson)loadDrill('qa');else window.toast('Avval dars oching','warning')"><span class="sidebar-item-icon">❓</span>Q&A Drill</button>
      </nav>
      <div class="sidebar-footer">
        <button class="sidebar-footer-item" onclick="handleLogout()"><span>🚪</span>Chiqish</button>
      </div>
    </div>`;
  document.body.prepend(sb);
}

function toggleDarslar(){
  const sub=document.getElementById('darslarSub');
  const arrow=document.getElementById('darslarArrow');
  if(!sub||!arrow)return;
  sub.classList.toggle('open');
  arrow.style.transform=sub.classList.contains('open')?'rotate(90deg)':'';
}

function showSettings(){
  if(typeof showSettingsPanel==='function')showSettingsPanel();
}

function scrollToMonth(n){
  const cards=document.getElementById('lesson-cards-container');
  if(!cards)return;
  const sec=cards.querySelectorAll('.month-section')[n-1];
  if(sec)sec.scrollIntoView({behavior:'smooth',block:'start'});
}

function toggleSidebar(){
  sidebarOpen=!sidebarOpen;
  const panel=document.getElementById('sidebarPanel');
  const overlay=document.getElementById('sidebarOverlay');
  const toggle=document.getElementById('sidebarToggle');
  if(!panel||!overlay||!toggle)return;
  panel.classList.toggle('open',sidebarOpen);
  overlay.classList.toggle('show',sidebarOpen);
  toggle.classList.toggle('open',sidebarOpen);
  toggle.textContent=sidebarOpen?'✕':'☰';
  document.body.style.overflow=sidebarOpen?'hidden':'';
}

document.addEventListener('click',e=>{
  const t=e.target.closest('#sidebarOverlay');
  if(t&&sidebarOpen)toggleSidebar();
});

document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sidebarOpen)toggleSidebar();
});

function initApp(){
  renderSidebar();
  if(typeof window.applyTtsSettings==='function')window.applyTtsSettings();
  renderLessonCards();
  window.lessonCardsRendered=true;
  fetchProgress().then(()=>{
    if(typeof checkAchievements==='function')checkAchievements();
    updateProgress();
  }).catch(()=>{});
}

/* Hash routing handled by router.js */

// ── DAILY REMINDERS ──
(function() {
  const REMINDER_KEY = 'eng_lastReminder';
  function requestReminderPermission() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }
  function sendStudyReminder() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const today = new Date().toISOString().split('T')[0];
    if (localStorage.getItem(REMINDER_KEY) === today) return;
    const done = (typeof getDone === 'function' ? getDone() : []).length;
    const total = (window.ALL_LESSONS_DATA || []).length;
    const remaining = total - done;
    const phrases = [
      `Bugun ${remaining} ta dars qoldi. 15 daqiqa vaqt ajrating! 📚`,
      `Kunlik ingliz tili mashqi — ${done}/${total} dars tugallangan. Davom eting! 💪`,
      `Ertangi kunga tayyormisiz? Ingliz tilingizni rivojlantiring! 🚀`,
      `Har kuni 15 daqiqa — natija 30 kunda seziladi. Bugun boshlang! ⏰`,
    ];
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];
    try {
      const n = new Notification('📚 LinguaLevel — Eslatma', {
        body: phrase,
        icon: '/icon-192.png',
        tag: 'study-reminder',
      });
      n.onclick = () => { window.focus(); if (n.close) n.close(); };
    } catch(e) { /* ignore */ }
    localStorage.setItem(REMINDER_KEY, today);
  }
  function checkReminder() {
    const settings = (() => { try { return JSON.parse(localStorage.getItem('eng_settings') || '{}') } catch { return {} } })();
    if (settings.reminders === false) return;
    requestReminderPermission();
    if ('Notification' in window && Notification.permission === 'granted') {
      const lastCheck = localStorage.getItem(REMINDER_KEY);
      const today = new Date().toISOString().split('T')[0];
      if (lastCheck !== today) {
        setTimeout(sendStudyReminder, 5000);
      }
      setInterval(() => {
        const now = new Date();
        if (now.getHours() === 10 && now.getMinutes() === 0) sendStudyReminder();
        if (now.getHours() === 18 && now.getMinutes() === 0) sendStudyReminder();
      }, 60000);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkReminder);
  } else {
    checkReminder();
  }
})();

// ── THEME TOGGLE ──
window.toggleTheme = function() {
  const current = localStorage.getItem('eng_theme') || 'gold';
  if (current === 'light') {
    localStorage.setItem('eng_theme', 'gold');
    document.documentElement.setAttribute('data-theme', 'gold');
  } else {
    localStorage.setItem('eng_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  }
};



