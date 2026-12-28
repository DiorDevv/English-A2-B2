/* ── Kunlik maqsadlar ── eng_dailyGoals: {'2026-12-28': {lessons, lessonsTarget, …, done}}. Maqsad 0 = o'chirilgan */
const GOALS=[
  {key:'lessons',label:'Dars',setting:'dailyLessonsTarget',def:CFG.DAILY_GOALS_DEFAULTS.lessons,max:10},
  {key:'speaking',label:'Gapirish',setting:'dailySpeakingTarget',def:CFG.DAILY_GOALS_DEFAULTS.speaking,max:10},
  {key:'srs',label:'So\'z takrorlash',setting:'dailySrsTarget',def:CFG.DAILY_GOALS_DEFAULTS.srs,max:30},
  {key:'quiz',label:'Test',setting:'dailyQuizTarget',def:CFG.DAILY_GOALS_DEFAULTS.quiz,max:10},
  {key:'writing',label:'Yozish',setting:'dailyWritingTarget',def:CFG.DAILY_GOALS_DEFAULTS.writing,max:10}
];
const _goalNum=(v,def)=>{const n=parseInt(v);return n>=0?n:def}; // 0 ham haqiqiy qiymat

function gl() { return loadStore('dailyGoals')||{} }
function gs(d) { saveStore('dailyGoals',d) }

/* Nishonning yagona manbai eng_settings (sozlamalar oynasi ham shu yerga yozadi). Kunlik yozuvdagi nusxasi tarix uchun */
function getTodayGoals() {
  const all=gl(),today=dayKey(),s=gst(),isNew=!all[today],g=all[today]||{done:false};
  g.date=today; // sozlamalar oynasi bugungi yozuvni shu maydon orqali topadi
  GOALS.forEach(x=>{
    const t=x.key+'Target';
    g[x.key]=_goalNum(g[x.key],0);
    g[t]=_goalNum(s[x.setting],_goalNum(g[t],x.def));
  });
  if(isNew){
    all[today]=g;
    try{gs(all)}catch(e){console.warn('Maqsad saqlanmadi:',e)}
  }
  return g;
}
/* Bugungi yozuvni o'zgartirish va ekrandagi blokni yangilash */
function _editToday(fn){
  const g=getTodayGoals(),all=gl();
  fn(g);
  all[dayKey()]=g;gs(all);
  window.renderGoalBadge();
}
function updateGoal(type,val){_editToday(g=>{g[type]=val})}
/* {lessons:2, srs:0, …}: bugungi va keyingi kunlar maqsadi (sozlamalar oynasi ham shuni chaqirsin) */
function setGoalTargets(targets){
  const s=gst(),list=GOALS.filter(x=>x.key in targets);
  list.forEach(x=>{s[x.setting]=_goalNum(targets[x.key],x.def)});
  sst(s);
  _editToday(g=>list.forEach(x=>{g[x.key+'Target']=s[x.setting]}));
}

/* Maqsad o'zgargach chaqiriladi (sozlamalar oynasi ham). Bugungi maqsad blokini js/home.js chizadi va shu nomni o'zining
   yangilashi bilan o'raydi. Hamma yoqilgan maqsad to'lsa kun bajarilgan deb saqlanadi: yutuq shu belgiga qaraydi */
function renderGoalBadge(){
  const g=getTodayGoals(),on=GOALS.filter(x=>g[x.key+'Target']>0);
  if(!g.done&&on.length&&on.every(x=>g[x.key]>=g[x.key+'Target']))finishTodayGoals();
  return '';
}
function finishTodayGoals(){
  const all=gl(),g=getTodayGoals();
  g.done=true;all[g.date]=g;gs(all);
  _achCache=null; // yutuqlar 2 soniyada bir tekshiriladi, bu belgi esa ertaga o'chadi: hozir tekshirilsin
  announceAchievements();
}

function _showGoalSettings() {
  const g=getTodayGoals();
  const m=openModal({id:'goalModal',title:'Kunlik maqsad',sheet:true,
    body:`<p class="muted">Kerak bo'lmagan maqsadni 0 ga qo'ying.</p>${GOALS.map(x=>{
      const v=_goalNum(g[x.key+'Target'],x.def);
      return `<div class="goal-set"><label for="g_${x.key}">${x.label}</label><output class="num" for="g_${x.key}">${v}</output><input type="range" id="g_${x.key}" data-key="${x.key}" min="0" max="${Math.max(x.max,v)}" step="1" value="${v}"></div>`}).join('')}`,
    actions:[{label:'Bekor qilish'},{label:'Saqlash',primary:true,onClick(close){
      const t={};
      m.body.querySelectorAll('input[data-key]').forEach(el=>{t[el.dataset.key]=el.value});
      try{setGoalTargets(t)}catch(e){console.warn(e);window.toast('Saqlanmadi: brauzer xotirasi to\'lgan','error');return}
      close();window.toast('Maqsad saqlandi','success');
    }}]});
  m.body.addEventListener('input',e=>{const o=e.target.parentElement.querySelector('output');if(o)o.textContent=e.target.value});
}
Object.assign(window,{renderGoalBadge,setGoalTargets});

(function() {
  const origSetDone = window.setDone;
  if (origSetDone) {
    window.setDone = function(id) {
      const wasDone = isDone(id);
      const r = origSetDone(id);
      if (r === false) return false;
      // Bir dars kuniga bir marta sanaladi: belgini olib tashlab qayta qo'yish ham hisobni oshirmaydi
      if (!wasDone && !(getTodayGoals().lessonIds || []).includes(id)) {
        _editToday(g => { g.lessons = (g.lessons || 0) + 1; g.lessonIds = [...(g.lessonIds || []), id] });
      }
      return true;
    };
  }
  const origRecordActivity = window.recordActivity;
  if (origRecordActivity) {
    window.recordActivity = function(type) {
      origRecordActivity(type);
      if (type === 'speaking') updateGoal('speaking', (getTodayGoals().speaking || 0) + 1);
    };
  }
})();
