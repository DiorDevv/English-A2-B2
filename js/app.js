const colorMap={amber:'var(--amber)',coral:'var(--coral)',teal:'var(--teal)',purple:'var(--purple)',violet:'var(--purple)'};
const ALL_LESSONS=window.ALL_LESSONS_DATA||[];
const tabLabels={
  theory:'📖 Nazariya',examples:'💡 Misollar',exercises:'✏️ Mashqlar',
  ai:'🤖 AI O\'qituvchi',quiz:'🎯 Test'
};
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
if(typeof window.ALL_LESSONS_DATA==='undefined')console.warn('[app.js] ALL_LESSONS_DATA not loaded — lessons-data.js may be missing');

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
              <div class="lc-icon" style="background:${colorMap[l.color]}22">${locked?'🔒':l.icon}</div>
              <span class="lc-num" style="color:${colorMap[l.color]}">${l.week}</span>
              <div class="lc-done ${isDone(l.id)?'show':''}">✓</div>
            </div>
            <div class="lc-title">${l.title}</div>
            <div class="lc-sub">${l.uzbekTitle}</div>
            <div class="lc-meta">
              <span class="lc-chip">${l.level}</span>
              <span class="lc-chip">${l.duration}</span>
              <span class="lc-chip">${l.objectives.length} maqsad</span>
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

function openLesson(id){
  try{const _u=JSON.parse(localStorage.getItem('eng_user')||localStorage.getItem('user'));if(_u&&_u.role==='admin'){window.location.hash='dashboard';return}}catch(e){}
  if(isLessonLocked(id)){window.toast('🔒 Avval '+(id-1)+'-darsni tugating','warning');return;}
  const prevId=currentLesson?.id;
  currentLesson=LESSONS.find(l=>l.id===id);
  if(!currentLesson) return;
  history.replaceState(null,'','#lesson-'+id);
  if(prevId!==id){
    if(typeof stopRecognition==='function')stopRecognition();
    chatHistory=[];quizAnswers={};quizSubmitted=false;
    if(!_tabCache[id])_tabCache[id]={};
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

function renderLessonHeader(){
  const l=currentLesson,clr=colorMap[l.color];
  const bc=document.getElementById('breadcrumb'),lc=document.getElementById('lessonCounter');
  const lh=document.getElementById('lessonHeader'),lp=document.getElementById('lessonProgress');
  if(bc) bc.textContent=`${l.month}-oy · ${l.week}`;
  if(lc) lc.textContent=`${getDone().length}/${ALL_LESSONS.length} ✓`;
  setTimeout(renderSpeakProgress,50);
  if(lh) lh.innerHTML=`
    <div class="lh-eyebrow">
      <span class="lh-badge" style="background:${clr}22;color:${clr};border:1px solid ${clr}44">${l.level}</span>
      <span class="lh-badge" style="background:rgba(255,255,255,.05);color:var(--text3);border:1px solid var(--border2)">Dars ${l.id}</span>
      ${isDone(l.id)?'<span class="lh-badge" style="background:rgba(74,222,128,.12);color:var(--green);border:1px solid rgba(74,222,128,.25)">✓ Tugatildi</span>':''}
    </div>
    <div class="lh-title" style="color:${clr}">${l.icon} ${l.title}</div>
    <div class="lh-sub">${l.uzbekTitle}</div>
    <div class="lh-meta">
      <span class="lh-meta-item">⏱ ${l.duration}</span>
      <span class="lh-meta-item">📅 ${l.week}</span>
      <span class="lh-meta-item">🎯 ${l.objectives.length} ta maqsad</span>
    </div>`;
  if(lp) lp.style.width=(getDone().length/ALL_LESSONS.length*100)+'%';
}

function renderObjectives(){
  const l=currentLesson,el=document.getElementById('lessonObjectives');
  if(el) el.innerHTML=`
    <div class="obj-title">🎯 Ushbu darsda o'rganasiz</div>
    <div class="obj-list">${l.objectives.map(o=>`<div class="obj-item"><div class="obj-dot"></div>${o}</div>`).join('')}</div>
    <div class="lp-steps"><span class="lp-step done" onclick="switchTab('theory',document.querySelectorAll('.tab')[0])">📖 Nazariya</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('examples',document.querySelectorAll('.tab')[1])">💡 Misollar</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('exercises',document.querySelectorAll('.tab')[2])">✏️ Mashq</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('ai',document.querySelectorAll('.tab')[3])">🎤 Speaking</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('quiz',document.querySelectorAll('.tab')[4])">🎯 Test</span></div>
    <div id="objSpeakProgress" style="margin-top:.6rem"></div>`;
}

const _tabCache={};
function switchTab(tab,btn){
  const lid=currentLesson?.id||0;
  if(!_tabCache[lid])_tabCache[lid]={};
  const cache=_tabCache[lid];
  if(currentTab===tab&&cache[tab]){
    if(btn) document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    if(btn) btn.classList.add('active');
    return;
  }
  currentTab=tab;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  if(btn) btn.classList.add('active');
  else document.querySelectorAll('.tab').forEach(t=>{if(t.textContent.includes(tabLabels[tab]))t.classList.add('active')});
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  const panel=document.getElementById('panel-'+tab);
  if(!panel)return;
  if(cache[tab]){
    panel.classList.add('active');
    return;
  }
  panel.innerHTML='<div style="display:flex;align-items:center;justify-content:center;padding:3rem;color:var(--text3);font-size:13px;gap:8px"><div style="width:14px;height:14px;border:2px solid rgba(255,255,255,.08);border-top-color:var(--gold);border-radius:50%;animation:_spn .6s linear infinite"></div> Yuklanmoqda...</div>';
  panel.classList.add('active');
  requestAnimationFrame(()=>{
    requestAnimationFrame(()=>{
      if(tab==='theory')renderTheory();
      else if(tab==='examples')renderExamples();
      else if(tab==='exercises')renderExercises();
      else if(tab==='ai')renderAI();
      else if(tab==='quiz')renderQuiz();
      cache[tab]=true;
    });
  });
}

function renderTheory(){
  const l=currentLesson,panel=document.getElementById('panel-theory');
  if(!panel) return;
  if (typeof xpEngine !== 'undefined' && l) {
    xpEngine.observeTheoryScroll(l.id);
  }
  panel.innerHTML=`
    ${l.theory}
    ${l.commonMistakes?`
    <div class="section-label" style="margin-top:2rem">⚠️ Keng tarqalgan xatolar</div>
    <div class="mistake-list">${l.commonMistakes.map(m=>`
      <div class="mistake-item">
        <div><div class="mistake-wrong">${m.mistake}</div><div class="mistake-right">${m.correction}</div>${m.explanation?`<div class="mistake-exp">${m.explanation}</div>`:''}</div>
      </div>`).join('')}</div>`:''}
    ${l.tips?`
    <div class="section-label" style="margin-top:2rem">💡 Foydali maslahatlar</div>
    <div class="tips-row">${l.tips.map(t=>`<span class="tip-chip">${t}</span>`).join('')}</div>`:''}
    ${l.formulas?`
    <div class="section-label" style="margin-top:1.5rem">📐 Asosiy formulalar</div>
    ${l.formulas.map(f=>`
      <div class="formula-card"><span class="formula-label">${f.label}</span><span class="formula-text">${f.text}</span></div>`).join('')}</div>`:''}
    ${l.dialogues?`
    <div class="section-label" style="margin-top:2rem">💬 Amaliy dialoglar</div>
    ${l.dialogues.map(d=>`
      <div class="dialogue-box"><div class="dialogue-line"><span class="dialogue-speaker">${d.speaker}</span><span class="dialogue-text">${d.text}</span></div></div>`).join('')}</div>`:''}
    ${l.writingPrompts?`
    <div class="section-label" style="margin-top:2rem">✍️ Yozma mashqlar</div>
    ${l.writingPrompts.map(p=>`
      <div class="writing-prompt" onclick="sendWritingPrompt('${p.replace(/'/g,"\\'").replace(/"/g,'&quot;')}')">
        <span class="wp-icon">✍️</span><span class="wp-text">${p}</span>
      </div>`).join('')}</div>`:''}
    ${l.vocabulary?`
    <div class="section-label" style="margin-top:2rem">📖 Muhim so\'zlar</div>
    <button class="mark-done-btn" style="background:transparent;color:var(--teal);border:1px solid rgba(45,212,176,.3);margin-bottom:.6rem;width:100%" onclick="showVocabCards()">📖 Flashcards bilan o\'rganish</button>
    <button class="mark-done-btn" style="background:transparent;color:var(--purple);border:1px solid rgba(155,143,232,.3);margin-bottom:.6rem;width:100%" onclick="srsReviewNow()">🧠 Spaced Repetition (${srsDueCount()} ta takrorlash)</button>
    <div class="vocab-grid">${l.vocabulary.map(v=>`
      <div class="vocab-item${getVocabState(l.id,v.word)==='known'?' done':getVocabState(l.id,v.word)==='review'?' reviewing':''}" onclick="toggleVocabWord(${l.id},'${v.word.replace(/'/g,"\\'")}')"><div class="vi-word">${v.word}</div><div class="vi-pos">${v.pos}</div><div class="vi-def">${v.def}</div><div class="vi-ex">"${v.ex}"</div></div>
    `).join('')}</div>`:''}
    ${l.speaking?`
    <div class="section-label" style="margin-top:2rem">🗣️ Speaking mavzular</div>
    <div class="vocab-section">${l.speaking.map((s,i)=>`
      <div class="example-item"><div class="ex-num">${i+1}</div><div class="ex-body"><div class="ex-en">${s}</div></div></div>
    `).join('')}</div>`:''}
    <button class="mark-done-btn ${isDone(l.id)?'done':''}" onclick="toggleDone()">${isDone(l.id)?'✓ Tugatildi — Qayta belgilash':'✓ Darsni tugatdim deb belgilash'}</button>`;
}

function sendWritingPrompt(p){
  switchTab('ai',document.querySelectorAll('.tab')[3]);
  const inp=document.getElementById('chatInput');
  if(inp){inp.value='✍️ Writing: '+p+'. Ingliz tilida yozib bering va men tekshirib, tuzataman.';sendMessage();}
}

function renderExamples(){
  const l=currentLesson,panel=document.getElementById('panel-examples');
  if(!panel) return;
  if (typeof xpEngine !== 'undefined' && l) {
    xpEngine.trackExampleAudio(l.id);
  }
  if(!l.examples||!l.examples.length){panel.innerHTML=`<div class="coming-soon">📝 Misollar tayyorlanmoqda</div>`;return;}
  panel.innerHTML=`
    <div class="section-label">💡 ${l.examples.length} ta amaliy misol</div>
    <div class="example-list">${l.examples.map((e,i)=>`
      <div class="example-item">
        <div class="ex-num">${i+1}</div>
        <div class="ex-body">
          <div class="ex-en">${highlightGrammar(e.en)}</div>
          <div class="ex-uz">${e.uz}</div>
          ${e.note?`<span class="ex-note">${e.note}</span>`:''}
        </div>
        <button class="toolbar-btn ex-audio" style="align-self:center;font-size:11px;padding:4px 8px" onclick="speakText('${jsStr(e.en)}',null);event.stopPropagation()" title="Tinglash 🔊">🔊</button>
      </div>`).join('')}
    </div>`;
}

function escapeRegExp(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function highlightGrammar(text){
  const kws=['was','were','have','has','had','would','will','could','should','must','might','going to','is being','has been','have been','would have','should have','could have','must have','can\'t have','although','despite','however','whereas','because','therefore','consequently'];
  let r=esc(text);
  kws.forEach(kw=>{r=r.replace(new RegExp('\\b('+escapeRegExp(kw).replace(/\\'/g,"'?").replace(/\\s/g,'\\s+')+'(?:n\\\'t)?)\\b','gi'),'<span class="ex-highlight">$1</span>')});
  return r;
}

function renderExercises(){
  const l=currentLesson,panel=document.getElementById('panel-exercises');
  if(!panel) return;
  if(!l.exercises||!l.exercises.length){panel.innerHTML=`<div class="coming-soon">✏️ Mashqlar tayyorlanmoqda</div>`;return;}
  let html='<div class="section-label">✏️ Interaktiv mashqlar</div>';
  l.exercises.forEach((ex,ei)=>{
    html+=`<div class="exercise-block">
      <div class="ex-block-title">${ex.title}</div>
      <div class="ex-block-desc">${ex.desc}</div>
      ${ex.questions.map((q,qi)=>`
        <div class="ex-question"><strong>${qi+1}.</strong> ${q.q.replace('___','<input class="ex-input" id="ex-'+ei+'-'+qi+'" placeholder="yozing..." autocomplete="off">')}</div>
        <div class="answer-hint" id="hint-${ei}-${qi}" style="display:none">To\'g\'ri javob: <strong>${q.a}</strong></div>`).join('')}
      <button class="check-btn" onclick="checkExercise(${ei})">✓ Tekshirish</button>
      <div class="ex-result" id="result-${ei}"></div>
    </div>`;
  });
  panel.innerHTML=html;
}

function checkExercise(ei){
  const l=currentLesson,ex=l.exercises[ei];
  let correct=0;
  ex.questions.forEach((q,qi)=>{
    const input=document.getElementById(`ex-${ei}-${qi}`);
    if(!input) return;
    const val=input.value.trim().toLowerCase();
    const ans=q.a.toLowerCase();
    const isCorrect=val===ans||ans.split('/').map(s=>s.trim()).some(a=>val===a);
    input.classList.remove('correct','wrong');
    input.classList.add(isCorrect?'correct':'wrong');
    const hint=document.getElementById(`hint-${ei}-${qi}`);
    if(!isCorrect&&hint) hint.style.display='block';else if(hint) hint.style.display='none';
    if(isCorrect) correct++;
  });
  const res=document.getElementById(`result-${ei}`);
  if(!res) return;
  const pct=Math.round(correct/ex.questions.length*100);
  res.classList.remove('pass','fail');res.classList.add('show');
  res.classList.add(pct>=80?'pass':'fail');
  res.textContent=pct>=80?`🎉 Ajoyib! ${correct}/${ex.questions.length} to'g'ri (${pct}%) — Juda yaxshi!`:`${correct}/${ex.questions.length} to'g'ri (${pct}%) — Yana bir marta urinib ko'ring.`;
  const exXp = xpAward('exercise', ex.title, pct);
  if (pct >= 80 && currentLesson) xpEngine.awardOnce(currentLesson.id, 'exercise_bonus_' + ei, 'exercise', xpEngine.RULES.exercise.bonus80, `${ex.title} — bonus ${pct}%`);
}

function renderAI(){
  const l=currentLesson,panel=document.getElementById('panel-ai');
  const hasSA=('webkitSpeechRecognition' in window)||('SpeechRecognition' in window);
  if(!panel) return;
  panel.innerHTML=`
    <div class="ai-intro">
      <div class="ai-avatar">🤖</div>
      <div class="ai-intro-text">
        <strong>AI O'qituvchi</strong> — <em>${l.title}</em> mavzusini chuqur o'rganishga yordam beradi.<br>
        Savol bering, inglizcha yozing yoki <strong>gaplashing</strong>.
      </div>
    </div>
    <div class="ai-mode-toggle">
      <button class="mode-btn ${aiMode==='chat'?'active':''}" onclick="switchAIMode('chat')">💬 Yozma chat</button>
      <button class="mode-btn ${aiMode==='speaking'?'active':''}" onclick="switchAIMode('speaking')"${hasSA?'':' title="Brauzeringiz ovozni qo\'llamaydi"'}>🎙️ Speaking</button>
    </div>
    ${aiMode==='speaking'?renderSpeakingMode(l):renderChatMode(l)}`;
  if(aiMode==='speaking')setTimeout(renderSpeakProgress,50);
  if(aiMode==='chat'){
    const inp=document.getElementById('chatInput');
    if(inp){
      inp.replaceWith(inp.cloneNode(true));
      const newInp=document.getElementById('chatInput');
      newInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage();}});
      newInp.addEventListener('input',()=>{const c=document.getElementById('charCount');if(c)c.textContent=newInp.value.length+' harf';});
    }
    const area=document.getElementById('chatArea');
    if(area&&chatHistory.length){
      chatHistory.forEach(m=>{
        const d=document.createElement('div');
        d.className='chat-msg '+(m.role==='user'?'user':'ai');
        if(m.role==='assistant') d.innerHTML='<div class="ai-msg-content">'+renderMarkdown(m.content)+'</div>'+buildMsgActions(m.content);
        else d.textContent=m.content;
        area.appendChild(d);
      });
      area.scrollTop=area.scrollHeight;
    } else if(area&&chatHistory.length===0){
      area.innerHTML='<div class="ai-empty-state"><div class="empty-icon">🤖</div>Salom! Savol bering yoki tugmalardan birini bosing.</div>';
    }
  }
}

function renderChatMode(l){
  const cats=[
    {label:'📚 Grammatika',prompts:[`${l.title} nima va qachon ishlatiladi?`,`Keng tarqalgan xatolar va ulardan qochish yo'llari`,`${l.title} uchun qoida jadvalini ko'rsating`]},
    {label:'✏️ Mashq',prompts:['Menga 5 ta bo\'sh joy to\'ldirish mashqi bering','Men yozgan gaplarni tekshiring va tuzating','O\'zimni sinab ko\'rish uchun test savol bering']},
    {label:'💬 Suhbat',prompts:[`"${l.examples[0]?.en||'I am learning English'}" gapini tahlil qiling`,'Inglizcha gapira boshlayman, tekshiring','Real hayotdan misol bering']},
  ];
  const hasMic=('webkitSpeechRecognition' in window)||('SpeechRecognition' in window);
  return `
    ${cats.map(c=>`<div class="qp-category">${c.label}</div><div class="qp-row">${c.prompts.map(p=>`<button class="qp-btn" onclick="sendQuickPrompt('${p.replace(/'/g,"\\'").replace(/"/g,'&quot;')}')">${p}</button>`).join('')}</div>`).join('')}
    <div class="chat-toolbar">
      <button class="toolbar-btn" onclick="clearChat()">🗑 Tozalash</button>
      <button class="toolbar-btn" id="autoReadBtn" onclick="toggleAutoRead()">🔊 Avtooqish</button>
      ${hasMic?`<button class="toolbar-btn" id="dictateToggle" onclick="toggleDictate()">🎤 Diktovka</button>`:''}
      <button class="toolbar-btn" onclick="showVoiceSettings()">🔧 Ovoz sozlash</button>
      <span id="charCount" class="chat-char-count" style="opacity:.5">0 harf</span>
    </div>
    <div class="chat-area" id="chatArea" style="min-height:200px;max-height:380px"></div>
    <div class="chat-input-row">
      <textarea class="chat-input" id="chatInput" placeholder="Savol bering yoki inglizcha yozing..." rows="2"></textarea>
      ${hasMic?`<button class="mic-btn" id="micBtn" onclick="startMicInput()" title="Gapiring">🎙️</button>`:''}
      <button class="send-btn" id="sendBtn" onclick="sendMessage()">Yuborish →</button>
    </div>`;
}

function renderSpeakingMode(l){
  const topics=l.speaking||[`${l.title} haqida 3 gap gapiring`,`Kun davomida ${l.title} ishlatadigan holatlarni tasvirlang`,'O\'zingiz haqida inglizcha gapirib bering'];
  const hasRec=!!(navigator.mediaDevices?.getUserMedia);
  const history=getSpeakHistory();
  const hCount=history.filter(h=>h.status==='done').length;
  return `
    <div id="speakProgressBadge" style="margin-bottom:.5rem"></div>
    <div class="speaking-mode">
      <div class="speak-top-bar">
        <div class="speak-stats-display">
          <span class="speak-stat" id="speakTimer">⏱ 0:00</span>
          <span class="speak-stat" id="speakWords">📝 0 so'z</span>
          <span class="speak-stat">📊 ${hCount} ta mashq</span>
        </div>
        <div class="speak-status" id="speakStatus">Mavzu tanlang va inglizcha gapiring</div>
        <div class="speak-controls">
          <button class="speak-record-btn" id="speakBtn" onclick="toggleSpeaking()">🎤 Gapira boshlash</button>
          <button class="speak-2-btn" onclick="loadDrill('repeat')" title="Takrorlash">🔄 Repeat</button>
          <button class="speak-2-btn" onclick="loadDrill('read')" title="O'qish">📖 Read-aloud</button>
          <button class="speak-2-btn" onclick="loadDrill('shadow')" title="Shadowing">🔊 Shadowing</button>
          <button class="speak-2-btn" onclick="loadDrill('qa')" title="Savol-javob">❓ Q&A</button>
          <button class="speak-2-btn" onclick="loadPronunciation()" title="Talaffuz">🔊 Pron</button>
          <button class="speak-2-btn" onclick="loadDialogue()" title="Dialogue">💬 Dialogue</button>
          <button class="speak-2-btn" onclick="loadIntonation()" title="Intonatsiya">🎵 Stress</button>
          <button class="speak-2-btn" onclick="loadListening()" title="Listening">👂 Listening</button>
          <button class="speak-2-btn" onclick="typeof loadWriting==='function'?loadWriting():window.toast('Writing yuklanmadi','warning')" title="Writing">✍️ Writing</button>
          <button class="speak-2-btn" onclick="typeof showGrammarCheck==='function'?showGrammarCheck():window.toast('Grammar checker yuklanmadi','warning')" title="Grammar">📝 Grammar</button>
          <button class="speak-2-btn" onclick="qzShowReview()" title="Xatolar">🎯 Xatolar</button>
        </div>
      </div>
      ${audioUrl?`<div class="speak-playback"><audio controls src="${window.esc(audioUrl)}"></audio><button class="toolbar-btn" onclick="clearRecording()">🗑 O'chirish</button></div>`:''}
    </div>
    <div class="qp-category" style="margin-top:.5rem">🗣️ Mavzular</div>
    <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:.5rem">
      ${topics.map((t,i)=>`<button class="qp-btn" style="text-align:left;padding:7px 12px;border-radius:8px;font-size:13px" onclick="startSpeakWithTopic(${JSON.stringify(t).replace(/"/g,'&quot;').replace(/'/g,'&#39;')})">${i+1}. ${window.esc(t)}</button>`).join('')}
    </div>
    ${history.length>0?`<div class="qp-category" style="margin-top:.5rem">📋 Speaking tarixi</div>
    <div class="speak-history-list">    ${history.slice(-5).reverse().map(h=>`
      <div class="speak-history-item" onclick="viewSpeakHistory('${window.esc(h.id)}')">
        <span>${window.esc(h.topic.substring(0,30))}...</span>
        <span style="color:var(--text3);font-size:11px">${window.esc(h.date)} · ${window.esc(String(h.duration))}s · ${window.esc(String(h.words))} so'z</span>
        <span>${h.score?`<span class="speak-score-badge">${h.score}/10</span>`:''}</span>
      </div>`).join('')}</div>`:''}
    <div class="qp-category" style="margin-top:.5rem">💡 Maslahat</div>
    <div style="font-size:12px;color:#94A3B8;line-height:1.6;padding:8px 12px;background:rgba(255,255,255,.02);border-radius:8px;margin-bottom:.5rem">
      <strong>Mustaqil speaking:</strong> 1) Mavzuni tanlang 2) <strong>🎤 Gapira boshlash</strong> tugmasini bosing 3) Inglizcha gapiring 4) O'zingizni yozib oling 5) Yozuvni tinglang va xatolarni toping 6) Qayta urinib ko'ring
    </div>
    <div class="qp-category" style="margin-top:.5rem">💡 Foydali iboralar</div>
    <div class="qp-row" style="margin-bottom:.5rem">
      ${["Vaqt olish iboralari","Noaniqliklarda nima deyish?","IELTS Speaking Part 2 tips","Pronunciation xatolarimni tuzating","Model javob ko'rsating"].map(p=>`<button class="qp-btn" onclick="sendQuickPrompt('${p}')">${p}</button>`).join('')}
    </div>
    <div class="chat-area" id="chatArea" style="min-height:180px;max-height:350px"></div>
    <div class="chat-input-row">
      <textarea class="chat-input" id="chatInput" placeholder="Yozib yuborishingiz mumkin..." rows="2"></textarea>
      <button class="send-btn" id="sendBtn" onclick="sendMessage()">Yuborish →</button>
    </div>`;
}

function switchAIMode(mode){aiMode=mode;renderAI();}
function toggleAutoRead(){autoRead=!autoRead;const b=document.getElementById('autoReadBtn');if(b)b.classList.toggle('active',autoRead);}
function toggleDictate(){const b=document.getElementById('dictateToggle');if(recognitionActive){stopRecognition();if(b)b.classList.remove('active');}else{startMicInput();if(b)b.classList.add('active');}}

function showVoiceSettings(){
  const voices=window.speechSynthesis?.getVoices().filter(v=>v.lang.startsWith('en'))||[];
  const opts=voices.map((v,i)=>`<option value="${i}" ${i===ttsVoiceIdx?'selected':''}>${v.name}</option>`).join('');
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem">
      <div class="section-label" style="margin-bottom:1rem">🔧 Ovoz sozlash</div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div><label style="font-size:12px;color:var(--text3)">Ovoz turi:</label>
        <select id="voiceSelect" class="ex-input" style="width:100%;background:var(--bg3);border:1px solid var(--border2);border-radius:8px;padding:6px 10px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:13px;margin-top:4px">
          ${opts||'<option>Ovozlar topilmadi</option>'}
        </select></div>
        <div><label style="font-size:12px;color:var(--text3)">Tezlik: <span id="rateVal">0.9</span></label>
        <input type="range" id="rateRange" min="0.3" max="2" step="0.1" value="0.9" style="width:100%;margin-top:4px" oninput="document.getElementById('rateVal').textContent=this.value"></div>
        <div><label style="font-size:12px;color:var(--text3)">Pitch: <span id="pitchVal">1.0</span></label>
        <input type="range" id="pitchRange" min="0.5" max="2" step="0.1" value="1.0" style="width:100%;margin-top:4px" oninput="document.getElementById('pitchVal').textContent=this.value"></div>
        <button class="check-btn" onclick="applyVoiceSettings();document.getElementById('voiceModal')?.remove()">✓ Saqlash</button>
        <button class="check-btn" style="background:transparent;color:var(--text3);border:1px solid var(--border2)" onclick="document.getElementById('voiceModal')?.remove()">Bekor qilish</button>
      </div>
    </div>`;
  const modal=document.createElement('div');
  modal.id='voiceModal';
  modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';
  modal.innerHTML=`<div style="max-width:400px;width:100%">${html}</div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  document.body.appendChild(modal);
}

function applyVoiceSettings(){
  const sel=document.getElementById('voiceSelect');
  const rate=document.getElementById('rateRange');
  const pitch=document.getElementById('pitchRange');
  if(sel) ttsVoiceIdx=parseInt(sel.value);
  if(rate) window.__speakRate=parseFloat(rate.value);
  if(pitch) window.__speakPitch=parseFloat(pitch.value);
}

window.applyTtsSettings=function(){
  const s=window.gst?.();
  if(!s)return;
  if(typeof s.ttsVoiceIdx==='number')ttsVoiceIdx=s.ttsVoiceIdx;
  if(typeof s.ttsRate==='number')window.__speakRate=s.ttsRate;
  if(typeof s.ttsPitch==='number')window.__speakPitch=s.ttsPitch;
  if(typeof s.autoRead==='boolean'){autoRead=s.autoRead;const b=document.getElementById('autoReadBtn');if(b)b.classList.toggle('active',autoRead)}
};

function startMicInput(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('Chrome ishlatib ko\'ring.');return;}
  if(recognitionActive){stopRecognition();return;}
  const rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=false;
  currentRecognition=rec;recognitionActive=true;
  const mic=document.getElementById('micBtn'),btn=document.getElementById('dictateToggle');
  if(mic)mic.classList.add('recording');
  const inp=document.getElementById('chatInput');
  const ov=inp?inp.value:'';
  rec.onresult=e=>{
    let interim='',final='';
    for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript;else interim+=e.results[i][0].transcript;}
    if(inp)inp.value=ov+(final||interim);
    const c=document.getElementById('charCount');if(c&&inp)c.textContent=inp.value.length+' harf';
  };
  rec.onend=()=>{recognitionActive=false;if(mic)mic.classList.remove('recording');if(btn)btn.classList.remove('active');};
  rec.onerror=()=>{recognitionActive=false;if(mic)mic.classList.remove('recording');if(btn)btn.classList.remove('active');};
  rec.start();
}

function stopRecognition(){if(currentRecognition){currentRecognition.stop();currentRecognition=null;}recognitionActive=false;}

async function toggleSpeaking(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('Chrome-dan foydalaning.');return;}
  const btn=document.getElementById('speakBtn');
  const status=document.getElementById('speakStatus');
  const timerEl=document.getElementById('speakTimer');
  const wordEl=document.getElementById('speakWords');

  if(speakRecognition){
    speakRecognition.stop();speakRecognition=null;
    btn.textContent='🎤 Gapira boshlash';btn.classList.remove('recording');
    if(speakTimer){clearInterval(speakTimer);speakTimer=null;}
    if(silenceTimer){clearTimeout(silenceTimer);silenceTimer=null;}
    if(status)status.textContent='⏳ Tahlil qilinmoqda...';
    stopMediaRecorder();
    if(speakTranscript.trim()){
      const wc=speakTranscript.trim().split(/\s+/).length;
      const sec=speakSeconds;
      const hId=Date.now().toString();
      saveSpeakHistory(speakTranscript,sec,wc,hId);
      if (_drillActiveType && wc > 0) {
        xpAward('drill', ({repeat:'🔄 Repeat drill',read:'📖 Read-aloud',qa:'❓ Q&A',shadow:'🔊 Shadowing'}[_drillActiveType] || _drillActiveType));
      }
      if (_drillActiveType === 'shadow' && typeof window.calcShadowScore === 'function') {
        const target = document.getElementById('shadowText')?.textContent || speakTranscript;
        const sc = window.calcShadowScore(speakTranscript, target);
        if (status) status.textContent = `🔊 Shadowing: ${sc}% moslik`;
        const sm = document.getElementById('shadowModal');
        if (sm) { setTimeout(() => { showShadowCard(); }, 500); }
      }
      if (_drillActiveType === 'qa' && window._qaState) {
        const qi = window._qaState.idx;
        const wc = speakTranscript.trim().split(/\s+/).length;
        const score = Math.min(100, wc * 10 + (speakSeconds > 10 ? 20 : speakSeconds * 2));
        window._qaState.scores[qi] = score;
        if (status) status.textContent = `✅ Javob ${qi+1}: ${score}%`;
        window._qaState.idx++;
        setTimeout(() => { _drillActiveType = 'qa'; loadDrill('qa'); }, 1000);
      }
      _drillActiveType = null;
      if(wordEl)wordEl.textContent=`📝 ${wc} so'z`;
      if(status)status.textContent='✅ Yozib olindi! Natijani baholang.';
      setTimeout(()=>showSelfEval(speakTranscript,sec,wc,hId),300);
    } else {
      _drillActiveType = null;
      if(status)status.textContent='Hech narsa eshitilmadi. Yana urinib ko\'ring.';
    }
    return;
  }

  speakTranscript='';speakSeconds=0;speakWordCount=0;
  if(timerEl)timerEl.textContent='⏱ 0:00';
  if(wordEl)wordEl.textContent='📝 0 so\'z';

  const rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=true;
  speakRecognition=rec;
  btn.textContent='⏹ To\'xtatish';btn.classList.add('recording');
  if(status)status.textContent='🔴 Tinglayapman... Inglizcha gapiring!';

  speakStartTime=Date.now();
  speakTimer=setInterval(()=>{
    speakSeconds=Math.floor((Date.now()-speakStartTime)/1000);
    const m=Math.floor(speakSeconds/60),s=speakSeconds%60;
    if(timerEl)timerEl.textContent=`⏱ ${m}:${s.toString().padStart(2,'0')}`;
    const wc=speakTranscript.trim().split(/\s+/).filter(w=>w).length;
    if(wordEl)wordEl.textContent=`📝 ${wc} so'z`;
  },500);

  rec.onresult=e=>{
    let all='';
    for(let i=0;i<e.results.length;i++)all+=e.results[i][0].transcript+' ';
    speakTranscript=all.trim();
    if(status)status.textContent='🔴 Eshitildi: "'+speakTranscript.slice(-80)+'"';
    if(silenceTimer){clearTimeout(silenceTimer);}
    silenceTimer=setTimeout(()=>{
      if(speakRecognition){
        speakRecognition.stop();
        if(status)status.textContent='⏸️ Sukut — avtomatik to\'xtatildi';
      }
    },3000);
  };
  rec.onerror=(err)=>{
    speakRecognition=null;btn.textContent='🎤 Gapira boshlash';btn.classList.remove('recording');
    if(speakTimer){clearInterval(speakTimer);speakTimer=null;}
    if(status)status.textContent='Xato: '+(err?.error||'Mikrofon ishlamadi');
  };
  rec.start();
  startMediaRecorder();
}

function getAudioMime(){
  const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/mp4;codecs=mp4a.40.2','audio/aac','audio/ogg;codecs=opus'];
  for(const t of types){if(MediaRecorder.isTypeSupported(t)) return t}
  return 'audio/webm';
}
function getAudioExt(mime){
  if(mime.includes('mp4')) return '.mp4';
  if(mime.includes('aac')) return '.aac';
  if(mime.includes('ogg')) return '.ogg';
  return '.webm';
}
function startMediaRecorder(){
  if(!navigator.mediaDevices?.getUserMedia){window.toast('Brauzeringiz mikrofonni qo\'llab-quvvatlamaydi','error');return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
    audioChunks=[];
    const mime=getAudioMime();
    mediaRecorder=new MediaRecorder(stream,{mimeType:mime});
    mediaRecorder.ondataavailable=e=>{if(e.data.size>0)audioChunks.push(e.data);};
    mediaRecorder.onstop=()=>{
      const blob=new Blob(audioChunks,{type:mime});
      if(audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl=URL.createObjectURL(blob);
      const pb=document.querySelector('.speak-playback');
      if(pb){
        pb.innerHTML=`<audio controls src="${audioUrl}"></audio><button class="toolbar-btn" onclick="clearRecording()">🗑 O'chirish</button>`;
      }
      const ext=getAudioExt(mime);
      const token=gt();
      if(blob.size>100&&token){
        const params=new URLSearchParams({
          lessonId:currentLesson?.id||'',
          duration:String(Math.round(speakSeconds||0)),
          words:String(speakTranscript.trim().split(/\s+/).length||0)
        });
        const url=API+'/speaking/upload-blob/'+ext.substring(1)+'?'+params;
        fetch(url,{method:'POST',headers:{'Authorization':'Bearer '+token,'X-Transcript':(speakTranscript||'').substring(0,2000),'Content-Type':'application/octet-stream'},body:blob}).then(async r=>{const txt=await r.text();let d;try{d=JSON.parse(txt)}catch{throw new Error('Server xatoligi')}if(!r.ok)throw new Error(d.error||'Server xatoligi');return d}).then(resp=>{
          if(resp?.id&&_lastSpeakId){
            const h=getSpeakHistory();
            const idx=h.findIndex(x=>x.id===_lastSpeakId);
            if(idx>=0){h[idx].serverId=resp.id;localStorage.setItem(LS+'speakHistory',JSON.stringify(h));}
          }
        }).catch(()=>{window.toast('Audio yuklashda xatolik','error')}).finally(()=>{
          try{stream.getTracks().forEach(t=>t.stop())}catch(e){}
        });
      }else{
        try{stream.getTracks().forEach(t=>t.stop())}catch(e){}
      }
    };
    mediaRecorder.start();
  }).catch(()=>{window.toast('Mikrofonga ulanishda xatolik','error')});
}

function stopMediaRecorder(){
  if(mediaRecorder&&mediaRecorder.state!=='inactive'){
    mediaRecorder.stop();mediaRecorder=null;
  }
}

function clearRecording(){
  if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null;}
  const pb=document.querySelector('.speak-playback');
  if(pb)pb.innerHTML='';
}

let _drillActiveType = null;

function loadDrill(type){
  const l=currentLesson;
  const status=document.getElementById('speakStatus');
  const inp=document.getElementById('chatInput');
  const btn=document.querySelector('.speak-record-btn');
  _drillActiveType = type;
  if(type==='repeat'){
    const text=l.examples[0]?.en||'I am learning English';
    speakText(text,null);
    if(status)status.textContent='🔄 Takrorlang: "'+text+'"';
    if(inp)inp.value='Repeat drill — takrorlash: "'+text+'"';
    if(btn)btn.click();
  }else if(type==='read'){
    const text=l.examples.slice(0,2).map(e=>e.en).join('. ');
    if(status)status.textContent='📖 O\'qing: "'+text.slice(0,60)+'..."';
    if(inp)inp.value='Read-aloud — o\'qish: "'+text+'"';
    if(btn)btn.click();
  }else if(type==='qa'){
    if (!window._qaState) window._qaState = { questions: [], idx: 0, scores: [] };
    const qs = l.speaking || ['Tell me about yourself', 'Describe your daily routine', 'What are your future plans?'];
    if (window._qaState.questions.length === 0) window._qaState.questions = qs;
    window._qaState.idx = window._qaState.idx || 0;
    const qi = window._qaState.idx;
    if (qi >= qs.length) {
      const avg = window._qaState.scores.length ? Math.round(window._qaState.scores.reduce((a,b)=>a+b,0) / window._qaState.scores.length) : 0;
      window.toast(`🎉 Barcha ${qs.length} savol tugadi! O'rtacha ball: ${avg}%`, 'success');
      window._qaState = { questions: [], idx: 0, scores: [] };
      if (status) status.textContent = '✅ Q&A tugadi!';
      return;
    }
    const q = qs[qi];
    if (status) status.textContent = `❓ Savol ${qi+1}/${qs.length}: "${q}"`;
    if (inp) inp.value = `Q&A ${qi+1}/${qs.length}: ${q}`;
    if (btn) btn.click();
  }else if(type==='shadow'){
    startShadowing();
  }
}

let shadowSentences=[],shadowIdx=0,shadowScores=[];
function startShadowing(){
  const l=currentLesson;
  shadowSentences=l.examples?.filter(e=>e.en)||[];
  if(!shadowSentences.length){window.toast('Bu darsda misollar yo\'q','warning');return;}
  shadowIdx=0; shadowScores=[];
  const status=document.getElementById('speakStatus');
  if(status)status.textContent='🔊 Shadowing — tinglang va takrorlang';
  showShadowCard();
}
function showShadowCard(){
  const s=shadowSentences[shadowIdx];
  if(!s){window.toast('Barcha jumlahar tugadi! 🎉','success');return;}
  const prevScore = shadowScores[shadowIdx];
  const avgScore = shadowScores.length ? Math.round(shadowScores.reduce((a,b)=>a+b,0)/shadowScores.length) : null;
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:14px;font-weight:600">🔊 Shadowing</span>
        <button class="toolbar-btn" onclick="this.closest('#shadowModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.8rem">${shadowIdx+1}/${shadowSentences.length} · Tinglang va takrorlang${avgScore !== null ? ` · ⭐ O'rtacha ${avgScore}%` : ''}</div>
      ${prevScore !== undefined ? `<div style="text-align:center;margin-bottom:.5rem;font-size:12px;color:${prevScore >= 80 ? 'var(--green)' : prevScore >= 50 ? 'var(--amber)' : 'var(--red)'}">Oxirgi urinish: ${prevScore}%</div>` : ''}
      <div style="background:var(--bg3);border-radius:10px;padding:1rem;text-align:center;font-size:15px;color:var(--text2);line-height:1.6;margin-bottom:.8rem" id="shadowText">${s.en}</div>
      <div style="display:flex;gap:6px;margin-bottom:.5rem">
        <button class="check-btn" style="flex:1;font-size:12px" onclick="speakText(document.getElementById('shadowText').textContent,null)">🔊 Tinglash</button>
        <button class="check-btn" style="flex:1;font-size:12px;background:var(--teal);border:none" onclick="document.getElementById('shadowModal')?.remove();const inp=document.getElementById('chatInput');if(inp)inp.value='Shadowing: '+document.getElementById('shadowText').textContent;document.querySelector('.speak-record-btn')?.click();setTimeout(()=>{document.getElementById('speakStatus').textContent='🔊 Takrorlang: "'+document.getElementById('shadowText').textContent.slice(0,60)+'"'},200)">🎤 Takrorlash</button>
      </div>
      ${s.uz?`<div style="font-size:12px;color:var(--text3);background:rgba(255,255,255,.02);border-radius:8px;padding:.6rem .8rem;margin-bottom:.5rem">${s.uz}</div>`:''}
      <div style="display:flex;gap:6px">
        <button class="toolbar-btn" style="flex:1" onclick="shadowIdx=Math.max(0,shadowIdx-1);showShadowCard()" ${shadowIdx===0?'disabled':''}>◀ Oldingi</button>
        <button class="toolbar-btn" style="flex:1" onclick="_shadowNext()" ${shadowIdx>=shadowSentences.length-1?'disabled':''}>Keyingi ▶</button>
      </div>
      <div style="margin-top:.5rem">
        <div style="display:flex;gap:3px;justify-content:center">${shadowScores.map((sc,i)=>`<span style="width:12px;height:12px;border-radius:3px;background:${sc>=80?'var(--green)':sc>=50?'var(--amber)':'var(--red)'}" title="${i+1}: ${sc}%"></span>`).join('')}${Array.from({length:shadowSentences.length-shadowScores.length},(_,i)=>`<span style="width:12px;height:12px;border-radius:3px;background:var(--bg3);border:1px solid var(--border2)"></span>`).join('')}</div>
      </div>
    </div>`;
  const modal=document.getElementById('shadowModal')||(()=>{const m=document.createElement('div');m.id='shadowModal';m.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(m);return m;})();
  modal.innerHTML=`<div style="max-width:440px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  setTimeout(()=>speakText(s.en,null),300);
}
function _shadowNext() {
  shadowIdx = Math.min(shadowSentences.length - 1, shadowIdx + 1);
  showShadowCard();
}
window.calcShadowScore = function(transcript, targetSentence) {
  const t = (transcript||'').toLowerCase().trim();
  const s = targetSentence.toLowerCase().trim();
  const tw = t.split(/\s+/).filter(w=>w), sw = s.split(/\s+/).filter(w=>w);
  if (!tw.length || !sw.length) return 0;
  let matched = 0;
  sw.forEach(w => { if (tw.includes(w)) matched++; });
  const score = Math.round((matched / sw.length) * 100);
  if (shadowScores.length <= shadowIdx) shadowScores.length = shadowIdx + 1;
  shadowScores[shadowIdx] = Math.max(shadowScores[shadowIdx] || 0, score);
  return score;
};

function startSpeakWithTopic(topic){
  const btn=document.getElementById('speakBtn');
  const status=document.getElementById('speakStatus');
  const inp=document.getElementById('chatInput');
  if(btn&&btn.textContent.includes('Gapira')) toggleSpeaking();
  if(status)status.textContent='🗣️ Mavzu: "'+topic.slice(0,60)+'"';
  if(inp)inp.value='Speaking: '+topic;
}

function getSpeakHistory(){return gll('speakHistory')||[]}

function saveSpeakHistory(transcript,duration,words,id){
  const history=getSpeakHistory();
  _lastSpeakId=id||Date.now().toString();
  history.push({
    id:_lastSpeakId,
    date:getDate(),
    lessonId:currentLesson?.id||0,
    lessonTitle:currentLesson?.title||'',
    topic:transcript.substring(0,50),
    transcript,
    duration,
    words,
    score:null,
    status:'done'
  });
  if(history.length>50) history.splice(0,history.length-50);
  sll('speakHistory',history);
  recordActivity('speaking');
  if (currentLesson?.id) setSpeakDone(currentLesson.id);
  xpAward('speaking', currentLesson?.title + ' — speaking');
}

function viewSpeakHistory(id){
  const history=getSpeakHistory();
  const h=history.find(x=>x.id===id);
  if(!h) return;
  const eid=window.esc(h.id),etr=window.esc(h.transcript),escId=JSON.stringify(h.id),escTr=JSON.stringify(h.transcript);
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:70vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:13px;font-weight:600;color:var(--text)">📋 Speaking natijasi</span>
        <button class="toolbar-btn" onclick="this.closest('#historyModal')?.remove()">✕ Yopish</button>
      </div>
      <div style="font-size:12px;color:var(--text3);margin-bottom:.5rem">${window.esc(h.date)} · ${window.esc(String(h.duration))}s · ${window.esc(String(h.words))} so'z · ${window.esc(h.lessonTitle||'')}</div>
      <div style="background:var(--bg3);border-radius:8px;padding:.8rem;font-size:13px;color:var(--text2);margin-bottom:.5rem;line-height:1.6">"${etr}"</div>
      <div style="display:flex;gap:6px">
        ${h.score?`<span style="display:flex;align-items:center;gap:4px;background:rgba(45,212,176,.1);padding:4px 10px;border-radius:6px;font-size:12px;color:#2DD4B0">⭐ ${h.score}/10</span>`:`<select id="selfScore" class="ex-input" style="font-size:11px;padding:4px 8px;background:var(--bg3);border:1px solid var(--border2);border-radius:6px;color:var(--text);cursor:pointer" onchange="setSpeakScoreSafe(${escId},this.value)"><option value="">⭐ Baho qo'yish</option>${[1,2,3,4,5,6,7,8,9,10].map(s=>`<option value="${s}">${s}/10</option>`).join('')}</select>`}
        <button class="check-btn" style="font-size:12px;padding:6px 16px" onclick="var tr=${escTr};this.closest('#historyModal')?.remove();sendQuickPrompt('Men gapirgan gapni tahlil qiling va baho bering: \"'+tr+'\"')">🔍 Tahlil qilish</button>
        <button class="check-btn" style="font-size:12px;padding:6px 16px;background:transparent;color:var(--text3);border:1px solid var(--border2)" onclick="deleteSpeakHistory(${escId});this.closest('#historyModal')?.remove()">🗑 O'chirish</button>
      </div>
    </div>`;
  const modal=document.createElement('div');
  modal.id='historyModal';
  modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';
  modal.innerHTML=`<div style="max-width:500px;width:100%">${html}</div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  document.body.appendChild(modal);
}

function setSpeakScore(id,score){
  if(!score) return;
  const h=getSpeakHistory().map(x=>x.id===id?{...x,score:parseInt(score)}:x);
  localStorage.setItem(LS+'speakHistory',JSON.stringify(h));
  document.getElementById('historyModal')?.remove();
  viewSpeakHistory(id);
  const token=gt();
  const entry=getSpeakHistory().find(x=>x.id===id);
  const sid=entry?.serverId||id;
  if(token)fetch('/api/v1/speaking/score',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({historyId:sid,score:parseInt(score)})}).catch(()=>{window.toast('Ball saqlashda xatolik','error')});
}

function setSpeakScoreSafe(idJson,score){setSpeakScore(JSON.parse(idJson),score)}

function deleteSpeakHistory(id){
  const h=getSpeakHistory().filter(x=>x.id!==id);
  localStorage.setItem(LS+'speakHistory',JSON.stringify(h));
  if(aiMode==='speaking') renderAI();
}

function showSelfEval(transcript,duration,words,historyId){
  const l=currentLesson;
  const checkItems=[
    {key:'fluency',label:'Ravon gapirdim (pauzalarsiz)'},
    {key:'grammar',label:`${l?.title||''} grammatikasini ishlatdim`},
    {key:'vocab',label:'Yangi so\'zlar ishlatdim'},
    {key:'duration',label:'30+ soniya gapirdim'},
    {key:'coherence',label:'Mantiqiy ketma-ket ketdi'},
  ];
  const modelAnswer=l?.modelAnswer||'';
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:14px;font-weight:600">📝 O'z-o'zini baholash</span>
        <button class="toolbar-btn" onclick="this.closest('#evalModal')?.remove()">✕</button>
      </div>
      <div style="font-size:12px;color:var(--text3);margin-bottom:.5rem">${duration}s · ${words} so'z</div>
      <div style="background:var(--bg3);border-radius:8px;padding:.8rem;font-size:13px;color:var(--text2);margin-bottom:1rem;line-height:1.6">"${window.esc(transcript)}"</div>
      ${audioUrl?`<div style="margin-bottom:1rem"><audio controls src="${window.esc(audioUrl)}" style="width:100%"></audio></div>`:''}
      <div style="margin-bottom:1rem">
        <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:6px">⭐ Umumiy baho</div>
        <div style="display:flex;gap:4px;flex-wrap:wrap">${[1,2,3,4,5,6,7,8,9,10].map(s=>`<button class="score-btn" data-score="${s}" onclick="document.querySelectorAll('.score-btn').forEach(b=>b.classList.toggle('selected',b.dataset.score==='${s}'));this.dataset.score='${s}'" style="width:36px;height:36px;border-radius:8px;border:1px solid var(--border2);background:var(--bg3);color:var(--text3);font-size:12px;font-weight:600;cursor:pointer;transition:all .2s cubic-bezier(.4,0,.2,1)">${s}</button>`).join('')}</div>
      </div>
      <div style="margin-bottom:1rem">
        <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:6px">✅ Tekshirish ro'yxati</div>
        ${checkItems.map((c,i)=>`<label style="display:flex;align-items:center;gap:8px;padding:6px 0;font-size:12px;color:var(--text2);cursor:pointer"><input type="checkbox" class="eval-check" data-key="${c.key}" style="width:16px;height:16px;accent-color:var(--green)">${c.label}</label>`).join('')}
      </div>
      ${modelAnswer?`<details style="margin-bottom:1rem;border:1px solid var(--border2);border-radius:8px;padding:.6rem .8rem"><summary style="font-size:12px;font-weight:600;color:var(--teal);cursor:pointer">📖 Namunaviy javob ko'rsatish</summary><div style="font-size:13px;color:var(--text2);line-height:1.6;margin-top:8px;padding-top:8px;border-top:1px solid var(--border2)">${modelAnswer}</div></details>`:''}
      <button class="check-btn" style="width:100%" onclick="submitSelfEval('${historyId}')">✓ Baholashni saqlash</button>
    </div>`;
  const modal=document.createElement('div');
  modal.id='evalModal';
  modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';
  modal.innerHTML=`<div style="max-width:500px;width:100%">${html}</div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});
  document.body.appendChild(modal);
}

function submitSelfEval(historyId){
  const scoreBtn=document.querySelector('.score-btn.selected');
  const score=scoreBtn?parseInt(scoreBtn.dataset.score):0;
  const checks=Array.from(document.querySelectorAll('.eval-check:checked')).map(c=>c.dataset.key);
  const h=getSpeakHistory().map(x=>x.id===historyId?{...x,score,checks,selfEval:true}:x);
  localStorage.setItem(LS+'speakHistory',JSON.stringify(h));
  const token=gt();
  const entry=getSpeakHistory().find(x=>x.id===historyId);
  const sid=entry?.serverId||historyId;
  if(token)fetch('/api/v1/speaking/score',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({historyId:sid,score,checks:checks.join(',')})}).catch(()=>{window.toast('Baho saqlashda xatolik','error')});
  document.getElementById('evalModal')?.remove();
  window.toast('Baho saqlandi ⭐','success');
  xpAward('speakingScore', 'Speaking baholash: ' + score + '/10', score * 10);
  if (score >= 8) xpAward('speakingHigh', 'Yuqori speaking ball: ' + score + '/10');
  renderAI();
}

function speakText(text,btn){
  if(!window.speechSynthesis) return;
  if(isSpeaking){window.speechSynthesis.cancel();isSpeaking=false;if(btn){btn.textContent='🔊 Eshitish';btn.classList.remove('tts-btn speaking');}return;}
  const clean=text.replace(/[*_`#]/g,'').replace(/\n+/g,' ').trim().substring(0,800);
  const utt=new SpeechSynthesisUtterance(clean);
  utt.lang='en-US';
  utt.rate=window.__speakRate||0.9;
  utt.pitch=window.__speakPitch||1.0;
  const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'));
  if(voices.length) utt.voice=voices[ttsVoiceIdx%voices.length];
  isSpeaking=true;
  if(btn){btn.textContent='⏹ To\'xtatish';btn.classList.add('speaking');}
  utt.onend=()=>{isSpeaking=false;if(btn){btn.textContent='🔊 Eshitish';btn.classList.remove('speaking');}};
  utt.onerror=()=>{isSpeaking=false;if(btn){btn.textContent='🔊 Eshitish';btn.classList.remove('speaking');}};
  window.speechSynthesis.speak(utt);
}

function buildMsgActions(text,isAI=true){
  if(!isAI) return '';
  const safe=encodeURIComponent(text.substring(0,2000));
  const div=document.createElement('div');
  div.className='msg-actions';
  const ttsBtn=div.appendChild(document.createElement('button'));
  ttsBtn.className='msg-action-btn tts-btn';
  ttsBtn.textContent='🔊 Eshitish';
  ttsBtn.onclick=()=>speakText(decodeURIComponent(safe),ttsBtn);
  const copyBtn=div.appendChild(document.createElement('button'));
  copyBtn.className='msg-action-btn';
  copyBtn.textContent='📋 Nusxa';
  copyBtn.onclick=()=>copyMsg(copyBtn,decodeURIComponent(safe));
  return div.outerHTML;
}

function copyMsg(btn,text){
  navigator.clipboard.writeText(text.replace(/\\n/g,'\n')).then(()=>{
    btn.textContent='✓ Nusxa olindi';btn.classList.add('copied');
    setTimeout(()=>{btn.textContent='📋 Nusxa';btn.classList.remove('copied');},2000);
  });
}

function clearChat(){
  chatHistory=[];
  const area=document.getElementById('chatArea');
  if(area) area.innerHTML='<div class="ai-empty-state"><div class="empty-icon">🤖</div>Suhbat tozalandi.</div>';
  if(window.speechSynthesis) window.speechSynthesis.cancel();
}

function renderMarkdown(text){
  if(!text) return '';
  let html=text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/^✅\s*(.+)$/gm,'<div class="correct-block">✅ $1</div>')
    .replace(/^❌\s*(.+)$/gm,'<div class="wrong-block">❌ $1</div>')
    .replace(/^###\s+(.+)$/gm,'<div class="block-h">$1</div>')
    .replace(/^##\s+(.+)$/gm,'<div class="block-h">$1</div>')
    .replace(/^#\s+(.+)$/gm,'<div class="block-h">$1</div>')
    .replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/__(.+?)__/g,'<strong>$1</strong>')
    .replace(/_(.+?)_/g,'<em>$1</em>')
    .replace(/`([^`]+)`/g,'<code>$1</code>')
    .replace(/^&gt;\s*(.+)$/gm,'<blockquote>$1</blockquote>')
    .replace(/^[\-\*]\s+(.+)$/gm,'<li>$1</li>')
    .replace(/^(\d+)\.\s+(.+)$/gm,'<li>$2</li>')
    .replace(/(<li>.*?<\/li>\s*)+/gs,m=>'<ul>'+m+'</ul>')
    .replace(/\n{2,}/g,'</p><p>')
    .replace(/\n/g,'<br>');
  return '<p>'+html+'</p>';
}

function sendQuickPrompt(text){
  const inp=document.getElementById('chatInput');
  if(inp){inp.value=text;sendMessage();}
}

async function sendMessage(){
  const inp=document.getElementById('chatInput');
  const btn=document.getElementById('sendBtn');
  const area=document.getElementById('chatArea');
  const text=inp?.value.trim();
  if(!text||!area) return;
  inp.value='';
  const cnt=document.getElementById('charCount');
  if(cnt)cnt.textContent='0 harf';
  btn.disabled=true;
  if(window.speechSynthesis) window.speechSynthesis.cancel();
  const empty=area.querySelector('.ai-empty-state');
  if(empty) empty.remove();
  const userDiv=document.createElement('div');
  userDiv.className='chat-msg user';userDiv.textContent=text;
  area.appendChild(userDiv);
  const loadDiv=document.createElement('div');
  loadDiv.className='chat-msg ai loading';
  loadDiv.innerHTML='<div class="typing-dots"><span></span><span></span><span></span></div>';
  area.appendChild(loadDiv);
  area.scrollTop=area.scrollHeight;
  chatHistory.push({role:'user',content:text});
  xpAward('aiChat', 'AI chat: savol yuborildi');
  const lessonPrompt = (currentLesson && currentLesson.aiPrompt) ? currentLesson.aiPrompt : (currentLesson ? `You are an English teacher assistant helping a student learn "${currentLesson.title}".` : 'You are an English teacher assistant.');
  const sys=lessonPrompt+`\n\nFormatting:
- Use **bold** for important terms
- Use ✅ for correct, ❌ for wrong examples (one per line)  
- Use ### for headings
- When evaluating speaking, use this SCORE format:
  **Fluency:** 7/10 — brief comment
  **Grammar:** 6/10 — brief comment
  **Vocabulary:** 7/10 — brief comment  
  **Pronunciation:** 8/10 — brief comment
  **Coherence:** 7/10 — brief comment
  **Overall:** 7/10
  Then give a **Model Answer** (namunaviy javob) after scoring.
- Keep responses practical`;
  try{
    const d=await af('/ai/chat',{method:'POST',body:JSON.stringify({messages:chatHistory.slice(-12),system:sys})});
    if(!d)return;
    const reply=d.content?.[0]?.text||"Kechirasiz, javob olinmadi.";
    chatHistory.push({role:'assistant',content:reply});
    loadDiv.classList.remove('loading');
    loadDiv.innerHTML='<div class="ai-msg-content">'+renderMarkdown(reply)+'</div>'+buildMsgActions(reply,true);
    if(autoRead) speakText(reply,null);
    const sc=reply.match(/\*\*Overall:\*\*\s*(\d+)/i);
    if(sc&&sc[1]&&_lastSpeakId){
      const score=parseInt(sc[1]);
      const h=getSpeakHistory();
      const idx=h.findIndex(x=>x.id===_lastSpeakId);
      if(idx>=0){
        h[idx].score=score;
        localStorage.setItem(LS+'speakHistory',JSON.stringify(h));
        const sid=h[idx].serverId||_lastSpeakId;
        af('/speaking/score',{method:'POST',body:JSON.stringify({historyId:sid,score})}).catch(()=>{window.toast('AI baholashda xatolik','error')});
      }
      _lastSpeakId=null;
    }
  } catch(e){
    loadDiv.classList.remove('loading');
    loadDiv.innerHTML='<div style="color:var(--red);font-size:13px">⚠️ '+window.esc(e.message||'Xatolik yuz berdi')+'</div>';
  }
  btn.disabled=false;
  area.scrollTop=area.scrollHeight;
}

function renderQuiz(){
  const l=currentLesson,panel=document.getElementById('panel-quiz');
  if(!panel) return;
  if(!l.quiz||!l.quiz.length){panel.innerHTML=`<div class="coming-soon">🎯 Test tayyorlanmoqda</div>`;return;}
  let html=`<div class="section-label">🎯 ${l.quiz.length} ta savol test</div>`;
  html += `<div id="quizTimer" style="text-align:right;font-size:12px;color:var(--gold);font-family:var(--font-mono);margin-bottom:.5rem">⏱ ${l.quiz.length * 2}:00</div>`;
  l.quiz.forEach((q,qi)=>{
    html+=`<div class="quiz-question" id="qq-${qi}"><div class="qq-num">Savol ${qi+1}</div><div class="qq-text">${q.q}</div><div class="qq-options">${q.opts.map((o,oi)=>`<div class="qq-option" id="opt-${qi}-${oi}" onclick="selectQuiz(${qi},${oi})"><span class="qq-letter">${'ABCD'[oi]}</span>${o}</div>`).join('')}</div></div>`;
  });
  html+=`<button class="submit-quiz-btn" onclick="submitQuiz()">Testni tekshirish ✓</button><div class="quiz-score" id="quizScore"></div>`;
  panel.innerHTML=html;
  _startQuizTimer(l.quiz.length * 120);
}

let _quizTimer = null, _quizSeconds = 0;
function _startQuizTimer(seconds) {
  if (_quizTimer) { clearInterval(_quizTimer); _quizTimer = null; }
  _quizSeconds = seconds;
  const el = document.getElementById('quizTimer'); if (!el) return;
  _quizTimer = setInterval(() => {
    _quizSeconds--;
    const m = Math.floor(_quizSeconds / 60), s = _quizSeconds % 60;
    if (el) el.textContent = `⏱ ${m}:${s.toString().padStart(2,'0')}`;
    if (el) el.style.color = _quizSeconds < 30 ? 'var(--red)' : _quizSeconds < 120 ? 'var(--amber)' : 'var(--gold)';
    if (_quizSeconds <= 0) {
      clearInterval(_quizTimer); _quizTimer = null;
      if (!quizSubmitted) { window.toast('⏰ Vaqt tugadi!', 'warning'); submitQuiz(); }
    }
  }, 1000);
}

function selectQuiz(qi,oi){if(quizSubmitted)return;quizAnswers[qi]=oi;document.querySelectorAll(`#qq-${qi} .qq-option`).forEach((o,i)=>{o.classList.toggle('selected',i===oi);});}

function submitQuiz(){
  if(quizSubmitted)return;
  const hasAnyAnswer = Object.values(quizAnswers).some(a => a !== undefined);
  if (!hasAnyAnswer) { window.toast('Avval test savollariga javob bering!', 'warning'); return; }
  quizSubmitted=true;
  const l=currentLesson;let correct=0;
  l.quiz.forEach((q,qi)=>{
    const ch=quizAnswers[qi];
    q.opts.forEach((_,oi)=>{
      const el=document.getElementById(`opt-${qi}-${oi}`);
      if(!el)return;
      el.classList.remove('selected');
      if(oi===q.a)el.classList.add('correct-ans');
      else if(oi===ch&&ch!==q.a)el.classList.add('wrong-ans');
    });
    if(ch===q.a)correct++;
  });
  const pct=Math.round(correct/l.quiz.length*100);
  l.quiz.forEach((q,qi)=>{qzTrack(l.id,qi,quizAnswers[qi]===q.a)});
  const wrongCount=qzGetWrongCount();
  if(typeof updateGoal==='function'){const g=getTodayGoals?.()||{quiz:0};updateGoal('quiz',(g.quiz||0)+1)}
  const sc=document.getElementById('quizScore');if(!sc)return;
  sc.classList.add('show');
  let msg,clr;
  if(pct>=80){msg='Ajoyib! 🎉';clr='var(--green)'}
  else if(pct>=60){msg='Yaxshi. Yana mashq qiling 💪';clr='var(--amber)'}
  else{msg='Nazariyani qayta o\'qib chiqing 📖';clr='var(--coral)'}
   sc.innerHTML=`<div class="qs-num" style="color:${clr}">${correct}/${l.quiz.length}</div><div class="qs-label" style="color:${clr}">${pct}% to'g'ri</div><div class="qs-msg">${msg}</div>${pct<80?`<button class="submit-quiz-btn" onclick="qzShowReview()" style="background:transparent;border:1px solid var(--border2);color:var(--text2);margin-right:6px">🎯 Xatolarni tahlil qilish (${wrongCount})</button>`:''}${pct>=80?`<button class="submit-quiz-btn" onclick="setDone(${l.id});celebrate();window.toast('Ajoyib! Dars tugatildi 🎉','success')" style="background:linear-gradient(135deg,var(--green),var(--teal))">✓ Darsni tugating 🎉</button>`:''}`;
  if(pct>=80){sc.classList.add('good');}
  else if(pct>=60) sc.classList.add('ok');
  else sc.classList.add('low');
  recordActivity('quiz');
  recordScore(l.id,pct);
  const qXp = xpAward('quiz', l.title + ' — test', pct);
  if (pct >= 100) xpAward('quizPerfect', l.title + ' — mukammal test');
  if (pct >= 80 && !isDone(l.id)) { setDone(l.id); celebrate(); window.toast('Ajoyib! Dars tugatildi 🎉','success') }
  if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}
}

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
        if (!confirm(`⚠️ Bu dars uchun speaking mashqi bajarilmagan. Ingliz tilida gapirish amaliyotsiz rivojlanmaydi. Davom etasizmi?`)) return;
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
    if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}};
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
    setDone(id);if(id<22)nextLesson();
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



