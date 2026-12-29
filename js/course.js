/* ── Kurs: ingliz tili (index.html) yoki rus tili (ru.html) ──
   eng_course: o'quvchi oxirgi marta O'ZI tanlagan kurs ('en' | 'ru'). index.html va ru.html <head> ida, api.js dan oldin
   yuklanadi: "/" ga kirganda rus kursi tanlangan bo'lsa, sahifa chizilmasdan ru.html ochiladi.
   Yo'naltirish faqat manzil "toza" bo'lganda: #lesson-3, #dashboard kabi aniq manzil hech qachon almashtirilmaydi.
   "Ingliz tili" havolasi "/#dashboard" ga olib boradi, shuning uchun qaytib ru.html ga tushib qolmaydi. */
const Course=(function(){
  const KEY='eng_course';
  const raw=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const json=k=>{try{return JSON.parse(raw(k))}catch{return null}};
  const get=()=>{const v=raw(KEY);return v==='en'||v==='ru'?v:''};
  function set(v){try{localStorage.setItem(KEY,v)}catch(e){console.warn('Kurs tanlovi saqlanmadi:',e)}}
  const isAdmin=()=>(json('eng_user')||{}).role==='admin';

  /* Sof qoida: "/" ochilganda rus kursiga o'tiladimi */
  const goesToRu=({path,search,hash,course,token,admin})=>(path==='/'||path==='/index.html')&&!search&&!hash&&course==='ru'&&!!token&&!admin;

  /* Ingliz kursida biror natija bormi (server nusxasi qo'shilgandan keyin so'raladi) */
  function hasEnglish(){
    const size=v=>v&&typeof v==='object'?Object.keys(v).length:0;
    const stats=json('eng_appStats')||{};
    return size(json('eng_done'))>0||!!json('eng_cl')||size(json('eng_speakHistory'))>0||size(json('eng_srs_data'))>0||
      ['scores','lessons','activity'].some(k=>size(stats[k])>0)||Number(raw('eng_xp'))>0||Number(raw('eng_startLesson'))>1;
  }
  const mustAsk=()=>!get()&&!!raw('eng_token')&&!isAdmin()&&!hasEnglish();
  const atHome=()=>['','#','#dashboard'].includes(location.hash);

  /* Tanlash ekrani. Esc yoki orqaga: ingliz kursi (ochiq turgan sahifa) tanlangan hisoblanadi */
  function ask(){
    if(document.getElementById('courseModal'))return;
    const card=(course,href,lang,line,title,text)=>`<a class="cp-card" href="${href}" data-course="${course}">
      <span class="cp-line" lang="${lang}">${line}</span><span class="cp-name">${title}</span><span class="cp-text">${text}</span><span class="cp-go">Boshlash${icon('next')}</span></a>`;
    const el=document.createElement('div');
    el.id='courseModal';
    el.className='modal course-pick'; // .modal: legacy.css dagi eski oyna uslubi tegmasin
    el.innerHTML=`<div class="cp-in"><p class="cp-brand">LinguaLevel</p>
      <h1>Qaysi tilni o'rganasiz?</h1><p class="cp-sub">Keyin yuqoridagi tugma bilan istalgan payt almashtirasiz. Har bir kurs natijasi alohida saqlanadi.</p>
      <div class="cp-cards">${card('en','/#dashboard','en','I work in a bank.','Ingliz tili','22 ta dars: A1 dan B2 gacha grammatika, mashq va gapirish.')}
      ${card('ru','/ru.html','ru','Я рабо́таю в ба́нке.','Rus tili','Noldan: qoidani tushunib, gapni o\'zingiz tuzasiz va gapirasiz. Hozir namuna dars ochiq.')}</div></div>`;
    el.addEventListener('click',e=>{
      const en=e.target.closest('[data-course="en"]');
      if(en&&!e.ctrlKey&&!e.metaKey){e.preventDefault();el.remove()}
      else if(e.target===el&&!e.isTrusted){set('en');el.remove()} // ui.js dismissDialog: Esc yoki manzil almashdi
    });
    document.body.append(el);
  }

  /* Bosh sahifa ochilganda (index.html). Natija serverda bo'lishi mumkin: javob kelmaguncha so'ralmaydi */
  async function start(){
    if(!mustAsk()||!atHome())return;
    const pulled=await fetchProgress();
    if(pulled&&mustAsk()&&atHome())ask();
  }

  if(goesToRu({path:location.pathname,search:location.search,hash:location.hash,course:get(),token:raw('eng_token'),admin:isAdmin()}))location.replace('/ru.html');
  // capture: menyu va router ishidan oldin tanlov yozilib bo'lsin
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-course]');if(a)set(a.dataset.course)},true);

  return{get,set,start,ask,goesToRu,hasEnglish,mustAsk};
})();
