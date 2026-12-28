const _ALL_L_FALLBACK=[
  {id:1,title:"Sentence Structure",m:1,clr:"amber",ico:"📐"},{id:2,title:"Present Simple",m:1,clr:"amber",ico:"⏰"},{id:3,title:"Present Continuous",m:1,clr:"amber",ico:"🔄"},{id:4,title:"Articles (a/an/the)",m:1,clr:"amber",ico:"🏛️"},{id:5,title:"Past Simple",m:1,clr:"amber",ico:"📅"},{id:6,title:"Past Continuous",m:1,clr:"amber",ico:"⏳"},{id:7,title:"Prepositions",m:1,clr:"amber",ico:"📍"},
  {id:8,title:"Future (will/going to)",m:2,clr:"coral",ico:"🔮"},{id:9,title:"Modal Verbs 1",m:2,clr:"coral",ico:"🛡️"},{id:10,title:"Modal Verbs 2",m:2,clr:"coral",ico:"⚖️"},{id:11,title:"Present Perfect",m:2,clr:"coral",ico:"✅"},{id:12,title:"PP vs Past Simple",m:2,clr:"coral",ico:"⚖️"},{id:13,title:"Adjectives & Adverbs",m:2,clr:"coral",ico:"📊"},
  {id:14,title:"Countable/Uncountable",m:3,clr:"teal",ico:"🔢"},{id:15,title:"Passive Voice",m:3,clr:"teal",ico:"🎭"},{id:16,title:"Conditionals 0,1,2",m:3,clr:"teal",ico:"🎲"},{id:17,title:"Past Perfect",m:3,clr:"teal",ico:"⏪"},{id:18,title:"Reported Speech",m:3,clr:"teal",ico:"💬"},
  {id:19,title:"Relative Clauses",m:4,clr:"purple",ico:"🧩"},{id:20,title:"Linking Words",m:4,clr:"purple",ico:"🔗"},{id:21,title:"Type 3 + Mixed",m:4,clr:"purple",ico:"🚀"},{id:22,title:"Advanced Modals",m:4,clr:"purple",ico:"🎯"}
];
const ALL_L=(window.ALL_LESSONS_DATA||_ALL_L_FALLBACK).map(l=>({id:l.id,title:l.title,m:l.month||l.m,clr:l.color||l.clr,ico:l.icon||l.ico}));

function gD(){return gll('done')||[]}
function iD(id){return gD().includes(id)}
function gS(){return gll('appStats')||{}}
function gSH(){return gll('speakHistory')||[]}
function gu(){return gll('user')}

function ga(){
  const s=gS(),days=[],dn=['Yak','Du','Se','Chor','Pay','Jum','Shan'];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    const k=d.toISOString().split('T')[0],dd=s.activity?.[k];
    days.push({l:dn[d.getDay()],c:dd?dd.lessonsDone+dd.quizzesPassed:0});
  }return days;
}
function gk(){const s=gS();if(!s.activity)return 0;
  const d=Object.keys(s.activity).map(d=>d.split('T')[0]).sort().reverse();let r=0;const t=new Date();
  for(let i=0;i<d.length;i++){const x=new Date(d[i]+'T00:00:00');const e=new Date(t);e.setDate(e.getDate()-r);if(Math.round((e-x)/86400000)===0)r++;else break;}return r;
}
function gm(){const s=gS(),sc=s.scores||{},ms=[{n:1,t:0,c:0},{n:2,t:0,c:0},{n:3,t:0,c:0},{n:4,t:0,c:0}];
  Object.entries(sc).forEach(([id,sc])=>{const l=ALL_L.find(x=>x.id===+id);if(!l)return;const m=ms.find(x=>x.n===l.m);if(m){m.t+=sc;m.c++;}});
  return ms.map(m=>({...m,avg:m.c?Math.round(m.t/m.c):0}));
}

var _dashView = 'home';
var _dashViewSetByUser = false;
function rU(){
  const el = document.getElementById('root');
  const p0 = el.querySelector('.dash-init'); if (p0) p0.remove();
  el.innerHTML = '';
  const S = document.createElement('div'); S.className = 'dash';
  const goalsHtml = typeof renderGoalBadge === 'function' ? '<div id="goalBadgeContainer">' + renderGoalBadge() + '</div>' : '';
  const dailyHtml = _dashView !== 'stats' && typeof renderDailyCard === 'function' ? '<div id="dailyCard"></div>' : '';
  S.innerHTML = goalsHtml + dailyHtml + (_dashView === 'stats' ? renderStats() : renderHome());
  el.appendChild(S);
  if (dailyHtml) renderDailyCard(document.getElementById('dailyCard'));
}

function renderHome(){
  const done = gD(), sh = gSH(), r = gk(), pct = Math.round(done.length / ALL_L.length * 100);
  const cir = 339.292, off = cir - (pct / 100) * cir;
  const cl = gcl();
  return `
  <div class="dp"><div class="dp-body">
    <div class="dp-ring-w"><svg viewBox="0 0 120 120" width="120" height="120"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--c-line)" stroke-width="6"/><circle cx="60" cy="60" r="54" fill="none" stroke="var(--c-accent-text)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${cir}" stroke-dashoffset="${off}" transform="rotate(-90,60,60)" style="transition:stroke-dashoffset .6s var(--ease)"/></svg><div class="dp-ring-pct">${pct}<span>%</span></div></div>
    <div class="dp-info"><div class="dp-nm">${esc(gu()?.name||'English Learner')}</div><div class="dp-badges"><span class="dp-bg gold">A2 → B2</span><span class="dp-bg green">🔥 ${r} kun</span><span class="dp-bg teal">${done.length}/${ALL_L.length} dars</span></div><div class="dp-qs"><span><strong>${done.length}</strong> tugallangan</span><span class="dp-dot">·</span><span><strong>${sh.length}</strong> speaking</span><span class="dp-dot">·</span><span><strong>${Object.keys(gS().activity||{}).length}</strong> faol kun</span></div>${cl?`<div class="dp-start"><a class="dp-start-btn" href="#lesson-${cl.id}">${esc(cl.title)} darsini davom ettirish</a></div>`:`<div class="dp-start"><div class="dp-start-txt">Xush kelibsiz! 22 ta dars, 4 oy: har kuni 15–20 daqiqa yetarli.</div><a class="dp-start-btn" href="#lesson-1">1-darsni boshlash</a></div>`}</div>
  </div></div>
  <div class="dg">${[1,2,3,4].map(n=>{const M=CFG.MONTHS[n];return{t:CFG.monthTitle(n),s:M.lessons+" dars · "+M.levels,m:n}}).map(c=>{const ld=ALL_L.filter(l=>l.m===c.m).filter(l=>iD(l.id)).length,lt=ALL_L.filter(l=>l.m===c.m).length;return`<div class="dg-c"><a class="dg-ct" href="#month-${c.m}">${c.t}</a><div class="dg-cs">${c.s}</div><div class="dg-cbar"><div style="width:${ld/lt*100}%"></div></div><div class="dg-cst"><span>${ld}/${lt}</span><span>${Math.round(ld/lt*100)}%</span></div>${lt&&ld===lt&&typeof showCertificate==='function'?`<button type="button" class="dg-cert" onclick="showCertificate(${c.m})">Sertifikat</button>`:''}</div>`}).join('')}</div>${done.length&&done.length>=ALL_L.length&&typeof showCertificate==='function'?`<button type="button" class="dg-cert dg-cert-all" onclick="showCertificate('all')">To'liq kurs sertifikatini olish</button>`:''}
  <div class="dx"><div class="dx-h"><span>Barcha darslar</span><span class="dx-hr">${done.length}/${ALL_L.length} tugatilgan</span></div><div class="dl">${ALL_L.map((l,i)=>{const dd=iD(l.id);return`<a href="#lesson-${l.id}" class="dl-d ${dd?'done':''}"><span class="dl-e">${l.ico}</span><span class="dl-n">${l.title}</span><span class="dl-s">${dd?icon('check'):''}</span></a>`}).join('')}</div></div>`;
}

function renderStats(){
  const done = gD(), sh = gSH(), s = gS();
  const td = s.activity?.[new Date().toISOString().split('T')[0]] || {lessonsDone:0, quizzesPassed:0, speakingCount:0};
  const r = gk(), wk = ga(), mx = Math.max(...wk.map(d => d.c), 1), mS = gm();
  const aps = typeof getAchievementStats === 'function' ? getAchievementStats() : {total: 0, earned: 0, earnedIds: [], xp: 0};
  const e = aps.earnedIds || [];
  const x = aps.xp || 0;
  const lvl = typeof xpEngine !== 'undefined' ? xpEngine.getLevel(x) : {title: 'A2 Boshlovchi', icon: '🌱', progress: 0, nextTitle: null};
  const xpStats = typeof xpEngine !== 'undefined' ? xpEngine.getStats() : null;
  const xpSources = typeof xpEngine !== 'undefined' ? xpEngine.getSources() : {};
  const topSources = Object.entries(xpSources).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const sourceIcons = {theory: '📖', examples: '💡', exercise: '✏️', quiz: '🎯', quiz_perfect: '🎯', lesson_done: '📚', speaking: '🎤', speaking_score: '⭐', speaking_high: '🏆', drill: '🔄', flashcard: '🃏', srs: '🧠', chat: '💬', writing: '✍️', grammar: '📝', streak: '🔥', listening: '👂', dialogue: '💬', pronunciation: '🔊', pron_correct: '✅', listening_high: '🏆', writing_score: '⭐'};
  return `
  <div class="dx"><div class="dx-h"><span>Haftalik faollik</span><span class="dx-hr">so\'nggi 7 kun</span></div><div class="dch">${wk.map((d,i)=>`<div class="dch-b"><div class="dch-f" style="height:${Math.max(d.c/mx*100,3)}%"></div><div class="dch-l">${d.l}</div></div>`).join('')}</div></div>
  <div class="dx"><div class="dx-h"><span>Yutuqlar va XP</span><span class="dx-hr">${e.length}/${aps.total} ta</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <button type="button" class="tile" onclick="if(typeof showAchievementsModal==='function')showAchievementsModal()"><div style="display:flex;align-items:center;gap:6px"><div><div style="font-size:var(--fs-xs);color:var(--text3)">Yutuqlar</div><div style="font-size:var(--fs-m);font-weight:700;color:var(--gold)">${e.length}</div></div></div><div style="font-size:var(--fs-xs);color:var(--text3)">${e.length} ta yutuq ochilgan</div><div style="height:4px;background:var(--c-line);border-radius:3px;overflow:hidden"><div style="height:100%;width:${Math.min(e.length/aps.total*100,100)}%;background:var(--c-accent);border-radius:3px"></div></div></button>
    <button type="button" class="tile" onclick="if(typeof showLeaderboardModal==='function')showLeaderboardModal()"><div style="display:flex;align-items:center;gap:6px"><div><div style="font-size:var(--fs-xs);color:var(--text3)">Daraja</div><div style="font-size:var(--fs-m);font-weight:700;color:var(--gold)">${lvl.icon} ${lvl.title}</div></div></div><div style="font-size:var(--fs-xs);color:var(--text3)">${lvl.nextTitle?lvl.xpToNext+' XP qoldi':'Maksimal daraja!'}</div><div style="height:4px;background:var(--c-line);border-radius:3px;overflow:hidden"><div style="height:100%;width:${lvl.progress}%;background:var(--c-accent);border-radius:3px"></div></div></button>
  </div></div>
  <div class="dx2"><div class="dx"><div class="dx-h"><span>Oy natijalari</span></div>${mS.map((m,i)=>{const ld=ALL_L.filter(l=>l.m===m.n).filter(l=>iD(l.id)).length,lt=ALL_L.filter(l=>l.m===m.n).length;return`<div class="dm"><span class="dm-l">${m.n}-oy</span><div class="dm-bg"><div class="dm-f" style="width:${m.avg}%"></div></div><span class="dm-v">${m.avg}%</span><span class="dm-s">${ld}/${lt}</span></div>`}).join('')}</div><div class="dx"><div class="dx-h"><span>Bugun</span></div><div class="dt">${[{i:"📚",l:"Darslar",v:td.lessonsDone},{i:"🎯",l:"Testlar",v:td.quizzesPassed},{i:"🎤",l:"Speaking",v:td.speakingCount}].map(d=>`<div class="dt-i"><span>${d.i} ${d.l}</span><span class="dt-v">${d.v}</span></div>`).join('')}</div>${(()=>{const sm=mS.filter(m=>m.avg>0);if(sm.length<1)return'';const ss=[...sm].sort((a,b)=>b.avg-a.avg);const b=ss[0],w=ss[ss.length-1];return`<div class="dx-h" style="margin-top:1rem"><span>Tahlil</span></div><div class="da"><div class="da-i da-good"><span>Kuchli</span><span>${b.n}-oy · ${b.avg}%</span></div><div class="da-i da-warn"><span>Ishlash kerak</span><span>${w.n}-oy · ${w.avg}%</span></div></div>`})()}</div></div>
  ${xpStats ? `
  <div class="dx"><div class="dx-h"><span>XP Tahlili</span><span class="dx-hr">Bugun ${xpStats.today}/${xpStats.dailyCap} · Haftalik ${xpStats.weekly}</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
      <div style="background:var(--bg3);border-radius:14px;padding:1rem"><div style="font-size:var(--fs-xs);color:var(--text3)">Jami XP</div><div style="font-size:var(--fs-xl);font-weight:700;color:var(--gold);margin-top:4px">${xpStats.total}</div></div>
      <div style="background:var(--bg3);border-radius:14px;padding:1rem"><div style="font-size:var(--fs-xs);color:var(--text3)">Daraja</div><div style="font-size:20px;font-weight:700;color:var(--teal);margin-top:4px">${lvl.icon} ${lvl.title}</div><div style="font-size:var(--fs-xs);color:var(--text3);margin-top:4px">${lvl.nextTitle?lvl.xpToNext+' XP → '+lvl.nextTitle:'🏆 Maksimal'}</div></div>
    </div>
    <div style="background:var(--bg3);border-radius:14px;padding:1rem"><div style="font-size:var(--fs-xs);font-weight:600;color:var(--text);margin-bottom:8px">XP manbalari (top 5)</div>${topSources.length?topSources.map(([src,amt])=>`<div style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:var(--fs-s)"><span>${sourceIcons[src]||'📌'}</span><span style="flex:1;color:var(--text2)">${src}</span><span style="font-weight:600;color:var(--gold)">+${amt}</span></div>`).join(''):'<div style="font-size:var(--fs-s);color:var(--text3);padding:4px 0">Hali XP yo\'q</div>'}</div>
  </div>` : ''}
  ${sh.length ? `
  <div class="dx"><div class="dx-h"><span>Speaking tarixi</span><span class="dx-hr">${sh.reduce((s,x)=>s+(x.duration||0),0)>60?Math.round(sh.reduce((s,x)=>s+(x.duration||0),0)/60)+' daqiqa':sh.reduce((s,x)=>s+(x.duration||0),0)+' soniya'} · ${sh.reduce((s,x)=>s+(x.words||0),0)} so'z</span></div>
    <div class="ds">${sh.slice(-5).reverse().map(h=>{const ll=ALL_L.find(l=>l.id===h.lessonId);return`<div class="ds-i" onclick="location='#lesson-${h.lessonId||1}'"><span class="ds-c" style="${h.score?'background:color-mix(in srgb,var(--c-ok) 12%,transparent);color:var(--c-ok)':'background:var(--c-line);color:var(--c-text-2)'}">${h.score?h.score+'/10':'🎤'}</span><span class="ds-t">${esc(h.lessonTitle||h.topic||'Speaking')}</span><span class="ds-m">${h.duration>60?Math.round(h.duration/60)+'m':h.duration+'s'} · ${h.words||0}w</span></div>`}).join('')}</div>
  </div>` : ''}
  <div style="text-align:center;padding:1.5rem;color:var(--text3);font-size:var(--fs-xs)">Ma\'lumotlar har 10 soniyada saqlanadi</div>`;
}

var _dI=null;
/* Admin bosh sahifasi. To'liq boshqaruv: admin.html */
async function rA(){
  const el=document.getElementById('root');
  if(!_dI){
    _dI={sr:'',pg:1,so:'created_at',sd:'desc'};
    el.innerHTML='<div class="dash-init" role="status"><div class="di-dot"></div><span>Yuklanmoqda</span></div>';
  }
  try{
    const s=await af('/admin/stats');
    if(!s)return;
    const a=await af('/admin/analytics');
    const u=await af('/admin/users'+`?search=${encodeURIComponent(_dI.sr)}&page=${_dI.pg}&limit=10&sort=${_dI.so}&dir=${_dI.sd}`);
    const users=u?.users||[],pages=Math.ceil((u?.total||0)/10);
    const mx=Math.max(...(s.dailyActivity||[]).map(d=>d.users),1);
    const day=d=>new Date(d).toLocaleDateString('uz-UZ',{day:'numeric',month:'short'});
    const typing=document.activeElement?.id==='_ds';
    const stat=(n,label)=>`<div class="stat-item"><dd>${n}</dd><dt>${label}</dt></div>`;
    const sort=(key,label)=>`<th aria-sort="${_dI.so!==key?'none':_dI.sd==='asc'?'ascending':'descending'}"><button type="button" class="th-btn" onclick="_dI.sd=_dI.so==='${key}'&&_dI.sd==='asc'?'desc':'asc';_dI.so='${key}';_dI.pg=1;rA()">${label}<span aria-hidden="true">${_dI.so!==key?'':_dI.sd==='asc'?'↑':'↓'}</span></button></th>`;
    const page=(n,label,name)=>`<button type="button" class="toolbar-btn" aria-label="${name}" onclick="_dI.pg=${n};rA()" ${n<1||n>pages||n===_dI.pg?'disabled':''}>${label}</button>`;
    el.innerHTML=`
    <div class="page-head"><h1>Admin panel</h1><a class="btn btn-s" href="/admin.html">To'liq panel</a></div>
    <dl class="stat-row">${stat(s.totalUsers,'foydalanuvchi')}${stat(s.activeToday,'bugun faol')}${stat(s.totalLessonsDone||0,'tugatilgan dars')}${stat(s.totalSpeaking||0,'speaking mashq')}</dl>
    <div class="dx2">
      <div class="dx"><div class="dx-h"><span>Haftalik faollik</span><span class="dx-hr">7 kun</span></div>
        <div class="dch">${(s.dailyActivity||[]).map(d=>`<div class="dch-b"><div class="dch-v">${d.users}</div><div class="dch-f" style="height:${Math.max(d.users/mx*100,3)}%"></div><div class="dch-l">${d.label}</div></div>`).join('')}</div>
      </div>
      <div class="dx"><div class="dx-h"><span>Tezkor amallar</span></div>
        <div class="rows"><a class="row" href="/admin.html">Foydalanuvchilarni boshqarish</a><a class="row" href="/admin.html">Yangi foydalanuvchi qo'shish</a><a class="row" href="/admin.html">To'liq statistika</a></div>
      </div>
    </div>
    <div class="dx">
      <div class="dx-h"><span>Foydalanuvchilar</span><span class="dx-hr">${u?.total||0} ta</span></div>
      <input id="_ds" class="input" type="search" aria-label="Foydalanuvchini qidirish" placeholder="Ism yoki email" value="${esc(_dI.sr)}" oninput="clearTimeout(window._dt);window._dt=setTimeout(()=>{const f=document.getElementById('_ds');if(!f)return;_dI.sr=f.value;_dI.pg=1;rA()},300)">
      ${users.length?`<div class="table-wrap" tabindex="0" role="region" aria-label="Foydalanuvchilar jadvali"><table class="table"><thead><tr>${sort('name','Ism')}${sort('email','Email')}${sort('role','Rol')}${sort('done_count','Dars')}${sort('level','Daraja')}${sort('last_active','Oxirgi')}</tr></thead><tbody>${users.map(x=>`<tr><td><a href="/admin.html">${esc(x.name)}</a></td><td>${esc(x.email)}</td><td>${esc(x.role)}</td><td>${x.done_count}</td><td>${esc(x.level||'A2')}</td><td>${x.last_active?day(x.last_active):'yo\'q'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><h3>Hech kim topilmadi</h3>Qidiruv so\'zini o\'zgartirib ko\'ring.</div>'}
      ${pages>1?`<div class="pager">${page(1,'«','Birinchi sahifa')}${page(_dI.pg-1,'‹','Oldingi sahifa')}<span>${_dI.pg} / ${pages}</span>${page(_dI.pg+1,'›','Keyingi sahifa')}${page(pages,'»','Oxirgi sahifa')}</div>`:''}
    </div>
    <div class="dx2">
      <div class="dx"><div class="dx-h"><span>Darslar bo'yicha tugallanish</span></div>${(a?.lessonStats||[]).slice(0,8).map(l=>`<div class="bar-row"><span>${esc(l.title)}</span><b>${l.rate}%</b><div class="progress" style="--v:${l.rate}%"><i></i></div></div>`).join('')}</div>
      <div class="dx"><div class="dx-h"><span>So'nggi faollik</span></div><div class="rows">${s.recentActivity&&s.recentActivity.length?s.recentActivity.map(r=>`<div class="row"><span class="grow">${esc(r.name)}</span><span class="muted">${day(r.updated_at)}</span></div>`).join(''):'<div class="row muted">Hali faollik yo\'q</div>'}</div></div>
    </div>`;
    if(typing){const f=document.getElementById('_ds');f.focus();f.setSelectionRange(f.value.length,f.value.length)}
  }catch(e){
    el.innerHTML='<div class="empty"><h2>Ma\'lumot olinmadi</h2>'+esc(e.message)+'<br><button type="button" class="btn-2" onclick="rA()">Qayta urinish</button></div>';
  }
}

/* alive (router beradi): javob kelguncha boshqa sahifa ochilgan bo'lsa, kechikkan dashboard uning ustiga chiqmaydi */
async function rD(alive){
  renderDashSidebar();
  const user=gu();
  if(user&&user.role==='admin'){rA();return}
  await fetchProgress();
  if (typeof checkAchievements === 'function') checkAchievements();
  if(typeof alive==='function'&&!alive())return;
  if (!_dashViewSetByUser) _dashView = 'home';
  _dashViewSetByUser = false;
  updateSidebarActive();
  rU();
  const rootEl=document.getElementById('root');
  if(rootEl&&(rootEl.style.display==='none'||rootEl.classList.contains('view-exit'))&&typeof viewTransition==='function')viewTransition('root');
}
