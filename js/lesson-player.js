/* ── Dars pleyeri: qobiq, bosqichlar yo'lagi va o'tishlar ──
   Bosqich ekranlari js/lesson-steps.js da (LessonSteps[slug]): {name, meta(l,v), draw(l,ui) → screen}.
   screen = {html, on:{amal(el)}, ready?(), leave?()}; html ichidagi data-act="amal" bosilganda on[amal] ishlaydi.
   .lp-main tugmasi ekranda bitta: Enter ham shuni bosadi.
   Bosqich faqat manzil orqali almashadi (router → showLesson → mount); joy LessonState'da turadi. */
(function(){
const S=LessonState;
let step=null,screen=null,ui={},touched=false,headHtml='';
const $=id=>document.getElementById(id);
const nameOf=slug=>LessonSteps[slug].name;

/* ── Bosqichlar holati ── */
function trackItems(){
  const l=currentLesson,v=S.view(l.id,{ex:S.exTotal(l),qz:(l.quiz||[]).length});
  return S.STEPS.map(slug=>({
    slug,name:nameOf(slug),now:slug===step,meta:LessonSteps[slug].meta(l,v),
    done:slug==='natija'?isDone(l.id):v.legacyDone||v.seen.includes(slug)||(slug==='boshlash'&&v.exists)
  }));
}
/* Hozirgi bosqich turlari ro'yxati: Boshlash ekranida va "Dars bosqichlari" oynasida bir xil */
function trackList(items){
  return `<ol class="track">${items.map((s,i)=>`
    <li><button type="button" class="row${s.now?' is-now':''}" data-act="step" data-step="${s.slug}"${s.now?' aria-current="step"':''}>
      <span class="track-n num">${s.done?icon('check'):i+1}</span><span class="grow">${s.name}${s.done?'<span class="vh">, tugagan</span>':''}</span><span class="track-m">${esc(s.meta)}</span>
    </button></li>`).join('')}</ol>`;
}

/* Qobiq sarlavhasi. setDone va boshqa tab ham chaqiradi: faqat yo'lak yangilanadi, ochiq savolga tegilmaydi */
window.renderLessonHeader=function(){
  const head=$('lpHead'),l=currentLesson;
  if(!head||!l||!step)return;
  const items=trackItems(),i=S.STEPS.indexOf(step),left=S.STEPS.length-1-i;
  const cls=s=>[s.done&&'is-done',s.now&&'is-now'].filter(Boolean).join(' ');
  const html=`
    <div class="lp-bar">
      <button type="button" class="icon-btn" data-act="exit" aria-label="Darslar ro'yxatiga qaytish">${icon('prev')}</button>
      <p class="lp-name"><span>${l.id}-dars.</span> ${esc(l.title)}</p>
      <button type="button" class="icon-btn" data-act="tutor" data-requires-ai aria-label="AI Tutor'dan so'rash">${icon('chat')}</button>
      <button type="button" class="icon-btn mode-toggle" data-act="mode" aria-label="Yorug' yoki qorong'i rejimga o'tish">${icon('sun','mt-sun')}${icon('moon','mt-moon')}</button>
      <button type="button" class="icon-btn" data-act="track" aria-label="Dars bosqichlari va amallar">${icon('menu')}</button>
    </div>
    <nav class="stages" aria-label="Dars bosqichlari"><ol>${items.map(s=>`
      <li class="${cls(s)}"><button type="button" data-act="step" data-step="${s.slug}"${s.now?' aria-current="step"':''}>${s.name}${s.done?'<span class="vh">, tugagan</span>':''}</button></li>`).join('')}</ol></nav>
    <button type="button" class="stages-s" data-act="track" aria-label="${nameOf(step)}: ${i+1}-bosqich, ${left?'yana '+left+' ta qoldi':'oxirgisi'}. Hamma bosqichni ko'rish">
      <span class="ss-line">${items.map(s=>`<i class="${cls(s)}"></i>`).join('')}</span>
      <span class="ss-text"><b>${nameOf(step)}</b><span>${left?'yana '+left+' bosqich':'oxirgi bosqich'}</span></span>
    </button>`;
  if(html!==headHtml||!head.firstChild){headHtml=html;keepFocus(head,()=>{head.innerHTML=html})}
};

/* ── Chizish ── */
/* Joyida qayta chizish: fokusdagi element data-* belgilari bo'yicha topiladi, yozilayotgan matn va kursor qaytadi.
   Element qolmagan bo'lsa fokus ekranning o'z boshiga ([data-focus] yoki sarlavha) o'tadi */
const FOCUS_KEYS=['act','q','n','i','k','slow','step','rule','text'];
function keepFocus(root,paint){
  const el=document.activeElement;
  if(!root.contains(el)){paint();return}
  const keys=FOCUS_KEYS.filter(k=>k in el.dataset),isText=el.matches('input,textarea');
  const typed=[...root.querySelectorAll('[data-q]')].map(x=>[x.dataset.q,x.dataset.n,x.value]),range=isText&&[el.selectionStart,el.selectionEnd];
  paint();
  root.querySelectorAll('[data-q]').forEach(x=>{
    const old=typed.find(([q,n])=>q===x.dataset.q&&n===x.dataset.n);
    if(old&&old[2])x.value=old[2];
  });
  const same=el.id?$(el.id):keys.length?[...root.querySelectorAll(el.tagName)].find(x=>!x.disabled&&keys.every(k=>x.dataset[k]===el.dataset[k])):null;
  const to=same||root.querySelector('[data-focus]')||root.querySelector('h1');
  if(!to)return;
  to.focus({preventScroll:true});
  if(same&&isText)same.setSelectionRange(...range);
}
function shell(){
  const body=$('lessonBody');
  if(!$('lpHead'))body.innerHTML='<header class="lp-head" id="lpHead"></header><div class="vh" id="lpLive" role="status"></div><div class="lp-stage" id="lpStage"></div>';
  return $('lpStage');
}
/* keep: ekran o'z joyida yangilanadi, fokus va surilish o'zgarmaydi */
function draw(keep){
  const stage=shell();
  if(keep){keepFocus(stage,()=>paint(stage));return}
  paint(stage);
  $('lpLive').textContent='';
  window.scrollTo({top:0,behavior:'instant'});
  const target=stage.querySelector('[data-focus]')||stage.querySelector('h1');
  if(target)target.focus({preventScroll:true});
}
function paint(stage){
  screen&&screen.leave&&screen.leave();
  loadQuizState();
  screen=LessonSteps[step].draw(currentLesson,ui);
  stage.className='lp-stage is-'+step;
  stage.innerHTML=screen.html;
  renderLessonHeader();
  if(screen.ready)screen.ready(stage);
}
function leaveStep(){
  if(screen&&screen.leave)screen.leave();
  screen=null;
  if(isSpeaking&&window.speechSynthesis){window.speechSynthesis.cancel();isSpeaking=false}
}
/* Test tanlovlari ham xotirada emas, LessonState'da: qaytganda, sahifa yangilanganda va boshqa qurilmada bir xil */
function loadQuizState(){
  const l=currentLesson,v=S.view(l.id,{qz:(l.quiz||[]).length});
  quizAnswers={};
  [...v.qz].forEach((c,i)=>{if(c!=='-')quizAnswers[i]=Number(c)});
  quizSubmitted=v.qs===1;
}

/* ── O'tishlar: hammasi faqat manzilni almashtiradi ── */
function mount(lesson,slug){
  leaveStep();
  step=S.STEPS.includes(slug)?slug:S.STEPS[0];
  ui={};touched=false;
  draw();
}
/* O'quvchi o'zi tanlagan bosqich. Boshlash va hali yo'q Natija "davom etish" joyini almashtirmaydi */
function go(slug){
  const id=currentLesson.id;
  if(slug!=='boshlash'&&(slug!=='natija'||quizSubmitted))S.setStep(id,slug);
  openLesson(id,slug);
}
function next(){
  const i=S.STEPS.indexOf(step),to=S.STEPS[i+1];
  if(!to)return;
  S.complete(currentLesson.id,step,to);
  openLesson(currentLesson.id,to);
}
function back(){
  const i=S.STEPS.indexOf(step);
  if(i>0)go(S.STEPS[i-1]);
}
function restart(){
  const id=currentLesson.id;
  const m=openModal({id:'lessonRestartModal',title:'Darsni boshidan boshlash',
    body:"<p>Shu darsdagi joyingiz, mashq va test javoblari tozalanadi. Eng yaxshi ball, tajriba (XP) va darsning tugatilgan belgisi saqlanadi.</p>",
    actions:[{label:'Bekor qilish'},{label:'Boshidan boshlash',primary:true,onClick(close){
      close();
      leaveStep(); // test soati eski urinishga yozilib to'xtaydi, keyin urinish almashadi
      S.restart(id);openLesson(id);
    }}]});
  return m;
}
/* Serverdan yangi holat keldi yoki oyna yopildi: savolga tegib ulgurmagan bo'lsa ekran yangilanadi */
function refresh(force){
  if(!step||!currentLesson||!screen)return;
  if(force||!touched)draw(true);else renderLessonHeader();
}
/* Dars ko'rinishidan chiqildi (navigation.js: viewTransition) */
function leave(){leaveStep();step=null}

function openTrack(){
  const l=currentLesson,items=trackItems(),done=isDone(l.id);
  const act=(name,label,ic,attr='')=>`<li><button type="button" class="row" data-act="${name}" ${attr}>${icon(ic)}<span class="grow">${label}</span></button></li>`;
  const m=openModal({id:'lessonTrackModal',sheet:true,title:`${l.id}-dars. ${l.title}`,body:`
    ${trackList(items)}
    <h3 class="track-h">Dars amallari</h3>
    <ul class="track">
      ${done?`<li><p class="row is-ok">${icon('check')}<span class="grow">Dars tugatilgan</span></p></li>`:act('done','Darsni tugatdim','check')}
      ${act('restart','Darsni boshidan boshlash','repeat')}
      ${act('mode',"Yorug' yoki qorong'i rejim",'contrast')}
      ${act('prev','Oldingi dars','prev','id="prevBtn"')}
      ${act('nextLesson','Keyingi dars','next','id="nextBtn"')}
    </ul>`});
  m.body.addEventListener('click',e=>{
    const el=e.target.closest('[data-act]');
    if(!el)return;
    m.close();
    if(el.dataset.act==='done'){toggleDone();refresh(true)}else shellActs[el.dataset.act](el);
  });
  updateNavBtns();
  return m;
}

const shellActs={
  exit(){goHome()},
  tutor(){openTutor()},
  mode(){toggleTheme()},
  track(){openTrack()},
  step(el){go(el.dataset.step)},
  restart(){restart()},
  prev(){prevLesson()},
  nextLesson(){nextLesson()},
  next(){next()},
  back(){back()}
};

/* ── Bosish va klaviatura ── */
const lessonOpen=()=>!!step&&!!screen&&_viewTarget==='lesson'&&!document.querySelector(DIALOGS)&&!sbOpen;
document.addEventListener('click',e=>{
  const el=e.target.closest('#lessonBody [data-act]');
  if(!el||el.disabled||!step)return;
  const fn=(screen&&screen.on&&screen.on[el.dataset.act])||shellActs[el.dataset.act];
  if(el.closest('#lpStage'))touched=true;
  if(fn)fn(el);
});
document.addEventListener('input',e=>{if(e.target.closest('#lpStage'))touched=true});
/* Enter = ekrandagi asosiy tugma. Tugma, havola va ko'p qatorli maydonning o'z Enter'i qoladi.
   preventDefault shart: aks holda shu bosishning keypress'i endigina fokus olgan tugmani ham bosib yuboradi */
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented||!lessonOpen())return;
  /* 1–6: variant raqami. Yozish maydonida raqamning o'zi yoziladi */
  if(/^[1-6]$/.test(e.key)&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,#panel-ai')){
    const o=document.querySelector(`#lpStage .option[data-i="${e.key-1}"]:not(:disabled)`);
    if(o){e.preventDefault();o.focus({preventScroll:true});o.click()}
    return;
  }
  if(e.key!=='Enter')return;
  if(e.target.closest('textarea'))return;
  if(e.repeat){e.preventDefault();return}
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||(!e.target.matches('.option[aria-pressed=true]')&&e.target.closest('button,a,select,summary,#panel-ai')))return; // tanlangan variantda Enter keyingi savolga o'tkazadi
  const main=document.querySelector('#lpStage .lp-main:not(:disabled)');
  if(main){e.preventDefault();main.click()}
});

/* Dars fayli kutilmoqda: orqaga havolasi va mazmun o'rni */
function loading(){
  leaveStep();step=null;headHtml='';
  $('lessonBody').innerHTML=`<div class="lp-head"><div class="lp-bar"><a class="icon-btn" href="#month-${window.__activeMonth||1}" aria-label="Darslar ro'yxatiga qaytish">${icon('prev')}</a><p class="lp-name" role="status">Dars yuklanmoqda</p></div><div class="ss-line" aria-hidden="true">${'<i></i>'.repeat(8)}</div></div>
    <div class="lp-stage" aria-hidden="true"><div class="sp"><div class="sk">${[40,70,45,100,92,96].map((w,i)=>`<div class="skeleton${i===1?' is-h':''}" style="width:${w}%"></div>`).join('')}</div><div class="pan sk">${[45,100,90,100].map(w=>`<div class="skeleton" style="width:${w}%"></div>`).join('')}</div></div></div>`;
}
/* Dars fayli olinmadi */
function fail(){
  leaveStep();step=null;headHtml='';
  $('lessonBody').innerHTML=`<div class="empty lp-fail" role="alert">${icon('warn')}<h1 tabindex="-1">Dars yuklanmadi</h1><p>Internetni tekshirib, qayta urinib ko'ring. Oldingi javoblaringiz joyida.</p><button type="button" class="btn" id="lpRetry">Qayta urinish</button><p><a class="btn-text" href="#month-${window.__activeMonth||1}">Darslar ro'yxati</a></p></div>`;
  $('lpRetry').addEventListener('click',()=>navigateTo(location.hash.slice(1)));
  $('lessonBody').querySelector('h1').focus({preventScroll:true});
}
const announce=text=>{const el=$('lpLive');if(el)el.textContent=text};

window.LessonPlayer={mount,go,next,back,restart,openTrack,refresh,leave,loading,fail,announce,trackItems,trackList,
  /* Bosqich ichida ekran almashdi (yangi savol, karta) */
  redraw:()=>draw(),get step(){return step}};
})();
