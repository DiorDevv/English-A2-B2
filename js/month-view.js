/* ── Oy sahifasi (#month-N) ── dars qatorlari: raqam, nom, daqiqa, ball, holat */
const MONTH_ABOUT={
  1:'Gap tuzilishi, hozirgi va o\'tgan zamonlar, artikllar va predloglar: ingliz tilining poydevori.',
  2:'Kelasi zamon, modal fe\'llar, Present Perfect va sifatlar: B1 darajasiga qadam.',
  3:'Miqdor so\'zlari, Passive Voice, shart gaplar, Past Perfect va bilvosita nutq.',
  4:'Nisbiy gaplar, bog\'lovchilar, shart gaplarning 3-turi va murakkab modal fe\'llar.'
};

const placeText=p=>p.retry?'Mashq: xatolarni qaytarish':p.name+(p.of?` ${p.got}/${p.of}`:' bosqichida');
function monthRow(l,now,a){
  const st=lessonStatus(l.id),place=lessonPlace(l.id),score=(getStats().scores||{})[l.id],lock=st==='lock';
  const state={
    done:()=>`${icon('check')}Tugatildi`,
    lock:()=>`${icon('lock')}Avval ${l.id-1}-darsni tugating`,
    now:()=>l.id===now&&a.retake?'Test 80% ga yetmadi':`<span data-place="${l.id}">${placeText(place)}</span>`,
    todo:()=>l.id===now?'Keyingi dars':'Ochiq'
  }[st]();
  const inner=`<span class="mo-n">${l.id}</span>
    <span class="mo-t"><b lang="en">${esc(l.title)}</b><span>${esc(l.uzbekTitle||'')}</span></span>
    <span class="mo-min" data-min="${l.id}"></span>
    <span class="mo-score">${typeof score==='number'?`Test ${Math.round(score)}%`:''}</span>
    <span class="mo-st">${state}</span>`;
  return`<li class="is-${st}${l.id===now?' is-cur':''}">${lock?`<div>${inner}</div>`:`<a href="#lesson-${l.id}">${inner}</a>`}</li>`;
}

function renderMonth(n){
  const el=document.getElementById('home');
  if(!el)return;
  const m=CFG.MONTHS[n],done=doneCount(n),list=lessonsOf(n),total=list.length,a=nextAction();
  const here=a.kind==='lesson'&&getMonthOf(a.id)===n?a.id:0;
  const side=(k,dir)=>CFG.MONTHS[k]?`<a class="btn-2 btn-s" href="#month-${k}">${dir==='prev'?icon('prev'):''}${k}-oy. ${CFG.MONTHS[k].name}${dir==='next'?icon('next'):''}</a>`:'';
  const html=`
  <header class="mo-head">
    <p class="mo-eye">${n}-oy, ${m.levels.replace(' → ',' dan ')} gacha</p>
    <h1>${m.name}</h1>
    <p class="mo-about">${MONTH_ABOUT[n]}</p>
    <div class="mo-prog"><div class="progress${done===total?' is-ok':''}" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="Tugagan darslar"><i style="--v:${total?done/total*100:0}%"></i></div><span>${done}/${total} dars tugadi</span></div>
    ${here?nextButton(a,`${here}-dars: ${nextLabel(a).toLowerCase()}`):total&&done===total?`<button type="button" class="btn" data-home="cert" data-scope="${n}">${n}-oy sertifikatini olish</button>`:''}
  </header>
  <ol class="mo-list" aria-label="${n}-oy darslari">${list.map(l=>monthRow(l,here,a)).join('')}</ol>
  <nav class="mo-nav" aria-label="Boshqa oylar">${side(n-1,'prev')}${side(n+1,'next')}</nav>`;
  if(el._html===html)return;
  el._html=html;el.innerHTML=html;
  // daqiqalar uchun oy yuklangach savollar soni ham ma'lum bo'ladi
  fillMinutes(el).then(()=>el.querySelectorAll('[data-place]').forEach(x=>{const p=lessonPlace(+x.dataset.place);if(p)x.textContent=placeText(p)}));
}
