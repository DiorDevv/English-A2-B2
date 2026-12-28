/* ── Telefondagi pastki navigatsiya ── (keng ekranda shell.css yashiradi, o'rnida yuqori panel) */
(function(){
  if(document.getElementById('bottomNav'))return;
  const isAdmin=((typeof gu==='function'&&gu())||{}).role==='admin';
  const items=isAdmin
    ?[['home','home','Panel'],['admin','shield','Admin'],['menu','menu','Menyu']]
    :[['home','home','Bosh sahifa'],['lessons','book','Darslar'],['resume','play','Davomi'],['rank','trophy','Reyting'],['menu','menu','Menyu']];

  const nav=document.createElement('nav');
  nav.id='bottomNav';
  nav.className='bottom-nav';
  nav.setAttribute('aria-label','Asosiy navigatsiya');
  nav.innerHTML=items.map(([go,ic,label])=>
    `<button type="button" class="bn-item" data-id="${go}" data-go="${go}"${go==='menu'?' aria-controls="sidebarPanel" aria-expanded="false"':''}>${icon(ic)}<span class="bn-label">${label}</span></button>`
  ).join('');
  document.body.appendChild(nav);
  document.body.classList.add('has-bottom-nav');

  function syncActive(){
    const view=parseRoute(window.location.hash).view;
    const active={dashboard:'home',admin:'home',month:'lessons',lesson:'resume'}[view];
    nav.querySelectorAll('.bn-item').forEach(b=>{
      const on=b.dataset.id===active;
      b.classList.toggle('active',on);
      if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange',syncActive);
  syncActive();
})();
