function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
const API=window.location.origin+'/api';
function gt(){return localStorage.getItem('token')}
function st(t){localStorage.setItem('token',t)}
function cu(){localStorage.removeItem('token');localStorage.removeItem('user');localStorage.removeItem('cl');localStorage.removeItem('done');localStorage.removeItem('appStats');localStorage.removeItem('speakHistory')}
function ct(){cu()}
// Safe clear — only clear auth, keep user data (for 401 / session expiry)
function ctSafe(){localStorage.removeItem('token');localStorage.removeItem('user')}
function gu(){try{return JSON.parse(localStorage.getItem('user'))}catch{return null}}
function su(u){localStorage.setItem('user',JSON.stringify(u))}
function gcl(){try{return JSON.parse(localStorage.getItem('cl'))}catch{return null}}
function scl(l){localStorage.setItem('cl',JSON.stringify(l))}
async function flp(){
  const t=gt();if(!t)return;
  try{
    const d=await af('/progress');
    if(d&&d.progress){
      const p=d.progress;
      if(p.done&&p.done.length){
        const local=(()=>{try{return JSON.parse(localStorage.getItem('done')||'[]')}catch{return[]}})();
        const merged=[...new Set([...local,...p.done])];
        localStorage.setItem('done',JSON.stringify(merged));
      }
      if(p.stats&&Object.keys(p.stats).length)localStorage.setItem('appStats',JSON.stringify(p.stats));
      if(p.speakHistory&&p.speakHistory.length)localStorage.setItem('speakHistory',JSON.stringify(p.speakHistory));
      if(p.currentLesson&&p.currentLesson.id)localStorage.setItem('cl',JSON.stringify(p.currentLesson));
    }
  }catch(e){}
}

async function af(path,opts={}){
  const h={'Content-Type':'application/json',...opts.headers};
  const t=gt();
  if(t)h['Authorization']='Bearer '+t;
  try{
    const res=await fetch(API+path,{...opts,headers:h});
    if(res.status===401){ctSafe();if(!window.location.pathname.includes('login'))window.location='/login.html';return null}
    const d=await res.json();
    if(!res.ok) throw new Error(d.error||'Xatolik');
    return d;
  }catch(e){throw e}
}

let _heartbeatTimer=null;
function startHeartbeat(){
  if(_heartbeatTimer) return;
  const tk=gt();
  if(!tk) return;
  const send=async()=>{
    try{
      const h={'Content-Type':'application/json','Authorization':'Bearer '+tk};
      await fetch(API+'/auth/heartbeat',{method:'POST',headers:h});
    }catch(e){}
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
  const d=await res.json();
  if(!res.ok) throw new Error(d.error||'Xatolik');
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
