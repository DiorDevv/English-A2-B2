/* ── Kunlik topshiriq (daily challenge) ──
   5 quiz questions a day from lessons the learner has already finished
   (lesson 1 for new learners). The selection is seeded by the date, so it is
   stable for the whole day, and each day's result is stored locally. */
(function(){
  const QUESTIONS_PER_DAY=5;
  const LOG_KEY='dailyLog';            // {"2026-10-11": {score, total}}

  const todayKey=()=>dayKey();
  const getLog=()=>(typeof gll==='function'&&gll(LOG_KEY))||{};
  const saveLog=log=>{if(typeof sll==='function')sll(LOG_KEY,log)};

  function dailyStreak(){
    const log=getLog();
    let streak=0;
    const d=new Date();
    if(!log[todayKey()])d.setDate(d.getDate()-1);   // today not done yet: count up to yesterday
    for(;;){
      if(!log[dayKey(d)])break;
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

  async function buildQuestions(){
    const index=window.ALL_LESSONS_DATA||[];
    const done=(typeof getDone==='function'?getDone():[]).filter(id=>index.some(l=>l.id===id));
    const lessonIds=done.length?done:[1];
    const months=[...new Set(lessonIds.map(id=>(index.find(l=>l.id===id)||{}).month||1))];
    const lessons=(await Promise.all(months.map(m=>getLessonMonth(m)))).flat().filter(l=>lessonIds.includes(l.id));
    const pool=[];
    lessons.forEach(l=>(l.quiz||[]).forEach(q=>{
      if(q&&q.q&&Array.isArray(q.opts)&&typeof q.a==='number')pool.push({...q,lesson:l.title});
    }));
    const user=(typeof gu==='function'&&gu())||{};
    const rnd=seededRandom(todayKey()+':'+(user.id||''));
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    return pool.slice(0,QUESTIONS_PER_DAY);
  }

  /* ── Bosh sahifadagi qator ── */
  window.renderDailyCard=function(el){
    if(!el)return;
    const res=getLog()[todayKey()],streak=dailyStreak();
    const html=`<div class="dq-row"><div><h2>Kunlik topshiriq</h2>
        <p>${res?`Bugun ${res.total} ta savoldan ${res.score} tasi to'g'ri. Ertaga yangi savollar.`:`O'tilgan darslardan ${QUESTIONS_PER_DAY} ta savol, 2 daqiqacha.`}${streak>1?` ${streak} kun ketma-ket.`:''}</p></div>
      <button type="button" class="btn-2" data-home="daily">${res?'Qayta ishlash':'Topshiriqni boshlash'}</button></div>`;
    if(el._html!==html||!el.firstChild){el._html=html;el.innerHTML=html}
  };

  /* ── Topshiriq oynasi ── */
  window.openDailyChallenge=async function(){
    const {body,close}=openModal({
      id:'dailyModal',title:'Kunlik topshiriq',sheet:true,
      body:'<div class="dq-load" role="status"><span class="vh">Savollar tayyorlanmoqda</span><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>',
      onClose(){window.renderDailyCard(document.getElementById('dailyCard'))}
    });
    let questions=[];
    try{questions=await buildQuestions()}catch(e){console.warn('Kunlik topshiriq yuklanmadi:',e)}
    if(!questions.length){
      body.innerHTML=`<div class="empty">${icon('warn')}<h3>Savollar yuklanmadi</h3><p>Internetni tekshirib, qayta urinib ko'ring.</p><button type="button" class="btn">Qayta urinish</button></div>`;
      body.querySelector('.btn').addEventListener('click',()=>{close();window.openDailyChallenge()});
      return;
    }

    let idx=0,score=0;

    function renderQuestion(){
      const q=questions[idx],{options}=questionInfo(q);
      body.innerHTML=`
        <div class="ticks" aria-hidden="true">${questions.map((_,i)=>`<i${i<=idx?' class="is-on"':''}></i>`).join('')}</div>
        <p class="dq-from">${idx+1}/${questions.length}-savol, <span lang="en">${esc(q.lesson)}</span></p>
        <h3 class="dq-q" tabindex="-1">${esc(q.q)}</h3>
        <div class="dq-opts">${options.map((o,i)=>`<button type="button" class="option" data-i="${i}"><kbd>${'ABCD'[i]||i+1}</kbd><span>${esc(optionLabel(o))}</span></button>`).join('')}</div>
        <div class="dq-foot" role="status"></div>`;
      body.querySelectorAll('.option').forEach(b=>b.addEventListener('click',()=>answer(+b.dataset.i)));
      body.scrollTop=0;
      body.querySelector('.dq-q').focus({preventScroll:true});
    }

    function answer(i){
      const q=questions[idx],opts=[...body.querySelectorAll('.option')],ok=i===q.a,last=idx===questions.length-1;
      opts.forEach(b=>{b.disabled=true});
      const mark=(b,cls,ic)=>{if(b){b.classList.add(cls);b.insertAdjacentHTML('beforeend',icon(ic))}};
      mark(opts[q.a],'is-ok','check');
      if(ok){score++;if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}}
      else mark(opts[i],'is-bad','x');
      const foot=body.querySelector('.dq-foot');
      foot.innerHTML=`<p><b class="${ok?'is-ok':'is-bad'}">${ok?'To\'g\'ri.':`Noto'g'ri. To'g'ri javob: ${esc(optionLabel(questionInfo(q).options[q.a]))}.`}</b>${q.why?' '+esc(q.why):''}</p>
        <button type="button" class="btn">${last?'Natijani ko\'rish':'Keyingi savol'}</button>`;
      const next=foot.querySelector('.btn');
      next.addEventListener('click',()=>{if(last)finish();else{idx++;renderQuestion()}});
      next.focus({preventScroll:true});
      next.scrollIntoView?.({block:'nearest'});
    }

    function finish(){
      const total=questions.length,pct=Math.round(score/total*100);
      const already=getLog()[todayKey()]; // shu paytda o'qiladi: boshqa tabda ishlangan bo'lishi mumkin
      let xp=0;
      if(!already){
        const log=getLog();
        log[todayKey()]={score,total};
        saveLog(log);
        xp=xpEngine.award('daily',2+score,`Kunlik topshiriq ${score}/${total}`);
        if(score===total)celebrate();
      }
      const streak=dailyStreak();
      body.innerHTML=`<div class="dq-end">
          <p class="dq-score">${score}<small> / ${total}</small></p>
          <h3 tabindex="-1">${pct===100?'Hammasi to\'g\'ri':pct>=60?'Yaxshi natija':'Darslarni takrorlab, ertaga yana urinib ko\'ring'}</h3>
          <p class="muted">${already?`Bugungi hisobda birinchi natija qoladi: ${already.score}/${already.total}.`:[xp?`+${xp} XP`:'',streak>1?`${streak} kun ketma-ket`:''].filter(Boolean).join(', ')}</p>
          <button type="button" class="btn">Yopish</button>
        </div>`;
      body.querySelector('.btn').addEventListener('click',close);
      body.querySelector('h3').focus({preventScroll:true});
    }

    renderQuestion();
  };
})();
