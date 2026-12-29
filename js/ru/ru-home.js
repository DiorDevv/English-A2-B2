/* ── Rus tili bosh sahifasi ── bitta keyingi qadam, bugungi takrorlash, A1 yo'li.
   Holatni o'zgartirmaydi: RuState va course.json dan o'qib chizadi. DOM namunasi css/ru.css bilan kelishilgan (.ruh-*). */
const RuHome=(function(){
  const STEP_NAME={kirish:'Kirish',qoida:'Qoida',sozlar:'So\'zlar',mashq:'Mashq',zanjir:'Gapni uzaytirish',ozim:'O\'zim haqimda',suhbat:'Suhbat',nutq:'3 marta gapirish',test:'Test',natija:'Natija'};
  const same=(a,b)=>String(a)===String(b);
  const isDone=(sum,id)=>((sum&&sum.done)||[]).some(x=>same(x,id));
  const lessonsOf=course=>((course&&course.stages)||[]).flatMap(s=>s.lessons||[]);
  const label=id=>/^\d+$/.test(id)?`${id}-dars`:'Tayyorgarlik';
  /* Dars ochilib, biror ish qilinganmi */
  function started(id){
    const p=RuState.lesson(id);
    return !!p&&!p.done&&((p.step&&p.step!=='kirish')||Number(p.at)>0||Object.keys(p.ans||{}).length>0);
  }

  /* Hozir nima qilish kerak → {kind:'lesson',lesson,step,started} | {kind:'review',count} | {kind:'wait',lesson} */
  function next(course,sum){
    const open=lessonsOf(course).filter(l=>l.ready&&!isDone(sum,l.id));
    const half=open.find(l=>started(l.id)),lesson=half||open[0];
    if(lesson)return{kind:'lesson',lesson,started:!!half,step:half?RuState.lesson(lesson.id).step||'kirish':''};
    const count=RuState.due().length;
    if(count)return{kind:'review',count};
    return{kind:'wait',lesson:lessonsOf(course).filter(l=>l.ready).pop()};
  }

  function hero(a){
    const l=a.lesson,ru=s=>RuCheck.stress(s||'');
    if(a.kind==='lesson'){
      const where=a.started?`${label(l.id)}, ${STEP_NAME[a.step]||'Kirish'} bosqichida to'xtagansiz`:`${label(l.id)}, keyingi qadamingiz`;
      return`<p class="ruh-where">${esc(where)}</p><h1 class="ruh-title" lang="ru" tabindex="-1">${ru(l.title)}</h1><p class="ruh-uz">${esc(l.uz||'')}</p>
        <div class="ruh-go"><a class="btn" href="#dars-${esc(l.id)}${a.started?'/'+esc(a.step):''}">${a.started?'Davom ettirish':'Boshlash'}</a><span class="muted">${a.started?'Javoblaringiz saqlangan.':'Qoidani tushunasiz, keyin gapni o\'zingiz tuzasiz.'}</span></div>`;
    }
    if(a.kind==='review')return`<p class="ruh-where">Tayyor darslar tugadi</p><h1 class="ruh-title" tabindex="-1">Takrorlash vaqti</h1><p class="ruh-uz">Bugun ${a.count} ta savolni qaytarasiz: avval xato qilganlaringiz.</p>
      <div class="ruh-go"><a class="btn" href="#takror">Takrorlashni boshlash</a></div>`;
    return`<p class="ruh-where">Tayyor darslar tugadi</p><h1 class="ruh-title" tabindex="-1">Bugungi ish bajarildi</h1><p class="ruh-uz">Keyingi darslar tayyorlanmoqda. Ungacha o'tgan darsni qayta ko'rishingiz mumkin.</p>
      ${l?`<div class="ruh-go"><a class="btn-2" href="#dars-${esc(l.id)}/kirish">${esc(label(l.id))}ni qayta ochish</a></div>`:''}`;
  }

  /* Bugun hali o'qilmagan bo'lsa kechagacha sanaladi: qator kun tugaguncha uzilmaydi */
  function streak(days={}){
    const today=!!days[dayKey()];
    return{today,days:streakOf(days,today?dayKey():dayBefore(dayKey()))};
  }

  function row(l,a,sum){
    const done=isDone(sum,l.id),now=a.kind==='lesson'&&same(a.lesson.id,l.id),st=!l.ready?'soon':done?'done':now?'now':'open';
    const score=sum&&sum.scores?sum.scores[l.id]:undefined;
    const text={soon:'Tayyorlanmoqda',done:'Tugagan'+(typeof score==='number'?`, ${Math.round(score)}%`:''),now:a.started?'Davom etmoqda':'Hozirgi dars',open:'Ochiq'}[st];
    const inner=`<span class="ruh-n">${esc(l.id)}</span><span class="ruh-t"><b lang="ru">${RuCheck.stress(l.title||'')}</b><span class="ruh-rule">${esc(l.rule||l.uz||'')}</span></span><span class="ruh-state">${text}</span>${st==='soon'?'':icon(st==='done'?'check':'next')}`;
    return`<li class="ruh-item is-${st}">${l.ready?`<a class="ruh-row" href="#dars-${esc(l.id)}"${now?' aria-current="step"':''}>${inner}</a>`:`<div class="ruh-row">${inner}</div>`}</li>`;
  }

  function html(course,sum){
    const a=next(course,sum),due=RuState.due().length,st=streak(sum&&sum.days);
    const stages=(course&&course.stages)||[],now=stages[0]||{lessons:[]},later=stages.slice(1);
    const count=s=>s.count||s.total||{A2:24,B1:32}[s.id];
    return`<div class="ruh">
      <section class="ruh-hero" aria-label="Keyingi qadam">${hero(a)}</section>
      <section class="ruh-today" aria-label="Bugun">
        <div class="ruh-stat"><h2>Bugungi takrorlash</h2><p class="ruh-v">${due} <small>ta savol</small></p><p>${due?(a.kind==='review'?'Xatolar shu yerda tuzatiladi.':'<a href="#takror">Takrorlashni boshlash</a>'):'Hozircha takrorlaydigan savol yo\'q.'}</p></div>
        <div class="ruh-stat"><h2>Ketma-ket</h2><p class="ruh-v">${st.days} <small>kun</small></p><p>${st.today?'Bugun ham o\'qidingiz.':st.days?'Bugun ham o\'qisangiz, qator uzilmaydi.':'Bugun boshlasangiz, 1 kun bo\'ladi.'}</p></div>
      </section>
      <section class="ruh-path" id="darslar"><h2 tabindex="-1">${esc(now.id||'A1')}: ${esc(now.title||'birinchi bosqich')}</h2>
        <p class="muted">Har darsda bitta qoida. Namuna gapni dars oxirida o'zingiz tuza olasiz. Ajratib ko'rsatilgan dars ochiq, qolganlari tayyorlanmoqda.</p>
        <ol class="ruh-list">${(now.lessons||[]).map(l=>row(l,a,sum)).join('')}</ol></section>
      ${later.length?`<section class="ruh-stages"><h2>Keyingi bosqichlar</h2>${later.map(s=>`<div class="ruh-stage"><b>${esc(s.id)}</b><span>${esc(s.title||'')}</span><span class="muted">${count(s)?count(s)+' dars, k':'K'}eyinroq ochiladi</span></div>`).join('')}</section>`:''}
    </div>`;
  }

  /* Mazmun o'zgarmagan bo'lsa DOM'ga tegilmaydi: fokus va o'rin joyida qoladi */
  function render(el,course,summary){
    const out=html(course,summary);
    if(el._ruHome===out&&el.querySelector('.ruh'))return;
    el.innerHTML=out;el._ruHome=out;
  }
  return{render,next,streak,STEP_NAME,lessonsOf};
})();
