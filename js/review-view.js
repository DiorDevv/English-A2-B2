/* ── Takrorlash ekrani (#review) ──
   Bitta navbat: xato qilingan savollar va muddati kelgan so'zlar. Matn doim getLesson() dan olinadi (ro'yxatda mazmun yo'q).
   Har javob darhol saqlanadi, shuning uchun ekrandan istalgan payt chiqsa bo'ladi. Ko'rinish: css/lesson.css (savol, so'z) va css/review.css. */
(function(){
const BATCH=20; // bir o'tirishda ko'pi bilan
const RATES=[[1,'Unutdim'],[3,'Qiyin'],[4,'Yaxshi'],[5,'Oson']];
const MONTH_NAMES=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
let only=null;      // 'errors': faqat xatolar (keyingi ochilish uchun)
let run=null;       // {items, i, answered, tally, left, failed}
let busy=false;

const root=()=>document.getElementById('root');
const box=()=>document.getElementById('rv');
const shown=()=>parseRoute(location.hash).view==='review'&&!!box();
const btn=(cls,act,label,attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
const count=(w,q)=>[w&&w+' ta so\'z',q&&q+' ta savol'].filter(Boolean).join(' va ');

window.openReview=function(mode){only=mode||null;navigateTo('review')};

/* ── Ochilish ── */
/* alive (router beradi): shu manzil hali joriy */
async function show(alive){
  const errorsOnly=only==='errors';only=null;
  const el=root();
  el.innerHTML='<p class="vh" id="rvLive" role="status"></p><div id="rv" class="rv" aria-busy="true"><h1 class="vh" tabindex="-1">Takrorlash</h1><div class="skeleton rv-sk1"></div><div class="skeleton rv-sk2"></div><div class="skeleton rv-sk3"></div></div>';
  window.scrollTo({top:0,behavior:'instant'});
  let errors=qzGetDue();
  if(errorsOnly&&!errors.length)errors=qzActive();
  const words=errorsOnly?[]:srsDueCards();
  const queue=[...errors.map(card=>({kind:'q',card})),...words.map(card=>({kind:'word',card}))];
  const lessons=new Map();
  await Promise.all([...new Set(queue.map(x=>x.card.lessonId))].map(async id=>{
    let l=null;
    try{l=await getLesson(id)}catch(e){console.warn('Dars yuklanmadi:',id,e)}
    lessons.set(id,l);
  }));
  if(!alive())return;
  let failed=0;
  const items=[];
  queue.forEach(x=>{
    const l=lessons.get(x.card.lessonId);
    if(l&&!l.theory){failed++;return} // fayl olinmasa getLesson mazmunsiz yozuv qaytaradi: karta navbatda qoladi
    const item=l&&resolve(x,l);
    if(item)items.push(item);
    else try{dropReviewCard(x.kind,x.card)}catch(e){console.warn(e)}
  });
  box().removeAttribute('aria-busy');
  if(!items.length)return failed?drawFail():drawEmpty();
  run={items:items.slice(0,BATCH),i:0,answered:null,picked:[],value:'',mute:false,left:Math.max(0,items.length-BATCH),failed,tally:{words:0,questions:0,wrong:0,again:0}};
  draw();
}
/* Karta → ekran uchun ma'lumot; darsda topilmasa null */
function resolve({kind,card},l){
  if(kind==='word'){
    const w=(l.vocabulary||[]).find(v=>v.word===card.word);
    return w?{kind,card,l,w}:null;
  }
  if(card.ei===undefined){
    const q=(l.quiz||[])[card.qi];
    return q?{kind,card,l,q,task:'Bitta javobni tanlang',options:q.opts,rule:q.rule,quiz:true}:null;
  }
  const e=(l.exercises||[])[card.ei],q=e&&e.questions[card.qi];
  if(!q)return null;
  const info=questionInfo(q,e);
  return{kind,card,l,q,e,info,typed:sentenceKind(e),task:e.title,desc:e.desc,options:info.kind==='choice'?info.options:null,rule:q.rule??e.rule,ownOptions:!!(q.opts||e.opts)};
}

/* ── Savol va so'z ── */
const seg=s=>esc(s).replace(/\(([^()]*)\)/g,'<span class="q-hint">($1)</span>');
const size=n=>n<=46?'':n<=80?' is-mid':' is-long';
/* "Manba gap → javob gapi": manba kichik, javob gapi katta. (Pleyerdagi savol bilan bir xil ko'rinish) */
/* To'liq gap savoli (so'zlardan tuzish, eshitish, tarjima): js/lesson-practice.js bilan umumiy ko'rinish */
const taskOf=(it,done)=>({kind:it.typed,q:it.q,id:'rvText',key:'rv'+run.i,mute:run.mute,picked:run.picked,value:run.value,done:done&&(done.values.length?{values:done.values,result:done}:{})});
function questionHtml(it,done){
  if(it.typed)return SentenceTask.html(taskOf(it,done));
  if(it.quiz)return `<p class="q-text${size(it.q.q.length)}" id="rvText" tabindex="-1">${esc(it.q.q)}</p>`;
  const{info}=it,segs=[...info.segments],arrow=segs[0].lastIndexOf('→'),choice=info.kind==='choice';
  let source='';
  if(arrow>=0){source=segs[0].slice(0,arrow).trim();segs[0]=segs[0].slice(arrow+1).trimStart()}
  if(choice&&!it.ownOptions)segs[1]=segs[1].replace(/^\s*\([^()]*\/[^()]*\)/,'');
  const inline=/_{2,}/.test(it.q.q)&&info.kind!=='sentence';
  const slot=n=>{
    if(done){
      const right=done.parts?done.parts[n]:done.ok,all=done.expected.split(' … ');
      const text=choice?optionLabel(done.expected):right?done.values[n]:all[info.blanks>1?n:0]||done.expected;
      return `<span class="gap is-ok">${esc(text)}</span>`;
    }
    if(choice)return inline?'<span class="gap"><span class="vh">bo\'sh joy</span>&nbsp;</span>':'';
    const label=info.kind==='sentence'?'To\'liq gap':info.blanks>1?`${n+1}-bo'sh joy`:'Javobingiz';
    const attrs=`data-n="${n}" lang="en" aria-label="${label}" aria-describedby="rvText" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="200"`;
    return inline?`<input class="input-gap" size="8" ${attrs}>`:`<input class="input" placeholder="${label}" ${attrs}>`;
  };
  return `${source?`<p class="q-src" lang="en">${seg(source)}</p>`:''}
    <p class="q-text${size(segs.join('').length)}" id="rvText" lang="en" tabindex="-1">${segs.map((s,n)=>seg(s)+(inline&&n<segs.length-1?slot(n):'')).join('')}</p>
    ${inline||(choice&&!done)?'':`<div class="q-line">${slot(0)}</div>`}`;
}
const isRight=(it,k)=>it.quiz?k===it.q.a:checkAnswer(it.q,[it.options[k]]).ok;
function optionsHtml(it,done){
  if(!it.options)return'';
  return `<div class="opts" role="group" aria-labelledby="rvText">${it.options.map((o,k)=>{
    const mark=!done?'':isRight(it,k)?'is-ok':k===done.chosen?'is-bad':'';
    return `<button type="button" class="option ${mark}" data-act="pick" data-i="${k}" aria-pressed="${!!done&&k===done.chosen}"${done?' disabled':''}><kbd aria-hidden="true">${k+1}</kbd><span lang="en">${esc(optionLabel(o))}</span>${mark?icon(mark==='is-ok'?'check':'x')+`<span class="vh">${mark==='is-ok'?'to\'g\'ri javob':'siz tanlagan, xato'}</span>`:''}</button>`}).join('')}</div>`;
}
const ruleBtn=it=>it.rule?btn('btn-text','rule','Qoidani ko\'rish'):'';
function questionScreen(it){
  const done=run.answered,choice=!!it.options;
  const pan=done?`
    <h2 class="verdict ${done.ok?'is-ok':'is-bad'}">${icon(done.ok?'check':'x')}${done.ok?'To\'g\'ri':'Xato'}</h2>
    ${it.typed?`<p>${done.ok?'':"To'g'ri javob: "}${SentenceTask.right(done)}</p>`:done.ok?'':`<p>To'g'ri javob: <b lang="en">${esc(it.quiz?done.expected:optionLabel(done.expected))}</b></p>`}
    ${!done.ok&&done.typed&&!it.typed?`<p>Siz yozgan: <span lang="en">${esc(done.typed)}</span></p>`:''}
    ${done.near==='apostrophe'?'<p>Faqat apostrof tushib qolgan: shuni qo\'shsangiz bo\'ldi.</p>':''}
    ${it.q.why?`<p>${esc(it.q.why)}</p>`:''}
    ${done.again?'<p class="muted">Bu savol oxirida yana keladi.</p>':''}
    <div class="pan-act">${btn('btn lp-main','next',run.i<run.items.length-1?'Davom etish'+icon('next'):'Yakunlash')}<div class="pan-links">${ruleBtn(it)}</div></div>`
  :`<h2>Avval xato ketgan savol</h2><p class="pan-hint">Javobdan keyin shu yerda to'g'ri javob va sababi chiqadi.</p>
    <p class="is-warn" id="rvNeed" role="alert" hidden>${it.typed==='order'?'Avval so\'zlardan gap tuzing':'Avval javobni yozing'}. Bilmasangiz «Bilmayman»ni bosing.</p>
    <div class="pan-act">${choice?'':btn('btn lp-main','check','Tekshirish')}<div class="pan-links">${btn('btn-text','unknown','Bilmayman')}${ruleBtn(it)}</div></div>`;
  return `<div class="sp is-q"><div class="sp-main">
      <h2 class="q-task">${esc(it.task)}</h2>${it.desc?`<p class="q-desc">${esc(it.desc)}</p>`:''}
      ${questionHtml(it,done)}${optionsHtml(it,done)}
    </div><aside class="pan">${pan}</aside></div>`;
}
/* Baho qanday oraliq berishini oldindan aytadi: srsReview bilan bir xil hisob */
function nextGap(c,rating){
  const n=rating<3||c.rep===0?1:c.rep===1?6:Math.round(c.interval*c.ef);
  return n===1?'ertaga':n<30?n+' kundan keyin':Math.round(n/30)+' oydan keyin';
}
function wordScreen(it){
  const{w,card}=it,open=run.answered;
  const again=nextGap(card,1),later=nextGap(card,4);
  const pan=open?`<h2 id="rvAsk" tabindex="-1">Qanchalik esladingiz?</h2><p class="muted">${later===again?'So\'z ertaga yana chiqadi.':`Eslagan bo'lsangiz so'z ${later} chiqadi, unutgan bo'lsangiz ertaga.`}</p>
      <div class="rv-rates">${RATES.map(([v,label],k)=>btn('option','rate',`<kbd aria-hidden="true">${k+1}</kbd><span>${label}</span>`,`data-v="${v}"`)).join('')}</div>`
    :`<h2>Ma'nosini eslang</h2><p class="pan-hint">Avval o'zingiz ayting, keyin tekshiring.</p><div class="pan-act">${btn('btn lp-main','flip','Ma\'nosini ko\'rish')}</div>`;
  return `<div class="sp is-q"><div class="sp-main">
      <div class="word"><div class="word-top"><h2 class="rv-word" id="rvText" lang="en" tabindex="-1">${esc(w.word)}</h2>${'speechSynthesis' in window?`<button type="button" class="icon-btn say" data-act="say" aria-label="Tinglash: ${esc(w.word)}">${icon('sound')}</button>`:''}</div>
      ${open?`<div class="word-def"><p>${esc(w.def)}</p><p class="word-ex" lang="en">${esc(w.ex)}</p></div>`:''}</div>
    </div><aside class="pan">${pan}</aside></div>`;
}
function draw(){
  const{items,i}=run,it=items[i],el=box();
  if(!el)return;
  if(!it)return drawEnd();
  el.innerHTML=`<header class="rv-head"><h1>Takrorlash</h1><span class="rv-n num">${i+1} / ${items.length}</span><span class="rv-from">${it.l.id}-dars. ${esc(it.l.title)}</span></header>
    <div class="progress" role="progressbar" aria-label="Takrorlash" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${i}" style="--v:${i/items.length*100}%"><i></i></div>
    ${it.kind==='word'?wordScreen(it):questionScreen(it)}`;
  const target=run.answered?el.querySelector('.lp-main,#rvAsk'):el.querySelector('[data-act=hear],[data-n]')||el.querySelector('#rvText');
  target?.focus({preventScroll:true});
}

/* ── Javoblar ── */
function saved(fn){
  try{fn()}catch(e){console.warn('Takrorlash saqlanmadi:',e);window.toast('Natija saqlanmadi: brauzer xotirasi to\'lgan','error')}
}
function answer(it,done){
  if(run.answered)return;
  const c=it.card;
  if(!done.ok&&!it.repeat){done.again=true;run.items.push({...it,repeat:true})}
  saved(()=>c.ei===undefined?qzTrack(c.lessonId,c.qi,done.ok):qzTrackEx(c.lessonId,c.ei,c.qi,done.ok));
  if(!it.repeat){run.tally.questions++;if(!done.ok)run.tally.wrong++}
  run.answered=done;
  draw();
  if(it.typed)SentenceTask.showAnswer(box());
  document.getElementById('rvLive').textContent=(done.ok?'To\'g\'ri. ':`Xato. To'g'ri javob: ${done.expected}. `)+(it.q.why||'');
}
function answerText(it,text){
  const values=SentenceTask.values(text);
  answer(it,{...checkAnswer(it.q,values,it.e),values});
}
function place(el,picked){
  const{act,i}=el.dataset;
  run.picked=picked;
  draw();
  SentenceTask.focusWord(box(),act,i);
  document.getElementById('rvLive').textContent=SentenceTask.sentenceOf(run.items[run.i].q,picked)||'Gap bo\'sh';
}
const acts={
  pick(el,it){
    const k=Number(el.dataset.i);
    answer(it,it.quiz?{ok:k===it.q.a,chosen:k,expected:it.q.opts[it.q.a]}:{...checkAnswer(it.q,[it.options[k]]),chosen:k,values:[it.options[k]]});
  },
  check(el,it){
    if(it.typed==='order'){
      if(run.picked.length)answerText(it,SentenceTask.sentenceOf(it.q,run.picked));
      else document.getElementById('rvNeed').hidden=false;
      return;
    }
    const inputs=[...box().querySelectorAll('[data-n]')],empty=inputs.find(x=>!x.value.trim());
    if(empty){
      const moved=empty!==document.activeElement&&inputs.some(x=>x.value.trim()); // ikki bo'shliqda Enter keyingisiga o'tkazadi
      document.getElementById('rvNeed').hidden=moved;
      empty.focus();return;
    }
    const values=inputs.map(x=>x.value.trim());
    if(it.typed){answerText(it,values[0]);return}
    answer(it,{...checkAnswer(it.q,values),values,typed:values.join(' … ')});
  },
  unknown(el,it){
    answer(it,it.quiz?{ok:false,chosen:-1,expected:it.q.opts[it.q.a]}:{...checkAnswer(it.q,[],it.e),near:null,values:[],chosen:-1});
  },
  put(el){place(el,[...run.picked,Number(el.dataset.i)])},
  take(el){place(el,run.picked.filter(k=>k!==Number(el.dataset.i)))},
  hear(el,it){SentenceTask.speak(it.q.a,!!el.dataset.slow)},
  mute(){run.value=box().querySelector('[data-n]').value;run.mute=!run.mute;draw()},
  next(){run.i++;run.answered=null;run.picked=[];run.value='';draw();window.scrollTo({top:0,behavior:'instant'})},
  flip(){run.answered={};draw()},
  say(el,it){
    if(isSpeaking){speechSynthesis.cancel();isSpeaking=false}
    speakText(it.w.word,null);
  },
  rate(el,it){
    const v=Number(el.dataset.v),c=it.card;
    saved(()=>{
      srsReview(c.lessonId,c.word,v);
      updateGoal('srs',(getTodayGoals().srs||0)+1);
    });
    // xpAward emas: u ochilgan oxirgi darsga (currentLesson) bog'lab, darsiga bir marta beradi
    const srs=xpEngine.RULES.srs;
    xpEngine.award(srs.source,Math.round(srs.amount*v/5),c.word+' takrorlandi');
    announceAchievements();
    run.tally.words++;if(v<3)run.tally.again++;
    acts.next();
  },
  rule(el,it){
    if(typeof window.showLessonRule==='function')window.showLessonRule(it.l,it.rule);
    else openLesson(it.l.id,'qoida');
  },
  more(){openReview()},
  errors(){openReview('errors')},
  home(){location.hash='dashboard'},
  lesson(){const cl=gcl();location.hash=cl&&cl.id?'lesson-'+cl.id:'month-1'}
};

/* ── Yakun, bo'sh va xato holatlari ── */
function dateText(key){
  const[,m,d]=key.split('-').map(Number),date=`${d}-${MONTH_NAMES[m-1]}`;
  return key<=dayKey()?'bugun':key===dayBefore(dayKey(),-1)?`ertaga, ${date}`:date;
}
/* Navbatdagi eng yaqin sana va o'sha kungi son */
function upcoming(){
  const words=srsActive(),qs=qzActive(),dates=[...words,...qs].map(c=>c.nextDate).filter(d=>d>dayKey()).sort();
  if(!dates.length)return'';
  const on=a=>a.filter(c=>c.nextDate===dates[0]).length;
  return `Keyingi takrorlash ${dateText(dates[0])}: ${count(on(words),on(qs))}.`;
}
function message(ic,title,lines,buttons){
  box().innerHTML=`<div class="empty rv-msg">${icon(ic)}<h1 tabindex="-1">${title}</h1>${lines.filter(Boolean).map(t=>`<p>${t}</p>`).join('')}<div class="rv-msg-act">${buttons}</div></div>`;
  box().querySelector('h1').focus({preventScroll:true});
}
const homeBtn=cls=>btn(cls,'home','Bosh sahifa');
function drawEmpty(){
  run=null;
  const next=upcoming(),errors=qzActive().length;
  if(next)message('check','Bugun takrorlash yo\'q',[next],errors?homeBtn('btn')+btn('btn-2','errors',`Xatolarni hozir ko'rish (${errors})`):homeBtn('btn'));
  else message('cards','Hali takrorlanadigan narsa yo\'q',['Darsda o\'rgangan so\'zlaringiz va xato ketgan savollar shu yerda yig\'iladi va vaqti kelganda chiqadi.'],btn('btn','lesson','Darsga o\'tish'));
}
function drawFail(){
  run=null;
  message('warn','Savollar yuklanmadi',['Internetni tekshirib, qayta urinib ko\'ring. Navbatingiz joyida.'],btn('btn','more','Qayta urinish')+homeBtn('btn-2'));
}
function drawEnd(){
  const{tally:t,left,failed}=run,ok=t.questions-t.wrong;
  run=null;
  message('check',left?'Bir qismi tugadi':'Bugungi takrorlash tugadi',[
    count(t.words,t.questions)+' takrorlandi.',
    t.questions&&`Savollardan ${ok} tasi birinchi urinishda to'g'ri.`,
    t.again&&`Unutilgan ${t.again} ta so'z ertaga yana chiqadi.`,
    left?`Yana ${left} ta karta qoldi.`:upcoming(),
    failed&&`${failed} ta karta internet yo'qligi sabab ochilmadi, navbatda qoldi.`
  ],left?btn('btn','more','Davom etish')+homeBtn('btn-2'):homeBtn('btn'));
  if(!left)celebrate();
}

/* ── Bosish va klaviatura ── */
document.addEventListener('click',e=>{
  const el=e.target.closest('#rv [data-act]');
  if(!el||el.disabled||busy)return;
  busy=true;
  try{acts[el.dataset.act](el,run&&run.items[run.i])}finally{busy=false}
});
document.addEventListener('input',e=>{if(e.target.closest('#rv')){const n=document.getElementById('rvNeed');if(n)n.hidden=true}});
document.addEventListener('keydown',e=>{
  if(!run||e.isComposing||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!shown()||document.querySelector(DIALOGS)||sbOpen)return;
  const typing=e.target.closest('input,textarea,select');
  if(e.key==='Enter'){
    if(e.repeat){e.preventDefault();return}
    if(e.target.closest('button,a'))return;
    const main=box().querySelector('.lp-main');
    if(main){e.preventDefault();main.click()} // preventDefault: shu bosish endigina fokus olgan tugmani ham bosmasin
  }else if(!typing&&!e.repeat&&/^[1-9]$/.test(e.key)){
    box().querySelectorAll('.option:not(:disabled)')[Number(e.key)-1]?.click();
  }
});
/* Bosh sahifa server javobini kutadi: shu orada eski savol ekranda qolib ketmasin */
window.addEventListener('hashchange',()=>{
  if(!box()||parseRoute(location.hash).view==='review')return;
  run=null;
  if(isSpeaking&&window.speechSynthesis){speechSynthesis.cancel();isSpeaking=false}
  if(parseRoute(location.hash).view==='dashboard')root().innerHTML='<div class="dash-init" role="status"><div class="di-dot"></div><span>Yuklanmoqda</span></div>';
});

window.ReviewView={show};
})();
