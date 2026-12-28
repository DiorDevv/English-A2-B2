/* ── Kunlik topshiriq (daily challenge) ──
   5 quiz questions a day from lessons the learner has already finished
   (lesson 1 for new learners). The selection is seeded by the date, so it is
   stable for the whole day, and each day's result is stored locally. */
(function(){
  const QUESTIONS_PER_DAY=5;
  const LOG_KEY='dailyLog';            // {"2026-10-11": {score, total}}

  const todayKey=()=>{
    const d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  };
  const getLog=()=>(typeof gll==='function'&&gll(LOG_KEY))||{};
  const saveLog=log=>{if(typeof sll==='function')sll(LOG_KEY,log)};

  function dailyStreak(){
    const log=getLog();
    let streak=0;
    const d=new Date();
    if(!log[todayKey()])d.setDate(d.getDate()-1);   // today not done yet: count up to yesterday
    for(;;){
      const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      if(!log[k])break;
      streak++;d.setDate(d.getDate()-1);
    }
    return streak;
  }

  // Small deterministic PRNG (mulberry32) seeded from a string
  function seededRandom(seed){
    let h=1779033703^seed.length;
    for(let i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19}
    return function(){
      h|=0;h=h+0x6D2B79F5|0;
      let t=Math.imul(h^h>>>15,1|h);
      t=t+Math.imul(t^t>>>7,61|t)^t;
      return((t^t>>>14)>>>0)/4294967296;
    };
  }

  async function loadMonth(m){
    if(typeof window.fetchMonth==='function')return window.fetchMonth(m);
    const r=await fetch('/data/lessons-month-'+m+'.json');
    if(!r.ok)throw new Error('Darslar yuklanmadi');
    return r.json();
  }

  async function buildQuestions(){
    const index=window.ALL_LESSONS_DATA||[];
    const done=(typeof getDone==='function'?getDone():[]).filter(id=>index.some(l=>l.id===id));
    const lessonIds=done.length?done:[1];
    const months=[...new Set(lessonIds.map(id=>(index.find(l=>l.id===id)||{}).month||1))];
    const lessons=(await Promise.all(months.map(loadMonth))).flat().filter(l=>lessonIds.includes(l.id));
    const pool=[];
    lessons.forEach(l=>(l.quiz||[]).forEach(q=>{
      if(q&&q.q&&Array.isArray(q.opts)&&typeof q.a==='number')pool.push({...q,lesson:l.title});
    }));
    const user=(typeof gu==='function'&&gu())||{};
    const rnd=seededRandom(todayKey()+':'+(user.id||''));
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    return pool.slice(0,QUESTIONS_PER_DAY);
  }

  /* ── Dashboard card ── */
  window.renderDailyCard=function(el){
    if(!el)return;
    const res=getLog()[todayKey()];
    const streak=dailyStreak();
    el.innerHTML=`
      <div class="daily-card${res?' done':''}">
        <div class="daily-ic" aria-hidden="true">${res?'✅':'🎯'}</div>
        <div class="daily-body">
          <div class="daily-title">Kunlik topshiriq</div>
          <div class="daily-sub">${res
            ?`Bugun: <strong>${res.score}/${res.total}</strong> to'g'ri · ertaga yangi savollar`
            :`${QUESTIONS_PER_DAY} ta savol · ~2 daqiqa · o'tilgan darslardan`}</div>
        </div>
        ${streak?`<div class="daily-streak" title="Ketma-ket kunlar">🔥 ${streak}</div>`:''}
        <button type="button" class="daily-btn" onclick="openDailyChallenge()">${res?'Qayta ko\'rish':'Boshlash'}</button>
      </div>`;
  };

  /* ── Challenge modal ── */
  window.openDailyChallenge=async function(){
    document.getElementById('dailyModal')?.remove();
    const overlay=document.createElement('div');
    overlay.id='dailyModal';
    overlay.className='daily-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Kunlik topshiriq');
    overlay.innerHTML='<div class="daily-modal"><div class="daily-loading">Savollar tayyorlanmoqda…</div></div>';
    document.body.appendChild(overlay);
    const close=()=>{overlay.remove();document.removeEventListener('keydown',onKey)};
    const onKey=e=>{if(e.key==='Escape')close()};
    document.addEventListener('keydown',onKey);
    overlay.addEventListener('click',e=>{if(e.target===overlay)close()});

    let questions;
    try{questions=await buildQuestions()}catch(e){questions=[]}
    const box=overlay.querySelector('.daily-modal');
    if(!questions.length){
      box.innerHTML='<div class="daily-loading">Savollar topilmadi. Avval bitta darsni tugating.</div><button class="daily-btn" data-close>Yopish</button>';
      box.querySelector('[data-close]').onclick=close;
      return;
    }

    let idx=0,score=0;
    const already=getLog()[todayKey()];

    function renderQuestion(){
      const q=questions[idx];
      box.innerHTML=`
        <div class="daily-head">
          <div class="daily-dots">${questions.map((_,i)=>`<span class="${i<idx?'past':i===idx?'cur':''}"></span>`).join('')}</div>
          <button type="button" class="icon-btn daily-x" aria-label="Yopish">${icon('x')}</button>
        </div>
        <div class="daily-lesson">${esc(q.lesson)}</div>
        <div class="daily-q">${esc(q.q)}</div>
        <div class="daily-opts">${q.opts.map((o,i)=>`<button type="button" class="qq-option daily-opt" data-i="${i}"><span class="qq-letter">${'ABCD'[i]||i+1}</span>${esc(o)}</button>`).join('')}</div>
        <div class="daily-foot"></div>`;
      box.querySelector('.daily-x').onclick=close;
      box.querySelectorAll('.daily-opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
      box.querySelector('.daily-opt')?.focus();
    }

    function answer(i){
      const q=questions[idx];
      const opts=box.querySelectorAll('.daily-opt');
      opts.forEach(b=>b.disabled=true);
      opts[q.a]?.classList.add('correct-ans');
      if(i===q.a){score++;if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}}
      else opts[i]?.classList.add('wrong-ans');
      const last=idx===questions.length-1;
      const foot=box.querySelector('.daily-foot');
      foot.innerHTML=`<button type="button" class="daily-btn">${last?'Natijani ko\'rish':'Keyingisi →'}</button>`;
      const next=foot.querySelector('button');
      next.onclick=()=>{if(last)finish();else{idx++;renderQuestion()}};
      next.focus();
    }

    function finish(){
      const total=questions.length;
      if(!already){
        const log=getLog();
        log[todayKey()]={score,total};
        saveLog(log);
        if(typeof xpEngine!=='undefined'&&xpEngine.award){
          const xp=2+score;
          xpEngine.award('daily',xp,`Kunlik topshiriq ${score}/${total}`);
          if(typeof markDirty==='function')markDirty();
        }
        if(score===total&&typeof celebrate==='function')celebrate();
      }
      const pct=Math.round(score/total*100);
      box.innerHTML=`
        <div class="daily-result">
          <div class="daily-score">${score}/${total}</div>
          <div class="daily-msg">${pct===100?'Mukammal! 🎉':pct>=60?'Yaxshi natija! 💪':'Darslarni takrorlab, ertaga yana urinib ko\'ring 📚'}</div>
          ${already?'<div class="daily-note">Bugungi natija avval saqlangan.</div>':`<div class="daily-note">+${2+score} XP · 🔥 ${dailyStreak()} kun ketma-ket</div>`}
          <button type="button" class="daily-btn" data-close>Yopish</button>
        </div>`;
      box.querySelector('[data-close]').onclick=()=>{close();window.renderDailyCard(document.getElementById('dailyCard'))};
    }

    renderQuestion();
  };
})();
