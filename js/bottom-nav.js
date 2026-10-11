/* ── Mobile bottom navigation ──
   Shown only on narrow screens (see .bottom-nav in style.css). It replaces the
   floating side tab, which overlapped content on phones. */
(function(){
  if(document.getElementById('bottomNav'))return;

  const user=(typeof gu==='function'&&gu())||{};
  const isAdmin=user.role==='admin';

  function resumeHash(){
    const cl=typeof gcl==='function'?gcl():null;
    if(cl&&cl.id)return '#lesson-'+cl.id;
    return '#month-'+(window.__activeMonth||1);
  }

  function openMenu(){
    const t=document.getElementById('sidebarToggle');
    if(t)t.click();
  }

  const items=isAdmin?[
    {id:'home',icon:'🏠',label:'Panel',href:'#dashboard'},
    {id:'admin',icon:'🛡️',label:'Admin',href:'/admin.html'},
    {id:'menu',icon:'☰',label:'Menyu',action:openMenu},
  ]:[
    {id:'home',icon:'🏠',label:'Bosh sahifa',href:'#dashboard'},
    {id:'lessons',icon:'📚',label:'Darslar',href:()=>'#month-'+(window.__activeMonth||1)},
    {id:'resume',icon:'▶️',label:'Davom etish',href:resumeHash},
    {id:'rank',icon:'🏆',label:'Reyting',action:()=>{if(typeof showLeaderboardModal==='function')showLeaderboardModal()}},
    {id:'menu',icon:'☰',label:'Menyu',action:openMenu},
  ];

  const nav=document.createElement('nav');
  nav.id='bottomNav';
  nav.className='bottom-nav';
  nav.setAttribute('aria-label','Asosiy navigatsiya');
  nav.innerHTML=items.map(it=>
    `<button type="button" class="bn-item" data-id="${it.id}"><span class="bn-icon" aria-hidden="true">${it.icon}</span><span class="bn-label">${it.label}</span></button>`
  ).join('');
  document.body.appendChild(nav);
  document.body.classList.add('has-bottom-nav');

  nav.addEventListener('click',e=>{
    const btn=e.target.closest('.bn-item');
    if(!btn)return;
    const it=items.find(i=>i.id===btn.dataset.id);
    if(!it)return;
    if(it.action){it.action();return}
    const href=typeof it.href==='function'?it.href():it.href;
    if(href.startsWith('#'))window.location.hash=href.slice(1);
    else window.location.href=href;
  });

  function syncActive(){
    const h=window.location.hash.slice(1)||'dashboard';
    const active=h==='dashboard'?'home':h.startsWith('month-')?'lessons':h.startsWith('lesson-')?'resume':'';
    nav.querySelectorAll('.bn-item').forEach(b=>{
      const on=b.dataset.id===active;
      b.classList.toggle('active',on);
      if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange',syncActive);
  syncActive();
})();
