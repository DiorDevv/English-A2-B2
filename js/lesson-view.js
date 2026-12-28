// Lesson view rendering module
(function(){
const colorMap={amber:'var(--amber)',coral:'var(--coral)',teal:'var(--teal)',purple:'var(--purple)',violet:'var(--purple)'};
const tabLabels={
  theory:'📖 Nazariya',examples:'💡 Misollar',exercises:'✏️ Mashqlar',
  ai:'🤖 AI O\'qituvchi',quiz:'🎯 Test'
};
let _tabCache={},_tabLesson=null; // panellar umumiy DOM: kesh faqat joriy darsga tegishli

window.colorMap=colorMap;
window.tabLabels=tabLabels;

window.renderLessonHeader=function(){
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
      <span class="lh-meta-item">🎯 ${(l.objectives||[]).length} ta maqsad</span>
    </div>`;
  if(lp) lp.style.width=(getDone().length/ALL_LESSONS.length*100)+'%';
};

window.renderObjectives=function(){
  const l=currentLesson,el=document.getElementById('lessonObjectives');
  if(el) el.innerHTML=`
    <div class="obj-title">🎯 Ushbu darsda o'rganasiz</div>
    <div class="obj-list">${(l.objectives||[]).map(o=>`<div class="obj-item"><div class="obj-dot"></div>${o}</div>`).join('')}</div>
    <div class="lp-steps"><span class="lp-step done" onclick="switchTab('theory',document.querySelectorAll('.tab')[0])">📖 Nazariya</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('examples',document.querySelectorAll('.tab')[1])">💡 Misollar</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('exercises',document.querySelectorAll('.tab')[2])">✏️ Mashq</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('ai',document.querySelectorAll('.tab')[3])">🎤 Speaking</span><span class="lp-step-arrow">→</span><span class="lp-step" onclick="switchTab('quiz',document.querySelectorAll('.tab')[4])">🎯 Test</span></div>
    <div id="objSpeakProgress" style="margin-top:.6rem"></div>`;
};

window.switchTab=function(tab,btn){
  const lid=currentLesson?.id||0;
  if(_tabLesson!==lid){_tabCache={};_tabLesson=lid}
  const cache=_tabCache;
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
      appendPanelNav(tab);
    });
  });
};

/* ── Step-by-step navigation between lesson sections ── */
const TAB_ORDER=['theory','examples','exercises','ai','quiz'];
function visibleTabs(){
  const noAi=document.documentElement.classList.contains('no-ai');
  return TAB_ORDER.filter(t=>!(t==='ai'&&noAi));
}
function tabButton(tab){return document.querySelector(`#lessonTabs .tab[onclick*="'${tab}'"]`)}
window.goToSection=function(tab){
  switchTab(tab,tabButton(tab));
  const tabs=document.getElementById('lessonTabs');
  if(tabs){
    const top=tabs.getBoundingClientRect().top+window.scrollY-72;
    window.scrollTo({top:Math.max(0,top),behavior:'smooth'});
  }
};
function appendPanelNav(tab){
  const panel=document.getElementById('panel-'+tab);
  if(!panel||panel.querySelector('.panel-nav'))return;
  const order=visibleTabs(),i=order.indexOf(tab);
  if(i<0)return;
  const prev=order[i-1],next=order[i+1];
  if(!prev&&!next)return;
  const nav=document.createElement('div');
  nav.className='panel-nav';
  nav.innerHTML=
    (prev?`<button type="button" class="pn-btn pn-prev" onclick="goToSection('${prev}')">← ${tabLabels[prev]}</button>`:'<span></span>')+
    `<span class="pn-step">${i+1} / ${order.length}</span>`+
    (next?`<button type="button" class="pn-btn pn-next" onclick="goToSection('${next}')">${tabLabels[next]} →</button>`:'<span></span>');
  panel.appendChild(nav);
}

function renderTheory(){
  const l=currentLesson,panel=document.getElementById('panel-theory');
  if(!panel) return;
  if (typeof xpEngine !== 'undefined' && l) {
    xpEngine.observeTheoryScroll(l.id);
  }
  panel.innerHTML=`
    ${l.theory||'<div class="coming-soon">📖 Nazariya tayyorlanmoqda</div>'}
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
    <button class="vocab-btn" style="background:transparent;color:var(--teal);border:1px solid rgba(45,212,176,.3);margin-bottom:.6rem;width:100%" onclick="showVocabCards()">📖 Flashcards bilan o\'rganish</button>
    <button class="srs-btn" style="background:transparent;color:var(--purple);border:1px solid rgba(155,143,232,.3);margin-bottom:.6rem;width:100%" onclick="srsReviewNow()">🧠 Spaced Repetition (${srsDueCount()} ta takrorlash)</button>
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

window.sendWritingPrompt=function(p){
  switchTab('ai',document.querySelectorAll('.tab')[3]);
  const inp=document.getElementById('chatInput');
  if(inp){inp.value='✍️ Writing: '+p+'. Ingliz tilida yozib bering va men tekshirib, tuzataman.';sendMessage();}
};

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
          ${e.note?`<div class="ex-note"><span>💡</span>${e.note}</div>`:''}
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

function normalizeAnswer(s){
  return s.trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!?,;]+$/,'');
}

window.checkExercise=function(ei){
  const l=currentLesson,ex=l.exercises[ei];
  let correct=0;
  ex.questions.forEach((q,qi)=>{
    const input=document.getElementById(`ex-${ei}-${qi}`);
    if(!input) return;
    const val=normalizeAnswer(input.value);
    const accepted=q.a.split('/').map(s=>normalizeAnswer(s));
    const isCorrect=accepted.some(a=>val===a);
    input.classList.remove('correct','wrong');
    void input.offsetWidth; // restart the feedback animation on re-check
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
};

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

window.selectQuiz=function(qi,oi){if(quizSubmitted)return;quizAnswers[qi]=oi;document.querySelectorAll(`#qq-${qi} .qq-option`).forEach((o,i)=>{o.classList.toggle('selected',i===oi);});};

window.submitQuiz=function(){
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
   sc.innerHTML=`<div class="qs-num" style="color:${clr}">${correct}/${l.quiz.length}</div><div class="qs-label" style="color:${clr}">${pct}% to'g'ri</div><div class="qs-msg">${msg}</div>${pct<80?`<button class="submit-quiz-btn" onclick="qzShowReview()" style="background:transparent;border:1px solid var(--border2);color:var(--text2);margin-right:6px">🎯 Xatolarni tahlil qilish (${wrongCount})</button>`:''}${pct>=80?`<button class="submit-quiz-btn" onclick="if(setDone(${l.id})!==false){celebrate();window.toast('Ajoyib! Dars tugatildi 🎉','success')}" style="background:linear-gradient(135deg,var(--green),var(--teal))">✓ Darsni tugating 🎉</button>`:''}`;
  if(pct>=80){sc.classList.add('good');}
  else if(pct>=60) sc.classList.add('ok');
  else sc.classList.add('low');
  recordActivity('quiz');
  recordScore(l.id,pct);
  const qXp = xpAward('quiz', l.title + ' — test', pct);
  if (pct >= 100) xpAward('quizPerfect', l.title + ' — mukammal test');
  if (pct >= 80 && !isDone(l.id)) { setDone(l.id); celebrate(); window.toast('Ajoyib! Dars tugatildi 🎉','success') }
  if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}
};

window.renderTheory=renderTheory;
window.renderExamples=renderExamples;
window.renderExercises=renderExercises;
window.renderQuiz=renderQuiz;
window.escapeRegExp=escapeRegExp;
window.highlightGrammar=highlightGrammar;
})();
