/* ── Progress sinxroni ──
   Haqiqat manbai localStorage. eng_syncDirty (api.js) = server hali tasdiqlamagan o'zgarish belgisi:
   har o'zgarishda yangi qiymat oladi va faqat shu qiymat bilan yuborilgan to'liq holatga
   {saved:true} kelgandan keyin o'chadi. Shu sabab reload, ikkinchi tab va xatolikda o'zgarish yo'qolmaydi. */
const START_ACK_KEY=LS+'startAck';
const SYNC_DELAY=30000,SYNC_SOON=3000,SYNC_RETRY=60000,PULL_TTL=5*60*1000,KEEPALIVE_MAX=60*1024,SPEAK_MAX=50,XP_MAX=2147483647;
const _pageOwner=getOwner(); // sahifa shu user ma'lumoti bilan ochilgan
let _syncTimer=null,_pushing=null,_pulling=null,_lastPull=0,_hideTok=null;

/* Boshqa tabda boshqa user kirgan bo'lsa, bu sahifa server bilan gaplashmaydi */
function ownerOk(){return !!_pageOwner&&getOwner()===_pageOwner}

/* Server yoki localStorage'dan kelgan qiymat kutilgan turda bo'lmasa, bo'sh deb olinadi */
const _arr=v=>Array.isArray(v)?v:[];
const _obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const _isNum=v=>typeof v==='number'&&isFinite(v);
const _ids=v=>[...new Set(_arr(v).filter(n=>Number.isInteger(n)&&n>=1))];
const _achIds=v=>[...new Set(_arr(v).filter(a=>typeof a==='string'&&a&&a.length<=50))];
const _entries=v=>_arr(v).filter(h=>h&&typeof h==='object'&&!Array.isArray(h));
const _localXp=()=>Math.min(Math.max(getXP()||0,0),XP_MAX); // serverda xp INTEGER

/* ── Admin natijani tozalashi ──
   Server stats.resetAt (ms) ni yozadi, "Boshlash darsi" o'zgarganda resetMap={all,<dars>:ms} ham (backend/src/lib/progress-reset.js).
   eng_resetAck: shu brauzer bajargan oxirgi tozalash. U stats ichida emas, chunki v31 serverdagi stats.resetAt ni
   lokal natijani tozalamasdan ko'chirib oladi.
   eng_since: dars tugatish, ball va faollik vaqtlari. Tozalashdan keyin qilingani shu orqali ajratiladi. */
const RESET_ACK_KEY=LS+'resetAck';
const getResetAck=()=>Number(localStorage.getItem(RESET_ACK_KEY))||0;
const _ms=v=>_isNum(v)&&v>0?v:0;
function noteSince(mutate){
  try{
    const j=_obj(gll('since')),out={d:_obj(j.d),s:_arr(j.s),a:_arr(j.a)};
    mutate(out,Date.now());
    sll('since',{d:out.d,s:out.s.slice(-60),a:out.a.slice(-500)});
  }catch(e){console.warn('Harakat vaqti saqlanmadi:',e)}
}

/* Dars tugatildi. Avval tugagan dars qayta topshirilganda ham yoziladi: qurilma tozalashdan bexabar bo'lsa,
   lokal belgi eskisidan qolgan bo'ladi va yangi natija shu vaqt orqali saqlanadi */
function noteDone(id){noteSince((j,t)=>{j.d[id]=t})}

function scheduleSync(ms){
  if(_syncTimer)clearTimeout(_syncTimer);
  _syncTimer=setTimeout(()=>{_syncTimer=null;pushProgress()},ms);
}
/* Server nusxasi eskirgan: usiz yuborilgan to'liq holat boshqa qurilma natijasini bosadi */
const pullStale=()=>Date.now()-_lastPull>PULL_TTL;
/* Eskirgan nusxa o'zgarish bilanoq yangilanadi, shunda tab 30 s o'tmay yopilsa ham flushOnHide yubora oladi */
function markDirty(){touchDirty();if(pullStale())fetchProgress();scheduleSync(SYNC_DELAY)}
function syncImmediate(){
  if(_syncTimer){clearTimeout(_syncTimer);_syncTimer=null}
  return pushProgress();
}
/* tok bilan yuborilgan holat serverda: shundan beri o'zgarish bo'lmagan bo'lsa belgi o'chadi */
function ackDirty(tok){if(getDirty()===tok)clearDirty()}
/* Server tasdiqlagan boshlanish darsi: undan past qiymat kelsa, demak admin pasaytirgan */
function ackStart(n){if(ownerOk())localStorage.setItem(START_ACK_KEY,String(n))}

/* O'chirilgan speaking yozuvlari (oxirgi 50 ta id). Server tasdiqlagandan keyin ham saqlanadi: o'chirishdan
   oldin yuborilgan GET javobi (shu yoki boshqa tabda) keyin kelib, yozuvni qaytarishi mumkin */
function getSpeakDeleted(){return _arr(gll('speakDel')).map(String)}
function markSpeakDeleted(id){
  const del=getSpeakDeleted().filter(x=>x!==String(id));
  del.push(String(id));
  sll('speakDel',del.slice(-SPEAK_MAX));
}

/* Serverga doim to'liq holat ketadi: yutuq yoki XP alohida yuborilmaydi */
function collectProgress(){
  const p={
    done:_ids(getDone()),
    stats:_obj(getStats()),
    speakHistory:_entries(getSpeakHistory()),
    xp:_localXp(),
    achievements:_achIds(getAchievements())
  };
  const cl=_obj(gcl());
  if(cl.id)p.currentLesson=cl;
  if(getResetAck())p.resetAt=getResetAck();
  return p;
}

/* true = yuboriladigan narsa qolmadi */
function pushProgress(){
  if(_pushing)return _pushing;
  let retry=0; // keyingi urinishgacha ms; 0 = o'zi qayta urinmaydi
  _pushing=(async()=>{
    if(!getDirty())return true;
    if(!ownerOk()||!gt())return false;
    retry=SYNC_RETRY;
    if(!navigator.onLine)return false;
    try{
      // Sahifadagi birinchi yuborishdan oldin va uzoq tanaffusdan keyin boshqa qurilmadagi o'zgarishlar qo'shib olinadi
      if(pullStale()&&!await fetchProgress())return false;
      let tok=getDirty();
      const send=()=>af('/progress',{method:'POST',body:JSON.stringify(collectProgress())},{silent:true});
      const r=await send().catch(async e=>{
        if(!e||e.status!==409)throw e;
        // Admin natijani tozalagan, bu qurilma bilmagan: avval server holati olinadi, keyin bir marta qayta yuboriladi
        if(_pulling)await _pulling; // tozalashdan oldin so'ralgan bo'lishi mumkin
        if(!await fetchProgress())return {saved:false};
        tok=getDirty();
        return send();
      });
      if(!r){retry=0;return false} // 401: af sessiyani yopdi
      if(!r.saved)return false;
      ackDirty(tok);
      if(!getDirty())return true;
      retry=SYNC_SOON; // yuborish paytida yana o'zgarish bo'lgan
      return false;
    }catch(e){
      // 400 kabi doimiy xatoda bir xil so'rov takrorlanmaydi: keyingi o'zgarish yoki sahifa ochilishini kutadi
      if(e&&e.status===409)_lastPull=0;
      else if(e&&e.status>=400&&e.status<500&&e.status!==408&&e.status!==429)retry=0;
      console.warn('Progress yuborilmadi:',e);
      return false;
    }
  })().then(ok=>{
    _pushing=null;
    if(!ok&&retry&&getDirty()&&!_syncTimer)scheduleSync(retry);
    return ok;
  });
  return _pushing;
}
/* Chiqish oldidan: ketayotgan so'rov tugashini kutib, qolganini yuboradi */
async function flushProgress(){
  if(_pushing)await _pushing;
  return syncImmediate();
}

/* Sahifa yopilganda yoki yashirilganda: keepalive so'rov (beacon so'rovi Authorization sarlavhasini yubora olmaydi).
   Brauzer keepalive tanasini ~64 KB bilan cheklaydi: sig'masa katta maydonlar tashlab yuboriladi
   va belgi qoladi, to'liq holat keyingi ochilishda ketadi.
   Server nusxasi eskirgan bo'lsa ko'r-ko'rona yuborilmaydi, avval olinadi: yashirilgan tabda bu tugaydi,
   yopilgan tabda uziladi va belgi keyingi ochilishgacha qoladi. */
function flushOnHide(){
  const t=gt(),tok=getDirty();
  if(!t||!tok||tok===_hideTok||!ownerOk()||!navigator.onLine)return;
  if(pullStale()){pushProgress();return}
  const size=s=>new Blob([s]).size;
  const p=collectProgress();
  let body=JSON.stringify(p),full=true;
  for(const k of ['speakHistory','stats']){
    if(size(body)<=KEEPALIVE_MAX)break;
    delete p[k];full=false;body=JSON.stringify(p);
  }
  _hideTok=tok;
  fetch(API+'/progress',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','Authorization':'Bearer '+t},body})
    .then(r=>{if(r.status===409)_lastPull=0;if(r.ok&&full)ackDirty(tok);else _hideTok=null})
    .catch(()=>{_hideTok=null});
}
window.addEventListener('pagehide',flushOnHide);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushOnHide()});
window.addEventListener('online',()=>{if(getDirty())syncImmediate()});

window.addEventListener('storage',e=>{
  if(e.key===OWNER_KEY){if(e.newValue!==_pageOwner)location.reload();return} // boshqa tabda boshqa user kirdi
  if(e.key===LS+'done'||e.key===LS+'appStats'||e.key===LS+'speakHistory'){
    updateProgress?.();
    if(typeof renderLessonHeader==='function'&&currentLesson)renderLessonHeader();
  }
});

/* ── Birlashtirish: hech bir tomonning natijasi yo'qolmaydi ── */
function _maxNum(x,y){const a=_isNum(x),b=_isNum(y);return a&&b?Math.max(x,y):a?x:b?y:(x??y)}
function _mergeCounts(l,s){
  const out={..._obj(s)};
  for(const[k,v]of Object.entries(_obj(l)))out[k]=_maxNum(v,out[k]);
  return out;
}
/* scores va kunlik hisoblagichlar: kattasi; startDate: eng ertasi; lessons (dars joyi): mergeLessons; qolgani: lokal ustun */
function mergeStats(a,b){
  const l=_obj(a),s=_obj(b),out={...s,...l};
  if('lessons' in l||'lessons' in s){
    const m=mergeLessons(l.lessons,s.lessons);
    if(Object.keys(m).length)out.lessons=m;else delete out.lessons;
  }
  if(l.scores||s.scores)out.scores=_mergeCounts(l.scores,s.scores);
  if(l.activity||s.activity){
    const la=_obj(l.activity),sa=_obj(s.activity);
    out.activity={...sa};
    for(const d of Object.keys(la))out.activity[d]=_mergeCounts(la[d],sa[d]);
  }
  if(typeof l.startDate==='string'&&typeof s.startDate==='string')out.startDate=l.startDate<s.startDate?l.startDate:s.startDate;
  if(_ms(l.resetAt)||_ms(s.resetAt)){ // kattasi; resetMap o'z resetAt'i bilan birga yuradi
    const n=_ms(l.resetAt)>_ms(s.resetAt)?l:s;
    out.resetAt=n.resetAt;
    if(n.resetMap)out.resetMap=n.resetMap;else delete out.resetMap;
  }
  return out;
}
/* id bo'yicha birlashma, lokal ustun, oxirgi 50 ta. Shu qurilmada o'chirilgan yozuv serverdan qaytmaydi */
function mergeSpeakHistory(a,b){
  const del=new Set(getSpeakDeleted()),m=new Map();
  const key=h=>String(h.id??h.date+'|'+h.transcript);
  _entries(b).forEach(h=>{if(!del.has(key(h)))m.set(key(h),h)});
  _entries(a).forEach(h=>{
    const s=m.get(key(h))||{};
    m.set(key(h),{...s,...h,score:h.score??s.score??null});
  });
  return[...m.values()].sort((x,y)=>(Number(x.id)||0)-(Number(y.id)||0)).slice(-SPEAK_MAX);
}
/* Serverda bu brauzer hali bajarmagan tozalash bo'lsa, undan OLDINGI lokal natijani o'chiradi, keyingisini qoldiradi.
   Shundan keyin odatdagi birlashtirish davom etadi. Yangi tozalash bo'lmasa null qaytaradi va hech narsaga tegmaydi.
   Server o'chirmaydigan narsalar qoladi: yutuqlar, SRS, xato savollar, lug'at, writing, IELTS, maqsadlar.
   eng_resetAck oxirida yoziladi: yarmida uzilsa, keyingi safar boshidan bajariladi va natija bir xil chiqadi. */
function applyReset(d){
  const st=_obj(_obj(d.progress).stats),ack=getResetAck(),at=_ms(st.resetAt);
  if(at<=ack)return null;
  const map=st.resetMap?_obj(st.resetMap):null,all=map?_ms(map.all):at;
  // Vaqt belgilari qurilma soatida, resetAt server soatida: soat noto'g'ri bo'lsa farq hisobga olinadi
  const skew=_isNum(d.now)&&Math.abs(Date.now()-d.now)>60000?Date.now()-d.now:0;
  const full=all>ack?all+skew:0;
  const cut=id=>{const m=map?_ms(map[id]):0;return Math.max(full,m>ack?m+skew:0)}; // 0 = bu dars tozalanmagan
  const j=_obj(gll('since')),jd=_obj(j.d),js=_arr(j.s).filter(Array.isArray),ja=_arr(j.a).filter(Array.isArray);
  let kept=false;

  const oldDone=_arr(getDone()),newDone=oldDone.filter(id=>!cut(id)||jd[id]>cut(id)),reDone=newDone.filter(id=>cut(id));
  if(reDone.length)kept=true;
  sll('done',newDone);
  sll('speakDone',_arr(getSpeakDone()).filter(id=>!cut(id)||reDone.includes(id)));

  const old=_obj(getStats()),s=full?{}:{...old};
  const lessons={},scores={};
  for(const[id,rec]of Object.entries(_obj(old.lessons))){
    if(!cut(id))lessons[id]=rec;
    else if(_obj(rec).t>cut(id)){lessons[id]=rec;kept=true}
  }
  for(const[id,v]of Object.entries(_obj(old.scores))){
    if(!cut(id)){scores[id]=v;continue}
    const mine=js.filter(x=>x[0]>cut(id)&&String(x[1])===id&&_isNum(x[2])).map(x=>x[2]);
    if(mine.length){scores[id]=Math.max(...mine);kept=true}
  }
  if(Object.keys(lessons).length)s.lessons=lessons;else delete s.lessons;
  if(Object.keys(scores).length)s.scores=scores;else delete s.scores;
  if(full){
    // Tozalash kunidan keyingi kunlar butunicha qoladi, o'sha kunning o'zi faqat keyingi harakatlardan yig'iladi
    const t=new Date(full),last=[dayKey(t),t.toISOString().slice(0,10)].sort()[1],act={};
    for(const[day,v]of Object.entries(_obj(old.activity)))if(day>last)act[day]=v;
    for(const[ts,day,k,n]of ja)if(ts>full&&day<=last&&_isNum(n)){
      const o=act[day]||(act[day]={lessonsDone:0,quizzesPassed:0,quizAttempts:0,speakingCount:0});
      o[k]=(o[k]||0)+n;
    }
    const days=Object.keys(act).sort();
    if(days.length){s.activity=act;s.startDate=days[0];kept=true}
    const hist=_entries(getSpeakHistory()).filter(h=>Number(h.id)>full);
    if(hist.length)kept=true;
    sll('speakHistory',hist);
    rls('cl');
  }
  sll('appStats',s);
  for(let id=1;id<=LESSON_COUNT;id++)if(cut(id)&&!lessons[id])rls('lessonDraft_'+id);

  // XP: serverdagi qiymat va tozalashdan keyin shu qurilmada yig'ilgani (server uni hali qabul qilmagan)
  const gain=_arr(gll('xpLog')).reduce((n,e)=>n+(e&&e.ts>at+skew&&_isNum(e.amount)?e.amount:0),0);
  if(gain)kept=true;else localStorage.removeItem('eng_xpDaily');
  const claims=_obj(gll('xpClaims'));
  for(const key of Object.keys(claims)){const id=parseInt(key);if(cut(id)&&!reDone.includes(id))delete claims[key]}
  sll('xpClaims',claims);

  sll('since',{d:Object.fromEntries(Object.entries(jd).filter(([id,t])=>!cut(id)||t>cut(id))),s:js.filter(x=>!cut(x[1])||x[0]>cut(x[1])),a:ja.filter(x=>x[0]>full)});
  localStorage.setItem(RESET_ACK_KEY,String(at));
  return{kept,gain,reDone};
}
/* stable = GET davomida lokal holat o'zgarmagan (shu yoki boshqa tabda);
   fresh = stable va yuborilmagan o'zgarish yo'q, ya'ni server nusxasi ishonchli */
function applyServerProgress(d,stable,fresh){
  const p=_obj(d.progress),reset=applyReset(d);
  sll('done',_ids([..._arr(getDone()),..._arr(d.done),..._arr(p.done)]));
  sll('appStats',mergeStats(getStats(),p.stats));
  sll('speakHistory',mergeSpeakHistory(getSpeakHistory(),p.speakHistory));
  const cl=_obj(gcl()),serverCl=_obj(p.currentLesson);
  if(serverCl.id&&(fresh||!cl.id))sll('cl',serverCl);
  localStorage.setItem('eng_achievements',JSON.stringify(_achIds([..._arr(getAchievements()),..._arr(d.achievements)])));
  const sxp=_isNum(d.xp)&&d.xp>=0?Math.floor(d.xp):null,lxp=_localXp();
  let xp=sxp===null?lxp:fresh?sxp:Math.max(sxp,lxp);
  const start=Number.isInteger(d.startLesson)&&d.startLesson>=1?d.startLesson:0;
  if(reset){
    if(sxp!==null)xp=Math.min(sxp+reset.gain,XP_MAX);
    if(start){
      // Admin qo'ygan darsdan boshlab, faqat ketma-ket qayta tugatilgan darslar keyingisini ochadi
      let next=start;
      while(next<LESSON_COUNT&&reset.reDone.includes(next))next++;
      localStorage.setItem('eng_startLesson',String(next));
      ackStart(start);
    }
  }else if(start){
    const local=parseInt(localStorage.getItem('eng_startLesson'))||1;
    const ack=parseInt(localStorage.getItem(START_ACK_KEY))||0;
    if(stable&&ack&&start<ack){ // admin boshlanish darsini pasaytirgan
      localStorage.setItem('eng_startLesson',String(start));
      if(sxp!==null)xp=sxp;
      localStorage.removeItem('eng_xpDaily');
      try{
        const claims=JSON.parse(localStorage.getItem('eng_xpClaims')||'{}');
        for(const key of Object.keys(claims)){
          const lid=parseInt(key.split('_')[0]);
          if(!isNaN(lid)&&lid>=start)delete claims[key];
        }
        localStorage.setItem('eng_xpClaims',JSON.stringify(claims));
      }catch(_){localStorage.removeItem('eng_xpClaims')}
    }else localStorage.setItem('eng_startLesson',String(Math.max(local,start)));
    if(stable)ackStart(start);
  }
  localStorage.setItem('eng_xp',String(xp));
  /* Birlashgan dars joyi serverdagidan farq qiladi, ya'ni server orqada: yuboriladi. Serverdagi buzuq yozuv
     farq sanalmaydi (tashlanadi, lekin uni deb POST ketmaydi) */
  if(canonLessons(getStats().lessons)!==canonLessons(_obj(p.stats).lessons)||reset?.kept)markDirty();
  if(reset&&typeof updateProgress==='function')updateProgress();
}

/* Sinxronlanadigan lokal holatning izi: GET javobi kelguncha o'zgargan-o'zgarmaganini bilish uchun */
const SYNCED_KEYS=['done','appStats','speakHistory','cl','xp','achievements','startLesson','startAck'].map(k=>LS+k);
function localMark(){return SYNCED_KEYS.map(k=>localStorage.getItem(k)).join('\n')+'\n'+getDirty()}

/* true = server nusxasi olindi va lokal holatga qo'shildi */
function fetchProgress(){
  if(_pulling)return _pulling;
  if(!gt()||!navigator.onLine||!ownerOk())return Promise.resolve(false);
  const clean=!getDirty(),before=localMark(),ack=getResetAck();
  _pulling=(async()=>{
    try{
      const d=await af('/progress',{},{silent:true});
      if(!d||typeof d!=='object'||!ownerOk())return false;
      // Javob kelguncha boshqa tab tozalashni bajargan, javob esa undan oldingi: eski natijani qaytarib qo'yadi
      if(getResetAck()!==ack&&_ms(_obj(_obj(d.progress).stats).resetAt)<getResetAck())return false;
      const stable=localMark()===before;
      applyServerProgress(d,stable,stable&&clean);
      _lastPull=Date.now();
      return true;
    }catch(e){console.warn('Progress olinmadi:',e);return false}
  })().finally(()=>{_pulling=null});
  return _pulling;
}

/* Ochilgan darsni serverga yozadi. 409 = admin tozalagan, bu qurilma bilmagan: server holati olinadi va
   shundan keyin ham lokal dars oldinda bo'lsa, bir marta qayta yuboriladi */
async function pushStart(n,again){
  const body={startLesson:n};
  if(getResetAck())body.resetAt=getResetAck();
  try{
    const r=await af('/progress/update-start-lesson',{method:'PUT',body:JSON.stringify(body)},{silent:true});
    if(r&&r.saved)ackStart(n);
  }catch(e){
    if(!e||e.status!==409||again)return;
    if(_pulling)await _pulling; // tozalashdan oldin so'ralgan bo'lishi mumkin
    if(!await fetchProgress())return;
    const local=parseInt(localStorage.getItem('eng_startLesson'))||1;
    if(local>(parseInt(localStorage.getItem(START_ACK_KEY))||0))await pushStart(local,true);
  }
}

/* Oldingi sahifada yuborilmay qolgan o'zgarish */
if(getDirty())scheduleSync(SYNC_SOON);

(function(){
  const _sD=setDone;
  setDone=function(id){
    if (!isSpeakDone(id)) {
      setSpeakDone(id);
    }
    const wasDone = isDone(id);
    noteDone(id);
    _sD(id);markDirty();
    if (!wasDone) {
      var les=(window.ALL_LESSONS_DATA||[]).find(function(l){return l.id===id});
      xpAward('lessonDone', (les?les.title:'') + ' — dars tugatildi');
      const sl = parseInt(localStorage.getItem('eng_startLesson')) || 1;
      if (sl > 0 && id >= sl) {
        const next = Math.min(id + 1, LESSON_COUNT); // oxirgi darsdan keyingisi yo'q
        localStorage.setItem('eng_startLesson', String(next));
        pushStart(next);
      }
    }
    updateNavBtns();
    if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}
    return true;};
  const _sS=saveStats;
  saveStats=function(s){
    const was=_obj(_obj(getStats()).activity),inc=[];
    for(const[day,v]of Object.entries(_obj(_obj(s).activity)))for(const[k,n]of Object.entries(_obj(v))){
      const more=_isNum(n)?n-(Number(_obj(was[day])[k])||0):0;
      if(more>0)inc.push([day,k,more]);
    }
    _sS(s);
    if(inc.length)noteSince((j,t)=>{inc.forEach(x=>j.a.push([t,...x]))});
    markDirty();
  };
  const _rS=recordScore;
  recordScore=function(id,score){_rS(id,score);noteSince((j,t)=>{j.s.push([t,id,score])})};
  const _sSH=saveSpeakHistory;
  saveSpeakHistory=function(t,d,w,id){_sSH(t,d,w,id);markDirty();if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}};
})();
