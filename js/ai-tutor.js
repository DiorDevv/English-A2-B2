/* ── AI o'qituvchi: bitta yon oyna (telefonda to'liq ekran) ──
   Istalgan sahifadan openTutor() ochadi. Dars ichida ochilsa, shu dars va bosqich kontekst bo'ladi.
   AI o'chiq bo'lsa tugma ham, oyna ham chiqmaydi. */
(function(){
if(document.getElementById('tutorFab'))return;


const KEY='aiTutorHistory';
const MODES=[
  ['free','Erkin suhbat','Istalgan mavzuda inglizcha yozing. Xatolaringizni yo\'l-yo\'lakay tuzataman.'],
  ['practice','Dars bo\'yicha','Tanlangan dars mavzusida savol bering yoki mashq so\'rang.'],
  ['correct','Xato tahlili','Inglizcha matn yozing. Har bir xatoni tushuntirib beraman.']
];
const $=id=>document.getElementById(id);
const aiOff=()=>document.documentElement.classList.contains('no-ai');
const sameOwner=()=>typeof ownerOk!=='function'||ownerOk(); // javob kutilayotganda boshqa tabda boshqa user kirishi mumkin

let win=null,sending=false,messages=[],failed='';
let mode=MODES.some(m=>m[0]===gls('aiTutorMode'))?gls('aiTutorMode'):'free';
let lessonId=parseInt(gls('aiTutorLesson'))||null;
let seenLesson=null; // shu dars uchun "Dars bo'yicha" rejimi bir marta o'zi tanlanadi

const lessons=()=>window.ALL_LESSONS_DATA||[];
const lessonName=id=>{const l=lessons().find(x=>x.id===id);return l?`${id}-dars. ${l.title}`:''};
function openLessonNow(){
  const r=parseRoute(window.location.hash);
  return r.view==='lesson'&&currentLesson&&currentLesson.id===r.lessonId?currentLesson:null;
}

function loadHistory(){
  const saved=loadStore(KEY);
  return Array.isArray(saved)?saved.filter(m=>m&&m.role&&typeof m.content==='string'&&m.content&&!m.isError):[];
}
function saveHistory(){
  if(!sameOwner())return;
  try{saveStore(KEY,messages.slice(-100))}catch(e){console.warn('Suhbat saqlanmadi:',e)}
}

/* Server 2000 belgidan uzunini kesadi: muhimi oldinda */
async function systemPrompt(){
  let p='You are an expert, encouraging English teacher for an Uzbek student (A2-B2). Use simple, clear English and keep answers short (2-5 sentences unless asked for more). Gently correct grammar mistakes and briefly explain why. Encourage the student to write more.\n';
  if(mode==='correct')return p+'MODE: Error analysis. For each error show: 1) the mistake, 2) why it is wrong, 3) the correction. Also praise what is right.';
  if(mode==='practice'&&lessonId){
    let l=currentLesson&&currentLesson.id===lessonId?currentLesson:null;
    if(!l)try{l=await getLesson(lessonId)}catch(e){console.warn('Dars konteksti olinmadi:',e)}
    if(l)return p+`MODE: Lesson practice. Lesson: "${l.title}". Keep questions, mini-exercises and corrections on this topic.\n`+aiLessonContext(l);
  }
  return p+'Always respond in English. MODE: Free conversation. Talk naturally about the student\'s day, interests and opinions, and ask follow-up questions.';
}

async function send(text){
  text=String(text||'').trim();
  if(sending||!text)return;
  sending=true;failed='';
  const list=messages;
  list.push({role:'user',content:text,ts:Date.now()});
  saveHistory();draw();
  try{
    const sent=list.slice(-16).map(m=>({role:m.role,content:m.content}));
    while(sent[0].role!=='user')sent.shift();
    const system=await systemPrompt();
    const data=await af('/ai/chat',{method:'POST',body:JSON.stringify({messages:sent,system})},{silent:true});
    const reply=data&&(data.content?.[0]?.text||(typeof data.content==='string'&&data.content));
    if(!reply)throw new Error('AI javob bermadi');
    if(list===messages){
      list.push({role:'assistant',content:reply,ts:Date.now()});
      saveHistory();
    }
    if(sameOwner())xpEngine.award('chat',1,'AI suhbat');
    if(win&&autoRead)speakText(reply,null);
  }catch(e){
    if(list===messages){ // javobsiz savol tarixda qolmaydi, qayta yuborish mumkin
      list.pop();saveHistory();
      failed=text;
    }
    console.warn('AI javobi olinmadi:',e);
  }
  sending=false;draw();
}

function draw(){
  const area=$('tutorChatArea');if(!area)return;
  const msg=m=>m.role==='user'?`<div class="chat-msg user">${esc(m.content)}</div>`
    :`<div class="chat-msg ai"><div class="ai-msg-content">${renderMarkdown(m.content)}</div>${buildMsgActions(m.content)}</div>`;
  area.innerHTML=(messages.map(msg).join('')||`<p class="chat-empty">${MODES.find(m=>m[0]===mode)[2]}</p>`)
    +(sending?'<div class="chat-msg ai"><span class="typing-dots" role="status"><span class="vh">AI javob yozmoqda</span><i></i><i></i><i></i></span></div>':'')
    +(failed?`<div class="chat-msg user">${esc(failed)}</div><div class="note is-bad" role="alert">${icon('warn')}<div><p>Javob olinmadi. Internetni tekshirib, qayta yuboring.</p><button type="button" class="btn-2 btn-s" data-tutor="retry">Qayta yuborish</button></div></div>`:'');
  area.scrollTop=area.scrollHeight;
  $('tutorSendBtn').disabled=sending;
}
function drawMode(){
  if(!win)return;
  win.body.querySelectorAll('[data-mode-id]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modeId===mode));
  const sel=$('tutorLessonSelect');
  sel.parentElement.hidden=mode!=='practice';sel.value=lessonId||'';
}

window.openTutor=function(){
  if(win)return;
  if(aiOff()){window.toast("AI o'qituvchi hozir o'chiq",'info');return}
  const here=openLessonNow();
  if(here&&seenLesson!==here.id){seenLesson=here.id;lessonId=here.id;mode='practice'}
  if(!sending)messages=loadHistory();
  if(typeof stopRecognition==='function')stopRecognition();
  win=openModal({id:'tutorModal',title:"AI o'qituvchi",onClose(){win=null;stopSpeech();if(typeof stopRecognition==='function')stopRecognition()},body:`
    <div class="tutor-top"><div class="chips" role="group" aria-label="Suhbat turi">${MODES.map(([id,name])=>`<button type="button" class="chip" data-mode-id="${id}">${name}</button>`).join('')}</div>
      <div class="field"><label class="vh" for="tutorLessonSelect">Dars</label><select class="select" id="tutorLessonSelect"><option value="">Darsni tanlang</option>${lessons().map(l=>`<option value="${l.id}">${esc(lessonName(l.id))}</option>`).join('')}</select></div></div>
    <div class="chat-area" id="tutorChatArea" role="log" aria-label="Suhbat" tabindex="0"></div>
    <form class="chat-form" id="tutorForm"><textarea class="textarea" id="tutorInput" rows="1" aria-label="Xabar" placeholder="Inglizcha yozing"></textarea>
      <button type="button" class="icon-btn mic" id="tutorMicBtn" data-tutor="mic" aria-pressed="false" aria-label="Ovoz bilan yozish">${icon('mic')}</button>
      <button type="submit" class="btn tutor-send" id="tutorSendBtn" aria-label="Yuborish">${icon('next')}</button></form>`});
  win.el.classList.add('tutor-modal');
  const clear=document.createElement('button');
  clear.type='button';clear.className='icon-btn';clear.dataset.tutor='clear';clear.setAttribute('aria-label','Suhbatni tozalash');clear.innerHTML=icon('trash');
  win.el.querySelector('.modal-head h2').after(clear);
  win.el.addEventListener('click',e=>{
    const b=e.target.closest('[data-tutor],[data-mode-id]');if(!b)return;
    if(b.dataset.modeId)switchTutorMode(b.dataset.modeId);
    else if(b.dataset.tutor==='mic')toggleTutorMic();
    else if(b.dataset.tutor==='clear')clearTutorChat();
    else send(failed);
  });
  $('tutorLessonSelect').addEventListener('change',e=>switchTutorLesson(parseInt(e.target.value)));
  $('tutorForm').addEventListener('submit',e=>{e.preventDefault();sendTutorMessage()});
  const inp=$('tutorInput');
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendTutorMessage()}});
  inp.addEventListener('input',()=>{inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight+2,140)+'px'});
  drawMode();draw();
  if(matchMedia('(hover:hover)').matches)inp.focus(); // telefonda klaviatura o'zi ochilib, suhbatni yopmasin
};
window.closeTutor=function(){if(win)win.close()};
window.sendTutorMessage=function(){
  const inp=$('tutorInput');
  if(!inp||sending||!inp.value.trim())return;
  const text=inp.value;
  inp.value='';inp.style.height='';
  send(text);
};
window.toggleTutorMic=function(){
  const inp=$('tutorInput');
  if(inp)dictate(inp,$('tutorMicBtn'),()=>sendTutorMessage());
};
window.switchTutorMode=function(m){mode=m;sls('aiTutorMode',m);drawMode();if(!messages.length)draw()};
window.switchTutorLesson=function(id){
  lessonId=id||null;
  if(id)sls('aiTutorLesson',id);else rls('aiTutorLesson');
  drawMode();
};
window.clearTutorChat=function(){messages=[];failed='';saveHistory();draw()};

/* Suzuvchi tugma (telefonda yuqori paneldagi #tutorTop) AI yoqilgani aniq bo'lgach chiqadi. Dars ichida uning o'rnida sarlavhadagi tugma ishlaydi */
const fab=document.createElement('button');
fab.type='button';fab.id='tutorFab';fab.className='tutor-fab';fab.hidden=true;
fab.setAttribute('aria-label',"AI o'qituvchini ochish");fab.innerHTML=icon('chat');
fab.addEventListener('click',()=>openTutor());
document.body.append(fab);
getAppConfig().then(c=>{fab.hidden=!!(c&&c.features&&c.features.ai===false);const top=$('tutorTop');if(top)top.hidden=fab.hidden});
})();
