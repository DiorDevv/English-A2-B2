const colorMap={amber:'var(--amber)',coral:'var(--coral)',teal:'var(--teal)',purple:'var(--purple)'};
const ALL_LESSONS=window.ALL_LESSONS_DATA||[];
const tabLabels={
  theory:'📖 Nazariya',examples:'💡 Misollar',exercises:'✏️ Mashqlar',
  ai:'🤖 AI O\'qituvchi',quiz:'🎯 Test'
};
let currentLesson=null,currentTab='theory',chatHistory=[],quizAnswers={},quizSubmitted=false;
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
  {n:1,cls:'mh-1',title:'Poydevor — Present, Past, Future, Modals',goal:'A2 → B1'},
  {n:2,cls:'mh-2',title:'Qurilish — Perfect, Passive, Conditionals',goal:'B1'},
  {n:3,cls:'mh-3',title:'Tezlashtirish — Linking, Reported, Advanced',goal:'B1+ → B2'},
  {n:4,cls:'mh-4',title:'B2 Mustahkamlash — Yakuniy daraja',goal:'B2 / IELTS 5.5+'},
];
const MONTH_PAGES={1:'month1.html',2:'month2.html',3:'month3.html',4:'month4.html'};
if(typeof window.ALL_LESSONS_DATA==='undefined')console.warn('[app.js] ALL_LESSONS_DATA not loaded — lessons-data.js may be missing');

const LS=window.P||'eng_';
function getDone(){const d=localStorage.getItem(LS+'done')||localStorage.getItem('done');try{return JSON.parse(d||'[]')}catch{return[]}}
function setDone(id){const d=getDone();if(!d.includes(id)){d.push(id);localStorage.setItem(LS+'done',JSON.stringify(d));localStorage.removeItem('done');recordActivity('lesson');}updateProgress();renderLessonHeader();updateNavBtns()}
function isDone(id){return getDone().includes(id)}
function getStartLesson(){
  const s=localStorage.getItem('eng_startLesson');
  if(s)return parseInt(s);
  const done=getDone();
  return done.length?Math.max(...done):1;
}
function isLessonLocked(id){
  const start=getStartLesson();
  if(id<=start)return false;
  if(start>1)return true;
  return !isDone(id-1);
}
function isMonthUnlocked(n){
  if(n<=1)return true;
  const start=getStartLesson();
  const lastId=[0,6,10,14,16][n-1];
  if(lastId<=start)return true;
  if(start>1)return false;
  return isDone(lastId);
}
function getStats(){const s=localStorage.getItem(LS+'appStats')||localStorage.getItem('appStats');try{return JSON.parse(s||'{}')}catch{return{}}}
function saveStats(s){localStorage.setItem(LS+'appStats',JSON.stringify(s));localStorage.removeItem('appStats')}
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
  const done=getDone().length;
  const pct=Math.round(done/ALL_LESSONS.length*100);
  const pf=document.getElementById('progressFill');
  if(pf) pf.style.width=pct+'%';
  document.querySelectorAll('.lc-done').forEach(el=>{
    const id=parseInt(el.closest('.lesson-card').dataset.id);
    el.classList.toggle('show',isDone(id));
  });
}

function renderHome(){
  const container=document.getElementById('lesson-cards-container');
  if(!container) return;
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
  if(isLessonLocked(id)){window.toast('🔒 Avval '+(id-1)+'-darsni tugating','warning');return;}
  currentLesson=LESSONS.find(l=>l.id===id);
  if(!currentLesson) return;
  chatHistory=[];quizAnswers={};quizSubmitted=false;
  const home=document.getElementById('home');
  const lesson=document.getElementById('lesson');
  if(home) home.style.display='none';
  if(lesson) lesson.style.display='block';
  window.scrollTo(0,0);
  renderLessonHeader();renderObjectives();
  const firstTab=document.querySelector('.tab');
  switchTab('theory',firstTab);updateNavBtns();updateProgress();
  scl({id:currentLesson.id,title:currentLesson.title});
  af('/progress/current-lesson',{method:'POST',body:JSON.stringify({lessonId:currentLesson.id,lessonTitle:currentLesson.title})},{silent:true}).catch(()=>{});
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

function switchTab(tab,btn){
  currentTab=tab;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  if(btn) btn.classList.add('active');
  else document.querySelectorAll('.tab').forEach(t=>{if(t.textContent.includes(tabLabels[tab]))t.classList.add('active')});
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  const panel=document.getElementById('panel-'+tab);
  if(panel) panel.classList.add('active');
  if(tab==='theory') renderTheory();
  else if(tab==='examples') renderExamples();
  else if(tab==='exercises') renderExercises();
  else if(tab==='ai') renderAI();
  else if(tab==='quiz') renderQuiz();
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
        <button class="toolbar-btn ex-audio" style="align-self:center;font-size:11px;padding:4px 8px" onclick="speakText('${e.en.replace(/'/g,"\\'")}',null);event.stopPropagation()" title="Tinglash 🔊">🔊</button>
      </div>`).join('')}
    </div>`;
}

function highlightGrammar(text){
  const kws=['was','were','have','has','had','would','will','could','should','must','might','going to','is being','has been','have been','would have','should have','could have','must have','can\'t have','although','despite','however','whereas','because','therefore','consequently'];
  let r=text;
  kws.forEach(kw=>{r=r.replace(new RegExp('\\b('+kw.replace(/\s/g,'\\s+').replace(/'/g,"'?")+'(?:n\'t)?)\\b','gi'),'<span class="ex-highlight">$1</span>')});
  return r;
}

function renderExercises(){
  const l=currentLesson,panel=document.getElementById('panel-exercises');
  if(!panel) return;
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
  rec.onend=()=>{
    if(speakRecognition===rec) rec.start();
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
      stream.getTracks().forEach(t=>t.stop());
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
        }).catch(()=>{window.toast('Audio yuklashda xatolik','error')});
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
    const q=l.speaking?.[0]||'Tell me about yourself';
    if(status)status.textContent='❓ Javob bering: "'+q+'"';
    if(inp)inp.value='Q&A — savol: "'+q+'"';
    if(btn)btn.click();
  }else if(type==='shadow'){
    startShadowing();
  }
}

let shadowSentences=[],shadowIdx=0;
function startShadowing(){
  const l=currentLesson;
  shadowSentences=l.examples?.filter(e=>e.en)||[];
  if(!shadowSentences.length){window.toast('Bu darsda misollar yo\'q','warning');return;}
  shadowIdx=0;
  const status=document.getElementById('speakStatus');
  if(status)status.textContent='🔊 Shadowing — tinglang va takrorlang';
  showShadowCard();
}
function showShadowCard(){
  const s=shadowSentences[shadowIdx];
  if(!s){window.toast('Barcha jumlahar tugadi! 🎉','success');return;}
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:14px;font-weight:600">🔊 Shadowing</span>
        <button class="toolbar-btn" onclick="this.closest('#shadowModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.8rem">${shadowIdx+1}/${shadowSentences.length} · Tinglang va takrorlang</div>
      <div style="background:var(--bg3);border-radius:10px;padding:1rem;text-align:center;font-size:15px;color:var(--text2);line-height:1.6;margin-bottom:.8rem" id="shadowText">${s.en}</div>
      <div style="display:flex;gap:6px;margin-bottom:.5rem">
        <button class="check-btn" style="flex:1;font-size:12px" onclick="speakText(document.getElementById('shadowText').textContent,null)">🔊 Eshitish</button>
        <button class="check-btn" style="flex:1;font-size:12px;background:var(--teal);border:none" onclick="document.getElementById('shadowModal')?.remove();const inp=document.getElementById('chatInput');if(inp)inp.value='Shadowing: '+document.getElementById('shadowText').textContent;document.querySelector('.speak-record-btn')?.click();setTimeout(()=>{document.getElementById('speakStatus').textContent='🔊 Takrorlang: "'+document.getElementById('shadowText').textContent.slice(0,60)+'"'},200)">🎤 Takrorlash</button>
      </div>
      ${s.uz?`<div style="font-size:12px;color:var(--text3);background:rgba(255,255,255,.02);border-radius:8px;padding:.6rem .8rem;margin-bottom:.5rem">${s.uz}</div>`:''}
      <div style="display:flex;gap:6px">
        <button class="toolbar-btn" style="flex:1" onclick="shadowIdx=Math.max(0,shadowIdx-1);showShadowCard()" ${shadowIdx===0?'disabled':''}>◀ Oldingi</button>
        <button class="toolbar-btn" style="flex:1" onclick="shadowIdx=Math.min(shadowSentences.length-1,shadowIdx+1);showShadowCard()" ${shadowIdx>=shadowSentences.length-1?'disabled':''}>Keyingi ▶</button>
      </div>
    </div>`;
  const modal=document.getElementById('shadowModal')||(()=>{const m=document.createElement('div');m.id='shadowModal';m.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(m);return m;})();
  modal.innerHTML=`<div style="max-width:420px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  setTimeout(()=>speakText(s.en,null),300);
}

function startSpeakWithTopic(topic){
  const btn=document.getElementById('speakBtn');
  const status=document.getElementById('speakStatus');
  const inp=document.getElementById('chatInput');
  if(btn&&btn.textContent.includes('Gapira')) toggleSpeaking();
  if(status)status.textContent='🗣️ Mavzu: "'+topic.slice(0,60)+'"';
  if(inp)inp.value='Speaking: '+topic;
}

function getSpeakHistory(){
  const h=localStorage.getItem(LS+'speakHistory')||localStorage.getItem('speakHistory');try{return JSON.parse(h||'[]')}catch{return[]}
}

function saveSpeakHistory(transcript,duration,words,id){
  const history=getSpeakHistory();localStorage.removeItem('speakHistory')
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
  localStorage.setItem(LS+'speakHistory',JSON.stringify(history));
  recordActivity('speaking');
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
  if(token)fetch('/api/speaking/score',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({historyId:sid,score:parseInt(score)})}).catch(()=>{window.toast('Ball saqlashda xatolik','error')});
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
        <div style="display:flex;gap:4px;flex-wrap:wrap">${[1,2,3,4,5,6,7,8,9,10].map(s=>`<button class="score-btn" data-score="${s}" onclick="document.querySelectorAll('.score-btn').forEach(b=>b.classList.toggle('selected',b.dataset.score==='${s}'));this.dataset.score='${s}'" style="width:36px;height:36px;border-radius:8px;border:1px solid var(--border2);background:var(--bg3);color:var(--text3);font-size:12px;font-weight:600;cursor:pointer;transition:all.15s">${s}</button>`).join('')}</div>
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
  if(token)fetch('/api/speaking/score',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({historyId:sid,score,checks:checks.join(',')})}).catch(()=>{window.toast('Baho saqlashda xatolik','error')});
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
  const sys=(currentLesson.aiPrompt||`You are an English teacher assistant helping a student learn "${currentLesson.title}".`)+`\n\nFormatting:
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
  let html=`<div class="section-label">🎯 ${l.quiz.length} ta savol test</div>`;
  l.quiz.forEach((q,qi)=>{
    html+=`<div class="quiz-question" id="qq-${qi}"><div class="qq-num">Savol ${qi+1}</div><div class="qq-text">${q.q}</div><div class="qq-options">${q.opts.map((o,oi)=>`<div class="qq-option" id="opt-${qi}-${oi}" onclick="selectQuiz(${qi},${oi})"><span class="qq-letter">${'ABCD'[oi]}</span>${o}</div>`).join('')}</div></div>`;
  });
  html+=`<button class="submit-quiz-btn" onclick="submitQuiz()">Testni tekshirish ✓</button><div class="quiz-score" id="quizScore"></div>`;
  panel.innerHTML=html;
}

function selectQuiz(qi,oi){if(quizSubmitted)return;quizAnswers[qi]=oi;document.querySelectorAll(`#qq-${qi} .qq-option`).forEach((o,i)=>{o.classList.toggle('selected',i===oi);});}

function submitQuiz(){
  if(quizSubmitted)return;
  const hasAnyAnswer = quizAnswers.some(a => a !== undefined);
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
const _syncInterval=setInterval(()=>{if(_dirty&&!_syncing)syncNow()},10000);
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
    const wasDone = isDone(id);
    _sD(id);markDirty();
    if (!wasDone) {
      xpAward('lessonDone', ALL_LESSONS.find(l=>l.id===id)?.title + ' — dars tugatildi');
      const sl = parseInt(localStorage.getItem('eng_startLesson'));
      if (sl && sl > 0 && id >= sl) {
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

let dashboardActive=false;

function showDashboard(){
  if(dashboardActive)return;
  dashboardActive=true;
  const lesson=document.getElementById('lesson'),home=document.getElementById('home');
  if(lesson)lesson.style.display='none';if(home)home.style.display='block';
  window.scrollTo(0,0);
  const dbBtn=document.getElementById('dashboardBtn');
  if(dbBtn)dbBtn.style.display='none';
  renderDashboard();
}

function goHome(){
  dashboardActive=false;
  const lesson=document.getElementById('lesson'),home=document.getElementById('home');
  if(lesson)lesson.style.display='none';if(home)home.style.display='block';
  window.scrollTo(0,0);updateProgress();
  const dbBtn=document.getElementById('dashboardBtn');
  if(dbBtn)dbBtn.style.display='inline-flex';
  renderHome();
}

function renderDashboard(){
  const container=document.getElementById('lesson-cards-container');
  if(!container)return;
  const done=getDone(),all=ALL_LESSONS;
  const week=getWeekActivity(),ts=getStats().activity?.[new Date().toISOString().split('T')[0]]||{lessonsDone:0,quizzesPassed:0,speakingCount:0};
  const streak=getStreak(),mStats=getMonthStats(),sh=getSpeakHistory();
  const pct=Math.round(done.length/all.length*100);
  const maxW=Math.max(...week.map(d=>d.count),1);
  const sorted=[...mStats].filter(m=>m.avg>0).sort((a,b)=>b.avg-a.avg);
  const strong=sorted[0]||null,weak=sorted.length>1?sorted[sorted.length-1]:null;
  const mCls=['','amber','coral','teal','purple'];
  const goalsHtml = (typeof renderGoalBadge === 'function') ? renderGoalBadge() : '';
  container.innerHTML='<div class="dashboard">'+
    '<div class="db-header"><div class="db-title">📊 Statistika</div><button class="back-btn" onclick="goHome()">← Darslar</button></div>'+
    (goalsHtml ? '<div style="padding:0 2rem;max-width:920px;margin:0 auto">' + goalsHtml + '</div>' : '')+
    '<div class="db-cards">'+
      '<div class="db-card db-card-gold"><div class="db-card-icon">📚</div><div class="db-card-num">'+done.length+'/'+all.length+'</div><div class="db-card-label">Dars tugatilgan</div><div class="db-card-bar"><div style="width:'+pct+'%"></div></div></div>'+
      '<div class="db-card db-card-orange"><div class="db-card-icon">🔥</div><div class="db-card-num">'+streak+'</div><div class="db-card-label">Kunlik streak</div></div>'+
      '<div class="db-card db-card-teal"><div class="db-card-icon">🎤</div><div class="db-card-num">'+sh.length+'</div><div class="db-card-label">Speaking mashq</div></div>'+
      '<div class="db-card db-card-purple"><div class="db-card-icon">📅</div><div class="db-card-num">'+(ts.lessonsDone+ts.quizzesPassed)+'</div><div class="db-card-label">Bugun</div></div>'+
      (srsDueCount()>0?'<div class="db-card db-card-coral" onclick="srsReviewNow()" style="cursor:pointer"><div class="db-card-icon">🧠</div><div class="db-card-num">'+srsDueCount()+'</div><div class="db-card-label">Takrorlash kerak</div></div>':'')+
    '</div>'+
    '<div id="dashSpeakProgress" style="padding:0 2rem;max-width:920px;margin:0 auto"></div>'+
    (srsDueCount()>0?'<div style="padding:0 2rem;max-width:920px;margin:0 auto 1rem"><button class="check-btn" style="width:100%" onclick="srsReviewNow()">🧠 '+srsDueCount()+' ta so\'zni takrorlash</button></div>':'')+
    '<div class="db-section"><div class="section-label">📈 Haftalik faollik</div><div class="db-chart">'+
      week.map(d=>'<div class="db-chart-col"><div class="db-chart-bar" style="height:'+Math.max(d.count/maxW*100,4)+'%"></div><div class="db-chart-label">'+d.label+'</div></div>').join('')+
    '</div></div>'+
    '<div class="db-grid-2">'+
      '<div class="db-section"><div class="section-label">🎯 Oy bo\'yicha natijalar</div>'+
        mStats.map(m=>'<div class="db-month-row"><span class="db-month-label" style="color:'+colorMap[mCls[m.n]]+'">'+m.n+'-oy</span><div class="db-month-bar-bg"><div class="db-month-bar" style="width:'+m.avg+'%;background:'+colorMap[mCls[m.n]]+'"></div></div><span class="db-month-val">'+m.avg+'%</span></div>').join('')+
      '</div>'+
      '<div>'+
        (strong?'<div class="db-section"><div class="section-label">✅ Kuchli tomon</div><div class="db-card db-card-green" style="margin:0"><div class="db-card-icon">💪</div><div class="db-card-num">'+strong.n+'-oy</div><div class="db-card-label">'+strong.avg+'% o\'rtacha</div></div></div>':'')+
        (weak?'<div class="db-section" style="margin-top:1rem"><div class="section-label">🔧 Ustida ishlash kerak</div><div class="db-card db-card-coral" style="margin:0"><div class="db-card-icon">📌</div><div class="db-card-num">'+weak.n+'-oy</div><div class="db-card-label">'+weak.avg+'% — ko\'proq mashq qiling</div></div></div>':'')+
        '<div class="db-section" style="margin-top:1rem"><div class="section-label">📋 Bugungi statistika</div>'+
          '<div class="db-today-list"><div class="db-today-item"><span>📚 Darslar</span><span>'+ts.lessonsDone+'</span></div><div class="db-today-item"><span>🎯 Testlar</span><span>'+ts.quizzesPassed+'</span></div><div class="db-today-item"><span>🎤 Speaking</span><span>'+ts.speakingCount+'</span></div></div>'+
        '</div>'+
      '</div>'+
    '</div>'+
    '<div class="db-section"><div class="section-label">📋 Darslar holati</div><div class="db-lesson-grid">'+
      all.map(l=>{
        const id=l.id,dd=isDone(id),clr=colorMap[l.color||'amber'];
        return '<div class="db-lesson-dot '+(dd?'done':'')+'" style="'+(dd?'border-color:'+clr+';background:'+clr+'22':'')+'" title="'+l.title+': '+(dd?'✅ Tugatilgan':'⏳ Tugatilmagan')+'">'+(dd?'✓':id)+'</div>';
      }).join('')+
    '</div></div>'+
  '</div>';
  const dp=document.getElementById('dashSpeakProgress');
  if(dp)dp.innerHTML=getSpeakProgressionBadge();
}

function getSpeakProgressionBadge(){
  const p=getSpeakProgression();
  const cols=['#94A3B8','#F0B429','#2DD4B0','#818CF8','#4ADE80'];
  const w=p.level/5*100;
  return `<div style="background:var(--bg2);border:1px solid var(--border2);border-radius:var(--radius-lg);padding:1rem 1.4rem;margin-bottom:1rem">
    <div style="display:flex;align-items:center;gap:12px">
      <span style="font-size:2rem">${p.title.split(' ')[0]}</span>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-bottom:4px">
          <span style="color:${cols[p.level-1]};font-weight:600">${p.title}</span>
          <span>${p.label}</span>
        </div>
        <div style="height:5px;background:rgba(255,255,255,.05);border-radius:3px;overflow:hidden">
          <div style="height:100%;width:${w}%;background:${cols[p.level-1]};border-radius:3px;transition:width.5s"></div>
        </div>
        <div style="font-size:10px;color:var(--text3);margin-top:3px">${p.desc} · Keyingi bosqich: ${p.next}</div>
      </div>
    </div>
  </div>`;
}

function prevLesson(){
  if(!currentLesson||currentLesson.id<=1)return;
  const prevId=currentLesson.id-1,prev=LESSONS.find(l=>l.id===prevId);
  if(prev){openLesson(prev.id);return;}
  const pm=ALL_LESSONS.find(l=>l.id===prevId)?.month;
  if(pm&&pm!==currentLesson.month)window.location.href=MONTH_PAGES[pm]+'#lesson-'+prevId;
}

function nextLesson(){
  if(!currentLesson||currentLesson.id>=16)return;
  const nextId=currentLesson.id+1;
  if(isLessonLocked(nextId)){window.toast('🔒 Avval '+currentLesson.id+'-darsni tugating','warning');return;}
  const next=LESSONS.find(l=>l.id===nextId);
  if(next){openLesson(next.id);return;}
  const nm=ALL_LESSONS.find(l=>l.id===nextId)?.month;
  if(nm&&nm!==currentLesson.month)window.location.href=MONTH_PAGES[nm]+'#lesson-'+nextId;
}

function updateNavBtns(){
  const p=document.getElementById('prevBtn'),n=document.getElementById('nextBtn');
  if(p)p.disabled=!currentLesson||currentLesson.id<=1;
  if(n)n.disabled=!currentLesson||currentLesson.id>=16||isLessonLocked(currentLesson.id+1);
}

function toggleDone(){
  if(!currentLesson)return;
  const id=currentLesson.id;
  if(isDone(id)){
    if(isLessonLocked(id+1)){
      const next=id+1;
      localStorage.setItem('eng_startLesson',String(next));
      af('/progress/update-start-lesson',{method:'PUT',body:JSON.stringify({startLesson:next})},{silent:true}).catch(()=>{});
      markDirty();updateNavBtns();window.toast('Dars tugatildi! 🎉','success');
    }else{
      const done=getDone(),idx=done.indexOf(id);
      if(idx>-1){done.splice(idx,1);localStorage.setItem(LS+'done',JSON.stringify(done));}
      markDirty();
      updateProgress();renderLessonHeader();updateNavBtns();
      const btn=document.querySelector('.mark-done-btn');
      if(btn){btn.classList.remove('done');btn.innerHTML='✓ Darsni tugatdim deb belgilash';window.toast('Belgi olib tashlandi','warning');}
    }
  }else{
    setDone(id);
    const btn=document.querySelector('.mark-done-btn');
    if(btn){btn.classList.add('done');btn.innerHTML='✓ Tugatildi — Qayta belgilash';window.toast('Dars tugatildi! 🎉','success');}
  }
}

/* === Sidebar === */
let sidebarOpen=false;

function renderSidebar(){
  if(document.getElementById('sidebarToggle'))return;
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
        ${location.pathname!=='/index.html'&&location.pathname!=='/'?`<a class="sidebar-item" href="index.html"><span class="sidebar-item-icon">🏠</span>Bosh sahifa</a>`:''}
        <button class="sidebar-item" onclick="toggleSidebar();showDashboard()"><span class="sidebar-item-icon">📊</span>Statistika</button>

        <button class="sidebar-item" id="darslarToggle" onclick="toggleDarslar()">
          <span class="sidebar-item-icon">📚</span>Darslar
          <span class="sidebar-item-arrow" id="darslarArrow">▶</span>
        </button>
        <div class="sidebar-sub" id="darslarSub">
          ${[{n:1,t:'1-oy: Poydevor',p:'month1.html'},{n:2,t:'2-oy: Qurilish',p:'month2.html'},{n:3,t:'3-oy: Tezlashtirish',p:'month3.html'},{n:4,t:'4-oy: Mastery',p:'month4.html'}].map(m=>{
            const unlocked=isMonthUnlocked(m.n);
            const lastId=[0,6,10,14,16][m.n-1];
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
  fetchProgress().then(()=>{if(typeof checkAchievements==='function')checkAchievements();renderHome()}).catch(()=>renderHome());
  const hash=window.location.hash;
  if(hash&&hash.startsWith('#lesson-')){
    const id=parseInt(hash.replace('#lesson-',''));
    if(!isNaN(id)&&LESSONS.find(l=>l.id===id)){
      if(!isLessonLocked(id))setTimeout(()=>openLesson(id),100);
      else window.toast('🔒 Avval '+(id-1)+'-darsni tugating','warning');
    }
  }
}

window.addEventListener('hashchange',()=>{
  const hash=window.location.hash;
  if(hash&&hash.startsWith('#lesson-')){
    const id=parseInt(hash.replace('#lesson-',''));
    if(!isNaN(id)&&LESSONS.find(l=>l.id===id))openLesson(id);
  }
});

function getVocabKey(lessonId){return'vocab_'+lessonId}
function getVocabState(lessonId,word){
  try{const d=JSON.parse(localStorage.getItem(getVocabKey(lessonId))||'{}');return d[word]||''}catch{return''}
}
function toggleVocabWord(lessonId,word){
  const key=getVocabKey(lessonId);
  try{
    const d=JSON.parse(localStorage.getItem(key)||'{}');
    const cur=d[word]||'';
    if(cur==='known'){d[word]='review';srsReview(lessonId,word,2)}
    else if(cur==='review'){delete d[word]}
    else{d[word]='known';srsReview(lessonId,word,4)}
    localStorage.setItem(key,JSON.stringify(d));
    renderTheory();
  }catch(e){console.error('toggleVocabWord error:',e)}
}
function showVocabCards(){
  const l=currentLesson;if(!l||!l.vocabulary||!l.vocabulary.length)return window.toast('Bu darsda so\'zlar yo\'q');
  const key=getVocabKey(l.id);
  let state={};try{state=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){console.error('showVocabCards state error:',e)}
  const vocab=l.vocabulary;
  let idx=0,flipped=false;
  function renderCard(){
    const v=vocab[idx];
    const total=vocab.length;
    const known=Object.values(state).filter(x=>x==='known').length;
    const html=`
      <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:85vh;overflow-y:auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
          <span style="font-size:14px;font-weight:600">📖 Flashcards</span>
          <button class="toolbar-btn" onclick="document.getElementById('vocabModal')?.remove()">✕</button>
        </div>
        <div style="text-align:center;margin-bottom:.8rem;font-size:11px;color:var(--text3)">${idx+1}/${total} · Bilaman: ${known}/${total}</div>
        <div class="vocab-card ${flipped?'flipped':''}" id="vocabCard" onclick="document.getElementById('vocabCard').classList.toggle('flipped')">
          <div class="vocab-card-inner">
            <div class="vocab-card-front"><div style="font-size:1.4rem;font-weight:700;margin-bottom:4px">${v.word}</div><div style="font-size:11px;color:var(--text3)">${v.pos}</div></div>
            <div class="vocab-card-back"><div style="font-size:13px;margin-bottom:6px">${v.def}</div><div style="font-size:12px;color:var(--teal);font-style:italic">"${v.ex}"</div></div>
          </div>
        </div>
        <div style="display:flex;gap:6px;margin-top:.5rem">
          <button class="check-btn" style="flex:1;font-size:12px;padding:10px;background:var(--green);border:none" onclick="window.__vocabAction(${idx},'known')">✅ Bilaman</button>
          <button class="check-btn" style="flex:1;font-size:12px;padding:10px;background:transparent;color:var(--coral);border:1px solid var(--coral)" onclick="window.__vocabAction(${idx},'review')">🔄 Yana o'rganaman</button>
        </div>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button class="toolbar-btn" style="flex:1" onclick="window.__vocabNav(-1)" ${idx===0?'disabled':''}>◀ Oldingi</button>
          <button class="toolbar-btn" style="flex:1" onclick="window.__vocabNav(1)" ${idx>=total-1?'disabled':''}>Keyingi ▶</button>
        </div>
        <div style="margin-top:.5rem;height:4px;background:rgba(255,255,255,.05);border-radius:2px;overflow:hidden"><div style="height:100%;width:${(known/total*100)}%;background:var(--green);border-radius:2px;transition:width.3s"></div></div>
        <button class="toolbar-btn" style="width:100%;margin-top:6px;color:var(--text3);font-size:11px" onclick="document.getElementById('vocabModal')?.remove();renderTheory()">Darsga qaytish</button>
      </div>`;
    let modal=document.getElementById('vocabModal');
    if(!modal){modal=document.createElement('div');modal.id='vocabModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal);}
    modal.innerHTML=`<div style="max-width:420px;width:100%">${html}</div>`;
    modal.onclick=e=>{if(e.target===modal)modal.remove()};
  }
  window.__vocabState=state;window.__vocabKey=key;window.__vocabVocab=vocab;
  window.__vocabIdx=0;window.__vocabFlipped=false;
  window.__vocabAction=function(i,action){
    const w=window.__vocabVocab[i].word;
    window.__vocabState[w]=action;
    localStorage.setItem(window.__vocabKey,JSON.stringify(window.__vocabState));
    window.__vocabIdx=Math.min(i+1,window.__vocabVocab.length-1);
    window.__vocabFlipped=false;
    idx=window.__vocabIdx;flipped=false;state=window.__vocabState;
    renderCard();
    if (action === 'known') { xpAward('flashcard', w + ' — o\'rganildi') }
    const lid=currentLesson?.id;
    if(lid&&w)srsReview(lid,w,action==='known'?4:2);
  };
  window.__vocabNav=function(dir){
    window.__vocabIdx=Math.max(0,Math.min(window.__vocabVocab.length-1,window.__vocabIdx+dir));
    window.__vocabFlipped=false;
    idx=window.__vocabIdx;flipped=false;
    renderCard();
  };
  renderCard();
}

// ── 1. SPACED REPETITION SYSTEM (SM-2) ──
const SRS_KEY='srs_data';
function srsLoad(){try{return JSON.parse(localStorage.getItem(SRS_KEY)||'{}')}catch{return{}}}
function srsSave(d){localStorage.setItem(SRS_KEY,JSON.stringify(d))}
function srsGet(lessonId,word){
  const d=srsLoad(),key=lessonId+'_'+word;
  if(!d[key])d[key]={lessonId,word,ef:2.5,interval:0,rep:0,nextDate:new Date().toISOString().split('T')[0],lastRating:null};
  return d[key];
}
function srsReview(lessonId,word,rating){
  const d=srsLoad(),key=lessonId+'_'+word,c=d[key]||srsGet(lessonId,word);
  if(rating>=3){
    if(c.rep===0)c.interval=1;else if(c.rep===1)c.interval=6;else c.interval=Math.round(c.interval*c.ef);
    c.rep++;
  }else{c.rep=0;c.interval=1}
  c.ef=c.ef+(0.1-(5-rating)*(0.08+(5-rating)*0.02));if(c.ef<1.3)c.ef=1.3;
  const n=new Date();n.setDate(n.getDate()+c.interval);
  c.nextDate=n.toISOString().split('T')[0];c.lastRating=rating;c.lastReview=new Date().toISOString();
  d[key]=c;srsSave(d);
}
function srsDueCount(){
  const t=new Date().toISOString().split('T')[0];
  return Object.values(srsLoad()).filter(c=>c.nextDate<=t).length;
}
function srsDueCards(){
  const t=new Date().toISOString().split('T')[0];
  return Object.values(srsLoad()).filter(c=>c.nextDate<=t);
}
function srsReviewNow(){
  const due=srsDueCards();
  if(!due.length){window.toast('Bugun barcha so\'zlar takrorlandi! 🎉','success');return}
  _srsIdx=0;_srsDue=due;srsShowCard();
}
let _srsIdx=0,_srsDue=[];
function srsShowCard(){
  const d=_srsDue;if(!d||_srsIdx>=d.length){window.toast('Takrorlash tugadi! 🎉','success');document.getElementById('srsModal')?.remove();celebrate();return}
  const c=d[_srsIdx];
  let def='',ex='',lt='';
  ALL_LESSONS.forEach(l=>{const ll=window.ALL_LESSONS_DATA?.find(x=>x.id===l.id);if(ll?.vocabulary)ll.vocabulary.forEach(v=>{if(v.word===c.word){def=v.def;ex=v.ex;lt=ll.title}})});
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:85vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:14px;font-weight:600">🧠 Spaced Repetition</span>
        <button class="toolbar-btn" onclick="document.getElementById('srsModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.5rem">${_srsIdx+1}/${d.length} · EF: ${c.ef.toFixed(2)} · Keyingi: ${c.interval>0?c.interval+' kun':'ertaga'}</div>
      <div style="background:var(--bg3);border-radius:12px;padding:1.5rem;text-align:center;margin-bottom:1rem">
        <div style="font-size:1.6rem;font-weight:700;color:var(--text);margin-bottom:6px">${c.word}</div>
        <div style="font-size:13px;color:var(--text2);margin-bottom:6px">${def}</div>
        ${ex?`<div style="font-size:12px;color:var(--teal);font-style:italic">"${ex}"</div>`:''}
        <div style="font-size:11px;color:var(--text3);margin-top:8px">${lt}</div>
      </div>
      <div style="margin-bottom:1rem">
        <div style="font-size:11px;font-weight:600;color:var(--text);margin-bottom:8px;text-align:center">Qanchalik eslaysiz?</div>
        <div style="display:flex;gap:3px;flex-wrap:wrap;justify-content:center">
          ${[[0,'Unutdim','var(--red)'],[1,'Zo\'rg\'a','var(--red)'],[2,'Qiyin','var(--amber)'],[3,'O\'rtacha','var(--amber)'],[4,'Yaxshi','var(--teal)'],[5,'A\'lo','var(--green)']].map(([v,l,clr])=>`<button style="flex:1;min-width:46px;padding:6px 4px;border-radius:8px;border:1px solid var(--border2);background:var(--bg3);color:${clr};font-size:9px;font-weight:600;cursor:pointer;transition:all.15s;text-align:center" onmouseover="this.style.background='${clr}22';this.style.borderColor='${clr}'" onmouseout="this.style.background='var(--bg3)';this.style.borderColor='var(--border2)'" onclick="_srsRate(${v},${d.length})"><div style="font-size:16px;font-weight:700">${v}</div><div>${l}</div></button>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:4px;margin-top:.5rem">
        <button class="toolbar-btn" style="flex:1;font-size:11px" onclick="document.getElementById('srsModal')?.remove()">✕ Yopish</button>
      </div>
    </div>`;
  let modal=document.getElementById('srsModal');
  if(!modal){modal=document.createElement('div');modal.id='srsModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:440px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
}
window._srsRate=function(rating,total){
  const c=_srsDue[_srsIdx];if(!c)return;
  srsReview(c.lessonId,c.word,rating);
  xpAward('srs', c.word + ' — SRS takrorlash', rating * 20);
  if(typeof updateGoal==='function'){const g=getTodayGoals?.()||{srs:0};updateGoal('srs',(g.srs||0)+1)}
  _srsIdx++;
  if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);if(typeof syncToServer==='function')syncToServer()}}
  if(_srsIdx>=_srsDue.length){window.toast('Takrorlash tugadi! 🎉','success');document.getElementById('srsModal')?.remove();celebrate();return}
  srsShowCard();
};

// ── 2. PRONUNCIATION MINIMAL PAIRS ──
function loadPronunciation(){
  const l=currentLesson;
  const pairs=PRON_PAIRS[l?.id]||[
    {a:'ship',b:'sheep',ipa_a:'/ʃɪp/',ipa_b:'/ʃiːp/',tip:'Kalta "ɪ" va uzun "iː" farqiga e\'tibor bering'},
    {a:'think',b:'sink',ipa_a:'/θɪŋk/',ipa_b:'/sɪŋk/',tip:'"th" tovushi — tilingizni tishlaringiz orasiga qo\'ying'},
    {a:'very',b:'berry',ipa_a:'/ˈveri/',ipa_b:'/ˈberi/',tip:'"v" — labni pastki tishga tegizing, "b" — lablarni birlashtiring'},
  ];
  const html=`
    <div style="background:var(--bg2);border:1px solid var(--border2);border-radius:var(--radius-lg);padding:1.2rem;margin-bottom:1rem" class="pron-section">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:13px;font-weight:600">🔊 Talaffuz mashqi</span>
        <button class="toolbar-btn" onclick="document.getElementById('pronModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.8rem">Minimal juftliklar — bir-biriga o\'xshash so\'zlarni farqlang. Yozib oling va qaysi so\'zni aytganingizni tekshiring.</div>
      ${pairs.map((p,i)=>`
        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:.8rem;margin-bottom:8px">
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:6px">
            <span style="font-size:12px;font-weight:600;color:var(--text)">${i+1}.</span>
            <div style="flex:1;display:flex;gap:8px;flex-wrap:wrap">
              <span style="font-size:14px;font-weight:600;color:var(--teal)" onclick="speakText('${p.a}',null)">${p.a} <span style="font-size:10px;color:var(--text3);font-weight:400;cursor:pointer">${p.ipa_a} 🔊</span></span>
              <span style="color:var(--text3)">↔</span>
              <span style="font-size:14px;font-weight:600;color:var(--coral)" onclick="speakText('${p.b}',null)">${p.b} <span style="font-size:10px;color:var(--text3);font-weight:400;cursor:pointer">${p.ipa_b} 🔊</span></span>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="toolbar-btn" style="font-size:10px" onclick="speakText('${p.a}... ${p.b}... ${p.a}... ${p.b}',null)">🔊 Tinglash</button>
            <button class="toolbar-btn" style="font-size:10px;background:rgba(74,222,128,.08);color:var(--green)" onclick="pronStartRecord(${i})" id="pronRecBtn${i}">🎤 Yozish</button>
            <span id="pronResult${i}" style="font-size:11px;color:var(--text3);align-self:center"></span>
          </div>
          <div style="font-size:10px;color:var(--text3);margin-top:4px;font-style:italic">${p.tip}</div>
        </div>`).join('')}
    </div>`;
  let modal=document.getElementById('pronModal');
  if(!modal){modal=document.createElement('div');modal.id='pronModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:500px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
}
function pronStartRecord(i){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){window.toast('SpeechRecognition qo\'llanmaydi','error');return}
  const btn=document.getElementById('pronRecBtn'+i);
  if(btn?.classList.contains('recording')){if(window._pronRec){window._pronRec.stop();window._pronRec=null}btn.classList.remove('recording');btn.textContent='🎤 Yozish';return}
  const rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.continuous=false;
  window._pronRec=rec;
  btn.textContent='⏹ To\'xtatish';btn.classList.add('recording');
  rec.pronAttempted = false;
  rec.onresult=e=>{
    const t=e.results[0][0].transcript.toLowerCase().trim();
    if (!rec.pronAttempted && t) {
      rec.pronAttempted = true;
      const pronActivityId = 'pron_' + i;
      if (currentLesson) xpEngine.awardOnce(currentLesson.id, pronActivityId, 'pronunciation', xpEngine.RULES.pronunciation.amount, 'Talaffuz urinish ' + (i + 1));
    }
    const pair=PRON_PAIRS?.[currentLesson?.id]?.[i]||{a:'ship',b:'sheep'};
    const res=document.getElementById('pronResult'+i);
    const st=window.esc(t);
    if(t===pair.a||t===pair.b){res.innerHTML=`✅ "${st}" — to\'g\'ri! <span style="color:var(--text3);font-size:10px">(eshitildi: ${st})</span>`;res.style.color='var(--green)';xpAward('pronCorrect','To\'g\'ri talaffuz: '+pair.a)}
    else if(t.includes(pair.a)||t.includes(pair.b)){res.innerHTML=`⚠️ "${st}" — yaqin, yana urinib ko\'ring`;res.style.color='var(--amber)'}
    else{res.innerHTML=`❌ Eshitildi: "${st||'...'}" qayta urinib ko\'ring`;res.style.color='var(--red)'}
    btn.classList.remove('recording');btn.textContent='🎤 Yozish';
  };
  rec.onerror=()=>{btn.classList.remove('recording');btn.textContent='🎤 Yozish';document.getElementById('pronResult'+i).textContent='⚠️ Xato, qayta urining'};
  rec.start();
}
const PRON_PAIRS={
  1:[{a:'work',b:'walk',ipa_a:'/wɜːk/',ipa_b:'/wɔːk/',tip:'"or" va "ar" farqini eshiting'},
     {a:'live',b:'leave',ipa_a:'/lɪv/',ipa_b:'/liːv/',tip:'"i" qisqa (live) va "ee" uzun (leave)'},
     {a:'think',b:'sink',ipa_a:'/θɪŋk/',ipa_b:'/sɪŋk/',tip:'"th" tilni tishlab aytiladi'}],
  2:[{a:'ship',b:'sheep',ipa_a:'/ʃɪp/',ipa_b:'/ʃiːp/',tip:'Kalta "ɪ" va uzun "iː"'},
     {a:'this',b:'these',ipa_a:'/ðɪs/',ipa_b:'/ðiːz/',tip:'"is" vs "eez" — oxirgi "z"ni uzunroq aytishni unutmang'},
     {a:'fill',b:'feel',ipa_a:'/fɪl/',ipa_b:'/fiːl/',tip:'"i" qisqa (fill) va "ee" uzun (feel)'}],
  3:[{a:'bit',b:'beat',ipa_a:'/bɪt/',ipa_b:'/biːt/',tip:'"ɪ" qisqa, "iː" uzun'},
     {a:'cot',b:'caught',ipa_a:'/kɒt/',ipa_b:'/kɔːt/',tip:'"o" qisqa va "au" ochiq'},
     {a:'bet',b:'bat',ipa_a:'/bet/',ipa_b:'/bæt/',tip:'"e" va "æ" — og\'iz kengroq ochiladi'}],
  4:[{a:'think',b:'thing',ipa_a:'/θɪŋk/',ipa_b:'/θɪŋ/',tip:'"k" tovushi farq qiladi'},
     {a:'sink',b:'sync',ipa_a:'/sɪŋk/',ipa_b:'/sɪŋk/',tip:'Faqat yozilishi farq — talaffuzi bir xil'},
     {a:'bad',b:'bed',ipa_a:'/bæd/',ipa_b:'/bed/',tip:'"a" ochiq, "e" yopiq'}],
  5:[{a:'will',b:'wheel',ipa_a:'/wɪl/',ipa_b:'/wiːl/',tip:'Qisqa "i" va uzun "ee"'},
     {a:'fill',b:'feel',ipa_a:'/fɪl/',ipa_b:'/fiːl/',tip:'"i" qisqa, "ee" uzun'},
     {a:'bottle',b:'battle',ipa_a:'/ˈbɒtl/',ipa_b:'/ˈbætl/',tip:'"ɒ" va "æ" — og\'iz kengligi farqi'}],
  6:[{a:'can',b:'can\'t',ipa_a:'/kæn/',ipa_b:'/kɑːnt/',tip:'"t" va unli cho\'ziqligi farq qiladi'},
     {a:'must',b:'mustn\'t',ipa_a:'/mʌst/',ipa_b:'/ˈmʌsnt/',tip:'"n\'t" aniq eshitilishi kerak'},
     {a:'could',b:'would',ipa_a:'/kʊd/',ipa_b:'/wʊd/',tip:'Faqat birinchi harf farq — "k" va "w"'}],
};

// ── 3. INTERACTIVE DIALOGUE SCENARIOS ──
const DIALOGUES=[
  {title:'☕ Kafeda buyurtma',level:'A2',lines:[
    {role:'You',en:'Good morning! I\'d like a coffee, please.',uz:'Xayrli tong! Bir kofe olsam, iltimos.'},
    {role:'Barista',en:'Sure! What kind of coffee would you like?',uz:'Albatta! Qanday kofe istaysiz?'},
    {role:'You',en:'A cappuccino, please. And a croissant.',uz:'Kapuchino, iltimos. Va bir kruassan.'},
    {role:'Barista',en:'That\'ll be $6.50. Anything else?',uz:'6 dollar 50 sent bo\'ladi. Yana nima?'},
    {role:'You',en:'No, that\'s all. Here you go.',uz:'Yo\'q, hammasi shu. Mana.'},
    {role:'Barista',en:'Thank you! Have a great day!',uz:'Rahmat! Yaxshi kun bo\'lsin!'},
  ]},
  {title:'🏨 Mehmonxonada ro\'yxatdan o\'tish',level:'A2',lines:[
    {role:'You',en:'Hi, I have a reservation under the name John.',uz:'Salom, men John nomiga bron qilgan edim.'},
    {role:'Receptionist',en:'Let me check... Yes, a single room for three nights.',uz:'Tekshirib ko\'ray... Ha, 3 kechalik bir kishilik xona.'},
    {role:'You',en:'What time is check-out?',uz:'Xonani qachon bo\'shatish kerak?'},
    {role:'Receptionist',en:'Check-out is at 11 AM. Breakfast is from 7 to 10.',uz:'Soat 11:00 gacha. Nonushta 7 dan 10 gacha.'},
    {role:'You',en:'Perfect. Is there Wi-Fi in the room?',uz:'Zo\'r. Xonada Wi-Fi bormi?'},
    {role:'Receptionist',en:'Yes, free Wi-Fi. Your room is 305. Enjoy your stay!',uz:'Ha, bepul Wi-Fi. Xonangiz 305. Yaxshi dam oling!'},
  ]},
  {title:'🏥 Shifokor qabulida',level:'B1',lines:[
    {role:'Doctor',en:'Hello, what seems to be the problem?',uz:'Salom, qanday muammo bor?'},
    {role:'You',en:'I\'ve had a headache and a sore throat for two days.',uz:'Ikki kundan beri boshim va tomog\'im og\'riyapti.'},
    {role:'Doctor',en:'Do you have a fever? Let me check your temperature.',uz:'Isitmangiz bormi? Haroratni o\'lchab ko\'ray.'},
    {role:'You',en:'I think so. I feel very weak.',uz:'Shekilli. Juda zaif his qilyapman.'},
    {role:'Doctor',en:'You have a mild flu. I\'ll prescribe some medicine. Rest for 3 days.',uz:'Yengil gripp. Dori yozib beraman. 3 kun dam oling.'},
    {role:'You',en:'Thank you, doctor. How many times a day should I take it?',uz:'Rahmat, doktor. Kuniga necha marta ichishim kerak?'},
  ]},
  {title:'💼 Ish intervyusi',level:'B1+',lines:[
    {role:'Interviewer',en:'Tell me about yourself and your experience.',uz:'O\'zingiz va tajribangiz haqida gapirib bering.'},
    {role:'You',en:'I graduated in marketing and have worked for 3 years in digital marketing.',uz:'Marketing yo\'nalishini tugatganman va 3 yil raqamli marketingda ishlaganman.'},
    {role:'Interviewer',en:'Why do you want to work for our company?',uz:'Nima uchun bizning kompaniyada ishlashni xohlaysiz?'},
    {role:'You',en:'I admire your innovative approach and I believe I can contribute to your team.',uz:'Sizning innovatsion yondashuvingizni qadrlayman va jamoangizga hissa qo\'sha olaman deb o\'ylayman.'},
    {role:'Interviewer',en:'What are your strengths?',uz:'Kuchli tomonlaringiz qanday?'},
    {role:'You',en:'I\'m a fast learner, very organized, and work well in a team.',uz:'Men tez o\'rganaman, juda tartibli va jamoada yaxshi ishlayman.'},
  ]},
  {title:'✈️ Aeroportda',level:'B2',lines:[
    {role:'You',en:'Excuse me, where is the check-in desk for flight BA249?',uz:'Kechirasiz, BA249 reysi uchun ro\'yxatdan o\'tish qayerda?'},
    {role:'Staff',en:'It\'s at counter 12, but you need to go through security first.',uz:'12-stolka, lekin avval xavfsizlikdan o\'tishingiz kerak.'},
    {role:'You',en:'My flight is delayed by two hours. Is there a lounge I can use?',uz:'Mening reysim 2 soatga kechikdi. Kutish zalidan foydalana olamanmi?'},
    {role:'Staff',en:'Yes, there\'s a VIP lounge near gate 15. Your ticket includes access.',uz:'Ha, 15-darvozada VIP kutish zali bor. Chiptangizga kiritilgan.'},
    {role:'You',en:'Great, thank you very much for your help!',uz:'Zo\'r, yordamingiz uchun katta rahmat!'},
  ]},
  {title:'🎓 Universitetda suhbat',level:'B2',lines:[
    {role:'Professor',en:'Why have you chosen this course?',uz:'Nima uchun bu kursni tanladingiz?'},
    {role:'You',en:'I\'m interested in artificial intelligence and its applications in healthcare.',uz:'Men sun\'iy intellekt va uning tibbiyotdagi qo\'llanilishiga qiziqaman.'},
    {role:'Professor',en:'That\'s a fascinating field. Have you worked on any related projects?',uz:'Bu qiziqarli soha. Shu bilan bog\'liq loyihalarda ishlaganmisiz?'},
    {role:'You',en:'Yes, I developed a small ML model for disease prediction as my final project.',uz:'Ha, yakuniy loyiha sifatida kasalliklarni bashorat qilish uchun ML model yaratganman.'},
    {role:'Professor',en:'Excellent! We would be happy to have you in our program.',uz:'Ajoyib! Sizni dasturimizda ko\'rishdan xursand bo\'lamiz.'},
  ]},
];
function loadDialogue(){
  const html=`
    <div style="background:var(--bg2);border:1px solid var(--border2);border-radius:var(--radius-lg);padding:1rem;max-height:85vh;overflow-y:auto" id="dialogueContainer">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;flex-wrap:wrap;gap:8px">
        <span style="font-size:13px;font-weight:600">💬 Interactive Dialogue</span>
        <button class="toolbar-btn" onclick="document.getElementById('dialogueModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.8rem">Ssenariyni tanlang, o\'z rolingizni gapiring va model javob bilan solishtiring.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:1rem">
        ${DIALOGUES.map((d,i)=>`<button class="toolbar-btn ${window._dialogueIdx===i?'active':''}" onclick="window._dialogueIdx=${i};_showDialogue()" style="font-size:11px">${d.title}</button>`).join('')}
      </div>
      <div id="dialogueContent"></div>
    </div>`;
  let modal=document.getElementById('dialogueModal');
  if(!modal){modal=document.createElement('div');modal.id='dialogueModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:560px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  if(window._dialogueIdx===undefined)window._dialogueIdx=0;
  _showDialogue();
}
function _showDialogue(){
  const d=DIALOGUES[window._dialogueIdx];if(!d)return;
  const content=document.getElementById('dialogueContent');if(!content)return;
  content.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem">
      <span style="font-size:11px;color:var(--text3)">${d.title} · ${d.level}</span>
      <div style="display:flex;gap:4px">
        <button class="toolbar-btn" style="font-size:10px" onclick="speakDialogue()">🔊 Tinglash</button>
        <button class="toolbar-btn" style="font-size:10px" onclick="recordDialogue()">🎤 Gapirish</button>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:.5rem">
      ${d.lines.map((l,i)=>`
        <div style="display:flex;flex-direction:column;padding:6px 10px;border-radius:8px;background:${l.role==='You'?'rgba(45,212,176,.04)':'var(--bg3)'};border:1px solid ${l.role==='You'?'rgba(45,212,176,.12)':'var(--border2)'};animation:_da ${i*0.1}s both">
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:2px">
            <span style="font-size:10px;font-weight:600;color:${l.role==='You'?'var(--teal)':'var(--gold)'};letter-spacing:.05em;text-transform:uppercase">${l.role}</span>
            <button class="toolbar-btn" style="font-size:9px;padding:2px 6px" onclick="speakText('${l.en.replace(/'/g,"\\'")}',null)">🔊</button>
            <button class="toolbar-btn" style="font-size:9px;padding:2px 6px;color:var(--teal)" onclick="copyMsg(this,'${l.en.replace(/'/g,"\\'")}')">📋</button>
          </div>
          <div style="font-size:13px;color:var(--text);line-height:1.4">${l.en}</div>
          <div style="font-size:11px;color:var(--text3)">${l.uz}</div>
        </div>`).join('')}
    </div>
    <div style="font-size:11px;color:var(--text3);padding:.5rem;background:var(--bg3);border-radius:8px;line-height:1.5;border-left:2px solid var(--gold)">
      💡 ${d.title} — o\'z rolingizni yod oling va ovoz chiqarib gapiring. Keyin model bilan solishtiring.
    </div>`;
}
function speakDialogue(){
  const d=DIALOGUES[window._dialogueIdx];if(!d)return;
  const full=d.lines.map(l=>l.en).join('. ');
  speakText(full,null);
  xpAward('dialogue', d.title + ' — dialogue tinglandi');
}
function recordDialogue(){
  const btn=document.getElementById('speakBtn');
  if(btn&&!btn.textContent.includes('To\'xtatish')){btn.click()}
  else if(!btn) toggleSpeaking();
}
// animation for dialogue
document.head.insertAdjacentHTML('beforeend','<style>@keyframes _da{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:translateX(0)}}</style>');

// ── 4. LISTENING COMPREHENSION ──
const LISTENINGS=[
  {title:'Morning Routine',level:'A2',text:'Every morning, Sarah wakes up at 6 AM. She brushes her teeth, takes a shower, and eats breakfast. She usually has toast with eggs and a glass of orange juice. Then she walks to work because her office is near her house. She starts work at 8 AM and checks her emails first. Sarah loves her morning routine because it is simple and calm.',questions:[
    {q:'What time does Sarah wake up?',opts:['5 AM','6 AM','7 AM','8 AM'],a:1},
    {q:'How does Sarah go to work?',opts:['By car','By bus','She walks','By train'],a:2},
    {q:'What does Sarah have for breakfast?',opts:['Toast with eggs','Cereal','Fruit','Pancakes'],a:0},
    {q:'What does Sarah do first at work?',opts:['Go to a meeting','Call clients','Check her emails','Make coffee'],a:2},
  ]},
  {title:'Weekend Plans',level:'A2',text:'Tom and his friends are planning their weekend. On Saturday, they want to go hiking in the mountains. The weather will be sunny but a bit cold. They will take sandwiches, water, and warm clothes. On Sunday, Tom will visit his grandmother. She lives in a small village near the lake. They will have lunch together and go fishing in the afternoon. Tom is very excited about the weekend because he loves nature.',questions:[
    {q:'What do Tom and his friends want to do on Saturday?',opts:['Go swimming','Go hiking','Stay home','Go shopping'],a:1},
    {q:'What will the weather be like?',opts:['Rainy','Snowy','Sunny but cold','Very hot'],a:2},
    {q:'Where does Tom\'s grandmother live?',opts:['In a big city','Near a lake','In another country','In the mountains'],a:1},
    {q:'What will Tom and his grandmother do after lunch?',opts:['Watch TV','Go fishing','Take a walk','Read books'],a:1},
  ]},
  {title:'A Day at the Office',level:'B1',text:'Mark works as a software developer in a large company. He has been working there for almost five years. Every morning, he attends a stand-up meeting with his team where they discuss what they did yesterday and what they will do today. After the meeting, he usually spends two hours writing code. He takes a short break at 11 AM to have coffee with his colleagues. In the afternoon, he often has meetings with clients or works on bug fixes. Mark enjoys his job because he can solve interesting problems and work with smart people.',questions:[
    {q:'How long has Mark worked at his company?',opts:['Two years','Three years','Almost five years','Seven years'],a:2},
    {q:'What happens during the stand-up meeting?',opts:['They play games','They discuss past and future work','They eat breakfast','They write code'],a:1},
    {q:'What does Mark do at 11 AM?',opts:['Go home','Have a coffee break','Check emails','Go to lunch'],a:1},
    {q:'Why does Mark enjoy his job?',opts:['He earns a lot','He solves problems with smart people','He works alone','He travels a lot'],a:1},
  ]},
  {title:'Travel Experience',level:'B1+',text:'Last summer, Emma traveled to Japan for the first time. She had always wanted to visit Tokyo and see the famous cherry blossoms. She stayed there for ten days and visited many places: the historic temples in Kyoto, the busy streets of Shibuya, and the peaceful gardens of Osaka. The food was amazing — she tried sushi, ramen, and traditional green tea. Although she didn\'t speak Japanese, she used a translation app to communicate with locals. Emma says it was the best trip of her life and she plans to go back next year.',questions:[
    {q:'When did Emma travel to Japan?',opts:['This spring','Last summer','Last winter','This fall'],a:1},
    {q:'How long did Emma stay in Japan?',opts:['One week','Ten days','Two weeks','A month'],a:1},
    {q:'How did Emma communicate with locals?',opts:['She spoke Japanese','She used a translation app','Her friend translated','She wrote notes'],a:1},
    {q:'What does Emma think about her trip?',opts:['It was okay','It was boring','It was the best trip','She didn\'t like it'],a:2},
  ]},
  {title:'Technology and Health',level:'B2',text:'Dr. Patel has been studying the effects of technology on sleep for over a decade. According to her research, people who use their phones for more than two hours before bedtime experience significantly worse sleep quality. This happens because the blue light from screens suppresses melatonin production, the hormone that regulates our sleep cycle. She recommends putting away all electronic devices at least one hour before going to bed. Instead, people should read a book, listen to calm music, or practice meditation. Her studies show that following these simple steps can improve sleep quality by up to forty percent.',questions:[
    {q:'What has Dr. Patel been studying?',opts:['Technology and productivity','Effects of technology on sleep','Social media trends','Phone addiction'],a:1},
    {q:'What does blue light do to the body?',opts:['Increases energy','Suppresses melatonin production','Improves vision','Helps concentration'],a:1},
    {q:'How long before bed should devices be put away?',opts:['30 minutes','1 hour','2 hours','3 hours'],a:1},
    {q:'How much can sleep quality improve?',opts:['Up to 20%','Up to 30%','Up to 40%','Up to 50%'],a:2},
  ]},
];
function loadListening(){
  const html=`
    <div style="background:var(--bg2);border:1px solid var(--border2);border-radius:var(--radius-lg);padding:1rem;max-height:85vh;overflow-y:auto" id="listeningContainer">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;flex-wrap:wrap;gap:8px">
        <span style="font-size:13px;font-weight:600">👂 Listening Comprehension</span>
        <button class="toolbar-btn" onclick="document.getElementById('listeningModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.8rem">Matnni tinglang va test savollariga javob bering.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:1rem">
        ${LISTENINGS.map((l,i)=>`<button class="toolbar-btn ${window._listenIdx===i?'active':''}" onclick="window._listenIdx=${i};window._listenAnswered=false;window._listenCorrect=0;window._listenDone=[];_showListening()" style="font-size:11px">${l.title} · ${l.level}</button>`).join('')}
      </div>
      <div id="listeningContent"><div style="text-align:center;padding:2rem;color:var(--text3);font-size:13px">👆 Matnni tanlang</div></div>
    </div>`;
  let modal=document.getElementById('listeningModal');
  if(!modal){modal=document.createElement('div');modal.id='listeningModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:580px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  if(window._listenIdx===undefined)window._listenIdx=0;
  window._listenAnswered=false;window._listenCorrect=0;window._listenDone=[];
  _showListening();
}
function _showListening(){
  const l=LISTENINGS[window._listenIdx];if(!l)return;
  const content=document.getElementById('listeningContent');if(!content)return;
  const listening=document.getElementById('listeningContainer');
  content.innerHTML=`
    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:1rem;margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:12px;font-weight:600;color:var(--text)">👂 ${l.title} <span style="font-size:10px;color:var(--text3);font-weight:400">· ${l.level}</span></span>
        <div style="display:flex;gap:4px">
          <button class="check-btn" style="font-size:11px;padding:6px 14px" onclick="speakText('${l.text.replace(/'/g,"\\'")}',null)">🔊 Tinglash</button>
          <button class="check-btn" style="font-size:11px;padding:6px 14px;background:transparent;border:1px solid var(--border2);color:var(--text3)" onclick="document.getElementById('listenText').classList.toggle('show')">📖 Matn</button>
        </div>
      </div>
      <div id="listenText" style="font-size:13px;color:var(--text2);line-height:1.6;display:none;background:var(--bg2);padding:.8rem;border-radius:8px;margin-bottom:.8rem">${l.text}</div>
      <div style="font-size:11px;color:var(--teal);text-align:center">🔊 Tinglang va savollarga javob bering</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${l.questions.map((q,qi)=>{
        const ans=window._listenDone?.[qi];
        return `<div style="background:var(--bg3);border:1px solid ${ans!==undefined?(ans===q.a?'rgba(74,222,128,.2)':'rgba(248,113,113,.2)'):'var(--border2)'};border-radius:10px;padding:.8rem;animation:_da ${qi*0.08}s both">
          <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:6px">${qi+1}. ${q.q}</div>
          <div style="display:flex;flex-direction:column;gap:4px">${q.opts.map((o,oi)=>`<label style="display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:6px;border:1px solid var(--border2);cursor:pointer;font-size:12px;color:var(--text2);transition:all.15s;${ans!==undefined?(oi===q.a?'background:rgba(74,222,128,.08);border-color:rgba(74,222,128,.2);color:var(--green)':oi===ans?'background:rgba(248,113,113,.08);border-color:rgba(248,113,113,.2);color:var(--red)':''):''}" ${ans===undefined?`onclick="window._listenSelect(${qi},${oi})"`:''}>
            <input type="radio" name="lq${qi}" ${ans===oi?'checked':''} style="accent-color:var(--gold)" ${ans!==undefined?'disabled':''}>
            ${o}
          </label>`).join('')}</div>
        </div>`;
      }).join('')}
    </div>
    ${!window._listenDone||window._listenDone.length<l.questions.length?`<button class="check-btn" style="width:100%;margin-top:1rem" onclick="_listenSubmit()">✓ Tekshirish</button>`:
    `<div style="text-align:center;padding:1rem;margin-top:.8rem;background:rgba(74,222,128,.06);border:1px solid rgba(74,222,128,.15);border-radius:10px">
      <span style="font-size:14px;font-weight:700;color:var(--green)">${window._listenCorrect}/${l.questions.length} to'g'ri</span>
      <span style="font-size:11px;color:var(--text3);display:block;margin-top:4px">${Math.round(window._listenCorrect/l.questions.length*100)}%</span>
    </div>`}
    <div style="font-size:11px;color:var(--text3);margin-top:1rem;padding:.5rem;background:var(--bg3);border-radius:8px;text-align:center">
      💡 Avval tinglang, so'ng savollarga javob bering. Qayta tinglash uchun 🔊 tugmasini bosing.
    </div>`;
  if(!window._listenDone)window._listenDone=[];
}
window._listenSelect=function(qi,oi){
  if(window._listenDone[qi]!==undefined)return;
  window._listenDone[qi]=oi;
  _showListening();
};
window._listenSubmit=function(){
  const l=LISTENINGS[window._listenIdx];if(!l)return;
  let correct=0;
  l.questions.forEach((q,qi)=>{if(window._listenDone[qi]===q.a)correct++});
  window._listenCorrect=correct;
  window._listenDone=l.questions.map((q,qi)=>window._listenDone[qi]!==undefined?window._listenDone[qi]:-1);
  _showListening();
  const pct=Math.round(correct/l.questions.length*100);
  xpAward('listening', l.title + ' — listening test', pct);
  if(pct>=80)xpAward('listeningHigh', l.title + ' — yuqori natija '+pct+'%');
  if(pct>=80)window.toast(`🎉 Ajoyib! ${correct}/${l.questions.length} to'g'ri`,'success');
  else if(pct>=60)window.toast(`👍 Yaxshi! ${correct}/${l.questions.length} to'g'ri`,'info');
  else window.toast(`📖 Yana tinglab ko'ring. ${correct}/${l.questions.length} to'g'ri`,'warning');
};

// ── 5. SPEAKING PROGRESSION CURRICULUM ──
// ── SMART QUIZ REVIEW (SM-2 for errors) ──
const QZ_KEY='quizSRS';
function qzLoad(){try{return JSON.parse(localStorage.getItem(QZ_KEY)||'{}')}catch{return{}}}
function qzSave(d){localStorage.setItem(QZ_KEY,JSON.stringify(d))}
function qzTrack(lessonId,qi,correct){
  const d=qzLoad(),key=lessonId+'_q'+qi;
  if(!d[key])d[key]={lessonId,qi,ef:2.5,interval:0,rep:0,nextDate:new Date().toISOString().split('T')[0],wrongCount:0};
  const c=d[key];
  if(correct){c.rep++;c.interval=Math.max(1,Math.round(c.interval*1.5))}else{c.wrongCount++;c.rep=0;c.interval=1;c.ef=Math.max(1.3,c.ef-0.2)}
  const n=new Date();n.setDate(n.getDate()+c.interval);c.nextDate=n.toISOString().split('T')[0];
  d[key]=c;qzSave(d);
}
function qzGetDue(){
  const t=new Date().toISOString().split('T')[0];
  return Object.values(qzLoad()).filter(c=>c.nextDate<=t);
}
function qzShowReview(){
  const due=qzGetDue();
  if(!due.length){window.toast('Xato qilingan savollar yo\'q! 🎉','success');return}
  let idx=0;
  function show(){
    const c=due[idx];if(!c){document.getElementById('qzModal')?.remove();window.toast('Barcha xatolar ko\'rib chiqildi! 🎉','success');return}
    const l=ALL_LESSONS.find(x=>x.id===c.lessonId);
    // find the quiz question
    let qtext='',qopts=[],qcorrect=-1;
    const ll=window.ALL_LESSONS_DATA?.find(x=>x.id===c.lessonId);
    if(ll?.quiz&&ll.quiz[c.qi]){const q=ll.quiz[c.qi];qtext=q.q;qopts=q.opts;qcorrect=q.a}
    const html=`
      <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:80vh;overflow-y:auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem">
          <span style="font-size:13px;font-weight:600">🎯 Xatolar tahlili</span>
          <button class="toolbar-btn" onclick="document.getElementById('qzModal')?.remove()">✕</button>
        </div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:.5rem">${idx+1}/${due.length} · ${c.wrongCount} marta xato · ${l?l.title:''}</div>
        <div style="background:var(--bg3);border-radius:10px;padding:1rem;margin-bottom:.5rem">
          <div style="font-size:13px;font-weight:600;color:var(--text);margin-bottom:8px">${qtext||'Savol topilmadi'}</div>
          ${qopts.length?`<div style="display:flex;flex-direction:column;gap:4px">${qopts.map((o,i)=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:6px;border:1px solid var(--border2);font-size:12px;color:var(--text2);${i===qcorrect?'background:rgba(74,222,128,.08);border-color:rgba(74,222,128,.2);color:var(--green)':''}"><span style="font-family:var(--font-mono);font-weight:600">${'ABCD'[i]}.</span>${o}${i===qcorrect?' ✅':''}</span></div>`).join('')}</div>`:'<div style="color:var(--text3);font-size:12px">Savol ma\'lumotlari topilmadi</div>'}
        </div>
        <div style="display:flex;gap:4px;justify-content:center;margin-bottom:.5rem">
          <button class="check-btn" style="flex:1;font-size:12px;padding:8px" onclick="idx++;show()">✅ Esimda</button>
          <button class="check-btn" style="flex:1;font-size:12px;padding:8px;background:transparent;border:1px solid rgba(248,113,113,.3);color:var(--red)" onclick="c.wrongCount++;c.ef=Math.max(1.3,c.ef-0.2);const n=new Date();n.setDate(n.getDate()+1);c.nextDate=n.toISOString().split('T')[0];const d=qzLoad();d[c.lessonId+'_q'+c.qi]=c;qzSave(d);idx++;show()">🔄 Yana o'rganaman</button>
        </div>
        <div style="font-size:10px;color:var(--text3);text-align:center">${c.wrongCount} marta xato qilingan · EF: ${c.ef.toFixed(2)}</div>
      </div>`;
    let modal=document.getElementById('qzModal');
    if(!modal){modal=document.createElement('div');modal.id='qzModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
    modal.innerHTML=`<div style="max-width:480px;width:100%">${html}</div>`;
    modal.onclick=e=>{if(e.target===modal)modal.remove()};
  }
  show();
}

function qzGetWrongCount(){
  return Object.values(qzLoad()).filter(c=>c.wrongCount>0).length;
}

function getSpeakProgression(){
  const s=getSpeakHistory();
  const total=s.filter(h=>h.status==='done').length;
  const totalTime=s.reduce((a,h)=>a+(h.duration||0),0);
  const totalWords=s.reduce((a,h)=>a+(h.words||0),0);
  if(total===0)return{level:1,title:'🔤 Beginner',label:'Single words',desc:'Ayrim so\'zlar bilan boshlang',next:'2+ gap gapirish',min:0};
  if(total<5||totalWords<50)return{level:2,title:'🔤 Sentence',label:'Simple sentences',desc:'2-3 gap gapira olasiz',next:'50+ so\'z monolog',min:0};
  if(total<15||totalWords<200)return{level:3,title:'📝 Paragraph',label:'Connected speech',desc:'Kichik paragraf gapira olasiz',next:'1+ daqiqa monolog',min:0};
  if(total<30||totalWords<500)return{level:4,title:'🎤 Monologue',label:'Extended speech',desc:'1-2 daqiqa monolog gapira olasiz',next:'Dialog va murakkab mavzular',min:0};
  return{level:5,title:'💬 Dialogue Master',label:'Fluent speech',desc:'B2 darajasida gapira olasiz!',next:'— Siz yetdingiz!',min:0};
}
function renderSpeakProgress(){
  const p=getSpeakProgression();
  const els=[document.getElementById('speakProgressBadge'),document.getElementById('objSpeakProgress')].filter(Boolean);
  if(!els.length)return;
  const cols=['#94A3B8','#F0B429','#2DD4B0','#818CF8','#4ADE80'];
  const w=p.level/5*100;
  const html=`
    <div style="display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--bg3);border:1px solid var(--border2);border-radius:10px;font-size:12px">
      <span style="font-size:1.2rem">${p.title.split(' ')[0]}</span>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text3);margin-bottom:3px">
          <span style="color:${cols[p.level-1]};font-weight:600">${p.title}</span>
          <span>${p.label}</span>
        </div>
        <div style="height:4px;background:rgba(255,255,255,.05);border-radius:2px;overflow:hidden">
          <div style="height:100%;width:${w}%;background:${cols[p.level-1]};border-radius:2px;transition:width.5s"></div>
        </div>
        <div style="font-size:9px;color:var(--text3);margin-top:2px">${p.desc} · Keyingi: ${p.next}</div>
      </div>
    </div>`;
  els.forEach(el=>el.innerHTML=html);
}
