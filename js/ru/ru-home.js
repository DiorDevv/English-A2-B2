/* ── Rus tili bosh sahifasi ── bitta keyingi qadam, bugungi takrorlash, joriy daraja darslari, qolgan darajalar yig'ilgan.
   Holatni o'zgartirmaydi: RuState va course.json dan o'qib chizadi. DOM namunasi css/ru.css bilan kelishilgan (.ruh-*). */
const RuHome=(function(){
  /* Ichki bosqich → o'quvchi ko'radigan 5 bo'lim (docs/ru/5-BOLIM.md) */
  const STEP_NAME={nazariya:'Nazariya',kirish:'Qoida',qoida:'Qoida',sozlar:'So\'zlar',mashq:'Mashq',zanjir:'Mashq',ozim:'Gapirish',suhbat:'Gapirish',nutq:'Gapirish',test:'Test',natija:'Test'};
  const same=(a,b)=>String(a)===String(b);
  const isDone=(sum,id)=>((sum&&sum.done)||[]).some(x=>same(x,id));
  const lessonsOf=course=>((course&&course.stages)||[]).flatMap(s=>s.lessons||[]);
  const stagesOf=course=>(course&&course.stages)||[];
  const stageAt=(course,id)=>stagesOf(course).findIndex(s=>(s.lessons||[]).some(l=>same(l.id,id)));
  const label=id=>/^0[ab]$/.test(id)?'Tayyorgarlik darsi':`${id}-dars`;
  /* Yangi kursda daraja o'rnida raqamli bosqich: id "1".."8", o'quvchiga "1-bosqich" */
  const numbered=s=>/^\d+$/.test((s&&s.id)||'');
  const stageName=(s,end='')=>numbered(s)?`${s.id}-bosqich${end}`:s.id+(end&&' '+end);
  /* Faqat shu kursdagi darslar so'raladi: kurs almashsa eski dars savollari sonda qolib ketmaydi (natijasi o'chmaydi) */
  const dueOf=course=>RuState.due().filter(d=>stageAt(course,d.id)>=0);
  /* "Ruscha o'qiy olaman": 0a va 0b tavsiya qilinmaydi, lekin ochiq qoladi. RuState.skip o'qish hisoblanmaydi:
     XP va kun qo'shilmaydi, tanlov boshqa qurilmaga ham o'tadi */
  const PREP=['0a','0b'];
  const isPrep=id=>PREP.includes(String(id));
  const skipped=id=>isPrep(id)&&!!RuState.lesson(id).skip;
  function skipPrep(){PREP.forEach(id=>RuState.skip(id))}
  /* Dars ochilib, biror ish qilinganmi */
  function started(id){
    const p=RuState.lesson(id);
    return !!p&&!p.done&&((p.step&&p.step!=='kirish'&&p.step!=='nazariya')||Number(p.at)>0||Object.keys(p.ans||{}).length>0);
  }
  const unfinished=(course,sum)=>lessonsOf(course).filter(l=>l.ready&&!isDone(sum,l.id));

  /* O'quvchi qaysi darajada (stages dagi o'rni): oxirgi tugatgan darsi, hali yo'q bo'lsa oxirgi boshlagan darsi qayerda bo'lsa.
     Shunda A1 ni bilib, A2 dan boshlagan odam A1 ga qaytarilmaydi; A2 ga bir qarab chiqqan A1 o'quvchisi esa A1 da qoladi */
  function levelAt(course){
    const all=RuState.recent().filter(x=>stageAt(course,x.id)>=0),hit=all.find(x=>x.done)||all.find(x=>started(x.id));
    return hit?stageAt(course,hit.id):0;
  }
  const complete=(stage,sum)=>!!stage&&(stage.lessons||[]).length>0&&stage.lessons.every(l=>isDone(sum,l.id)||skipped(l.id));

  /* Hozir nima qilish kerak: o'z darajasidan boshlab tugallanmagan birinchi tayyor dars, oldinda qolmasa pastroq darajada qolib
     ketgani. half: chala qolgan boshqa dars. → {kind:'lesson',lesson,step,started,half} | {kind:'review',count} | {kind:'wait',lesson} */
  function next(course,sum){
    const from=levelAt(course),open=unfinished(course,sum);
    const lesson=open.find(l=>stageAt(course,l.id)>=from&&!skipped(l.id))||open.find(l=>!isPrep(l.id));
    if(lesson){
      const on=started(lesson.id);
      return{kind:'lesson',lesson,started:on,step:on?RuState.lesson(lesson.id).step||'kirish':'',half:open.find(l=>l!==lesson&&started(l.id))};
    }
    const count=dueOf(course).length;
    if(count)return{kind:'review',count};
    return{kind:'wait',lesson:lessonsOf(course).filter(l=>l.ready).pop()};
  }
  /* Natija ekrani uchun: shu darsdan KEYIN turgan, tugallanmagan birinchi tayyor dars. Oldin tashlab ketilgani taklif
     qilinmaydi (uni bosh sahifa ko'rsatadi). Yo'q bo'lsa null */
  function after(course,sum,id){
    const all=lessonsOf(course),at=all.findIndex(l=>same(l.id,id)),open=unfinished(course,sum);
    return at<0?null:open.find(l=>all.indexOf(l)>at&&!skipped(l.id))||null;
  }

  /* Daraja tugaganda qisqa xabar: keyingi darajaning darsi boshlanguncha turadi */
  function ended(course,a,sum){
    const from=levelAt(course),s=stagesOf(course)[from],at=a.lesson?stageAt(course,a.lesson.id):from;
    const done=complete(s,sum); // chala daraja: faqat pastroq darajada qolgan dars taklif qilinsa aytiladi
    if(a.kind==='lesson'?a.started||at===from||(!done&&at>from):!done)return'';
    const text=done?(numbered(s)?stageName(s,'ni'):`${s.id} darajasini`)+' tugatdingiz':stageName(s,'ning')+' tayyor darslari tugadi';
    return a.kind!=='lesson'?text:`${text}. ${at>from?`Endi ${stageName(stagesOf(course)[at])}`:stageName(stagesOf(course)[at],'da')+' qolgan dars'}: ${label(a.lesson.id)}`;
  }

  /* Dars nomi: o'zbekcha mavzu (topic) asosiy, ruscha nomi uning ostida. Mavzu yozilmagan bo'lsa ruscha nomi asosiy */
  const topic=l=>esc(l.topic).replace(/(^|[\s(/“])(-[^\s,)/”]+)/g,'$1<span class="ruh-nb">$2</span>'); // "-da" qatorda chiziqchadan bo'linmaydi
  const ruName=(l,tag)=>l.topic?`<${tag} class="ruh-ru" lang="ru">${RuCheck.stress(l.title||'')}</${tag}>`:'';

  function hero(a,end){
    const l=a.lesson;
    if(a.kind==='lesson'){
      const where=a.started?`${label(l.id)}, ${STEP_NAME[a.step]||'Qoida'} bo'limida to'xtagansiz`:end||`${label(l.id)}, keyingi qadamingiz`,h=a.half;
      return`<p class="ruh-where">${esc(where)}</p>${l.topic?`<h1 class="ruh-title is-topic" tabindex="-1">${topic(l)}</h1>`:`<h1 class="ruh-title" lang="ru" tabindex="-1">${RuCheck.stress(l.title||'')}</h1>`}${ruName(l,'p')}<p class="ruh-uz">${esc(l.can||l.uz||'')}</p>
        <div class="ruh-go"><a class="btn" href="#dars-${esc(l.id)}${a.started?'/'+esc(a.step):''}">${a.started?'Davom ettirish':'Boshlash'}</a>${
          isPrep(l.id)?'<button type="button" class="btn-text" data-ru-act="skip">Ruscha o\'qiy olaman, o\'tkazib yuboraman</button>'
          :h?'':`<span class="muted">${a.started?'Javoblaringiz saqlangan.':'Qoidani tushunasiz, keyin gapni o\'zingiz tuzasiz.'}</span>`}${
          h?`<a class="btn-text" href="#dars-${esc(h.id)}">Chala qolgan ${esc(label(h.id).toLowerCase())}ni davom ettirish</a>`:''}</div>`;
    }
    const over=esc(end||'Tayyor darslar tugadi');
    if(a.kind==='review')return`<p class="ruh-where">${over}</p><h1 class="ruh-title" tabindex="-1">Takrorlash vaqti</h1><p class="ruh-uz">Bugun ${a.count} ta savolni qaytarasiz: avval xato qilganlaringiz.</p>
      <div class="ruh-go"><a class="btn" href="#takror">Takrorlashni boshlash</a></div>`;
    return`<p class="ruh-where">${over}</p><h1 class="ruh-title" tabindex="-1">Bugungi ish bajarildi</h1><p class="ruh-uz">Keyingi darslar tayyorlanmoqda. Ungacha o'tgan darsni qayta ko'rishingiz mumkin.</p>
      ${l?`<div class="ruh-go"><a class="btn-2" href="#dars-${esc(l.id)}/kirish">${esc(label(l.id))}ni qayta ochish</a></div>`:''}`;
  }

  /* Bugun hali o'qilmagan bo'lsa kechagacha sanaladi: qator kun tugaguncha uzilmaydi */
  function streak(days={}){
    const today=!!days[dayKey()];
    return{today,days:streakOf(days,today?dayKey():dayBefore(dayKey()))};
  }

  /* Holat matni: tugagan (ball) | davom etmoqda | o'tkazib yuborilgan | tayyor | tayyorlanmoqda. Qulf yo'q */
  function row(l,a,sum){
    const done=isDone(sum,l.id),now=a.kind==='lesson'&&same(a.lesson.id,l.id),st=!l.ready?'soon':done?'done':now?'now':'open';
    const score=sum&&sum.scores?sum.scores[l.id]:undefined;
    const text=st==='soon'?'Tayyorlanmoqda':st==='done'?`<span class="ruh-ok">Tugagan${typeof score==='number'?`, </span>${Math.round(score)}%`:'</span>'}`:started(l.id)?'Davom etmoqda':now?'Keyingi dars':skipped(l.id)?'O\'tkazib yuborilgan':'Tayyor';
    const inner=`<span class="ruh-n">${esc(l.id)}</span><span class="ruh-t">${l.topic?`<span class="ruh-name"><b>${topic(l)}</b>${ruName(l,'span')}</span>`:`<b lang="ru">${RuCheck.stress(l.title||'')}</b>`}<span class="ruh-rule">${esc(l.can||l.uz||'')}</span></span><span class="ruh-state${text==='Tayyor'?' is-plain':''}">${text}</span>${st==='soon'?'':icon(st==='done'?'check':'next')}`;
    return`<li class="ruh-item is-${st}">${l.ready?`<a class="ruh-row" href="#dars-${esc(l.id)}"${now?' aria-current="step"':''}>${inner}</a>`:`<div class="ruh-row">${inner}</div>`}</li>`;
  }
  const tally=(done,n,soon)=>`${done} / ${n} dars tugagan${soon?`, ${soon} tasi tayyorlanmoqda`:''}`;
  /* Daraja darslari kichik bloklarda; blok yozilmagan bo'lsa bitta ro'yxat */
  function blocks(stage,a,sum){
    const all=stage.lessons||[],list=ls=>`<ol class="ruh-list">${ls.map(l=>row(l,a,sum)).join('')}</ol>`;
    if(!(stage.blocks||[]).length)return list(all);
    return stage.blocks.map(b=>{
      const ls=all.filter(l=>b.ids.some(id=>same(id,l.id))),done=ls.filter(l=>isDone(sum,l.id)).length,soon=ls.filter(l=>!l.ready).length;
      return`<section class="ruh-block${soon&&soon<ls.length?' is-mixed':''}"><h3>${esc(b.title)}</h3><p class="muted">${soon<ls.length?tally(done,ls.length,soon):`${ls.length} ta dars, tayyorlanmoqda`}</p>${list(ls)}</section>`;
    }).join('');
  }

  /* Joriy bo'lmagan daraja: darslari bo'lsa bosilganda ochiladigan qator, bo'lmasa faqat nomi */
  function level(s,a,sum){
    const ls=s.lessons||[],n=ls.filter(l=>isDone(sum,l.id)||!skipped(l.id)).length||s.count,ready=ls.some(l=>l.ready);
    const info=ready?tally(ls.filter(l=>isDone(sum,l.id)).length,n,ls.filter(l=>!l.ready).length):`${n?n+' dars, k':'K'}eyinroq ochiladi`;
    const inner=`<b>${esc(s.id)}</b><span>${esc(s.title||'')}</span><span class="muted">${info}</span>`;
    return ls.length?`<details class="ruh-level" data-level="${esc(s.id)}"><summary class="ruh-stage">${inner}</summary>${ready?'':'<p class="muted">Darslar hali tayyorlanmoqda. Hozircha mavzular bilan tanishib turing.</p>'}${blocks(s,a,sum)}</details>`:`<div class="ruh-stage">${inner}</div>`;
  }

  function html(course,sum){
    const a=next(course,sum),due=dueOf(course).length,st=streak(sum&&sum.days);
    const stages=stagesOf(course),at=a.lesson?stageAt(course,a.lesson.id):levelAt(course),now=stages[at]||{lessons:[]},rest=stages.filter(s=>s!==now);
    const ahead=stages.slice(at+1).some(s=>(s.lessons||[]).some(l=>l.ready));
    return`<div class="ruh">
      <section class="ruh-hero" aria-label="Keyingi qadam">${hero(a,ended(course,a,sum))}</section>
      <section class="ruh-today" aria-label="Bugun">
        <div class="ruh-stat"><h2>Bugungi takrorlash</h2><p class="ruh-v">${due} <small>ta savol</small></p><p>${due?(a.kind==='review'?'Xatolar shu yerda tuzatiladi.':'<a href="#takror">Takrorlashni boshlash</a>'):'Hozircha takrorlaydigan savol yo\'q.'}</p></div>
        <div class="ruh-stat"><h2>Ketma-ket</h2><p class="ruh-v">${st.days} <small>kun</small></p><p>${st.today?'Bugun ham o\'qidingiz.':st.days?'Bugun ham o\'qisangiz, qator uzilmaydi.':'Bugun boshlasangiz, 1 kun bo\'ladi.'}</p></div>
      </section>
      <section class="ruh-path" id="darslar"><h2 tabindex="-1">${esc(now.id?stageName(now):'A1')}: ${esc(now.title||'birinchi daraja')}</h2>
        <p class="muted">Har darsdan keyin nima ayta olishingiz yozilgan. Tartib bilan o'tish tavsiya qilinadi, lekin istagan tayyor darsni ochishingiz mumkin.${numbered(now)?' Dars oxirida 20 savolli test bor: 17 ta to\'g\'ri javob bilan dars tugaydi.':''}</p>
        ${blocks(now,a,sum)}</section>
      ${rest.length?`<section class="ruh-stages"><h2>${at>0?'Boshqa':'Keyingi'} ${numbered(now)?'bosqich':'daraja'}lar</h2>${ahead?`<p class="muted">${esc(stageName(now,'ni'))} bilsangiz, keyingi ${numbered(now)?'bosqich':'daraja'}ning istagan tayyor darsidan boshlashingiz mumkin.</p>`:''}${rest.map(s=>level(s,a,sum)).join('')}</section>`:''}
    </div>`;
  }

  /* Mazmun o'zgarmagan bo'lsa DOM'ga tegilmaydi: fokus va o'rin joyida qoladi. Qayta chizilganda ochib qo'yilgan daraja ochiq qoladi */
  function render(el,course,summary){
    const out=html(course,summary);
    if(el._ruHome===out&&el.querySelector('.ruh'))return;
    const open=[...el.querySelectorAll('.ruh-level[open]')].map(d=>d.dataset.level);
    el.innerHTML=out;el._ruHome=out;
    el.querySelectorAll('.ruh-level').forEach(d=>{d.open=open.includes(d.dataset.level)});
  }
  return{render,next,after,skipPrep,streak,label,STEP_NAME,lessonsOf,stageAt,stageName,dueOf};
})();
