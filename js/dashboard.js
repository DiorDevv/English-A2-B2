/* ── #dashboard va #stats: ma'lumot, chizish navbati, ilova ichidagi admin ──
   Ekranlar: home.js (Bosh sahifa), stats-view.js (Statistika). Qaysi biri chizilishini manzil aytadi. */
const STEP_NAME={boshlash:'Boshlash',qoida:'Qoida',sozlar:'So\'zlar',misollar:'Misollar',mashq:'Mashq',gapirish:'Gapirish',test:'Test',natija:'Natija'};
const lessonsOf=m=>(window.ALL_LESSONS_DATA||[]).filter(l=>!m||(l.month||l.m)===m);
const doneCount=m=>lessonsOf(m).filter(l=>isDone(l.id)).length;

/* Darsning ko'rsatiladigan holati: done | now (boshlangan) | todo (ochiq) | lock */
function lessonStatus(id){
  if(isDone(id))return'done';
  if(isLessonLocked(id))return'lock';
  return LessonState.view(id).exists?'now':'todo';
}
/* Yuklangan darslardagi savollar soni: {id:{ex,qz}}. Dars yoki oy qayerdadir yuklanganda to'ladi, o'zi so'rov yubormaydi */
const _questionCounts={};
function noteCounts(l){
  if(l&&Array.isArray(l.exercises))_questionCounts[l.id]={ex:l.exercises.reduce((n,e)=>n+(e.questions||[]).length,0),qz:(l.quiz||[]).length};
  return l;
}
(function(){
  const one=window.getLesson,month=window.getLessonMonth;
  window.getLesson=id=>one(id).then(noteCounts);
  window.getLessonMonth=n=>month(n).then(list=>{list.forEach(noteCounts);return list});
})();

/* Boshlangan darsning joyi: {step, name:'Mashq', got:6, of:25, retry}. Sonlar faqat mashq va testda bor.
   of haqiqiy darsdan olinadi: saqlangan ex eski, qisqa bo'lishi mumkin (savollar 10 → 25). Dars yuklanmagan bo'lsa mashqda of=0: umumiy son aytilmaydi.
   retry: pleyer xato savollarni qaytaryapti (at.mashq = 1000 + savol raqami) */
function lessonPlace(id){
  const counts=_questionCounts[id],v=LessonState.view(id,counts);
  if(!v.exists)return null;
  const step=v.step||'boshlash';
  const [marks,blank]=step==='mashq'?[v.ex||'','0']:step==='test'?[v.qz||'','-']:['',''];
  return{step,name:STEP_NAME[step],got:[...marks].filter(c=>c!==blank).length,of:step==='mashq'&&!counts?0:marks.length,retry:step==='mashq'&&((v.at||{}).mashq||0)>=1000};
}

/* So'nggi 7 kun: tugagan dars, o'tilgan test va gapirish mashqlari */
function weekActivity(){
  const act=getStats().activity||{},names=['Yak','Du','Se','Chor','Pay','Jum','Shan'];
  return Array.from({length:7},(_,i)=>{
    const d=new Date();d.setDate(d.getDate()-6+i);
    const a=act[dayKey(d)]||{},lessons=a.lessonsDone||0,quizzes=a.quizzesPassed||0,speaking=a.speakingCount||0;
    return{label:names[d.getDay()],lessons,quizzes,speaking,total:lessons+quizzes+speaking};
  });
}
/* Ketma-ket kunlar. Bugun hali o'qilmagan bo'lsa kechagacha sanaladi: qator kun tugaguncha uzilmaydi */
function studyStreak(){
  const act=getStats().activity||{},today=!!act[dayKey()];
  return{days:streakOf(act,today?dayKey():dayBefore(dayKey())),today};
}
/* Oylar bo'yicha testlarning o'rtacha bali */
function monthResults(){
  const scores=getStats().scores||{};
  return[1,2,3,4].map(n=>{
    const list=lessonsOf(n).map(l=>scores[l.id]).filter(v=>typeof v==='number');
    return{n,done:doneCount(n),total:lessonsOf(n).length,avg:list.length?Math.round(list.reduce((a,b)=>a+b,0)/list.length):null};
  });
}

var _dI=null;
/* Admin bosh sahifasi. To'liq boshqaruv: admin.html */
async function rA(){
  const el=document.getElementById('root');
  if(!_dI){
    _dI={sr:'',pg:1,so:'created_at',sd:'desc'};
    el.innerHTML='<div class="dash-init" role="status"><div class="di-dot"></div><span>Yuklanmoqda</span></div>';
  }
  try{
    const s=await af('/admin/stats');
    if(!s)return;
    const a=await af('/admin/analytics');
    const u=await af('/admin/users'+`?search=${encodeURIComponent(_dI.sr)}&page=${_dI.pg}&limit=10&sort=${_dI.so}&dir=${_dI.sd}`);
    const users=u?.users||[],pages=Math.ceil((u?.total||0)/10);
    const mx=Math.max(...(s.dailyActivity||[]).map(d=>d.users),1);
    const day=d=>new Date(d).toLocaleDateString('uz-UZ',{day:'numeric',month:'short'});
    const typing=document.activeElement?.id==='_ds';
    const stat=(n,label)=>`<div class="stat-item"><dd>${n}</dd><dt>${label}</dt></div>`;
    const sort=(key,label)=>`<th aria-sort="${_dI.so!==key?'none':_dI.sd==='asc'?'ascending':'descending'}"><button type="button" class="th-btn" onclick="_dI.sd=_dI.so==='${key}'&&_dI.sd==='asc'?'desc':'asc';_dI.so='${key}';_dI.pg=1;rA()">${label}<span aria-hidden="true">${_dI.so!==key?'':_dI.sd==='asc'?'↑':'↓'}</span></button></th>`;
    const page=(n,label,name)=>`<button type="button" class="toolbar-btn" aria-label="${name}" onclick="_dI.pg=${n};rA()" ${n<1||n>pages||n===_dI.pg?'disabled':''}>${label}</button>`;
    el.innerHTML=`
    <div class="page-head"><h1>Admin panel</h1><a class="btn btn-s" href="/admin.html">To'liq panel</a></div>
    <dl class="stat-row">${stat(s.totalUsers,'foydalanuvchi')}${stat(s.activeToday,'bugun faol')}${stat(s.totalLessonsDone||0,'tugatilgan dars')}${stat(s.totalSpeaking||0,'gapirish mashqi')}</dl>
    <div class="dx2">
      <div class="dx"><div class="dx-h"><span>Haftalik faollik</span><span class="dx-hr">7 kun</span></div>
        <div class="dch">${(s.dailyActivity||[]).map(d=>`<div class="dch-b"><div class="dch-v">${d.users}</div><div class="dch-f" style="height:${Math.max(d.users/mx*100,3)}%"></div><div class="dch-l">${d.label}</div></div>`).join('')}</div>
      </div>
      <div class="dx"><div class="dx-h"><span>Tezkor amallar</span></div>
        <div class="rows"><a class="row" href="/admin.html">Foydalanuvchilarni boshqarish</a><a class="row" href="/admin.html">Yangi foydalanuvchi qo'shish</a><a class="row" href="/admin.html">To'liq statistika</a></div>
      </div>
    </div>
    <div class="dx">
      <div class="dx-h"><span>Foydalanuvchilar</span><span class="dx-hr">${u?.total||0} ta</span></div>
      <input id="_ds" class="input" type="search" aria-label="Foydalanuvchini qidirish" placeholder="Ism yoki email" value="${esc(_dI.sr)}" oninput="clearTimeout(window._dt);window._dt=setTimeout(()=>{const f=document.getElementById('_ds');if(!f)return;_dI.sr=f.value;_dI.pg=1;rA()},300)">
      ${users.length?`<div class="table-wrap" tabindex="0" role="region" aria-label="Foydalanuvchilar jadvali"><table class="table"><thead><tr>${sort('name','Ism')}${sort('email','Email')}${sort('role','Rol')}${sort('done_count','Dars')}${sort('level','Daraja')}${sort('last_active','Oxirgi')}</tr></thead><tbody>${users.map(x=>`<tr><td><a href="/admin.html">${esc(x.name)}</a></td><td>${esc(x.email)}</td><td>${esc(x.role)}</td><td>${x.done_count}</td><td>${esc(x.level||'A2')}</td><td>${x.last_active?day(x.last_active):'yo\'q'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><h3>Hech kim topilmadi</h3>Qidiruv so\'zini o\'zgartirib ko\'ring.</div>'}
      ${pages>1?`<div class="pager">${page(1,'«','Birinchi sahifa')}${page(_dI.pg-1,'‹','Oldingi sahifa')}<span>${_dI.pg} / ${pages}</span>${page(_dI.pg+1,'›','Keyingi sahifa')}${page(pages,'»','Oxirgi sahifa')}</div>`:''}
    </div>
    <div class="dx2">
      <div class="dx"><div class="dx-h"><span>Darslar bo'yicha tugallanish</span></div>${(a?.lessonStats||[]).slice(0,8).map(l=>`<div class="bar-row"><span>${esc(l.title)}</span><b>${l.rate}%</b><div class="progress" style="--v:${l.rate}%"><i></i></div></div>`).join('')}</div>
      <div class="dx"><div class="dx-h"><span>So'nggi faollik</span></div><div class="rows">${s.recentActivity&&s.recentActivity.length?s.recentActivity.map(r=>`<div class="row"><span class="grow">${esc(r.name)}</span><span class="muted">${day(r.updated_at)}</span></div>`).join(''):'<div class="row muted">Hali faollik yo\'q</div>'}</div></div>
    </div>`;
    if(typing){const f=document.getElementById('_ds');f.focus();f.setSelectionRange(f.value.length,f.value.length)}
  }catch(e){
    el.innerHTML='<div class="empty"><h2>Ma\'lumot olinmadi</h2>'+esc(e.message)+'<br><button type="button" class="btn-2" onclick="rA()">Qayta urinish</button></div>';
  }
}

/* Joriy ekranni chizadi. Mazmun o'zgarmagan bo'lsa DOM'ga tegmaydi: fokus va ochilgan bo'limlar joyida qoladi */
let _painted={view:'',html:''};
function rU(note=''){
  const el=document.getElementById('root'),view=parseRoute(window.location.hash).view==='stats'?'stats':'home';
  const html=note+(view==='stats'?renderStats():renderHome());
  const same=_painted.view===view&&_painted.html===html&&el.firstElementChild?.dataset.view===view;
  if(!same){
    const moved=_painted.view!==view||el.firstElementChild?.dataset.view!==view;
    el.innerHTML=`<div class="${view==='stats'?'st':'hm'}" data-view="${view}">${html}</div>`;
    _painted={view,html};
    if(moved)window.scrollTo(0,0);
  }
  if(view==='stats')mountStats();else mountHome(!same);
}
/* Dars yoki oy sahifasidan qaytilganda ko'rinishni almashtirish */
function showRoot(){
  const el=document.getElementById('root');
  if(el&&(el.style.display==='none'||el.classList.contains('view-exit')))viewTransition('root');
}

/* alive (router beradi): javob kelguncha boshqa sahifa ochilgan bo'lsa, kechikkan dashboard uning ustiga chiqmaydi.
   Lokal natija bor bo'lsa ekran darhol chiziladi, server javobidan keyin faqat farqi yangilanadi. */
async function rD(alive){
  const live=()=>typeof alive!=='function'||alive();
  renderDashSidebar();
  const user=gu();
  if(user&&user.role==='admin'&&parseRoute(window.location.hash).view!=='stats'){showRoot();rA();return}
  const known=getDone().length>0||!!gcl();
  if(known){rU();showRoot()}
  const pulled=await fetchProgress();
  if(typeof checkAchievements==='function')checkAchievements();
  if(!live())return;
  updateSidebarActive();
  rU(!pulled&&!known&&navigator.onLine?`<div class="note is-warn hm-note" role="status">${icon('warn')}<div><p>Natijalaringiz serverdan olinmadi. Avval o'qigan bo'lsangiz, ular yo'qolmagan.</p><button type="button" class="btn-text" data-home="retry">Qayta urinish</button></div></div>`:'');
  showRoot();
}
