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

async function openLesson(id){
  try{const _u=JSON.parse(localStorage.getItem('eng_user')||localStorage.getItem('user'));if(_u&&_u.role==='admin'){window.location.hash='dashboard';return}}catch(e){}
  if(isLessonLocked(id)){window.toast('🔒 Avval '+(id-1)+'-darsni tugating','warning');return;}
  const prevId=currentLesson?.id;
  if(typeof getLesson==='function'){
    try{currentLesson=await getLesson(id);}catch(e){}
  }
  if(!currentLesson) currentLesson=LESSONS.find(l=>l.id===id);
  if(!currentLesson) return;
  history.replaceState(null,'','#lesson-'+id);
  if(prevId!==id){
    if(typeof stopRecognition==='function')stopRecognition();
    chatHistory=[];quizAnswers={};quizSubmitted=false;
  }
  viewTransition('lesson');
  window.scrollTo(0,0);
  const body=document.getElementById('lessonBody');
  const render=()=>{
    renderLessonHeader();renderObjectives();
    const firstTab=document.querySelector('.tab');
    switchTab('theory',firstTab);updateNavBtns();updateProgress();
    scl({id:currentLesson.id,title:currentLesson.title});
    af('/progress/current-lesson',{method:'POST',body:JSON.stringify({lessonId:currentLesson.id,lessonTitle:currentLesson.title})},{silent:true}).catch(()=>markDirty());
    if(body)body.classList.remove('lesson-fade');
  };
  if(prevId&&prevId!==id&&body){
    body.classList.add('lesson-fade');
    setTimeout(render,220);
  }else{
    render();
  }
}

function viewTransition(target){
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
        el.classList.add('view-enter');
        el.style.opacity='';
        el.style.transition='';
        requestAnimationFrame(()=>{
          el.classList.remove('view-enter');
          el.classList.add('view-active');
        });
      });
    }else{
      el.classList.add('view-exit');
      setTimeout(()=>{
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

let _touchX=0,_touchY=0;
document.addEventListener('touchstart',e=>{
  const lesson=document.getElementById('lessonBody');
  if(!lesson||!lesson.contains(e.target)||lesson.querySelector('textarea,input,select,audio,video')?.contains(e.target))return;
  _touchX=e.touches[0].clientX;_touchY=e.touches[0].clientY;
},{passive:true});
document.addEventListener('touchend',e=>{
  if(!_touchX||!currentLesson)return;
  const dx=e.changedTouches[0].clientX-_touchX;
  const dy=e.changedTouches[0].clientY-_touchY;
  _touchX=0;_touchY=0;
  if(Math.abs(dx)<50||Math.abs(dy)>Math.abs(dx)*1.5)return;
  if(dx>0&&currentLesson.id>1) prevLesson();
  else if(dx<0&&currentLesson.id<22&&!isLessonLocked(currentLesson.id+1)) nextLesson();
},{passive:true});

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
