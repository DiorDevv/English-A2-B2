function celebrate(){
  if(navigator.vibrate)try{navigator.vibrate([30,40,30])}catch(e){}
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const el=document.createElement('div');
  el.className='celebration';
  const colors=['var(--c-accent-text)','var(--c-text)','var(--c-line-strong)'];
  for(let i=0;i<80;i++){
    const p=document.createElement('div');
    p.className='confetti';
    p.style.left=Math.random()*100+'%';
    p.style.background=colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDuration=(2+Math.random()*2)+'s';
    p.style.animationDelay=Math.random()*1.5+'s';
    p.style.width=(4+Math.random()*6)+'px';
    p.style.height=(4+Math.random()*6)+'px';
    const shapes=['50%','2px','4px'];
    p.style.borderRadius=shapes[Math.floor(Math.random()*shapes.length)];
    el.appendChild(p);
  }
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),4000);
}

function getDate(){return new Date().toLocaleDateString('uz-UZ')}

function xpAward(key, detail, pct) {
  if (typeof xpEngine === 'undefined' || !xpEngine.RULES[key]) return 0;
  const r = xpEngine.RULES[key];
  let amt = r.amount;
  if (r.scale && pct !== undefined) {
    if (pct <= 0) amt = 0;
    else if (pct >= 100) amt = 15;
    else if (pct >= 80) amt = 10;
    else if (pct >= 60) amt = 6;
    else if (pct >= 40) amt = 3;
    else if (pct >= 20) amt = 1;
    else amt = 0;
  } else if (r.scalePerf && pct !== undefined) {
    amt = Math.round(r.amount * Math.max(0, Math.min(100, pct)) / 100);
  }
  if (amt <= 0) return 0;
  const lid = (typeof currentLesson !== 'undefined' && currentLesson) ? currentLesson.id : null;
  const awarded = lid ? xpEngine.awardOnce(lid, key, r.source, amt, detail || r.desc) : xpEngine.award(r.source, amt, detail || r.desc);
  if (awarded > 0) markDirty();
  return awarded;
}

const months=[
  {n:1,cls:'mh-1',title:CFG.MONTHS[1].name+' — Gap tuzilishi, Present, Past, Articles',goal:CFG.MONTHS[1].levels},
  {n:2,cls:'mh-2',title:CFG.MONTHS[2].name+' — Future, Modals, Perfect, Adjectives',goal:CFG.MONTHS[2].levels},
  {n:3,cls:'mh-3',title:CFG.MONTHS[3].name+' — Quantifiers, Passive, Conditionals',goal:CFG.MONTHS[3].levels},
  {n:4,cls:'mh-4',title:CFG.MONTHS[4].name+' — Advanced, Yakuniy',goal:CFG.MONTHS[4].levels+' / IELTS 5.5+'},
];

const ALL_LESSONS=window.ALL_LESSONS_DATA||[];
const LS=window.P||'eng_';
function getDone(){return gll('done')||[]}
function setDone(id){const d=getDone();if(!d.includes(id)){d.push(id);sll('done',d);recordActivity('lesson');}updateProgress();renderLessonHeader();updateNavBtns()}
function isDone(id){return getDone().includes(id)}
function getSpeakDone(){return gll('speakDone')||[]}
function setSpeakDone(id){const d=getSpeakDone();if(!d.includes(id)){d.push(id);sll('speakDone',d)}}
function isSpeakDone(id){return getSpeakDone().includes(id)}
function getStartLesson(){
  const s=localStorage.getItem('eng_startLesson');
  if(s)return parseInt(s);
  const done=getDone();
  return done.length?Math.max(...done):1;
}
function isLessonLocked(id){
  const start=getStartLesson();
  if(id<=start)return false;
  return !isDone(id-1);
}
function isMonthUnlocked(n){
  if(n<=1)return true;
  const start=getStartLesson();
  const lastId=[0,7,13,18,22][n-1];
  if(lastId<=start)return true;
  return isDone(lastId);
}
function getStats(){return gll('appStats')||{}}
function saveStats(s){sll('appStats',s)}
function recordActivity(type){
  const t=new Date().toISOString().split('T')[0];
  const s=getStats();
  if(!s.activity)s.activity={};
  if(!s.activity[t])s.activity[t]={lessonsDone:0,quizzesPassed:0,quizAttempts:0,speakingCount:0};
  if(type==='lesson')s.activity[t].lessonsDone++;
  if(type==='quiz')s.activity[t].quizzesPassed++;
  if(type==='speaking')s.activity[t].speakingCount++;
  if(!s.startDate)s.startDate=t;
  saveStats(s);
}
function recordScore(id,score){
  const s=getStats();
  if(!s.scores)s.scores={};
  if(!s.scores[id]||s.scores[id]<score)s.scores[id]=score;
  saveStats(s);
}
function getStreak(){
  const s=getStats();
  if(!s.activity)return 0;
  let streak=0;const today=new Date();
  for(let i=0;;i++){
    const d=new Date(today);
    d.setDate(d.getDate()-i);
    const key=d.toISOString().split('T')[0];
    if(s.activity[key])streak++;else break;
  }
  return streak;
}
function getWeekActivity(){
  const s=getStats(),days=[];const dn=['Yak','Du','Se','Chor','Pay','Jum','Shan'];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    const k=d.toISOString().split('T')[0];
    const dd=s.activity?.[k];
    days.push({label:dn[d.getDay()],count:dd?dd.lessonsDone+dd.quizzesPassed:0});
  }
  return days;
}
function getMonthStats(){
  const s=getStats(),sc=s.scores||{};
  const ms=[{n:1,total:0,cnt:0},{n:2,total:0,cnt:0},{n:3,total:0,cnt:0},{n:4,total:0,cnt:0}];
  Object.entries(sc).forEach(([id,score]) => {
    const m=ALL_LESSONS.find(l=>l.id===parseInt(id))?.month||1;
    const x=ms.find(x=>x.n===m);if(x){x.total+=score;x.cnt++;}
  });
  return ms.map(m=>({...m,avg:m.cnt?Math.round(m.total/m.cnt):0}));
}
function updateProgress(){
  if(!ALL_LESSONS.length) return;
  const done=getDone().length;
  const pct=Math.round(done/ALL_LESSONS.length*100);
  const pf=document.getElementById('progressFill');
  if(pf) pf.style.width=pct+'%';
  document.querySelectorAll('.lc-done').forEach(el=>{
    const id=parseInt(el.closest('.lesson-card').dataset.id);
    el.classList.toggle('show',isDone(id));
  });
}
