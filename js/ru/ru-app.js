/* ── Rus tili kursi: manzil, yuklash, takrorlash ──
   Yagona manba location.hash: #bosh (#darslar: o'sha sahifa, darslar ro'yxatida), #dars-1.1/<bosqich> (eski kursda #dars-6), #takror,
   #grammatika, #lugat, #gapirish va #gapirish/3.1.0 (dars.suhbat): js/ru/ru-tools.js.
   Noto'g'ri manzil location.replace bilan almashtiriladi: tarixga yozilmaydi, orqaga tugmasi tuzoqqa tushmaydi. */
const RuApp=(function(){
  const STEPS=['kirish','nazariya','qoida','sozlar','mashq','zanjir','ozim','suhbat','nutq','test','natija'];
  const TOOLS=['gapirish','lugat','grammatika'];
  const LESSON_ID=/^dars-(0[ab]|[1-9]\.[1-9]|[1-9]\d?)(?:\/(.*))?$/;

  /* Sof: '#dars-6/mashq' → {view:'dars',id:'6',step:'mashq'}; step:null = qayerda to'xtagan bo'lsa o'sha joy */
  function parse(hash){
    const h=String(hash==null?'':hash).replace(/^#/,'');
    if(!h||h==='bosh')return{view:'bosh'};
    if(h==='darslar'||h==='takror'||TOOLS.includes(h))return{view:h};
    const t=/^gapirish\/([1-9]\.[1-9]\.\d)$/.exec(h);
    if(t)return{view:'gapirish',talk:t[1]};
    const m=LESSON_ID.exec(h);
    if(!m)return{view:'bosh',redirect:'#bosh'};
    if(m[2]===undefined)return{view:'dars',id:m[1],step:null};
    return STEPS.includes(m[2])?{view:'dars',id:m[1],step:m[2]}:{view:'dars',id:m[1],step:null,redirect:'#dars-'+m[1]};
  }
  const lessonHash=(id,step)=>`#dars-${id}${step?'/'+step:''}`;

  /* ── Data ── xato saqlanmaydi: qayta urinish yangi so'rov yuboradi */
  const cache={};
  function load(name){
    if(!cache[name]){
      cache[name]=fetch(`/data/ru/${name}.json`).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()});
      cache[name].catch(()=>{delete cache[name]});
    }
    return cache[name];
  }
  const getCourse=()=>load('course'),getLesson=id=>load('lesson-'+id);

  /* Data'dagi {qo'shimcha} va [bog'lovchi] belgilari faqat dars ekranidagi bo'yash uchun: bu yerda olib tashlanadi */
  const strip=v=>typeof v==='string'?v.replace(/[{}[\]]/g,''):Array.isArray(v)?v.map(strip):v;
  const bare=it=>Object.fromEntries(Object.entries(it).map(([k,v])=>[k,strip(v)]));
  /* Javob kaliti → dars data'sidagi savol. Kalitlar ru-lesson.js bilan bir xil (hammasi 0 dan):
     mashq.<guruh>.<savol>, test.<n>, qoida.<karta>.<n>, qoida.<karta>.s (shu qoidaga gap aytish), kirish.<n>, sozlar.<n>, zanjir.<zanjir>.<qadam> */
  function lookup(l,key){
    const m=/^(mashq|test|qoida|kirish|sozlar|zanjir)\.(\d+)(?:\.(\d+|s))?$/.exec(key);
    if(!m||!l)return null;
    const[,part,a,b]=m,two=b!==undefined;
    if(two!==['mashq','qoida','zanjir'].includes(part)||(b==='s'&&part!=='qoida'))return null;
    const group=(l.drills||[])[a];
    const it={mashq:()=>group&&group.items[b],qoida:()=>{const c=(l.rules||[])[a]||{};return b==='s'?c.say:c.checks?.[b]},zanjir:()=>((l.chain||[])[a]||{}).steps?.[b],
      test:()=>(l.quiz||[])[a],kirish:()=>(l.intro&&l.intro.find||[])[a],sozlar:()=>(l.words||[])[a]}[part]();
    return it?{it:bare(it),type:part==='mashq'?group.type:part}:null;
  }
  /* → {kind:'choice'|'write'|'ending'|'listen', text, right, opts, src, answer, uz, why}. src: RuCheck.check ga beriladigan
     asl savol (q va full bilan: sabab topiladi, butun gap yozilsa ham qabul). Topilmasa null */
  function findItem(lesson,key){
    const raw=lookup(lesson,String(key));
    if(!raw)return null;
    const{it,type}=raw,why=it.why||'';
    if(Array.isArray(it.opts))return{kind:'choice',text:it.q,ruText:/[а-яё]/i.test(it.q)&&!/[a-z]/i.test(it.q),opts:it.opts,right:it.a,why};
    if(type==='ending')return{kind:'ending',text:it.q,ruText:true,src:it,answer:it.full||it.a,why};
    if(type==='listen')return{kind:'listen',text:'',src:it,answer:it.a,uz:it.uz||'',why};
    if(it.a)return{kind:'write',text:it.uz||it.q,src:it,answer:it.a,why};
    if(it.ru)return{kind:'write',text:it.uz,src:{...it,a:it.ru},answer:it.ru,why}; // so'z yoki zanjir qadami
    return null;
  }

  /* ── Ekran ── */
  let seq=0,open=null,first=true;
  const root=()=>document.getElementById('root');
  const setView=v=>{document.body.dataset.ruView=v};
  function message(ic,title,text,action=''){
    root().innerHTML=`<section class="empty ru-empty">${icon(ic)}<h1 tabindex="-1">${esc(title)}</h1><p>${esc(text)}</p>${action}</section>`;
  }
  const homeLink='<a class="btn" href="#bosh">Bosh sahifaga</a>';
  const loading=()=>{root().innerHTML='<div class="dash-init" role="status"><div class="di-dot"></div><span>Yuklanmoqda</span></div>'};
  function failed(){
    message('warn','Yuklab bo\'lmadi',navigator.onLine===false?'Internet yo\'q. Ulanib, qayta urinib ko\'ring. Javoblaringiz shu qurilmada saqlangan.':'Dars ma\'lumoti kelmadi. Internetni tekshirib, qayta urinib ko\'ring.','<button type="button" class="btn" data-ru-act="retry">Qayta urinish</button>');
  }
  function close(){RuReview.leave();RuTools.leave();if(open){open=null;RuLesson.unmount()}}
  function go(hash){if(location.hash===hash)route();else location.hash=hash}

  function markNav(view){
    document.querySelectorAll('[data-ru-nav]').forEach(a=>{
      const on=a.dataset.ruNav===view;
      a.classList.toggle('active',on);
      if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
  }
  /* Sahifa almashganda o'qish joyi yangi sarlavhadan boshlanadi (birinchi ochilishda fokusga tegilmaydi) */
  function arrive(sel){
    window.scrollTo(0,0);
    if(!first)root().querySelector(sel)?.focus({preventScroll:true});
    first=false;
  }

  async function route(){
    const r=parse(location.hash);
    if(r.redirect){location.replace(r.redirect);return}
    // Dars ichida bosqich almashdi: manzilni RuLesson'ning o'zi o'zgartirgan, qayta chizilmaydi
    if(r.view==='dars'&&open&&open.id===r.id&&open.step===r.step)return;
    const me=++seq,live=()=>me===seq;
    markNav(r.view);
    try{
      const course=await getCourse();
      if(!live())return;
      if(r.view==='dars')await showLesson(r,course,live);
      else if(TOOLS.includes(r.view)){
        close();setView(r.view);loading();
        await RuTools.start(r,course,load,live);
        if(live())arrive(r.talk?'.rt-none':'h1'); // suhbat fokusni o'zi qo'yadi
      }
      else{close();setView(r.view==='takror'?'takror':'bosh');if(r.view==='takror')await RuReview.start(live);else showHome(course,r.view)}
    }catch(e){
      if(!live())return;
      console.warn('Rus kursi ochilmadi:',e);
      close();setView('bosh');failed();arrive('h1');
    }
  }

  function showHome(course,view){
    document.title='Rus tili | LinguaLevel';
    RuHome.render(root(),course,RuState.summary());
    const list=view==='darslar'&&document.getElementById('darslar');
    arrive(list?'#darslar h2':'h1');
    if(list&&list.scrollIntoView)list.scrollIntoView();
  }

  const nameOf=l=>l.topic||RuCheck.plain(l.title||'');
  async function showLesson(r,course,live){
    const info=RuHome.lessonsOf(course).find(l=>String(l.id)===r.id);
    if(!info){location.replace('#bosh');return}
    if(!info.ready){
      close();setView('bosh');
      message('clock','Tayyorlanmoqda',`"${nameOf(info)}" darsi hali ochilmagan. Tayyor bo'lgach, shu yerda paydo bo'ladi.`,homeLink);
      arrive('h1');return;
    }
    /* Saqlangan nom boshqa versiyadan bo'lishi mumkin: noma'lumi cheksiz yo'naltirmasin */
    if(!r.step){const s=RuState.lesson(r.id).step;location.replace(lessonHash(r.id,STEPS.includes(s)?s:'kirish'));return}
    close();loading();
    const lesson=await getLesson(r.id);
    if(!live())return;
    setView('dars');root().innerHTML='';
    window.scrollTo(0,0); // mount'dan oldin: dars o'zi kerakli joyga (suhbatning hozirgi gapiga) suradi
    document.title=`${nameOf(info)} | LinguaLevel`;
    open={id:r.id,step:r.step};
    RuLesson.mount(root(),lesson,{
      topic:info.topic, // o'zbekcha mavzu; yozilmagan bo'lsa undefined
      step:r.step,
      /* instead: so'ralgan bosqich bu darsda yo'q. Manzil almashtiriladi, aks holda orqaga tugmasi shu yerga qaytaraveradi */
      onStep(step,instead){
        if(!open||!STEPS.includes(step)||step===open.step)return;
        open.step=step;const hash=lessonHash(open.id,step);
        if(instead)location.replace(hash);else location.hash=hash;
      },
      /* Natija ekrani uchun: keyingi tayyor dars {id,label,title,topic} yoki null (keyingi darajada bo'lsa level:'A2' yoki '2-bosqich' ham); onExit('next') o'shanga, onExit() bosh sahifaga */
      next(){
        const n=RuHome.after(course,RuState.summary(),r.id);if(!n)return null;
        const at=RuHome.stageAt(course,n.id);
        return{id:n.id,label:RuHome.label(n.id),title:n.title,topic:n.topic,...(at!==RuHome.stageAt(course,r.id)?{level:RuHome.stageName(course.stages[at])}:{})};
      },
      /* Darajaning oxirgi darsi: keyingi daraja hali ochilmagan bo'lsa ham natijada aytiladi */
      last:(course.stages[RuHome.stageAt(course,r.id)]?.lessons||[]).at(-1)?.id===info.id,
      onExit(to){const n=to==='next'&&RuHome.after(course,RuState.summary(),r.id);go(n?lessonHash(n.id):'#bosh')}
    });
    first=false;
  }

  /* ── Tugmalar ── */
  let leaving=false;
  const ACTS={
    retry:route,
    /* Bosh sahifani RuState.on qayta chizadi, fokus shundan keyin yangi sarlavhaga */
    skip(){RuHome.skipPrep();getCourse().then(()=>root().querySelector('h1')?.focus({preventScroll:true}))},
    mode(){setMode(document.documentElement.getAttribute('data-mode')==='light'?'dark':'light')},
    /* handleLogout ingliz natijasini yuboradi; rusniki undan oldin (ko'pi bilan 3 s) */
    async logout(){
      if(leaving)return;leaving=true;
      try{await Promise.race([RuState.push(),new Promise(r=>setTimeout(r,3000))])}catch(e){console.warn('Rus kursi natijasi yuborilmadi:',e)}
      handleLogout();
    }
  };

  async function start(){
    if(!gt()){window.location='/login.html';return}
    if(!Course.get())Course.set('ru');
    document.addEventListener('click',e=>{const el=e.target.closest('[data-ru-act]');if(el)ACTS[el.dataset.ruAct]()});
    window.addEventListener('hashchange',()=>{document.querySelectorAll(DIALOGS).forEach(dismissDialog);route()});
    // Natija o'zgarsa (server nusxasi keldi, boshqa tab) faqat bosh sahifa yangilanadi: dars va takror o'z holatini o'zi yuritadi
    RuState.on(()=>{if(document.body.dataset.ruView==='bosh'&&root().querySelector('.ruh'))getCourse().then(c=>{if(root().querySelector('.ruh'))RuHome.render(root(),c,RuState.summary())},()=>{})});
    const pulled=Promise.resolve().then(()=>RuState.pull()).catch(e=>console.warn('Natija olinmadi:',e));
    // Bu qurilmada natija yo'q: avval server nusxasi kutiladi, aks holda dars boshidan ochilib qoladi
    if(!localStorage.getItem('eng_ru'))await Promise.race([pulled,new Promise(r=>setTimeout(r,2500))]);
    return route();
  }

  /* ── Takrorlash (#takror) ── navbat RuState.due() dan bir marta olinadi, savol dars data'sidan topiladi */
  const RuReview=(function(){
    let list=[],lessons={},at=0,right=0,item=null,answered=false,nearUsed=false,off=null;
    const TASK={choice:'To\'g\'ri variantni tanlang',write:'Ruscha yozing',ending:'Qo\'shimchani yozing',listen:'Eshitganingizni yozing'};

    const itemOf=d=>findItem(lessons[String(d.id)],d.key);

    async function start(live){
      document.title='Takrorlash | LinguaLevel';
      const course=await getCourse(),due=RuHome.dueOf(course);
      if(!live())return;
      lessons={};
      // Oflaynda faqat ochilgan darslar keshda bo'ladi: bori so'raladi, bittasi yo'qligi qolganiga xalaqit bermaydi
      let lost=null;
      await Promise.all([...new Set(due.map(d=>String(d.id)))].map(id=>getLesson(id).then(l=>{lessons[id]=l},e=>{lost=e})));
      if(!live())return;
      const all=due.map(d=>({...d,item:itemOf(d)}));
      list=all.filter(d=>d.item);
      /* Mazmun o'zgarib, topilmay qolgan savol navbatdan chiqariladi: aks holda bosh sahifadagi sonda abadiy qoladi.
         Oflaynda emas: keshdagi eski darsda yangi savol bo'lmasligi mumkin */
      if(navigator.onLine!==false)for(const id of Object.keys(lessons)){
        const keys=all.filter(d=>!d.item&&String(d.id)===id).map(d=>d.key);
        if(keys.length)RuState.drop?.(id,keys);
      }
      at=0;right=0;
      if(!list.length&&lost)throw lost;
      if(!list.length){message('check','Hozircha takrorlaydigan savol yo\'q','Darsda xato qilgan savollaringiz vaqti kelganda shu yerda paydo bo\'ladi.',homeLink);arrive('h1');return}
      leave();off=RuSpeech.on(voice);
      show();
    }

    function show(){
      const q=list[at],it=item=q.item;answered=false;nearUsed=false;
      const body=it.kind==='choice'
        ?`<div class="rut-opts">${it.opts.map((o,i)=>`<button type="button" class="option" data-i="${i}"><kbd>${i+1}</kbd><span>${RuCheck.stress(o)}</span></button>`).join('')}</div>`
        :`${it.kind==='listen'?`<button type="button" class="btn-2 rut-play">${icon('sound')}Eshitish</button>`:''}
          <form class="rut-form"><input class="input" lang="ru" aria-label="${esc(TASK[it.kind]+(it.text?': '+RuCheck.plain(it.text):''))}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="btn">Tekshirish</button></form>`;
      root().innerHTML=`<section class="rut"><header class="rut-top"><h1>Takrorlash</h1><span class="rut-count">${at+1} / ${list.length}</span><div class="progress" aria-hidden="true"><i style="--v:${Math.round(at/list.length*100)}%"></i></div></header>
        <div class="rut-q" data-kind="${it.kind==='ending'?'write':it.kind}"><p class="rut-task">${TASK[it.kind]}</p>
        <h2 class="rut-text" tabindex="-1"${it.ruText?' lang="ru"':''}>${RuCheck.stress(it.text||'')}</h2>${body}
        <div class="rut-fb" role="status"></div><div class="rut-acts"></div></div></section>`;
      const el=root();
      el.querySelectorAll('.option').forEach(b=>b.addEventListener('click',()=>choose(+b.dataset.i)));
      el.querySelector('.rut-play')?.addEventListener('click',()=>RuSpeech.say(it.answer));
      if(it.kind==='listen')voice();
      el.querySelector('.rut-form')?.addEventListener('submit',e=>{e.preventDefault();write(el.querySelector('.input').value)});
      arrive('.rut-text');
      if(matchMedia('(hover:hover)').matches)el.querySelector('.rut-form .input')?.focus({preventScroll:true}); // telefonda klaviatura savolni yopmasin
    }

    /* Variant yonidagi raqam klaviaturada ham ishlaydi */
    document.addEventListener('keydown',e=>{
      if(!off||answered||e.ctrlKey||e.metaKey||e.altKey||!item||item.kind!=='choice'||!/^[1-9]$/.test(e.key))return;
      if(+e.key<=item.opts.length)choose(+e.key-1);
    });

    /* Ruscha ovoz bor-yo'qligi keyinroq ma'lum bo'lishi mumkin: faqat tugma va savol matni almashadi, yozilgan javob va fokusga
       tegilmaydi. Ovoz yo'q bo'lsa savol tarjima orqali yozma bajariladi */
    function voice(){
      const el=root(),play=el.querySelector('.rut-play');
      if(!play||answered)return;
      const can=RuSpeech.canSpeak(),text=el.querySelector('.rut-text');
      play.hidden=!can;text.hidden=can;text.textContent=can?'':item.uz;
      el.querySelector('.rut-task').textContent=can?TASK.listen:'Ruscha yozing';
    }
    /* Ekrandan chiqildi: ovoz to'xtaydi, obuna bekor bo'ladi */
    function leave(){if(!off)return;off();off=null;RuSpeech.stop()}

    function choose(i){
      if(answered)return;
      root().querySelectorAll('.option').forEach((b,n)=>{b.disabled=true;if(n===item.right)b.classList.add('is-ok');else if(n===i)b.classList.add('is-bad')});
      finish(i===item.right,item.opts[item.right],'');
    }
    function write(value){
      if(answered||!value.trim())return;
      const res=RuCheck.check(value,item.src);
      if(res.near&&!res.ok&&!nearUsed){ // bitta harf xatosi: o'zi tuzatib ko'rsin
        nearUsed=true;feedback('near','Deyarli to\'g\'ri','',res.tip||'Bitta harfni tekshirib, qayta yozing.');
        root().querySelector('.input').focus();return;
      }
      root().querySelectorAll('.rut-form .input,.rut-form .btn').forEach(x=>{x.disabled=true});
      finish(res.ok,item.answer,res.ok?'':res.tip);
    }
    function feedback(st,title,answer,why){
      const fb=root().querySelector('.rut-fb');
      fb.className='rut-fb is-'+st;
      fb.innerHTML=`<p class="rut-verdict">${icon({ok:'check',near:'info',bad:'x'}[st])}${title}</p>${answer?`${st==='bad'?'<p class="rut-why">To\'g\'ri javob:</p>':''}<p class="rut-right" lang="ru">${RuCheck.stress(answer)}</p>`:''}${why?`<p class="rut-why">${RuCheck.stress(why)}</p>`:''}`;
    }
    function finish(ok,answer,tip){
      answered=true;if(ok)right++;
      const q=list[at],last=at===list.length-1;
      RuState.review(q.id,q.key,ok);
      feedback(ok?'ok':'bad',ok?'To\'g\'ri':'Noto\'g\'ri',answer,tip||item.why||(ok?'':"Javobingizni to'g'risi bilan so'zma-so'z solishtiring."));
      const acts=root().querySelector('.rut-acts');
      acts.innerHTML=`<button type="button" class="btn" data-rut="next">${last?'Yakunlash':'Keyingisi'}</button>`;
      acts.firstChild.addEventListener('click',()=>{if(last)end();else{at++;show()}});
      acts.firstChild.focus({preventScroll:true});
      reveal(acts);
    }
    /* Tugma pastki panel (telefonda) ostida qolmasin: panel balandligi o'lchanadi, yetmagan qismigagina suriladi */
    function reveal(el){
      const nav=document.querySelector('.bottom-nav'),over=el.getBoundingClientRect().bottom+16-(window.innerHeight-(nav?nav.getBoundingClientRect().height:0));
      if(over>0)window.scrollBy({top:over,behavior:'instant'});
    }
    function end(){
      leave();
      const again=RuState.due().some(itemOf); // faqat hozir so'rab bo'ladigan savol
      message('check',`${list.length} tadan ${right} ta to'g'ri`,again?'Xato qilganlaringizni hozir yana bir marta qaytarsangiz, yaxshi esda qoladi.':right===list.length?'Hammasi to\'g\'ri. Keyingi takrorlash vaqti kelganda shu yerda chiqadi.':'Xato qilganlaringiz keyinroq yana so\'raladi.',
        again?`<button type="button" class="btn" data-ru-act="retry">Yana takrorlash</button><p><a class="btn-text" href="#bosh">Bosh sahifaga</a></p>`:homeLink);
      arrive('h1');
    }
    return{start,leave};
  })();

  return{STEPS,parse,start,go,getCourse,getLesson,findItem};
})();
