/* ── Rus tili kursi natijasi ──
   Ingliz kursi natijasi, XP va reytingidan butunlay alohida.
   eng_ru = {rev, dev, c, s, data}: rev serverdagi nusxa raqami, dev shu brauzer belgisi, c o'zgarishlar soni,
     s server tasdiqlagan c. c>s bo'lsa yuborilmagan o'zgarish bor.
   data (serverda ham shu shakl, tekshiruvi backend/src/lib/ru-progress.js):
     resetAt: admin oxirgi tozalagan vaqt, faqat server yozadi
     lessons[id]: s:[bosqich, joy, vaqt]  a:{kalit:[qiymat, vaqt, to'g'ri topilganmi 0|1, takror pog'onasi, takror kuni]}
                  b:[eng yaxshi ball, vaqt]  f:[oxirgi tugatish balli, vaqt]  k:[suhbat, vaqt]
                  x:[o'tkazib yuborilganmi 0|1, vaqt]
     days[sana]: {dev: son}. Har qurilma o'z sonini yozadi, shuning uchun birlashganda hech biri yo'qolmaydi.
   eng_ruDraft = {id:{kalit:qiymat}}: yarim javoblar, serverga ketmaydi. */
window.RuState=(()=>{
const KEY=LS_PREFIX+'ru',DRAFT_KEY=LS_PREFIX+'ruDraft',PATH='/ru/progress';
const STEPS=['kirish','nazariya','qoida','sozlar','mashq','zanjir','ozim','suhbat','nutq','test','natija'];
const GAPS=[1,3,7,21]; // xato javob necha kundan keyin qaytadi; hammasidan o'tsa navbatdan chiqadi
const XP_ANSWER=1,XP_LESSON=20;
const DELAY=30000,SOON=2000,RETRY=60000,JITTER=30000,PULL_TTL=5*60*1000,KEEPALIVE_MAX=60*1024,T_MAX=1e14,DRAFT_MAX=5000;

/* ── Tozalash: kutilgan shaklda bo'lmagan yozuv tashlanadi ── */
const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const obj=v=>isObj(v)?v:{};
const int=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
const time=v=>int(v,T_MAX,1);
const okKey=k=>typeof k==='string'&&/^[\p{L}\p{N} _.:#/-]{1,60}$/u.test(k)&&!['__proto__','constructor','prototype','skip'].includes(k); // 'skip': o'tkazib yuborish avval javob bo'lib yozilgan, endi e'tiborsiz
const okId=k=>/^(?:0[ab]?|[1-9]\d?|100|[1-9]\.[1-9])$/.test(k); // \"1.1\": yangi kurs, bosqich.dars
const okDay=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const okAt=v=>int(v,9999)||okKey(v);
const okAns=v=>Array.isArray(v)&&v.length>=3&&v.length<=5&&['1','2','3'].includes(v[0])&&time(v[1])&&int(v[2],1)&&(v.length<4||int(v[3],4))&&(v.length<5||okDay(v[4]));
const okScore=v=>Array.isArray(v)&&v.length===2&&typeof v[0]==='number'&&v[0]>=0&&v[0]<=100&&time(v[1]);
const okSkip=v=>Array.isArray(v)&&v.length===2&&int(v[0],1)&&time(v[1]);
const okStep=v=>Array.isArray(v)&&v.length===3&&typeof v[0]==='string'&&/^[a-z0-9-]{1,20}$/.test(v[0])&&okAt(v[1])&&time(v[2]);
const pick=(o,ok)=>Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>ok(k,v)));
const isEmpty=o=>!Object.keys(o).length;
/* Savoli endi yo'q javob (drop): xato, lekin oxirgi pog'onada va kunsiz. Boshqa yo'l bilan bunday yozuv chiqmaydi.
   Yozuv o'chirilmaydi: o'chirilsa, boshqa qurilmadagi eski nusxasi birlashganda qaytib kelardi */
const isDropped=v=>v[0]==='2'&&v[3]===GAPS.length;

function clean(d){
  const out={lessons:{},days:{}},src=obj(d);
  if(time(src.resetAt))out.resetAt=src.resetAt;
  for(const[id,v]of Object.entries(obj(src.lessons))){
    if(!okId(id)||!isObj(v))continue;
    const l={},a=pick(v.a,(k,x)=>okKey(k)&&okAns(x));
    if(okStep(v.s))l.s=v.s;
    if(!isEmpty(a))l.a=a;
    for(const k of ['b','f','k'])if(okScore(v[k]))l[k]=v[k];
    if(okSkip(v.x))l.x=v.x;
    if(!isEmpty(l))out.lessons[id]=l;
  }
  for(const[day,v]of Object.entries(obj(src.days))){
    const n=pick(v,(dev,x)=>/^[a-z0-9]{1,12}$/.test(dev)&&int(x,1e6));
    if(okDay(day)&&!isEmpty(n))out.days[day]=n;
  }
  return out;
}
/* Kalitlar tartibiga bog'liq bo'lmagan ko'rinish: serverdagi jsonb tartibni o'zgartiradi */
const canon=v=>Array.isArray(v)?'['+v.map(canon)+']':isObj(v)?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k]))+'}':JSON.stringify(v);

/* ── Birlashtirish: tartibi va takrorlanishi natijani o'zgartirmaydi ── */
const RANK={2:0,1:1,3:2}; // vaqt teng bo'lsa: tuzatilgan > to'g'ri > xato
/* order: solishtiriladigan qiymatlar, oldingisi muhimroq; hammasi teng bo'lsa matni bo'yicha */
function top(a,b,order){
  if(!a||!b)return a||b;
  const x=order(a),y=order(b);
  for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]>y[i]?a:b;
  return canon(a)>=canon(b)?a:b;
}
function mergeAns(a,b){
  const n=top(a,b,v=>[v[1],RANK[v[0]],v[3]||0,v[4]||'']);
  if(!a||!b||n[2]||!(a[2]||b[2]))return n;
  const out=[...n];out[2]=1;return out; // bir marta to'g'ri topilgani (XP) yo'qolmaydi
}
const union=(a,b,fn)=>{
  const out={};
  for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})]))out[k]=fn((a||{})[k],(b||{})[k]);
  return out;
};
function mergeLesson(a,b){
  if(!a||!b)return a||b;
  const out={},put=(k,v)=>{if(v)out[k]=v};
  put('s',top(a.s,b.s,v=>[v[2],STEPS.indexOf(v[0])]));
  if(a.a||b.a)out.a=union(a.a,b.a,mergeAns);
  put('b',top(a.b,b.b,v=>v));
  put('k',top(a.k,b.k,v=>v));
  put('f',top(a.f,b.f,v=>[v[1],v[0]]));
  put('x',top(a.x,b.x,v=>[v[1],v[0]]));
  return out;
}
/* Admin tozalashi: undan oldingi yozuvlar o'chadi, keyin qilingani qoladi.
   at qurilma soatida; tozalash kunining soni faqat keyingi javoblardan qayta yig'iladi */
function trim(d,at,dev){
  const out={lessons:{},days:{}},day=dayKey(at);
  let today=0;
  for(const[id,v]of Object.entries(d.lessons)){
    const l={},a=pick(v.a,(k,x)=>x[1]>at&&!isDropped(x));
    if(!isEmpty(a)){l.a=a;today+=Object.values(a).filter(x=>dayKey(x[1])===day).length}
    for(const k of ['s','f','k','x'])if(v[k]&&v[k][v[k].length-1]>at)l[k]=v[k];
    if(l.f)l.b=v.b&&v.b[1]>at?v.b:l.f;
    if(!isEmpty(l))out.lessons[id]=l;
  }
  for(const[k,v]of Object.entries(d.days))if(k>day)out.days[k]=v;
  if(today)out.days[day]={[dev]:today};
  return out;
}
function merge(x,y,{dev='0',skew=0}={}){
  let a=clean(x),b=clean(y);
  const at=Math.max(a.resetAt||0,b.resetAt||0);
  if((a.resetAt||0)<at)a=trim(a,at+skew,dev);
  if((b.resetAt||0)<at)b=trim(b,at+skew,dev);
  const out={lessons:union(a.lessons,b.lessons,mergeLesson),days:union(a.days,b.days,(m,n)=>union(m,n,(i,j)=>Math.max(i||0,j||0)))};
  if(at)out.resetAt=at;
  return out;
}

/* ── Lokal nusxa ── */
const _owner=getOwner(); // sahifa shu user bilan ochilgan
const ownerOk=()=>getOwner()===_owner; // boshqa tabda boshqa user kirgan bo'lsa hech narsa o'qilmaydi va yozilmaydi
const fresh=()=>({rev:0,dev:Math.random().toString(36).slice(2,8)||'x',c:0,s:0,data:clean({})});
let _raw,_cache=null; // oxirgi o'qilgan matn va uning tahlili
let _mem=null;        // joy to'lib yozilmagan holat, sahifa xotirasida turadi

function parse(raw){
  let v=null;
  try{v=JSON.parse(raw)}catch(e){console.warn('eng_ru o\'qilmadi:',e)}
  if(!isObj(v))return fresh();
  const n=x=>int(x,Number.MAX_SAFE_INTEGER)?x:0;
  return{rev:n(v.rev),dev:/^[a-z0-9]{1,12}$/.test(v.dev)?v.dev:fresh().dev,c:n(v.c),s:n(v.s),data:clean(v.data)};
}
function read(){
  if(!ownerOk())return fresh();
  const raw=localStorage.getItem(KEY);
  if(!_cache||raw!==_raw){_cache=raw===null?fresh():parse(raw);_raw=raw}
  if(!_mem)return _cache;
  // Boshqa tab yozgani ham qo'shiladi
  return{..._mem,rev:Math.max(_mem.rev,_cache.rev),c:Math.max(_mem.c,_cache.c),data:merge(_mem.data,_cache.data,{dev:_mem.dev})};
}
function write(st){
  if(!ownerOk())return;
  const raw=JSON.stringify(st);
  try{localStorage.setItem(KEY,raw);_raw=raw;_cache=st;_mem=null}
  catch(e){
    _mem=st;
    console.warn('Rus tili natijasi brauzerga yozilmadi, joy to\'lgan:',e);
  }
}
const isDirty=()=>{const st=read();return st.c>st.s};

const _subs=new Set();
function emit(){_subs.forEach(fn=>{try{fn()}catch(e){console.error(e)}})}
function on(fn){_subs.add(fn);return()=>_subs.delete(fn)}

/* O'zgarish: nusxa olinadi, o'zgartiriladi, yoziladi, yuborishga qo'yiladi. fn false qaytarsa hech narsa bo'lmaydi */
function change(fn){
  if(!ownerOk())return;
  const st=JSON.parse(JSON.stringify(read()));
  if(fn(st.data,st)===false)return;
  st.c++;
  write(st);
  schedule(DELAY);
  emit();
}
const idOf=id=>{const k=String(id);if(okId(k))return k;console.warn('Dars raqami noto\'g\'ri:',id);return null};
const keyOf=k=>{const s=String(k);if(okKey(s))return s;console.warn('Javob kaliti noto\'g\'ri:',k);return null};
const lessonIn=(d,id)=>d.lessons[id]||(d.lessons[id]={});
/* Yangi harakat doim oldingisidan keyin: soati orqada qolgan qurilmada ham yangi javob ustun */
const after=t=>Math.max(Date.now(),(t||0)+1);
const later=days=>{const d=new Date();return dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()+days,12))};
function countDay(d,dev){const k=dayKey(),o=d.days[k]||(d.days[k]={});o[dev]=(o[dev]||0)+1}

/* ── Ommaviy amallar ── */
function lesson(id){
  const l=read().data.lessons[String(id)]||{};
  return{
    step:l.s?l.s[0]:null,at:l.s?l.s[1]:0,
    ans:Object.fromEntries(Object.entries(l.a||{}).filter(([,v])=>!isDropped(v)).map(([k,v])=>[k,v[0]])),
    score:l.b?l.b[0]:null,done:!!l.f,talk:l.k?l.k[0]:0,skip:!!(l.x&&l.x[0])
  };
}
function setStep(id,step,at=0){
  id=idOf(id);
  if(id===null||!STEPS.includes(step))return;
  if(!okAt(at))at=0;
  change(d=>{
    const l=lessonIn(d,id);
    if(l.s&&l.s[0]===step&&l.s[1]===at)return false;
    l.s=[step,at,after(l.s&&l.s[2])];
  });
}
function answer(id,key,val){
  id=idOf(id);key=keyOf(key);val=String(val);
  if(id===null||key===null||!RANK.hasOwnProperty(val))return;
  change((d,st)=>{
    const l=lessonIn(d,id),a=l.a||(l.a={}),old=a[key],rec=[val,after(old&&old[1]),val!=='2'||old&&old[2]?1:0];
    // Xato va tuzatilgan javob ertaga qaytadi. Navbatdagi savol darsda to'g'ri topilsa ham navbatda qoladi
    if(val==='2'||val==='3'&&!(old&&old[4]))rec.push(0,later(GAPS[0]));
    else if(old&&old.length>3)rec.push(...old.slice(3));
    a[key]=rec;
    countDay(d,st.dev);
  });
}
function review(id,key,ok){
  id=idOf(id);key=keyOf(key);
  if(id===null||key===null)return;
  change((d,st)=>{
    const l=lessonIn(d,id),a=l.a||(l.a={}),old=a[key];
    if(ok&&(!old||!old[4]||old[4]>dayKey()))return false; // muddati kelmagan: ikki marta bosilsa pog'ona sakramaydi
    const n=ok?(old[3]||0)+1:0;
    const val=!old?'2':ok&&old[0]==='2'?'3':old[0];
    a[key]=[val,after(old&&old[1]),ok||old&&old[2]?1:0,n];
    if(n<GAPS.length)a[key].push(later(GAPS[n]));
    countDay(d,st.dev);
  });
}
/* Dars mazmuni o'zgarib, savoli topilmaydigan kalitlar navbatdan va natijadan chiqadi. XP ham, kun ham qo'shilmaydi.
   Shu kalitga keyin yangi savol qo'yilib, javob berilsa, u odatdagidek yoziladi */
function drop(id,keys){
  id=idOf(id);
  if(id===null||!Array.isArray(keys))return;
  change(d=>{
    const a=(d.lessons[id]||{}).a||{},old=keys.map(String).filter(k=>Object.hasOwn(a,k)&&!isDropped(a[k]));
    if(!old.length)return false;
    old.forEach(k=>{a[k]=['2',after(a[k][1]),0,GAPS.length]});
  });
}
function finish(id,score){
  id=idOf(id);
  if(id===null)return;
  const n=Math.min(100,Math.max(0,Number(score)||0));
  change((d,st)=>{
    const l=lessonIn(d,id),t=after(l.f&&l.f[1]);
    l.f=[n,t];
    if(!l.b||n>l.b[0])l.b=[n,t];
    countDay(d,st.dev);
  });
  push(); // dars tugadi: kutilmaydi
}
/* Suhbat yoki gapirish natijasi 0..100, kattasi qoladi */
function talk(id,n){
  id=idOf(id);
  if(id===null||typeof n!=='number'||!(n>=0&&n<=100))return;
  change(d=>{
    const l=lessonIn(d,id);
    if(l.k&&l.k[0]>=n)return false;
    l.k=[n,after(l.k&&l.k[1])];
  });
}
/* Dars o'tkazib yuborildi (on=false qaytaradi). Bu o'qish emas: XP, kun va takrorlashga ta'sir qilmaydi */
function skip(id,on=true){
  id=idOf(id);
  if(id===null)return;
  change(d=>{
    const l=lessonIn(d,id),v=on?1:0;
    if((l.x?l.x[0]:0)===v)return false;
    l.x=[v,after(l.x&&l.x[1])];
  });
}
const outId=id=>/^\d+$/.test(id)?Number(id):id;
function summary(){
  const d=read().data,out={done:[],scores:{},days:{},xp:0};
  for(const[id,l]of Object.entries(d.lessons)){
    if(l.f){out.done.push(outId(id));out.xp+=XP_LESSON}
    if(l.b)out.scores[id]=l.b[0];
    // XP saqlanmaydi, natijadan hisoblanadi: qayta ishlash yoki ikki qurilma uni ikki marta bermaydi
    out.xp+=Object.values(l.a||{}).filter(v=>v[2]&&!isDropped(v)).length*XP_ANSWER;
  }
  out.done.sort((a,b)=>parseFloat(a)-parseFloat(b)||(String(a)<String(b)?-1:1));
  for(const[k,v]of Object.entries(d.days))out.days[k]=Object.values(v).reduce((n,x)=>n+x,0);
  return out;
}
/* Darslar oxirgi ish vaqti bo'yicha, yangisi oldin: tugagani tugatilgan vaqti, chalasi oxirgi bosqich vaqti bilan */
function recent(){
  return Object.entries(read().data.lessons).filter(([,l])=>l.f||l.s).map(([id,l])=>({id:outId(id),done:!!l.f,t:l.f?l.f[1]:l.s[2]}))
    .sort((a,b)=>b.t-a.t).map(({id,done})=>({id,done}));
}
/* Bugun takrorlanadigan savollar, eng ko'p kutgani oldin */
function due(){
  const now=dayKey(),list=[];
  for(const[id,l]of Object.entries(read().data.lessons))for(const[key,v]of Object.entries(l.a||{}))if(v[4]&&v[4]<=now)list.push([v[4],outId(id),key]);
  return list.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:parseFloat(a[1])-parseFloat(b[1])||(a[2]<b[2]?-1:1)).map(([,id,key])=>({id,key}));
}

/* ── Qoralama ── draft(id,key) o'qiydi, draft(id,key,val) yozadi; '' yoki null o'chiradi */
let _draftMem=null;
function drafts(){
  if(_draftMem)return _draftMem;
  try{return obj(JSON.parse(localStorage.getItem(DRAFT_KEY)))}catch{return{}}
}
function draft(id,key,...rest){
  id=idOf(id);key=keyOf(key);
  if(id===null||key===null||!ownerOk())return undefined;
  const all=drafts(),mine=obj(all[id]);
  if(!rest.length)return Object.hasOwn(mine,key)?mine[key]:undefined;
  let val=rest[0];
  if(typeof val==='string')val=val.slice(0,DRAFT_MAX);
  const next={...mine};
  if(val==null||val==='')delete next[key];else next[key]=val;
  const out={...all,[id]:next};
  if(isEmpty(next))delete out[id];
  try{localStorage.setItem(DRAFT_KEY,JSON.stringify(out));_draftMem=null}
  catch(e){_draftMem=out;console.warn('Qoralama saqlanmadi:',e)}
  return val;
}

/* ── Server bilan sinxron ── */
let _timer=null,_timerAt=0,_hold=0,_pushing=null,_pulling=null,_lastPull=0,_hidden=null;
/* Kutayotgan yuborish keyinga surilmaydi: uzluksiz mashqda ham har DELAY da bir marta ketadi.
   Server limiti IP bo'yicha (daqiqasiga 30), shuning uchun bitta Wi-Fi'dagi sinf uchun oraliq katta.
   _hold: xatodan keyin shu vaqtgacha o'zi urinmaydi, yangi javob ham uni tezlashtirmaydi */
function schedule(ms){
  const at=Math.max(Date.now()+ms,_hold);
  if(_timer){if(_timerAt<=at)return;clearTimeout(_timer)}
  _timerAt=at;
  _timer=setTimeout(()=>{_timer=null;push()},at-Date.now());
}
/* 429: bitta tarmoqdagi qurilmalar yana birga urinmasligi uchun tasodifiy qo'shimcha */
const retryMs=e=>RETRY+(e&&e.status===429?Math.floor(Math.random()*JITTER):0);
function backoff(ms){
  _hold=Date.now()+ms;
  if(_timer){clearTimeout(_timer);_timer=null}
  schedule(ms);
}
function adopt(d){
  const st=read(),skew=typeof d.now==='number'&&Math.abs(Date.now()-d.now)>60000?Date.now()-d.now:0;
  const server=clean(d.data),was=canon(st.data),reset=(server.resetAt||0)>(st.data.resetAt||0);
  /* Yuborilmagan o'zgarish yo'q bo'lsa, lokaldagining hammasi tozalashdan oldin serverda bo'lgan: vaqtga qaralmaydi.
     Aks holda soati oldinda qurilma yozgan yozuv "tozalashdan keyingi" ko'rinib, qaytib kelardi */
  const mine=reset&&st.c<=st.s?{}:st.data;
  const data=merge(mine,server,{dev:st.dev,skew}),next=canon(data);
  const same=next===canon(server),c=same||st.c>st.s?st.c:st.c+1;
  write({...st,data,rev:int(d.rev,Number.MAX_SAFE_INTEGER)?d.rev:0,c,s:same?c:st.s});
  if(reset){_draftMem=null;localStorage.removeItem(DRAFT_KEY)}
  if(!same)schedule(SOON);
  if(next!==was)emit();
}
/* true = serverdagi nusxa olindi va lokalga qo'shildi */
function pull(){
  if(_pulling)return _pulling;
  if(!gt()||!navigator.onLine||!ownerOk())return Promise.resolve(false);
  _pulling=(async()=>{
    try{
      const d=await af(PATH,{},{silent:true});
      if(!isObj(d)||!ownerOk())return false; // 401: af sessiyani yopdi
      adopt(d);
      _lastPull=Date.now();
      return true;
    }catch(e){console.warn('Rus tili natijasi olinmadi:',e);return false}
  })().finally(()=>{_pulling=null});
  return _pulling;
}
const bodyOf=st=>JSON.stringify({data:st.data,rev:st.rev});
/* true = yuborilmagan narsa qolmadi */
function push(){
  if(_pushing)return _pushing;
  let retry=0; // keyingi urinishgacha ms; 0 = o'zi qayta urinmaydi
  _pushing=(async()=>{
    if(!isDirty())return true;
    if(!gt()||!ownerOk())return false;
    if(!navigator.onLine)return false; // 'online' hodisasi yuboradi
    retry=RETRY;
    try{
      for(let i=0;i<3;i++){
        const st=read();
        let r;
        try{r=await af(PATH,{method:'POST',body:bodyOf(st)},{silent:true})}
        catch(e){
          if(!e||e.status!==409)throw e;
          // Boshqa qurilma yozgan yoki admin tozalagan: server nusxasi qo'shib olinadi va qayta yuboriladi
          if(_pulling)await _pulling; // eskirgan javob bo'lishi mumkin
          if(!await pull())return false;
          if(!isDirty())return true;
          continue;
        }
        if(!isObj(r)){retry=0;return false} // 401: af sessiyani yopdi
        if(!ownerOk())return false;
        const now=read();
        write({...now,rev:int(r.rev,Number.MAX_SAFE_INTEGER)?r.rev:now.rev,s:Math.max(now.s,st.c)});
        if(!isDirty())return true;
        retry=SOON; // yuborish paytida yana o'zgarish bo'lgan
        return false;
      }
    }catch(e){
      // 400 kabi doimiy xatoda bir xil so'rov takrorlanmaydi: keyingi o'zgarishni kutadi
      retry=e&&e.status>=400&&e.status<500&&e.status!==408&&e.status!==429?0:retryMs(e);
      console.warn('Rus tili natijasi yuborilmadi:',e);
    }
    return false;
  })().then(ok=>{
    _pushing=null;
    if(ok)_hold=0;
    else if(retry&&ownerOk()&&isDirty())retry===SOON?schedule(SOON):backoff(retry);
    return ok;
  });
  return _pushing;
}
/* Sahifa yopilganda: keepalive so'rov. Brauzer uni ~64 KB bilan cheklaydi, kattasi oddiy so'rov bilan ketadi:
   sahifa yashirilganda (boshqa tab, ekran o'chishi) u tugaydi, yopilganda uzilishi mumkin. Uzilsa belgi qoladi va
   natija keyingi ochilishda yuboriladi */
function flushOnHide(){
  const t=gt();
  if(!t||!ownerOk()||!navigator.onLine||!isDirty())return;
  const st=read(),body=bodyOf(st);
  if(st.c===_hidden)return;
  if(new Blob([body]).size>KEEPALIVE_MAX){
    // Oldingi so'rov hali ketayotgan bo'lsa, unga kirmay qolgan javoblar uning ortidan darrov ketadi
    if(_pushing)_pushing.then(()=>{if(Date.now()>=_hold)push()});else push();
    return;
  }
  _hidden=st.c;
  fetch(API+PATH,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','Authorization':'Bearer '+t},body})
    .then(async r=>{
      if(!r.ok)throw Object.assign(new Error('HTTP '+r.status),{status:r.status});
      const d=await r.json(),now=read();
      if(ownerOk()&&int(d.rev,Number.MAX_SAFE_INTEGER))write({...now,rev:Math.max(now.rev,d.rev),s:Math.max(now.s,st.c)});
    })
    .catch(e=>{
      _hidden=null;
      if(ownerOk()&&isDirty())e.status===409?schedule(SOON):backoff(retryMs(e));
    });
}
window.addEventListener('pagehide',flushOnHide);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)flushOnHide();
  else if(Date.now()-_lastPull>PULL_TTL)pull();
});
window.addEventListener('online',()=>{if(isDirty())push();else pull()});
window.addEventListener('storage',e=>{
  if(e.key===OWNER_KEY){if(e.newValue!==_owner)location.reload();return}
  if(e.key===KEY)emit();
});
/* Ochilishda: serverdagi nusxa olinadi, oldingi safar yuborilmay qolgani ketadi */
if(gt()&&_owner){
  if(isDirty())schedule(SOON);
  document.addEventListener('DOMContentLoaded',()=>{pull()});
}

return{STEPS,lesson,setStep,answer,finish,talk,skip,summary,recent,due,review,drop,draft,pull,push,on,merge};
})();
