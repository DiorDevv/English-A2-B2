/* ── Bosh sahifa ── bitta asosiy ish (nextAction), bugungi holat, kunlik topshiriq, 4 oylik yo'l */

/* Bugungi takrorlar: so'zlar va xato qilingan savollar */
const reviewCount=()=>srsDueCount()+qzGetDue().length;

/* Hozir nima qilish kerak: joriy tugamagan dars → birinchi ochiq tugamagan dars → takrorlash → sertifikat.
   Test 80% dan past chiqqan bo'lsa natijaga emas, testni qayta topshirishga chaqiradi (retake).
   → {kind:'lesson', id, step, started, retake} | {kind:'review', count} | {kind:'cert'} */
function nextAction(){
  const open=id=>!!lessonsOf().find(l=>l.id===id)&&!isDone(id)&&!isLessonLocked(id);
  const lesson=(id,started)=>{
    const r=LessonState.resume(id),best=(getStats().scores||{})[id],retake=!!r&&r.step==='natija'&&LessonState.view(id).qs===1&&!(best>=80);
    return{kind:'lesson',id,step:retake?'test':r?r.step:'boshlash',started:started||!!r,retake};
  };
  const last=Number((gcl()||{}).id);
  if(open(last))return lesson(last,true);
  // oxirgi ochilgan dars tugagan: yarim qolgan boshqa dars bo'lsa, eng yangisi
  const half=lessonsOf().filter(l=>open(l.id)&&LessonState.view(l.id).exists).sort((a,b)=>LessonState.get(b.id).t-LessonState.get(a.id).t)[0];
  if(half)return lesson(half.id,true);
  // admin o'rtadan boshlatgan o'quvchi uchun ro'yxat boshlash darsidan qaraladi
  const start=Number(localStorage.getItem('eng_startLesson'))||1;
  const first=lessonsOf().find(l=>l.id>=start&&open(l.id))||lessonsOf().find(l=>open(l.id));
  if(first)return lesson(first.id,false);
  const count=reviewCount();
  return count?{kind:'review',count}:{kind:'cert'};
}

const STEP_BTN={qoida:'Qoidani davom ettirish',sozlar:'So\'zlarni davom ettirish',misollar:'Misollarni davom ettirish',mashq:'Mashqni davom ettirish',gapirish:'Gapirishni davom ettirish',test:'Testni davom ettirish',natija:'Natijani ko\'rish'};
const nextLabel=a=>a.retake?'Testni qayta topshirish':STEP_BTN[a.step]||(a.started?'Darsni davom ettirish':'Darsni boshlash');
/* Asosiy tugma. Qayta topshirishda eski javoblar tozalanishi kerak, shuning uchun u havola emas */
const nextButton=(a,label=nextLabel(a))=>a.retake?`<button type="button" class="btn" data-home="retake" data-id="${a.id}">${label}</button>`:`<a class="btn" href="${lessonHash(a.id,a.step)}">${label}</a>`;

/* Menyudagi "Davom ettirish" va "Davomi": asosiy tugma bilan bir xil ish */
function runNext(){
  const a=nextAction();
  if(a.kind==='cert')showCertificate('all');
  else if(a.kind==='review')navigateTo('review');
  else if(a.retake){
    // Natija ekranida turib bosilsa javoblar o'chmaydi: qayta topshirish faqat o'z tugmasidan boshlanadi
    const r=parseRoute(location.hash);
    if(r.view==='lesson'&&r.step==='natija')openLesson(a.id,'natija');
    else retakeTest(a.id);
  }
  else openLesson(a.id,a.step);
}
/* Eski tanlovlar tozalanadi, eng yaxshi ball qoladi */
function retakeTest(id){
  LessonState.resetQuiz(id,LessonState.view(id).qz.length);
  LessonState.setAt(id,'test',0);
  openLesson(id,'test');
}

/* Kunlik maqsadning yoqilgan bandlari (nishoni 0 bo'lgani hisobga kirmaydi) */
function goalItems(){
  const g=getTodayGoals();
  return[['lessons','Dars'],['speaking','Gapirish'],['srs','So\'z takrorlash'],['quiz','Test'],['writing','Yozish']]
    .map(([k,label])=>({label,got:g[k]||0,of:g[k+'Target']||0})).filter(x=>x.of>0);
}
function renderGoal(){
  const items=goalItems(),full=items.filter(x=>x.got>=x.of).length,done=getTodayGoals().done||(items.length>0&&full===items.length);
  return`<h2>Bugungi maqsad</h2>
    ${items.length?`<p class="hm-v">${done?'Bajarildi':`${full} <small>/ ${items.length} vazifa</small>`}</p>
    <div class="ticks" aria-hidden="true">${items.map((_,i)=>`<i${done||i<full?' class="is-on"':''}></i>`).join('')}</div>
    <ul class="hm-goals">${items.map(x=>`<li${x.got>=x.of?' class="is-ok"':''}>${x.label} ${x.got}/${x.of}</li>`).join('')}</ul>`
    :'<p>Bugunga maqsad tanlanmagan.</p>'}
    <div class="hm-acts"><button type="button" class="btn-text" data-home="goal-set">Maqsadni sozlash</button>${items.length&&!done?'<button type="button" class="btn-text" data-home="goal-done">Bajarildi deb belgilash</button>':''}</div>`;
}

function renderHero(a){
  const all=lessonsOf().length;
  if(a.kind==='lesson'){
    const l=lessonsOf().find(x=>x.id===a.id),place=lessonPlace(a.id);
    const best=(getStats().scores||{})[a.id];
    const where=a.retake?'test 80% ga yetmadi':!a.started?'keyingi dars':place?`${place.name} bosqichida to'xtagansiz`:'boshlangan';
    return`<p class="muted">${a.id}-dars, ${where}</p>
      <h1 lang="en"${l.title.length>18?' class="is-long"':''}>${esc(l.title)}</h1><p class="hm-uz">${esc(l.uzbekTitle||'')}</p>
      <div class="hm-go">${nextButton(a)}<span class="muted">${a.retake?`${typeof best==='number'?`Eng yaxshi natija ${Math.round(best)}%. `:''}Dars tugashi uchun 80% kerak.`:place&&place.retry?'Xato qilingan savollar qaytarilmoqda':place&&place.of?`${place.of} ta savoldan ${place.got} tasiga javob berilgan`:!a.started&&!doneCount()?`${all} ta dars: A1 dan B2 gacha grammatika, har biri 20 daqiqa atrofida.`:`<span data-min="${a.id}" data-min-text="Butun dars taxminan"></span>`}</span></div>`;
  }
  const cert='data-home="cert" data-scope="all"';
  return`<p class="muted">${all} ta darsning hammasi tugadi</p>
    <h1>${a.kind==='review'?'Takrorlash vaqti':'Kurs tugadi'}</h1>
    <p class="hm-uz">${a.kind==='review'?`Bugun ${a.count} ta takror bor: so'zlar va xato qilingan savollar.`:'Sertifikatingiz tayyor. Istagan darsni qayta ochishingiz mumkin.'}</p>
    <div class="hm-go">${a.kind==='review'?`<a class="btn" href="#review">Takrorlashni boshlash</a><button type="button" class="btn-2" ${cert}>Sertifikat</button>`:`<button type="button" class="btn" ${cert}>Sertifikatni olish</button>`}</div>`;
}

/* now — hozirgi dars: ro'yxatda ajralib turadi */
function renderPath(now){
  const row=l=>{
    const st=l.id===now?'now':lessonStatus(l.id),lock=st==='lock';
    const text={done:'tugagan',now:'hozirgi dars',todo:'ochiq',lock:'yopiq'}[st],ic={done:'check',now:'next',lock:'lock'}[st];
    const inner=`<span class="hm-n">${l.id}</span><span class="hm-t"><b lang="en">${esc(l.title)}</b><span>${esc(l.uzbekTitle||'')}</span></span>${ic?icon(ic):''}<span class="vh">, ${text}</span>`;
    return`<li class="is-${st}">${lock?`<div>${inner}</div>`:`<a href="#lesson-${l.id}"${st==='now'?' aria-current="step"':''}>${inner}</a>`}</li>`;
  };
  const cur=now?getMonthOf(now):0,wide=matchMedia('(min-width:761px)').matches;
  return[1,2,3,4].map(n=>{
    const m=CFG.MONTHS[n],done=doneCount(n),total=lessonsOf(n).length;
    return`<details class="hm-month${n===cur?' is-cur':''}"${wide||n===cur?' open':''}>
      <summary><b>${n}-oy. ${m.name}</b><span>${m.levels.replace(' → ',' dan ')} gacha, ${done}/${total} dars</span>${icon('down')}</summary>
      <ol>${lessonsOf(n).map(row).join('')}</ol>
      <div class="hm-acts"><a class="btn-text" href="#month-${n}">${n}-oy sahifasi</a>${total&&done===total?`<button type="button" class="btn-text" data-home="cert" data-scope="${n}">Sertifikat</button>`:''}</div>
    </details>`;
  }).join('');
}
const getMonthOf=id=>{const l=lessonsOf().find(x=>x.id===id);return l?l.month||l.m:4};

function renderHome(){
  const a=nextAction(),now=a.kind==='lesson'?a.id:0,done=doneCount(),all=lessonsOf().length,st=studyStreak(),due=reviewCount();
  const at=now||all;
  return`
  <section class="hm-hero" aria-label="Hozirgi dars">
    <svg id="homeArc" role="img" data-now="${at}" data-end="${now?'':'1'}" aria-label="${all} darslik yo'l: ${done} tasi tugagan.${now?` Siz ${now}-darsdasiz, ${getMonthOf(now)}-oy.`:''}"></svg>
    <div class="hm-next">${renderHero(a)}</div>
  </section>
  <section class="hm-read" aria-label="Bugungi holat">
    <div id="homeGoal">${renderGoal()}</div>
    <div><h2>Ketma-ket</h2><p class="hm-v">${st.days} <small>kun</small></p><p>${st.today?'Bugun ham o\'qidingiz.':st.days?'Bugun ham o\'qisangiz, qator uzilmaydi.':'Bugun boshlasangiz, 1 kun bo\'ladi.'}</p></div>
    <div><h2>Tugagan</h2><p class="hm-v">${done} <small>/ ${all} dars</small></p><p><a href="#stats">Statistikani ko'rish</a></p></div>
    <div><h2>Takrorlash</h2><p class="hm-v">${due} <small>ta takror</small></p><p>${due?'<a href="#review">Takrorlashni boshlash</a>':'Bugun takrorlaydigan narsa yo\'q.'}</p></div>
  </section>
  <section class="hm-daily" id="dailyCard" aria-label="Kunlik topshiriq"></section>
  <section class="hm-path"><h2>4 oylik yo'l</h2><div class="hm-cols">${renderPath(now)}</div></section>`;
}

/* DOM'ga qo'yilgandan keyin: yoy o'lchamga qarab chiziladi, daqiqalar dars mazmuni kelgach to'ladi */
let _arcWatch=null;
function mountHome(fresh){
  if(typeof renderDailyCard==='function')renderDailyCard(document.getElementById('dailyCard'));
  if(!fresh)return;
  const svg=document.getElementById('homeArc');
  drawArc(svg);
  if(_arcWatch)_arcWatch.disconnect();
  if(window.ResizeObserver){_arcWatch=new ResizeObserver(()=>drawArc(svg));_arcWatch.observe(svg)}
  fillMinutes(document.getElementById('root'));
}

/* 22 dars, 4 oy bitta yoyda. Yozuvlar SVG o'lchami bilan kichraymaydi, shuning uchun telefonda ham o'qiladi */
function drawArc(svg){
  const W=svg.clientWidth,H=svg.clientHeight,n=lessonsOf().length;
  if(!W||n<2||svg.dataset.size===W+'x'+H)return;
  const fresh=!svg.dataset.size;svg.dataset.size=W+'x'+H; // chizilish harakati faqat birinchi marta
  const now=+svg.dataset.now,sm=W<700,px=sm?26:14,top=sm?44:58,rx=W-px-(sm?16:30),ry=H-top-10,cx=px+rx,cy=H-10;
  const at=i=>(.06+.91*(i-1)/(n-1))*Math.PI/2;
  const pt=(a,k=0)=>{ // k: yoydan tashqariga (+) yoki ichkariga (-) surish
    const nx=-Math.cos(a)/rx,ny=-Math.sin(a)/ry,l=Math.hypot(nx,ny);
    return[cx-rx*Math.cos(a)+nx/l*k,cy-ry*Math.sin(a)+ny/l*k].map(v=>+v.toFixed(1));
  };
  const line=to=>Array.from({length:61},(_,i)=>(i?'L':'M')+pt(to*i/60).join(' ')).join('');
  const first=m=>lessonsOf(m)[0].id,cur=getMonthOf(now);
  let o=`<path class="arc-line" d="${line(Math.PI/2)}"/><path class="arc-go${fresh?' is-new':''}" pathLength="1" d="${line(svg.dataset.end?Math.PI/2:at(now))}"/>`;
  lessonsOf().forEach(l=>{
    if(l.id<=now)return;
    const big=first(l.month||l.m)===l.id,[x1,y1]=pt(at(l.id)),[x2,y2]=pt(at(l.id),big?(sm?-14:-24):(sm?-7:-13));
    o+=`<line class="arc-tick${big?' is-big':''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  });
  const[nx,ny]=pt(at(now));
  o+=`<circle class="arc-dot" cx="${nx}" cy="${ny}" r="${sm?7:10}"/>`;
  [1,2,3,4].forEach(m=>{
    const text=`${m}-oy, ${CFG.MONTHS[m].levels.split(' → ')[1]}`,inside=m===1,i=first(m);
    // 1-oy yoyning chap chetida: yozuvi ichkarida turadi
    const[x,y]=inside?pt(at(cur===1?now:1),-(sm?20:30)):pt(at(i),sm?12:18);
    o+=`<text x="${x}" y="${inside?y+6:y}" text-anchor="${inside?'start':m===4?'middle':'end'}"${m===cur?' class="is-on"':''}>${text}</text>`;
  });
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=o;
}

/* Darslar davomiyligi: [data-min="<dars>"] joylari to'ldiriladi. Mazmun olinmasa joy bo'sh qoladi */
const _minutes={};
async function fillMinutes(root){
  const spots=[...root.querySelectorAll('[data-min]')];
  const put=()=>spots.forEach(el=>{const m=_minutes[el.dataset.min];if(m)el.textContent=`${el.dataset.minText||''} ${m} daqiqa`.trim()});
  put();
  const months=[...new Set(spots.filter(el=>!_minutes[el.dataset.min]).map(el=>getMonthOf(+el.dataset.min)))];
  await Promise.all(months.map(async n=>{
    try{(await getLessonMonth(n)).forEach(l=>{if(l.exercises)_minutes[l.id]=estimateMinutes(l)})}catch(e){console.warn('Dars davomiyligi olinmadi:',e)}
  }));
  if(months.length)put();
}

function askGoalDone(){
  openModal({id:'goalDoneModal',title:'Bugungi maqsad bajarildimi?',body:'<p>Bugungi kun bajarilgan deb belgilanadi.</p>',actions:[
    {label:'Yo\'q'},
    {label:'Ha, bajarildi',primary:true,onClick(close){
      finishTodayGoals();
      close();refreshGoal();window.toast('Maqsad bajarildi','success');celebrate();
    }}
  ]});
}
function refreshGoal(){const el=document.getElementById('homeGoal');if(el)el.innerHTML=renderGoal()}
/* goals.js va sozlamalar oynasi maqsad saqlangach renderGoalBadge()ni chaqiradi: ekrandagi blok ham yangilansin */
(function(){
  const base=window.renderGoalBadge;
  window.renderGoalBadge=function(){refreshGoal();return base?base():''};
})();

const HOME_ACTS={
  retry(){navigateTo(window.location.hash.slice(1)||'dashboard')},
  cert:el=>showCertificate(el.dataset.scope==='all'?'all':+el.dataset.scope),
  'goal-set'(){_showGoalSettings()},
  'goal-done':askGoalDone,
  daily(){openDailyChallenge()},
  achievements(){showAchievementsModal()},
  rank(){showLeaderboardModal()},
  sync(){syncNow()},
  retake:el=>retakeTest(+el.dataset.id),
  speak:el=>openLesson(+el.dataset.id,'gapirish')
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-home]');if(el)HOME_ACTS[el.dataset.home](el)});
/* Telefonda faqat hozirgi oy ochiq, keng ekranda hammasi */
matchMedia('(min-width:761px)').addEventListener('change',e=>document.querySelectorAll('.hm-month').forEach(d=>{d.open=e.matches||d.classList.contains('is-cur')}));
