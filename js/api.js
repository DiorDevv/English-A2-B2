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
    document.body.appendChild(container);
  }
  const icons={success:'✅',error:'⚠️',info:'💡',warning:'⚡'};
  const t=document.createElement('div');
  t.className='toast toast-'+type;
  const iconSpan=t.appendChild(document.createElement('span'));
  iconSpan.className='toast-icon';
  iconSpan.textContent=icons[type]||'💡';
  const textSpan=t.appendChild(document.createElement('span'));
  textSpan.className='toast-text';
  textSpan.textContent=msg;
  const closeBtn=t.appendChild(document.createElement('button'));
  closeBtn.className='toast-close';
  closeBtn.textContent='✕';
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

const THEMES = [
  {id:'gold',label:'Oltin',clr:'#C9A96E',icon:'✨'},
  {id:'emerald',label:'Zumrad',clr:'#34D399',icon:'💚'},
  {id:'royal',label:'Binafsha',clr:'#A78BFA',icon:'💜'},
  {id:'ruby',label:'Yoqut',clr:'#FB7185',icon:'❤️'},
  {id:'sapphire',label:'Safir',clr:'#60A5FA',icon:'💙'},
];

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
  if (meta) meta.setAttribute('content', resolved === 'light' ? '#F7F5F0' : '#08090C');
}
function setMode(mode){
  localStorage.setItem('eng_mode', ['light','dark','auto'].includes(mode) ? mode : 'dark');
  applyMode();
  document.querySelectorAll('[data-mode-opt]').forEach(b => b.classList.toggle('active', b.dataset.modeOpt === getMode()));
}
window.setMode = setMode;
window.getMode = getMode;
if (_modeQuery) _modeQuery.addEventListener('change', () => { if (getMode() === 'auto') applyMode(); });

// Sahifa yuklanganda temani qo'llash
(function(){
  applyTheme(localStorage.getItem('eng_theme') || 'gold');
  applyMode();
})();

function showSettingsPanel(){
  let modal=document.getElementById('settingsModal');
  if(modal){modal.remove();return}
  const s={...getDefaultSettings(),...gst()};
  const u=gu();
  const voices=window.speechSynthesis?.getVoices().filter(v=>v.lang.startsWith('en'))||[];
  modal=document.createElement('div');
  modal.id='settingsModal';
  modal.style.cssText='position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)';
  modal.innerHTML=`
    <div style="max-width:580px;width:100%;max-height:90vh;overflow-y:auto;background:var(--bg2);border:1px solid var(--border2);border-radius:var(--radius-xl,20px);box-shadow:0 20px 60px rgba(0,0,0,.5);animation:panelIn .3s ease">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:1.2rem 1.4rem .6rem;border-bottom:1px solid var(--border2);position:sticky;top:0;background:var(--bg2);z-index:1;border-radius:var(--radius-xl,20px) var(--radius-xl,20px) 0 0">
        <span style="font-size:15px;font-weight:600;color:var(--text)">⚙️ Sozlamalar</span>
        <button class="toolbar-btn" onclick="document.getElementById('settingsModal').remove()" style="width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px">✕</button>
      </div>
      <div style="padding:1rem 1.4rem 1.4rem;display:flex;flex-direction:column;gap:1.2rem">

        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-lg,16px);padding:1rem 1.2rem">
          <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.8rem;display:flex;align-items:center;gap:6px">📋 Hisob</div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:12px;color:var(--text3);min-width:70px">Ism</span>
              <input id="sName" value="${esc(s.name||u?.name||'')}" placeholder="${esc(u?.name||'Ismingiz')}" style="flex:1;background:var(--bg4);border:1px solid var(--border2);border-radius:8px;padding:7px 10px;color:var(--text);font-size:12px;font-family:var(--font-sans);outline:none">
            </div>
            ${u?.level?`<div style="display:flex;align-items:center;gap:10px"><span style="font-size:12px;color:var(--text3);min-width:70px">Daraja</span><span style="flex:1;font-size:12px;color:var(--gold);font-weight:600">${esc(u.level)}</span></div>`:''}
            ${u?.email?`<div style="display:flex;align-items:center;gap:10px"><span style="font-size:12px;color:var(--text3);min-width:70px">Email</span><span style="flex:1;font-size:12px;color:var(--text2)">${esc(u.email)}</span></div>`:''}
          </div>
        </div>

        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-lg,16px);padding:1rem 1.2rem">
          <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.8rem;display:flex;align-items:center;gap:6px">🎯 Kundalik maqsadlar</div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${[
              {key:'dailyLessonsTarget',label:'📚 Darslar',min:0,max:10,val:s.dailyLessonsTarget},
              {key:'dailySpeakingTarget',label:'🎤 Speaking',min:0,max:10,val:s.dailySpeakingTarget},
              {key:'dailySrsTarget',label:'🧠 SRS',min:0,max:30,val:s.dailySrsTarget},
              {key:'dailyQuizTarget',label:'🎯 Test',min:0,max:10,val:s.dailyQuizTarget},
              {key:'dailyWritingTarget',label:'✍️ Writing',min:0,max:10,val:s.dailyWritingTarget},
            ].map(i=>`
              <div style="display:flex;align-items:center;gap:10px">
                <span style="font-size:12px;color:var(--text2);min-width:70px">${i.label}</span>
                <input type="range" id="s_${i.key}" min="${i.min}" max="${i.max}" step="1" value="${i.val}" style="flex:1;accent-color:var(--gold);height:4px" oninput="document.getElementById('sv_${i.key}').textContent=this.value">
                <span style="font-size:12px;color:var(--text);font-weight:600;min-width:24px;text-align:right;font-family:var(--font-mono)" id="sv_${i.key}">${i.val}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-lg,16px);padding:1rem 1.2rem">
          <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.8rem;display:flex;align-items:center;gap:6px">🔊 Ovoz sozlamalari</div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:12px;color:var(--text3);min-width:70px">Ovoz</span>
              <select id="sTtsVoice" style="flex:1;background:var(--bg4);border:1px solid var(--border2);border-radius:8px;padding:7px 10px;color:var(--text);font-size:12px;font-family:var(--font-sans);outline:none;cursor:pointer">
                ${voices.length?voices.map((v,i)=>`<option value="${i}"${s.ttsVoiceIdx===i?' selected':''}>${v.name} (${v.lang})</option>`).join(''):'<option value="0">Default</option>'}
              </select>
            </div>
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:12px;color:var(--text3);min-width:70px">Tezlik</span>
              <input type="range" id="sTtsRate" min="3" max="20" step="1" value="${Math.round((s.ttsRate||0.9)*10)}" style="flex:1;accent-color:var(--gold);height:4px" oninput="document.getElementById('sv_ttsRate').textContent=(this.value/10).toFixed(1)+'x'">
              <span style="font-size:12px;color:var(--text);font-weight:600;min-width:32px;text-align:right;font-family:var(--font-mono)" id="sv_ttsRate">${(s.ttsRate||0.9).toFixed(1)}x</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:12px;color:var(--text3);min-width:70px">Balandlik</span>
              <input type="range" id="sTtsPitch" min="5" max="20" step="1" value="${Math.round((s.ttsPitch||1.0)*10)}" style="flex:1;accent-color:var(--gold);height:4px" oninput="document.getElementById('sv_ttsPitch').textContent=(this.value/10).toFixed(1)">
              <span style="font-size:12px;color:var(--text);font-weight:600;min-width:32px;text-align:right;font-family:var(--font-mono)" id="sv_ttsPitch">${(s.ttsPitch||1.0).toFixed(1)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:12px;color:var(--text3);min-width:70px">Avto-o'qish</span>
              <button id="sAutoRead" onclick="const b=this;const v=b.dataset.active==='1'?'0':'1';b.dataset.active=v;b.textContent=v==='1'?'✅ Yoqilgan':'❌ O\'chirilgan';b.style.borderColor=v==='1'?'rgba(74,222,128,.3)':'var(--border2)';b.style.background=v==='1'?'rgba(74,222,128,.08)':'var(--bg4)'" data-active="${s.autoRead?'1':'0'}" style="flex:1;background:${s.autoRead?'rgba(74,222,128,.08)':'var(--bg4)'};border:1px solid ${s.autoRead?'rgba(74,222,128,.3)':'var(--border2)'};border-radius:8px;padding:7px 10px;color:var(--text);font-size:12px;font-family:var(--font-sans);cursor:pointer;text-align:center">${s.autoRead?'✅ Yoqilgan':'❌ O\'chirilgan'}</button>
            </div>
          </div>
        </div>

        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-lg,16px);padding:1rem 1.2rem">
          <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.8rem;display:flex;align-items:center;gap:6px">🎨 Tema</div>
          <div class="mode-switch" role="radiogroup" aria-label="Rejim">
            ${[['auto','🖥️','Avto'],['light','☀️','Yorug\''],['dark','🌙','Qorong\'i']].map(([id,ic,lb])=>`<button type="button" role="radio" data-mode-opt="${id}" aria-checked="${getMode()===id}" class="mode-opt${getMode()===id?' active':''}" onclick="setMode('${id}');this.parentNode.querySelectorAll('.mode-opt').forEach(b=>b.setAttribute('aria-checked',b===this))">${ic} ${lb}</button>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">
            ${[
              {id:'gold',label:'Oltin',clr:'#C9A96E'},
              {id:'emerald',label:'Zumrad',clr:'#34D399'},
              {id:'royal',label:'Binafsha',clr:'#A78BFA'},
              {id:'ruby',label:'Yoqut',clr:'#FB7185'},
              {id:'sapphire',label:'Safir',clr:'#60A5FA'},
            ].map(t=>`
              <div onclick="setTheme('${t.id}');document.querySelectorAll('.theme-opt').forEach(e=>e.style.borderColor='var(--border2)');this.style.borderColor='var(--gold)'" class="theme-opt" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:10px;cursor:pointer;border:1px solid ${s.theme===t.id?'var(--gold)':'var(--border2)'};background:var(--bg4);transition:all .25s cubic-bezier(.4,0,.2,1)" data-theme-id="${t.id}">
                <div style="width:24px;height:24px;border-radius:50%;background:${t.clr};box-shadow:0 0 12px ${t.clr}44"></div>
                <span style="font-size:9px;color:var(--text3);white-space:nowrap">${t.label}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-lg,16px);padding:1rem 1.2rem">
          <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.8rem;display:flex;align-items:center;gap:6px">🔔 Eslatmalar</div>
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:12px;color:var(--text3);min-width:70px">Kunlik eslatma</span>
            <button id="sReminders" onclick="const b=this;const v=b.dataset.active==='1'?'0':'1';b.dataset.active=v;b.textContent=v==='1'?'✅ Yoqilgan':'❌ O\'chirilgan';b.style.borderColor=v==='1'?'rgba(74,222,128,.3)':'var(--border2)';b.style.background=v==='1'?'rgba(74,222,128,.08)':'var(--bg4)'" data-active="${s.reminders!==false?'1':'0'}" style="flex:1;background:${s.reminders!==false?'rgba(74,222,128,.08)':'var(--bg4)'};border:1px solid ${s.reminders!==false?'rgba(74,222,128,.3)':'var(--border2)'};border-radius:8px;padding:7px 10px;color:var(--text);font-size:12px;font-family:var(--font-sans);cursor:pointer;text-align:center">${s.reminders!==false?'✅ Yoqilgan':'❌ O\'chirilgan'}</button>
          </div>
        </div>

        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-lg,16px);padding:1rem 1.2rem">
          <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.8rem;display:flex;align-items:center;gap:6px">📊 Ma'lumotlar</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button class="toolbar-btn" onclick="const d={settings:gst(),goals:JSON.parse(localStorage.getItem('dailyGoals')||'{}'),done:JSON.parse(localStorage.getItem('eng_done')||'[]'),stats:JSON.parse(localStorage.getItem('eng_appStats')||'{}')};const b=new Blob([JSON.stringify(d,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='english-progress-'+new Date().toISOString().split('T')[0]+'.json';a.click();URL.revokeObjectURL(b);toast('Ma\'lumotlar yuklab olindi','success')" style="font-size:11px;padding:6px 12px">📥 Eksport</button>
            <button class="toolbar-btn" onclick="if(confirm('Hamma ma\'lumotlarni o\'chirishni xohlaysizmi? Bu amalni qaytarib bo\'lmaydi!')){localStorage.removeItem('eng_done');localStorage.removeItem('eng_appStats');localStorage.removeItem('eng_speakHistory');clearDirty();localStorage.removeItem('srs_data');localStorage.removeItem('quizSRS');localStorage.removeItem('dailyGoals');localStorage.removeItem('writingJournal');['lessonsTarget','speakingTarget','srsTarget','quizTarget','writingTarget'].forEach(k=>localStorage.removeItem('eng_'+k));toast('Barcha ma\'lumotlar o\'chirildi','warning');location.reload()}" style="font-size:11px;padding:6px 12px;background:rgba(248,113,113,.08);border-color:rgba(248,113,113,.2);color:var(--red)">🗑 Ma'lumotlarni tozalash</button>
          </div>
        </div>

        <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-lg,16px);padding:1rem 1.2rem">
          <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.6rem;display:flex;align-items:center;gap:6px">ℹ️ Ilova haqida</div>
          <div style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--text3)">
            <div>English A2→B2 <span style="color:var(--text2)">v1.0</span></div>
            <div>${voices.length} ta ovoz mavjud · ${gu()?.role||'user'}</div>
          </div>
        </div>

        <button class="check-btn" onclick="saveSettingsPanel()" style="width:100%;justify-content:center;padding:10px;font-size:13px">💾 Saqlash</button>

      </div>
    </div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  document.body.appendChild(modal);
}

function saveSettingsPanel(){
  const cur=gst();
  const s={...getDefaultSettings(),theme:cur.theme||'gold'};
  s.name=document.getElementById('sName')?.value||'';
  s.dailyLessonsTarget=parseInt(document.getElementById('s_dailyLessonsTarget')?.value)||1;
  s.dailySpeakingTarget=parseInt(document.getElementById('s_dailySpeakingTarget')?.value)||2;
  s.dailySrsTarget=parseInt(document.getElementById('s_dailySrsTarget')?.value)||10;
  s.dailyQuizTarget=parseInt(document.getElementById('s_dailyQuizTarget')?.value)||1;
  s.dailyWritingTarget=parseInt(document.getElementById('s_dailyWritingTarget')?.value)||1;
  s.ttsVoiceIdx=parseInt(document.getElementById('sTtsVoice')?.value)||0;
  s.ttsRate=(parseInt(document.getElementById('sTtsRate')?.value)||9)/10;
  s.ttsPitch=(parseInt(document.getElementById('sTtsPitch')?.value)||10)/10;
  s.autoRead=document.getElementById('sAutoRead')?.dataset.active==='1';
  s.reminders=document.getElementById('sReminders')?.dataset.active==='1';
  sst(s);
  const u=gu();
  if(u&&s.name&&s.name!==(u.name||'')){
    u.name=s.name;
    su(u);
    if(typeof af==='function')af('/profile',{method:'PUT',body:JSON.stringify({name:s.name})}).catch(()=>{});
  }
  if(typeof window.applyTtsSettings==='function')window.applyTtsSettings();
  try{
    const all=JSON.parse(localStorage.getItem('dailyGoals')||'{}');
    const today=new Date().toISOString().split('T')[0];
    if(all[today]){
      all[today].lessonsTarget=s.dailyLessonsTarget;
      all[today].speakingTarget=s.dailySpeakingTarget;
      all[today].srsTarget=s.dailySrsTarget;
      all[today].quizTarget=s.dailyQuizTarget;
      all[today].writingTarget=s.dailyWritingTarget;
      localStorage.setItem('dailyGoals',JSON.stringify(all));
      if(typeof window.renderGoalBadge==='function')window.renderGoalBadge();
    }
  }catch(e){}
  document.getElementById('settingsModal')?.remove();
  toast('⚙️ Sozlamalar saqlandi','success',2000);
}

window.showSettingsPanel=showSettingsPanel;

document.addEventListener('DOMContentLoaded',startHeartbeat);
