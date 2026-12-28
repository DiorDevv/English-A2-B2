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
/* Joriy dars so'zlari kartochkada: bosilsa ma'nosi ochiladi */
function showVocabCards(){
  const l=currentLesson,words=(l&&l.vocabulary)||[];
  if(!words.length)return window.toast('Bu darsda so\'zlar yo\'q');
  let i=0,flipped=false;
  const m=openModal({id:'vocabModal',title:'So\'z kartalari',sheet:true,onClose(){window.LessonPlayer?.refresh(true)}});
  const draw=focus=>{
    const w=words[i],state=getVocabState(l.id,w.word),known=words.filter(x=>getVocabState(l.id,x.word)==='known').length;
    m.body.innerHTML=`
      <div class="fc-meta"><span class="num">${i+1} / ${words.length}</span><span>${known} tasini bilasiz</span></div>
      <div class="progress is-ok" style="--v:${known/words.length*100}%"><i></i></div>
      <button type="button" class="fc" data-act="flip" aria-expanded="${flipped}">
        <b lang="en">${esc(w.word)}</b>
        ${flipped?`<span>${esc(w.def)}</span><span class="muted" lang="en">${esc(w.ex)}</span>`:'<span class="muted">Ma\'nosini ko\'rish uchun bosing</span>'}
        ${state?`<span class="badge ${state==='known'?'is-ok':'is-warn'}">${state==='known'?'Bilaman':'Takrorlayman'}</span>`:''}
      </button>
      <div class="fc-act">
        <button type="button" class="btn-2" data-act="review">Takrorlayman</button>
        <button type="button" class="btn" data-act="known">Bilaman</button>
        <button type="button" class="btn-text" data-act="prev" ${i?'':'disabled'}>Oldingi</button>
        <button type="button" class="btn-text" data-act="next" ${i<words.length-1?'':'disabled'}>Keyingi</button>
      </div>`;
    if(focus)(m.body.querySelector(`[data-act="${focus}"]:not(:disabled)`)||m.body.querySelector('.fc')).focus({preventScroll:true});
  };
  const mark=(act)=>{
    const w=words[i].word;
    try{
      const d=JSON.parse(localStorage.getItem(getVocabKey(l.id))||'{}')||{};
      d[w]=act;localStorage.setItem(getVocabKey(l.id),JSON.stringify(d));
      srsReview(l.id,w,act==='known'?4:2);
    }catch(e){console.warn('So\'z holati saqlanmadi:',e);window.toast('Saqlanmadi: brauzer xotirasi to\'lgan','error');return}
    if(act==='known')xpAward('flashcard',w+' — o\'rganildi');
    if(i<words.length-1){i++;flipped=false}
    draw('flip');
  };
  m.body.addEventListener('click',e=>{
    const act=e.target.closest('[data-act]')?.dataset.act;
    if(!act)return;
    if(act==='flip'){flipped=!flipped;draw('flip')}
    else if(act==='prev'||act==='next'){i+=act==='next'?1:-1;flipped=false;draw(act)}
    else mark(act);
  });
  draw('flip');
}

// ── SPACED REPETITION SYSTEM (SM-2) ──
function srsLoad(){return loadStore('srs_data')||{}}
function srsSave(d){saveStore('srs_data',d)}
const _inDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dayKey(d)};
function _newCard(extra){return{...extra,ef:2.5,interval:0,rep:0,nextDate:dayKey()}}
function srsGet(lessonId,word){
  return srsLoad()[lessonId+'_'+word]||{..._newCard({lessonId,word}),lastRating:null};
}
function srsReview(lessonId,word,rating){
  const d=srsLoad(),key=lessonId+'_'+word,c=d[key]||srsGet(lessonId,word);
  if(rating>=3){
    if(c.rep===0)c.interval=1;else if(c.rep===1)c.interval=6;else c.interval=Math.round(c.interval*c.ef);
    c.rep++;
  }else{c.rep=0;c.interval=1}
  c.ef=c.ef+(0.1-(5-rating)*(0.08+(5-rating)*0.02));if(c.ef<1.3)c.ef=1.3;
  c.nextDate=_inDays(c.interval);c.lastRating=rating;c.lastReview=new Date().toISOString();
  delete c.gone;
  d[key]=c;srsSave(d);
}
/* gone: dars mazmunidan olib tashlangan so'z yoki savol. Karta saqlanadi, navbatga chiqmaydi */
const _isDue=c=>c.nextDate<=dayKey();
const srsActive=()=>Object.values(srsLoad()).filter(c=>c&&c.word&&c.lessonId&&!c.gone);
function srsDueCards(){return srsActive().filter(_isDue)}
function srsDueCount(){return srsDueCards().length}
/* Takrorlash ekrani: js/review-view.js */
function srsReviewNow(){openReview()}

// ── SMART QUIZ REVIEW (SM-2 for errors) ──
/* Kalit: test savoli <dars>_q<savol>, mashq savoli <dars>_e<blok>_<savol>. Navbatda faqat xato qilinganlar turadi,
   ketma-ket QZ_ENOUGH marta to'g'ri javobdan keyin tushadi */
const QZ_ENOUGH=3;
function qzLoad(){return loadStore('quizSRS')||{}}
function qzSave(d){saveStore('quizSRS',d)}
function _qzRecord(key,base,correct){
  const d=qzLoad();
  if(!d[key]&&correct)return; // hech xato qilinmagan savol navbatga kerak emas
  const c=d[key]||{..._newCard(base),wrongCount:0};
  if(correct){c.rep++;c.interval=Math.max(1,Math.round(c.interval*1.5));c.nextDate=_inDays(c.interval)}
  else{c.wrongCount++;c.rep=0;c.interval=1;c.ef=Math.max(1.3,c.ef-0.2);c.nextDate=dayKey()}
  c.lastReview=new Date().toISOString();
  delete c.gone;
  d[key]=c;qzSave(d);
}
function qzTrack(lessonId,qi,correct){_qzRecord(lessonId+'_q'+qi,{lessonId,qi},correct)}
function qzTrackEx(lessonId,ei,qi,correct){_qzRecord(lessonId+'_e'+ei+'_'+qi,{lessonId,ei,qi},correct)}
const qzActive=()=>Object.values(qzLoad()).filter(c=>c&&c.lessonId&&c.wrongCount>0&&c.rep<QZ_ENOUGH&&!c.gone);
function qzGetDue(){return qzActive().filter(_isDue)}
function qzGetWrongCount(){return qzActive().length}
function qzShowReview(){openReview('errors')}

/* Mazmuni topilmagan karta: navbatdan chiqadi, o'chmaydi */
function dropReviewCard(kind,c){
  const word=kind==='word',d=word?srsLoad():qzLoad();
  const key=word?c.lessonId+'_'+c.word:c.lessonId+(c.ei===undefined?'_q':'_e'+c.ei+'_')+c.qi;
  if(!d[key])return;
  d[key].gone=true;
  if(word)srsSave(d);else qzSave(d);
}

// ── SPEAKING PROGRESSION CURRICULUM ──
function getSpeakProgression(){
  const s=getSpeakHistory();
  const total=s.filter(h=>h.status==='done').length;
  const totalWords=s.reduce((a,h)=>a+(h.words||0),0);
  if(total===0)return{level:1,title:'Beginner',label:'Single words',desc:'Ayrim so\'zlar bilan boshlang',next:'2+ gap gapirish',min:0};
  if(total<5||totalWords<50)return{level:2,title:'Sentence',label:'Simple sentences',desc:'2-3 gap gapira olasiz',next:'50+ so\'z monolog',min:0};
  if(total<15||totalWords<200)return{level:3,title:'Paragraph',label:'Connected speech',desc:'Kichik paragraf gapira olasiz',next:'1+ daqiqa monolog',min:0};
  if(total<30||totalWords<500)return{level:4,title:'Monologue',label:'Extended speech',desc:'1-2 daqiqa monolog gapira olasiz',next:'Dialog va murakkab mavzular',min:0};
  return{level:5,title:'Dialogue Master',label:'Fluent speech',desc:'B2 darajasida gapira olasiz',next:'',min:0};
}
function renderSpeakProgress(){
  const els=[document.getElementById('speakProgressBadge'),document.getElementById('objSpeakProgress')].filter(Boolean);
  if(!els.length)return;
  const p=getSpeakProgression();
  const html=`<div class="sp-level">
    <div class="sp-level-h"><b>${p.title}</b><span>${p.level}-daraja, jami 5 ta</span></div>
    <div class="progress" style="--v:${p.level/5*100}%"><i></i></div>
    <p>${p.desc}. ${p.next?'Keyingi bosqich: '+p.next+'.':''}</p>
  </div>`;
  els.forEach(el=>{el.innerHTML=html});
}
