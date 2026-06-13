let _st=null,_syncing=false,_dirty=false;
let _syncTimer=null;

function markDirty(){
  _dirty=true;
  if(_syncTimer)clearTimeout(_syncTimer);
  _syncTimer=setTimeout(()=>{
    _syncTimer=null;
    if(!_syncing)syncNow();
  },30000);
}

function syncImmediate(){
  if(_syncTimer){clearTimeout(_syncTimer);_syncTimer=null}
  if(!_syncing)syncNow();
}

function syncNow(){
  if(_syncing)return;
  _syncing=true;_dirty=false;
  sp().finally(()=>{_syncing=false;if(_dirty&&!_syncTimer){_syncTimer=setTimeout(()=>{_syncTimer=null;syncNow()},30000)}});
}

window.addEventListener('beforeunload',()=>{
  if(!_dirty||_syncing)return;
  syncBeacon();
  _dirty=false;
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&_dirty&&navigator.onLine)syncImmediate()
});

window.addEventListener('storage',e=>{
  if(e.key===LS+'done'||e.key===LS+'appStats'||e.key===LS+'speakHistory'){
    updateProgress?.();
    if(typeof renderLessonHeader==='function')renderLessonHeader();
  }
});

function syncBeacon(){
  const t=gt();
  if(!t)return;
  const data=JSON.stringify({done:getDone(),stats:getStats(),speakHistory:getSpeakHistory(),currentLesson:gcl(),xp:typeof getXP==='function'?getXP():undefined,achievements:typeof getAchievements==='function'?getAchievements():undefined});
  const b=new Blob([data],{type:'application/json'});
  navigator.sendBeacon(CFG.API_BASE+'/progress',b);
}

async function sp(){
  if(!navigator.onLine){_dirty=true;_syncing=false;return}
  _st=null;
  const t=gt();
  if(!t)return;
  try{await af('/progress',{method:'POST',body:JSON.stringify({done:getDone(),stats:getStats(),speakHistory:getSpeakHistory(),currentLesson:gcl(),xp:typeof getXP==='function'?getXP():undefined,achievements:typeof getAchievements==='function'?getAchievements():undefined})},{silent:true})}catch(e){console.error('Progress save error:',e)}
}

async function fetchProgress(){
  const t=gt();
  if(!t||!navigator.onLine)return;
  try{
    const d=await af('/progress',{},{silent:true});
    if(d&&d.startLesson){
      const oldStart=parseInt(localStorage.getItem('eng_startLesson'))||1;
      if(d.startLesson<oldStart){
        localStorage.setItem('eng_startLesson',String(d.startLesson));
        if(d.xp!==undefined)localStorage.setItem('eng_xp',String(d.xp));
        localStorage.removeItem('eng_xpDaily');
        try{
          const claims=JSON.parse(localStorage.getItem('eng_xpClaims')||'{}');
          for(const key of Object.keys(claims)){
            const lid=parseInt(key.split('_')[0]);
            if(!isNaN(lid)&&lid>=d.startLesson)delete claims[key];
          }
          localStorage.setItem('eng_xpClaims',JSON.stringify(claims));
        }catch(_){localStorage.removeItem('eng_xpClaims')}
      }else{
        localStorage.setItem('eng_startLesson',String(d.startLesson));
      }
    }
    if(d){
      const sd=d.done&&Array.isArray(d.done)?d.done:(d.progress&&d.progress.done?d.progress.done:[]);
      if(sd.length){const l=getDone();localStorage.setItem(LS+'done',JSON.stringify([...new Set([...l,...sd])]))}
    }
    if(d&&d.progress){
      const p=d.progress;
      if(p.stats&&Object.keys(p.stats).length)localStorage.setItem(LS+'appStats',JSON.stringify(p.stats));
      if(p.speakHistory&&p.speakHistory.length)localStorage.setItem(LS+'speakHistory',JSON.stringify(p.speakHistory));
      if(p.currentLesson&&p.currentLesson.id)localStorage.setItem(LS+'cl',JSON.stringify(p.currentLesson));
    }
    if(d&&d.xp!==undefined)localStorage.setItem('eng_xp',String(d.xp));
    if(d&&d.achievements&&Array.isArray(d.achievements))localStorage.setItem('eng_achievements',JSON.stringify(d.achievements));
  }catch(e){console.error('fetchProgress error:',e)}
}

(function(){
  const _sD=setDone;
  setDone=function(id){
    if (!isSpeakDone(id)) {
      const sh = getSpeakHistory();
      const hasSpeaking = sh.some(h => h.lessonId === id);
      if (!hasSpeaking) {
        if (!confirm(`⚠️ Bu dars uchun speaking mashqi bajarilmagan. Ingliz tilida gapirish amaliyotsiz rivojlanmaydi. Davom etasizmi?`)) return false;
      }
      setSpeakDone(id);
    }
    const wasDone = isDone(id);
    _sD(id);markDirty();
    if (!wasDone) {
      var les=(window.ALL_LESSONS_DATA||[]).find(function(l){return l.id===id});
      xpAward('lessonDone', (les?les.title:'') + ' — dars tugatildi');
      const sl = parseInt(localStorage.getItem('eng_startLesson')) || 1;
      if (sl > 0 && id >= sl) {
        const next = id + 1;
        localStorage.setItem('eng_startLesson', String(next));
        af('/progress/update-start-lesson', {method:'PUT', body:JSON.stringify({startLesson: next})}, {silent:true}).catch(()=>{});
      }
    }
    updateNavBtns();
    if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}
    return true;};
  const _sS=saveStats;
  saveStats=function(s){_sS(s);markDirty()};
  const _sSH=saveSpeakHistory;
  saveSpeakHistory=function(t,d,w,id){_sSH(t,d,w,id);markDirty();if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}};
})();
