// ── VOCABULARY FLASHCARDS ──
function getVocabKey(lessonId){return LS+'vocab_'+lessonId}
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
    LessonPlayer.refresh(true);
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
          <h2>Flashcards</h2>
          <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('vocabModal')?.remove()">${icon('x')}</button>
        </div>
        <div style="text-align:center;margin-bottom:.8rem;font-size:var(--fs-xs);color:var(--text3)">${idx+1}/${total} · Bilaman: ${known}/${total}</div>
        <div class="vocab-card ${flipped?'flipped':''}" id="vocabCard" onclick="document.getElementById('vocabCard').classList.toggle('flipped')">
          <div class="vocab-card-inner">
            <div class="vocab-card-front"><div style="font-size:var(--fs-xl);font-weight:700;margin-bottom:4px">${v.word}</div><div style="font-size:var(--fs-xs);color:var(--text3)">${v.pos}</div></div>
            <div class="vocab-card-back"><div style="font-size:var(--fs-s);margin-bottom:6px">${v.def}</div><div style="font-size:var(--fs-s);color:var(--teal);font-style:italic">"${v.ex}"</div></div>
          </div>
        </div>
        <div style="display:flex;gap:6px;margin-top:.5rem">
          <button class="check-btn" style="flex:1;font-size:var(--fs-s);padding:10px;" onclick="window.__vocabAction(${idx},'known')">✅ Bilaman</button>
          <button class="check-btn" style="flex:1;font-size:var(--fs-s);padding:10px;background:transparent;color:var(--coral);border:1px solid var(--coral)" onclick="window.__vocabAction(${idx},'review')">🔄 Yana o'rganaman</button>
        </div>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button class="toolbar-btn" style="flex:1" onclick="window.__vocabNav(-1)" ${idx===0?'disabled':''}>◀ Oldingi</button>
          <button class="toolbar-btn" style="flex:1" onclick="window.__vocabNav(1)" ${idx>=total-1?'disabled':''}>Keyingi ▶</button>
        </div>
        <div style="margin-top:.5rem;height:4px;background:var(--c-line);border-radius:2px;overflow:hidden"><div style="height:100%;width:${(known/total*100)}%;background:var(--green);border-radius:2px;transition:width .3s"></div></div>
        <button class="toolbar-btn" style="width:100%;margin-top:6px;color:var(--text3);font-size:var(--fs-xs)" onclick="document.getElementById('vocabModal')?.remove();LessonPlayer.refresh(true)">Darsga qaytish</button>
      </div>`;
    let modal=document.getElementById('vocabModal');
    if(!modal){modal=document.createElement('div');modal.id='vocabModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal);}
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

// ── SPACED REPETITION SYSTEM (SM-2) ──
const SRS_KEY=LS+'srs_data';
function srsLoad(){return gll(SRS_KEY)||{}}
function srsSave(d){sll(SRS_KEY,d)}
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
  (window.ALL_LESSONS_DATA||[]).forEach(l=>{if(l.vocabulary)l.vocabulary.forEach(v=>{if(v.word===c.word){def=v.def;ex=v.ex;lt=l.title}})});
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:85vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h2>Spaced Repetition</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('srsModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.5rem">${_srsIdx+1}/${d.length} · EF: ${c.ef.toFixed(2)} · Keyingi: ${c.interval>0?c.interval+' kun':'ertaga'}</div>
      <div style="background:var(--bg3);border-radius:12px;padding:1.5rem;text-align:center;margin-bottom:1rem">
        <div style="font-size:34px;font-weight:700;color:var(--text);margin-bottom:6px">${c.word}</div>
        <div style="font-size:var(--fs-s);color:var(--text2);margin-bottom:6px">${def}</div>
        ${ex?`<div style="font-size:var(--fs-s);color:var(--teal);font-style:italic">"${ex}"</div>`:''}
        <div style="font-size:var(--fs-xs);color:var(--text3);margin-top:8px">${lt}</div>
      </div>
      <div style="margin-bottom:1rem">
        <div style="font-size:var(--fs-xs);font-weight:600;color:var(--text);margin-bottom:8px;text-align:center">Qanchalik eslaysiz?</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${[[0,'Unutdim','var(--red)'],[1,'Zo\'rg\'a','var(--red)'],[2,'Qiyin','var(--amber)'],[3,'O\'rtacha','var(--amber)'],[4,'Yaxshi','var(--teal)'],[5,'A\'lo','var(--green)']].map(([v,l,clr])=>`<button style="flex:1 0 30%;min-height:52px;padding:6px 4px;border-radius:8px;border:1px solid var(--c-line-strong);background:var(--bg3);color:${clr};font-size:var(--fs-xs);font-weight:600;cursor:pointer;text-align:center" onclick="_srsRate(${v},${d.length})"><div style="font-size:var(--fs-m);font-weight:700">${v}</div><div>${l}</div></button>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:4px;margin-top:.5rem">
        <button class="toolbar-btn" style="flex:1;font-size:var(--fs-xs)" onclick="document.getElementById('srsModal')?.remove()">Yopish</button>
      </div>
    </div>`;
  let modal=document.getElementById('srsModal');
  if(!modal){modal=document.createElement('div');modal.id='srsModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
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

// ── SPEAKING PROGRESSION CURRICULUM ──
function getSpeakProgressionBadge(){
  const p=getSpeakProgression();
  const cols=['var(--c-text-2)','var(--c-warn)','var(--c-ok)','var(--c-accent-text)','var(--c-ok)'];
  const w=p.level/5*100;
  return `<div style="background:var(--bg2);border-radius:var(--radius-lg);padding:1rem 1.4rem;margin-bottom:1rem">
    <div style="display:flex;align-items:center;gap:12px">
      <span style="font-size:34px">${p.title.split(' ')[0]}</span>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;font-size:var(--fs-xs);color:var(--text3);margin-bottom:4px">
          <span style="color:${cols[p.level-1]};font-weight:600">${p.title}</span>
          <span>${p.label}</span>
        </div>
        <div style="height:5px;background:var(--c-line);border-radius:3px;overflow:hidden">
          <div style="height:100%;width:${w}%;background:${cols[p.level-1]};border-radius:3px;transition:width .5s"></div>
        </div>
        <div style="font-size:var(--fs-xs);color:var(--text3);margin-top:3px">${p.desc} · Keyingi bosqich: ${p.next}</div>
      </div>
    </div>
  </div>`;
}

// ── SMART QUIZ REVIEW (SM-2 for errors) ──
const QZ_KEY=LS+'quizSRS';
function qzLoad(){return gll(QZ_KEY)||{}}
function qzSave(d){sll(QZ_KEY,d)}
function qzTrack(lessonId,qi,correct){
  const d=qzLoad(),key=lessonId+'_q'+qi;
  if(!d[key])d[key]={lessonId,qi,ef:2.5,interval:0,rep:0,nextDate:new Date().toISOString().split('T')[0],wrongCount:0};
  const c=d[key];
  if(correct){c.rep++;c.interval=Math.max(1,Math.round(c.interval*1.5));const n=new Date();n.setDate(n.getDate()+c.interval);c.nextDate=n.toISOString().split('T')[0]}else{c.wrongCount++;c.rep=0;c.interval=1;c.ef=Math.max(1.3,c.ef-0.2);c.nextDate=new Date().toISOString().split('T')[0]}
  d[key]=c;qzSave(d);
}
function qzGetDue(){
  const t=new Date().toISOString().split('T')[0];
  return Object.values(qzLoad()).filter(c=>c.nextDate<=t);
}
function qzGetWrongCount(){
  return Object.values(qzLoad()).filter(c=>c.wrongCount>0).length;
}

let _rCards=[],_rIdx=0;
function _rNext(){_rIdx++;_rShow()}
window._rEsimda=function(){
  const c=_rCards[_rIdx];if(!c)return;
  c.rep++;c.interval=Math.max(1,Math.round(c.interval*1.5));const n=new Date();n.setDate(n.getDate()+c.interval);c.nextDate=n.toISOString().split('T')[0];
  const d=qzLoad();d[c.lessonId+'_q'+c.qi]=c;qzSave(d);_rNext();
};
window._rYana=function(){
  const c=_rCards[_rIdx];if(!c)return;
  c.wrongCount++;c.ef=Math.max(1.3,c.ef-0.2);const n=new Date();n.setDate(n.getDate()+1);c.nextDate=n.toISOString().split('T')[0];
  const d=qzLoad();d[c.lessonId+'_q'+c.qi]=c;qzSave(d);_rNext();
};
function qzShowReview(){
  let due=qzGetDue();
  if(!due.length)due=Object.values(qzLoad()).filter(c=>c.wrongCount>0);
  if(!due.length){window.toast('Xato qilingan savollar yo\'q! 🎉','success');return}
  _rCards=due;_rIdx=0;_rShow();
}
function _rShow(){
  const c=_rCards[_rIdx];
  if(!c){document.getElementById('qzModal')?.remove();window.toast('Barcha xatolar ko\'rib chiqildi! 🎉','success');return}
  const l=ALL_LESSONS.find(x=>x.id===c.lessonId);
  let qtext='',qopts=[],qcorrect=-1;
  const ll=window.ALL_LESSONS_DATA?.find(x=>x.id===c.lessonId);
  if(ll?.quiz&&ll.quiz[c.qi]){const q=ll.quiz[c.qi];qtext=q.q;qopts=q.opts;qcorrect=q.a}
  const html=`
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem">
        <h2>Xatolar tahlili</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('qzModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.5rem">${_rIdx+1}/${_rCards.length} · ${c.wrongCount} marta xato · ${l?l.title:''}</div>
      <div style="background:var(--bg3);border-radius:10px;padding:1rem;margin-bottom:.5rem">
        <div style="font-size:var(--fs-s);font-weight:600;color:var(--text);margin-bottom:8px">${qtext||'Savol topilmadi'}</div>
        ${qopts.length?`<div style="display:flex;flex-direction:column;gap:4px">${qopts.map((o,i)=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:6px;border:1px solid var(--border2);font-size:var(--fs-s);color:var(--text2);${i===qcorrect?'background:color-mix(in srgb,var(--c-ok) 12%,transparent);border-color:color-mix(in srgb,var(--c-ok) 20%,transparent);color:var(--green)':''}"><span style="font-weight:600">${'ABCD'[i]}.</span>${o}${i===qcorrect?' ✅':''}</span></div>`).join('')}</div>`:'<div style="color:var(--text3);font-size:var(--fs-s)">Savol ma\'lumotlari topilmadi</div>'}
      </div>
      <div style="display:flex;gap:4px;justify-content:center;margin-bottom:.5rem">
        <button class="check-btn" style="flex:1;font-size:var(--fs-s);padding:8px" onclick="_rEsimda()">✅ Esimda</button>
        <button class="check-btn" style="flex:1;font-size:var(--fs-s);padding:8px;background:transparent;border:1px solid color-mix(in srgb,var(--c-bad) 60%,transparent);color:var(--red)" onclick="_rYana()">🔄 Yana o'rganaman</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);text-align:center">${c.wrongCount} marta xato qilingan · EF: ${c.ef.toFixed(2)}</div>
    </div>`;
  let modal=document.getElementById('qzModal');
  if(!modal){modal=document.createElement('div');modal.id='qzModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:480px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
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
  const cols=['var(--c-text-2)','var(--c-warn)','var(--c-ok)','var(--c-accent-text)','var(--c-ok)'];
  const w=p.level/5*100;
  const html=`
    <div style="display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--bg3);border-radius:10px;font-size:var(--fs-s)">
      <span style="font-size:20px">${p.title.split(' ')[0]}</span>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;font-size:var(--fs-xs);color:var(--text3);margin-bottom:3px">
          <span style="color:${cols[p.level-1]};font-weight:600">${p.title}</span>
          <span>${p.label}</span>
        </div>
        <div style="height:4px;background:var(--c-line);border-radius:2px;overflow:hidden">
          <div style="height:100%;width:${w}%;background:${cols[p.level-1]};border-radius:2px;transition:width .5s"></div>
        </div>
        <div style="font-size:var(--fs-xs);color:var(--text3);margin-top:2px">${p.desc} · Keyingi: ${p.next}</div>
      </div>
    </div>`;
  els.forEach(el=>el.innerHTML=html);
}
