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
  window.lessonCardsRendered=true;
  fetchProgress().then(()=>{
    if(typeof checkAchievements==='function')checkAchievements();
    updateProgress();
  }).catch(()=>{});
}
