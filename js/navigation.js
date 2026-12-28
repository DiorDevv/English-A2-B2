let _cardsCache=null;

function renderLessonCards(){
  const container=document.getElementById('lesson-cards-container');
  if(!container) return;
  const currentMonth=window.__activeMonth||1;
  const doneSig=getDone().length+'_'+getStartLesson();
  container.dataset.month=currentMonth;
  if(_cardsCache&&_cardsCache.sig===doneSig&&_cardsCache.month===currentMonth&&container.children.length>0){
    updateProgress();
    return;
  }
  container.innerHTML='';
  months.forEach(m=>{
    const ls=LESSONS.filter(l=>l.month===m.n);
    if(ls.length===0) return;
    const sec=document.createElement('div');
    sec.className='month-section';
    sec.innerHTML=`
      <div class="month-head ${m.cls}">
        <span class="mh-badge">${m.n}-oy</span>
        <span class="mh-title">${m.title}</span>
        <span class="mh-goal">${m.goal}</span>
      </div>
      <div class="lesson-grid">
        ${ls.map(l=>{
          const locked=isLessonLocked(l.id);
          return `
          <div class="lesson-card lc-${l.color} ${locked?'lc-locked':''}" data-id="${l.id}" onclick="${locked?'window.toast(\'🔒 Avval '+(l.id-1)+'-darsni tugating\',\'warning\')':'openLesson('+l.id+')'}">
            <div class="lc-top">
              <div class="lc-icon" style="background:${window.colorMap[l.color]}22">${locked?'🔒':l.icon}</div>
              <span class="lc-num" style="color:${window.colorMap[l.color]}">${l.week}</span>
              <div class="lc-done ${isDone(l.id)?'show':''}">✓</div>
            </div>
            <div class="lc-title">${l.title}</div>
            <div class="lc-sub">${l.uzbekTitle}</div>
            <div class="lc-meta">
              <span class="lc-chip">${l.level}</span>
              <span class="lc-chip">${l.duration}</span>
              <span class="lc-chip">${(l.objectives||[]).length} maqsad</span>
            </div>
            ${locked?'<div class="lc-lock-overlay"><div class="lc-lock-icon">🔒</div><div class="lc-lock-text">Avval '+(l.id-1)+'-darsni tugating</div></div>':''}
          </div>`;
        }).join('')}
      </div>
    `;
    container.appendChild(sec);
  });
  _cardsCache={sig:doneSig,month:currentMonth};
  updateProgress();
}

/* Darsni ochish = manzilni o'zgartirish. Ekranni router chizadi (showLesson), shuning uchun
   tugma, havola va brauzerning orqaga/oldinga tugmasi bir xil yo'ldan o'tadi */
function openLesson(id,step){
  id=parseInt(id);
  if(isAdminUser()){if(parseRoute(location.hash).view!=='dashboard')location.replace('#dashboard');return}
  if(isLessonLocked(id)){window.toast('🔒 Avval '+(id-1)+'-darsni tugating','warning');return}
  navigateTo(lessonHash(id,step).slice(1));
}
function isAdminUser(){
  try{const u=JSON.parse(localStorage.getItem('eng_user')||localStorage.getItem('user'));return !!u&&u.role==='admin'}catch(e){return false}
}

/* Bosqich (yangi player kelguncha) hozirgi tablarning eng yaqiniga mos tushadi */
const STEP_TAB={qoida:'theory',sozlar:'theory',misollar:'examples',mashq:'exercises',gapirish:'ai',test:'quiz',natija:'quiz'};
function showLessonStep(step){
  let tab=STEP_TAB[step]||'theory';
  if(tab==='ai'&&document.documentElement.classList.contains('no-ai'))tab='exercises';
  switchTab(tab,document.querySelector(`#lessonTabs .tab[onclick*="'${tab}'"]`));
}

let _lessonShown=0; // #lesson ichida hozir chizilgan dars
/* Faqat router chaqiradi. alive() = shu manzil hali joriy: kechikkan getLesson javobi yoki
   animatsiya taymeri boshqa sahifa ustiga chizmaydi */
async function showLesson(id,step,alive){
  const body=document.getElementById('lessonBody');
  if(_lessonShown===id&&_viewTarget==='lesson'&&currentLesson&&currentLesson.id===id){
    // shu darsning boshqa bosqichi: dars qayta yuklanmaydi, ko'rinish almashmaydi, serverga xabar ketmaydi
    if(body)body.classList.remove('lesson-fade');
    showLessonStep(step);
    return;
  }
  let lesson=null;
  if(typeof getLesson==='function'){
    try{lesson=await getLesson(id)}catch(e){}
  }
  if(!alive())return;
  if(!lesson)lesson=LESSONS.find(l=>l.id===id);
  if(!lesson)return;
  const prevId=_lessonShown;
  viewTransition('lesson');
  window.scrollTo(0,0);
  const render=()=>{
    if(!alive())return;
    if(!currentLesson||currentLesson.id!==id){
      if(typeof stopRecognition==='function')stopRecognition();
      chatHistory=[];quizAnswers={};quizSubmitted=false;
    }
    currentLesson=lesson;_lessonShown=id;
    renderLessonHeader();renderObjectives();
    showLessonStep(step);updateNavBtns();updateProgress();
    scl({id:lesson.id,title:lesson.title});
    af('/progress/current-lesson',{method:'POST',body:JSON.stringify({lessonId:lesson.id,lessonTitle:lesson.title})},{silent:true}).catch(()=>markDirty());
    if(body)body.classList.remove('lesson-fade');
  };
  if(prevId&&prevId!==id&&body){
    body.classList.add('lesson-fade');
    setTimeout(render,220);
  }else{
    render();
  }
}

let _viewTarget='root'; // hozir ko'rsatilayotgan ko'rinish
function viewTransition(target){
  _viewTarget=target;
  const views=['root','home','lesson'];
  views.forEach(v=>{
    const el=document.getElementById(v);
    if(!el)return;
    el.classList.remove('view-active','view-exit','view-enter');
    if(v===target){
      el.style.display='block';
      el.style.opacity='0';
      el.style.transition='none';
      requestAnimationFrame(()=>{
        if(_viewTarget!==v)return;
        el.classList.add('view-enter');
        el.style.opacity='';
        el.style.transition='';
        requestAnimationFrame(()=>{
          if(_viewTarget!==v)return;
          el.classList.remove('view-enter');
          el.classList.add('view-active');
        });
      });
    }else{
      el.classList.add('view-exit');
      setTimeout(()=>{
        if(_viewTarget===v)return; // shu orada qaytib ochilgan: kechikkan taymer uni yashirmaydi
        el.style.display='none';
        el.classList.remove('view-exit');
      },250);
    }
  });
}

function prevLesson(){
  if(!currentLesson||currentLesson.id<=1)return;
  window.location.hash='lesson-'+(currentLesson.id-1);
}

function nextLesson(){
  if(!currentLesson||currentLesson.id>=22)return;
  const nextId=currentLesson.id+1;
  if(isLessonLocked(nextId)){window.toast('🔒 Avval '+currentLesson.id+'-darsni tugating','warning');return;}
  window.location.hash='lesson-'+nextId;
}

function updateNavBtns(){
  const p=document.getElementById('prevBtn'),n=document.getElementById('nextBtn');
  if(p)p.disabled=!currentLesson||currentLesson.id<=1;
  if(n)n.disabled=!currentLesson||currentLesson.id>=22||isLessonLocked(currentLesson.id+1);
}

function toggleDone(){
  if(!currentLesson){try{window.toast('Dars ochilmagan','error')}catch(e){}return}
  const id=currentLesson.id;
  if(isDone(id)){
    if(isLessonLocked(id+1)){
      const next=id+1;
      localStorage.setItem('eng_startLesson',String(next));
      af('/progress/update-start-lesson',{method:'PUT',body:JSON.stringify({startLesson:next})},{silent:true}).then(r=>{if(r&&r.saved)ackStart(next)}).catch(()=>{});
      markDirty();updateNavBtns();nextLesson();
      try{window.toast('Dars tugatildi! 🎉','success')}catch(e){}
    }else{
      const done=getDone(),idx=done.indexOf(id);
      if(idx>-1){done.splice(idx,1);localStorage.setItem(LS+'done',JSON.stringify(done))}
      markDirty();
      updateProgress();renderLessonHeader();updateNavBtns();
      const btn=document.querySelector('.mark-done-btn');
      if(btn){btn.classList.remove('done');btn.innerHTML='✓ Darsni tugatdim deb belgilash'}
      try{window.toast('Belgi olib tashlandi','warning')}catch(e){}
    }
  }else{
    try{var ok=setDone(id)}catch(e){console.error('setDone error:',e);ok=false}
    if(!ok){try{window.toast('Darsni tugatishda xatolik','error')}catch(e){}return}
    if(id<22)nextLesson();
    var btn=document.querySelector('.mark-done-btn');
    if(btn){btn.classList.add('done');btn.innerHTML='✓ Tugatildi — Qayta belgilash'}
    try{window.toast('Dars tugatildi! 🎉','success')}catch(e){}
  }
}
