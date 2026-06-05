const LS_PREFIX='eng_';
window.P=LS_PREFIX;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/`/g,'&#96;')}
const API=window.location.origin+'/api';
function gt(){return localStorage.getItem(LS_PREFIX+'token')||localStorage.getItem('token')}
function st(t){localStorage.setItem(LS_PREFIX+'token',t);localStorage.removeItem('token')}
function cu(){Object.keys(localStorage).filter(k=>k.startsWith(LS_PREFIX)||k==='token'||k==='user'||k==='done'||k==='appStats'||k==='speakHistory'||k==='cl').forEach(k=>localStorage.removeItem(k))}
function ct(){cu()}
function ctSafe(){localStorage.removeItem(LS_PREFIX+'token');localStorage.removeItem(LS_PREFIX+'user');localStorage.removeItem('token');localStorage.removeItem('user')}
function gu(){try{return JSON.parse(localStorage.getItem(LS_PREFIX+'user')||localStorage.getItem('user'))}catch{return null}}
function su(u){localStorage.setItem(LS_PREFIX+'user',JSON.stringify(u));localStorage.removeItem('user')}
function gcl(){try{return JSON.parse(localStorage.getItem(LS_PREFIX+'cl')||localStorage.getItem('cl'))}catch{return null}}
function scl(l){localStorage.setItem(LS_PREFIX+'cl',JSON.stringify(l));localStorage.removeItem('cl')}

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

async function flp(){
  const t=gt();if(!t)return;
  try{
    const d=await af('/progress',{},{silent:true});
    if(d&&d.progress){
      const p=d.progress;
      if(p.done&&p.done.length){
        const local=(()=>{try{return JSON.parse(localStorage.getItem(LS_PREFIX+'done')||localStorage.getItem('done')||'[]')}catch{return[]}})();
        const merged=[...new Set([...local,...p.done])];
        localStorage.setItem(LS_PREFIX+'done',JSON.stringify(merged));
        localStorage.removeItem('done');
      }
      if(p.stats&&Object.keys(p.stats).length){localStorage.setItem(LS_PREFIX+'appStats',JSON.stringify(p.stats));localStorage.removeItem('appStats')}
      if(p.speakHistory&&p.speakHistory.length){localStorage.setItem(LS_PREFIX+'speakHistory',JSON.stringify(p.speakHistory));localStorage.removeItem('speakHistory')}
      if(p.currentLesson&&p.currentLesson.id){localStorage.setItem(LS_PREFIX+'cl',JSON.stringify(p.currentLesson));localStorage.removeItem('cl')}
    }
  }catch(e){console.error('syncProgress error:',e)}
}

async function af(path,opts={},extra={}){
  const h={'Content-Type':'application/json',...opts.headers};
  const t=gt();
  if(t)h['Authorization']='Bearer '+t;
  try{
    const res=await fetch(API+path,{...opts,headers:h});
    if(res.status===401){ctSafe();if(!window.location.pathname.includes('login'))window.location='/login.html';return null}
    const txt=await res.text();let d;try{d=JSON.parse(txt)}catch{throw new Error(txt&&txt.length<200?txt:'Server xatoligi')}
    if(!res.ok) throw new Error(d.error||'Server xatoligi');
    return d;
  }catch(e){
    if(!extra.silent&&typeof toast==='function')toast(e.message&&e.message.length<200?e.message:'Xatolik yuz berdi','error',5000);
    throw e;
  }
}

window.addEventListener('unhandledrejection',e=>{
  if(e.reason&&typeof toast==='function')toast(e.reason.message||'Kutilmagan xatolik','error');
});

function handleLogout(){cu();if(_heartbeatTimer){clearInterval(_heartbeatTimer);_heartbeatTimer=null}window.location='/login.html'}

let _heartbeatTimer=null;
function startHeartbeat(){
  if(_heartbeatTimer) return;
  if(!gt()) return;
  const send=async()=>{
    try{
      const t=gt();
      if(!t) return;
      const h={'Content-Type':'application/json','Authorization':'Bearer '+t};
      const r=await fetch(API+'/auth/heartbeat',{method:'POST',headers:h});
      if(r.status===401){ctSafe();if(!window.location.pathname.includes('login'))window.location='/login.html'}
    }catch(e){console.error('Heartbeat error:',e)}
  };
  send();
  _heartbeatTimer=setInterval(send,60000);
  window.addEventListener('beforeunload',()=>{
    if(_heartbeatTimer){clearInterval(_heartbeatTimer);_heartbeatTimer=null}
  });
}

async function checkAuth(){
  const t=gt();
  if(!t){window.location='/login.html';return null}
  try{
    const d=await af('/auth/me');
    if(!d||!d.user){ctSafe();window.location='/login.html';return null}
    su(d.user);
    return d.user;
  }catch{ctSafe();window.location='/login.html';return null}
}

async function sl(path,body){
  const res=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const txt=await res.text();let d;try{d=JSON.parse(txt)}catch{throw new Error(txt&&txt.length<200?txt:'Server xatoligi')}
  if(!res.ok) throw new Error(d.error||'Server xatoligi');
  st(d.token);su(d.user);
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

document.addEventListener('DOMContentLoaded',startHeartbeat);
