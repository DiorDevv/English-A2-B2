/* ── Statistika (#stats) ── haftalik faollik, oy natijalari, XP, gapirish tarixi, sinxron holati */
const XP_SOURCE={theory:'Qoida',examples:'Misollar',exercise:'Mashq',quiz:'Test',quiz_perfect:'Xatosiz test',lesson_done:'Tugagan dars',speaking:'Gapirish',speaking_score:'Gapirish bahosi',speaking_high:'Yuqori gapirish bahosi',drill:'Gapirish mashqlari',flashcard:'So\'z kartalari',srs:'So\'z takrorlash',chat:'AI bilan suhbat',writing:'Yozish',writing_score:'Yozish bahosi',grammar:'Grammatika tekshiruvi',streak:'Ketma-ket kunlar',listening:'Tinglash',listening_high:'Yuqori tinglash natijasi',dialogue:'Dialog',pronunciation:'Talaffuz',pron_correct:'To\'g\'ri talaffuz',daily:'Kunlik topshiriq'};

function speakLength(sec){sec=Math.round(sec||0);return sec>=60?Math.round(sec/60)+' daqiqa':sec+' soniya'}

function speakRow(h){
  const id=Number(h.lessonId),lesson=lessonsOf().find(l=>l.id===id);
  const name=h.lessonTitle||h.topic||'Gapirish mashqi',scored=typeof h.score==='number';
  const inner=`<span class="grow"><b>${esc(name)}</b><span class="muted">${h.date?esc(h.date)+', ':''}${speakLength(h.duration)}, ${Number(h.words)||0} so'z</span></span>${scored?`<span class="badge is-ok">${h.score}/10</span>`:'<span class="badge">Baholanmagan</span>'}`;
  return lesson?`<button type="button" class="row" data-home="speak" data-id="${id}">${inner}${icon('next')}</button>`:`<div class="row">${inner}</div>`;
}

function renderStats(){
  const week=weekActivity(),max=Math.max(...week.map(d=>d.total),1),today=week[6],sum=week.reduce((n,d)=>n+d.total,0);
  const months=monthResults(),rated=months.filter(m=>m.avg!==null).sort((a,b)=>b.avg-a.avg),weak=rated[rated.length-1];
  const xp=xpEngine.getStats(),lvl=xp.level,src=Object.entries(xpEngine.getSources()).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const ach=getAchievementStats(),talks=(gll('speakHistory')||[]).slice().reverse();
  const talkSec=talks.reduce((n,h)=>n+(h.duration||0),0),talkWords=talks.reduce((n,h)=>n+(h.words||0),0);
  return`
  <header class="st-head"><h1>Statistika</h1><div class="st-sync" id="syncState" role="status"></div></header>
  <div class="st-grid">
    <section class="st-week"><h2>So'nggi 7 kun</h2>
      <p class="muted">${sum?`Jami ${sum} ta: tugagan dars, o'tilgan test va gapirish mashqlari.`:'Bu hafta hali mashg\'ulot yo\'q. Bitta darsdan boshlang.'}</p>
      <ol class="st-bars">${week.map((d,i)=>`<li${i===6?' class="is-today"':''}><span class="st-num">${d.total}</span><i style="--v:${d.total/max*100}%"></i><span>${d.label}<span class="vh">, ${d.total} ta mashg'ulot</span></span></li>`).join('')}</ol>
      <p>Bugun: ${today.lessons} dars, ${today.quizzes} test, ${today.speaking} gapirish.</p>
    </section>
    <section class="st-xp"><h2>Daraja va XP</h2>
      <p class="hm-v">${xp.total} <small>XP, ${esc(lvl.title)}</small></p>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(lvl.progress)}" aria-label="Keyingi darajagacha"><i style="--v:${lvl.progress}%"></i></div>
      <p class="muted">${lvl.nextTitle?`${esc(lvl.nextTitle)} darajasigacha ${lvl.xpToNext} XP`:'Eng yuqori daraja'}. Bugun ${xp.today}/${xp.dailyCap}, haftada ${xp.weekly} XP.</p>
      <div class="rows">
        <button type="button" class="row" data-home="achievements"><span class="grow">Yutuqlar</span><span class="muted">${ach.earned}/${ach.total}</span>${icon('next')}</button>
        <button type="button" class="row" data-home="rank"><span class="grow">Reyting</span>${icon('next')}</button>
      </div>
      <h3>XP qayerdan keldi</h3>
      ${src.length?`<dl class="st-src">${src.map(([k,v])=>`<div><dt>${esc(XP_SOURCE[k]||k)}</dt><dd>${v} XP</dd></div>`).join('')}</dl>`:'<p class="muted">Bu qurilmada hali XP yig\'ilmagan.</p>'}
    </section>
    <section class="st-months"><h2>Oy natijalari</h2>
      <p class="muted">Testlarning o'rtacha bali.</p>
      <div class="rows">${months.map(m=>`<a class="row st-m" href="#month-${m.n}"><b>${m.n}-oy. ${CFG.MONTHS[m.n].name}</b><span>${m.avg===null?'Test yo\'q':m.avg+'%'}</span><div class="progress"><i style="--v:${m.avg||0}%"></i></div><span class="muted">${m.done}/${m.total} dars</span></a>`).join('')}</div>
      ${rated.length>1?`<p>Eng kuchli: ${rated[0].n}-oy (${rated[0].avg}%).${weak.avg<80?` Ko'proq ishlash kerak: ${weak.n}-oy (${weak.avg}%).`:''}</p>`:''}
    </section>
    <section class="st-talk"><h2>Gapirish tarixi</h2>
      ${talks.length?`<p class="muted">Jami ${talks.length} ta mashq, ${speakLength(talkSec)}, ${talkWords} so'z.</p>
      <div class="rows">${talks.slice(0,5).map(speakRow).join('')}</div>
      ${talks.length>5?`<details><summary>Oldingi ${talks.length-5} ta mashq${icon('down')}</summary><div class="rows">${talks.slice(5).map(speakRow).join('')}</div></details>`:''}`
      :'<p class="muted">Hali gapirish mashqi yo\'q. Istagan darsning Gapirish bosqichida ovozingizni yozib ko\'ring.</p>'}
    </section>
  </div>`;
}

/* ── Sinxron holati ── belgi (eng_syncDirty) va ketayotgan so'rovdan o'qiladi, taxmin qilinmaydi */
let _syncTick=null,_syncFailed=false;
function syncState(){
  if(!navigator.onLine)return{text:getDirty()?'Internet yo\'q. O\'zgarishlar shu qurilmada saqlangan':'Internet yo\'q',tone:'warn',ic:'warn'};
  if(!getDirty())return{text:'Saqlandi',tone:'ok',ic:'check'};
  if(_syncFailed&&!_pushing)return{text:'Yuborilmadi. O\'zgarishlar shu qurilmada saqlangan',tone:'warn',ic:'warn',retry:true};
  return{text:'Yuborilmoqda',tone:'',ic:'repeat'};
}
function paintSync(){
  const el=document.getElementById('syncState');
  if(!el){clearInterval(_syncTick);_syncTick=null;return}
  const s=syncState(),key=s.text;
  if(el.dataset.key===key)return;
  el.dataset.key=key;
  el.className='st-sync'+(s.tone?' is-'+s.tone:'');
  el.innerHTML=`${icon(s.ic)}<span>${s.text}</span>${s.retry?'<button type="button" class="btn-text" data-home="sync">Qayta yuborish</button>':''}`;
}
/* Statistika ochilganda kutib turgan o'zgarish 30 soniyani kutmasdan yuboriladi */
async function syncNow(){
  _syncFailed=false;paintSync();
  let ok=true;
  for(let i=0;i<3&&getDirty()&&navigator.onLine;i++){
    const tok=getDirty();
    ok=await syncImmediate();
    if(ok||getDirty()===tok)break; // yuborish paytida yangi o'zgarish qo'shilgan bo'lsa, yana yuboriladi
  }
  _syncFailed=!ok;
  paintSync();
}
function mountStats(){
  paintSync();
  if(_syncTick)return;
  _syncTick=setInterval(paintSync,1000);
  syncNow();
}
window.addEventListener('online',paintSync);
window.addEventListener('offline',paintSync);

/* sidebar.js hali eski _dashView bilan ishlaydi: menyudagi bandlar manzilga o'tkaziladi.
   sidebar.js yangilangach (hisobotdagi kod) shu blok o'chiriladi. */
var _dashView='home',_dashViewSetByUser=false;
openDash=view=>navigateTo(view==='stats'?'stats':'dashboard');
updateSidebarActive=(base=>()=>{
  base();
  if(parseRoute(window.location.hash).view==='stats')document.querySelectorAll('[data-go="stats"]').forEach(el=>{el.classList.add('active');el.setAttribute('aria-current','page')});
})(updateSidebarActive);
