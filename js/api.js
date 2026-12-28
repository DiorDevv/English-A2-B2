const LS_PREFIX=CFG.LS_PREFIX;
const API=CFG.API_BASE;
window.P=LS_PREFIX;

/* ── localStorage migration: all keys → eng_* prefixed ── */
(function migrateLS(){
  const legacy=[
    'token','user','done','appStats','speakHistory','cl',
    'aiTutorMode','aiTutorLesson','aiTutorHistory',
    'writingJournal','dailyGoals','srs_data','quizSRS'
  ];
  let migrated=false;
  legacy.forEach(k=>{
    const prefixed=LS_PREFIX+k;
    if(localStorage.getItem(k)!==null && localStorage.getItem(prefixed)===null){
      localStorage.setItem(prefixed,localStorage.getItem(k));
      migrated=true;
    }
    try{
      const lsKeys=Object.keys(localStorage);
      const vocabKeys=lsKeys.filter(x=>/^vocab_\d+$/.test(x));
      vocabKeys.forEach(vk=>{
        if(localStorage.getItem(LS_PREFIX+vk)===null){
          localStorage.setItem(LS_PREFIX+vk,localStorage.getItem(vk));
          migrated=true;
        }
      });
    }catch(e){console.warn('localStorage migration error:',e)}
  });
  if(migrated && typeof console==='object') console.log('localStorage: legacy keys → eng_*');
})();

function gls(k){return localStorage.getItem(LS_PREFIX+k)||localStorage.getItem(k)}
function sls(k,v){localStorage.setItem(LS_PREFIX+k,v);localStorage.removeItem(k)}
function rls(k){localStorage.removeItem(LS_PREFIX+k);localStorage.removeItem(k)}
function gll(k){try{return JSON.parse(gls(k))}catch{return null}}
function sll(k,v){sls(k,JSON.stringify(v))}

function gt(){return gls('token')}
function st(t){sls('token',t)}
function ctSafe(){rls('token');rls('user')}
function gu(){return gll('user')}
function su(u){sll('user',u)}

/* ── Lokal ma'lumot egasi ──
   eng_owner: brauzerdagi progress qaysi user'niki ekani. Chiqishda o'chmaydi, shuning uchun
   o'sha user qaytsa hammasi joyida turadi; boshqa user kirsa oldingisining ma'lumoti o'chiriladi. */
const OWNER_KEY=LS_PREFIX+'owner',DIRTY_KEY=LS_PREFIX+'syncDirty';
const DEVICE_KEYS=['token','user','owner','theme','mode'].map(k=>LS_PREFIX+k).concat('token','user');
function isUserKey(k){return !DEVICE_KEYS.includes(k)}
function getOwner(){return localStorage.getItem(OWNER_KEY)}

/* eng_syncDirty: server hali tasdiqlamagan o'zgarish belgisi, har o'zgarishda yangi qiymat oladi */
let _dirtyMem=null; // localStorage'ga yozib bo'lmasa, belgi sahifa xotirasida turadi
function getDirty(){return _dirtyMem||localStorage.getItem(DIRTY_KEY)}
function touchDirty(){
  const tok=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  try{localStorage.setItem(DIRTY_KEY,tok);_dirtyMem=null}
  catch(e){_dirtyMem=tok;console.warn('Sinxron belgisi saqlanmadi:',e)}
}
function clearDirty(){_dirtyMem=null;localStorage.removeItem(DIRTY_KEY)}

function switchOwner(id){
  Object.keys(localStorage).filter(isUserKey).forEach(k=>localStorage.removeItem(k));
  _dirtyMem=null;
  localStorage.setItem(OWNER_KEY,id);
}
/* Barcha kirish yo'llari (parol, kod, Google, Telegram, ro'yxatdan o'tish) shu funksiyadan o'tadi */
function startSession(token,user){
  if(!token||!user||user.id==null)throw new Error('Server xatoligi');
  const id=String(user.id);
  if(getOwner()!==id)switchOwner(id);
  st(token);su(user);
}
/* v30 dan o'tish: kirib turgan user'ning lokal ma'lumoti o'ziga biriktiriladi va bir marta yuboriladi.
   Egasi boshqa bo'lsa (startSession'siz kirilgan), oldingi user ma'lumoti o'chiriladi. */
(function claimOwner(){
  const u=gu(),own=getOwner();
  if(!u||u.id==null)return;
  const id=String(u.id);
  if(own){if(own!==id)switchOwner(id);return}
  localStorage.setItem(OWNER_KEY,id);
  if(u.role!=='admin')touchDirty();
})();
function gcl(){return gll('cl')}
function scl(l){sll('cl',l)}

/* Public app config / feature flags (cached per page load) */
let _appConfigPromise=null;
function getAppConfig(){
  if(!_appConfigPromise){
    _appConfigPromise=fetch(API+'/auth/config').then(r=>r.ok?r.json():{}).catch(()=>({}));
  }
  return _appConfigPromise;
}
window.getAppConfig=getAppConfig;

/* Google Identity Services: injected only when a client ID is configured.
   No SRI hash — Google updates this script in place, so a pinned hash breaks sign-in. */
function loadGoogleSignIn(el,clientId,callback,text){
  if(!el||!clientId)return;
  const render=()=>{
    google.accounts.id.initialize({client_id:clientId,callback});
    google.accounts.id.renderButton(el,{theme:'outline',size:'large',width:el.clientWidth||320,shape:'pill',text:text||'signin_with',locale:'uz'});
  };
  if(window.google?.accounts?.id){render();return}
  const s=document.createElement('script');
  s.src='https://accounts.google.com/gsi/client';
  s.async=true;
  s.onload=render;
  s.onerror=()=>{el.closest('#socialBlock')?.setAttribute('hidden','')};
  document.head.appendChild(s);
}
window.loadGoogleSignIn=loadGoogleSignIn;

function toast(msg,type='info',duration=3500){
  let container=document.getElementById('toastContainer');
  if(!container){
    container=document.createElement('div');
    container.id='toastContainer';
    container.className='toast-container';
    container.setAttribute('role','status');
    container.setAttribute('aria-live','polite');
    document.body.appendChild(container);
  }
  const icons={success:'check',error:'warn',info:'info',warning:'info'};
  const t=document.createElement('div');
  t.className='toast toast-'+type;
  const iconSpan=t.appendChild(document.createElement('span'));
  iconSpan.className='toast-icon';
  iconSpan.innerHTML=typeof icon==='function'?icon(icons[type]||'info'):'';
  const textSpan=t.appendChild(document.createElement('span'));
  textSpan.className='toast-text';
  textSpan.textContent=String(msg).replace(/^(?:\p{Extended_Pictographic}|\uFE0F|\u200D|\s)+|(?:\p{Extended_Pictographic}|\uFE0F|\u200D|\s)+$/gu,'');
  const closeBtn=t.appendChild(document.createElement('button'));
  closeBtn.type='button';
  closeBtn.className='icon-btn toast-close';
  closeBtn.setAttribute('aria-label','Yopish');
  closeBtn.innerHTML=typeof icon==='function'?icon('x'):'×';
  closeBtn.onclick=()=>{t.classList.add('removing');setTimeout(()=>t.remove(),250)};
  container.appendChild(t);
  setTimeout(()=>{t.classList.add('removing');setTimeout(()=>t.remove(),250)},duration);
}

async function af(path,opts={},extra={}){
  const h={'Content-Type':'application/json',...opts.headers};
  const t=gt();
  if(t)h['Authorization']='Bearer '+t;
  try{
    const res=await fetch(CFG.API_BASE+path,{...opts,headers:h});
    if(res.status===401){ctSafe();if(!window.location.pathname.includes('login'))window.location='/login.html';return null}
    const txt=await res.text();let d;try{d=JSON.parse(txt)}catch{throw Object.assign(new Error(txt&&txt.length<200?txt:'Server xatoligi'),{status:res.status})}
    if(!res.ok) throw Object.assign(new Error(d.error||'Server xatoligi'),{status:res.status});
    return d;
  }catch(e){
    if(!extra.silent&&typeof toast==='function')toast(e.message&&e.message.length<200?e.message:'Xatolik yuz berdi','error',5000);
    throw e;
  }
}

window.addEventListener('unhandledrejection',e=>{
  if(e.reason&&typeof toast==='function')toast(e.reason.message||'Kutilmagan xatolik','error');
});

/* Chiqish: avval yuborilmagan o'zgarishlar jo'natiladi (ko'pi bilan 3 s), keyin faqat token va user o'chadi.
   Progress eng_owner bilan qoladi; yuborilmay qolgani shu user qayta kirganda yuboriladi. */
let _loggingOut=false;
async function handleLogout(){
  if(_loggingOut)return;
  _loggingOut=true;
  if(_heartbeatTimer){clearInterval(_heartbeatTimer);_heartbeatTimer=null}
  if(typeof flushProgress==='function'&&getDirty()){
    toast('O\'zgarishlar saqlanmoqda...','info',3000);
    try{await Promise.race([flushProgress(),new Promise(r=>setTimeout(r,3000))])}catch(e){}
  }
  ctSafe();
  window.location='/login.html';
}

let _heartbeatTimer=null;
function startHeartbeat(){
  if(_heartbeatTimer) return;
  if(!gt()) return;
  const send=async()=>{
    try{
      const t=gt();
      if(!t) return;
      const h={'Content-Type':'application/json','Authorization':'Bearer '+t};
      const r=await fetch(CFG.API_BASE+'/auth/heartbeat',{method:'POST',headers:h});
      if(r.status===401){ctSafe();if(!window.location.pathname.includes('login'))window.location='/login.html'}
    }catch(e){console.warn('Heartbeat error:',e)}
  };
  send();
  _heartbeatTimer=setInterval(send,60000);
  if(typeof window.__hbCleanup==='function')window.__hbCleanup();
  window.__hbCleanup=function(){if(_heartbeatTimer){clearInterval(_heartbeatTimer);_heartbeatTimer=null}};
  window.addEventListener('beforeunload',window.__hbCleanup);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&_heartbeatTimer){clearInterval(_heartbeatTimer);_heartbeatTimer=null}
    else if(!document.hidden&&gt()&&!_heartbeatTimer)startHeartbeat();
  });
}

async function checkAuth(){
  const t=gt();
  if(!t){window.location='/login.html';return null}
  try{
    const d=await af('/auth/me');
    if(!d||!d.user){ctSafe();window.location='/login.html';return null}
  }catch(e){
    console.warn('Auth check failed:',e);
    if(!navigator.onLine) return true;
    ctSafe();window.location='/login.html';return null
  }
  return true;
}

async function sl(path,body){
  const res=await fetch(CFG.API_BASE+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const txt=await res.text();let d;try{d=JSON.parse(txt)}catch{throw new Error(txt&&txt.length<200?txt:'Server xatoligi')}
  if(!res.ok) throw new Error(d.error||'Server xatoligi');
  startSession(d.token,d.user);
  window.location='/';
}

async function handleGoogleLogin(response){
  try{
    await sl('/auth/google',{credential:response.credential});
  }catch(e){
    const err=document.getElementById('authError');
    if(err){err.textContent=e.message;err.classList.add('show')}
  }
}

async function handleTelegramLogin(tgUser){
  try{
    await sl('/auth/telegram',tgUser);
  }catch(e){
    const err=document.getElementById('authError');
    if(err){err.textContent=e.message;err.classList.add('show')}
  }
}

/* === Settings === */
const SETTINGS_KEY=LS_PREFIX+'settings';

function gst(){try{const d=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}');return{...d}}catch{return{}}}
function sst(s){localStorage.setItem(SETTINGS_KEY,JSON.stringify(s))}

function getDefaultSettings(){
  return{
    name:'',level:'A2',
    dailyLessonsTarget:1,dailySpeakingTarget:2,dailySrsTarget:10,dailyQuizTarget:1,dailyWritingTarget:1,
    ttsRate:0.9,ttsPitch:1.0,autoRead:false,
    theme:'gold'
  };
}

/* Accent theme (gold/emerald/...) and colour mode (light/dark/auto) are independent. */
function applyTheme(themeId){
  let id = themeId || localStorage.getItem('eng_theme') || 'gold';
  if (id === 'light') { id = 'gold'; setMode('light'); }   // legacy value
  document.documentElement.setAttribute('data-theme', id);
  localStorage.setItem('eng_theme', id);
}

function setTheme(themeId){
  if (themeId === 'light' || themeId === 'dark') { setMode(themeId); return; }  // legacy callers
  applyTheme(themeId);
  const s = gst();
  s.theme = themeId;
  sst(s);
  document.querySelectorAll('[data-theme-id]').forEach(b => b.setAttribute('aria-checked', b.dataset.themeId === themeId));
}

const _modeQuery = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
function getMode(){ return localStorage.getItem('eng_mode') || 'dark'; }
function resolveMode(mode){
  if (mode === 'auto') return _modeQuery && _modeQuery.matches ? 'light' : 'dark';
  return mode === 'light' ? 'light' : 'dark';
}
function applyMode(){
  const resolved = resolveMode(getMode());
  document.documentElement.setAttribute('data-mode', resolved);
  const meta = document.querySelector('meta[name="theme-color"]');
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim();
  if (meta && bg) meta.setAttribute('content', bg);
}
function setMode(mode){
  localStorage.setItem('eng_mode', ['light','dark','auto'].includes(mode) ? mode : 'dark');
  applyMode();
  document.querySelectorAll('[data-mode-opt]').forEach(b => {
    const on = b.dataset.modeOpt === getMode();
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', on);
  });
}
window.setMode = setMode;
window.getMode = getMode;
if (_modeQuery) _modeQuery.addEventListener('change', () => { if (getMode() === 'auto') applyMode(); });

// Sahifa yuklanganda temani qo'llash
(function(){
  applyTheme(localStorage.getItem('eng_theme') || 'gold');
  applyMode();
})();

/* Sozlamalar oynasi: js/settings.js */

document.addEventListener('DOMContentLoaded',startHeartbeat);
