const _ALL_L_FALLBACK=[
  {id:1,title:"Sentence Structure",m:1,clr:"amber",ico:"📐"},{id:2,title:"Present Simple",m:1,clr:"amber",ico:"⏰"},{id:3,title:"Present Continuous",m:1,clr:"amber",ico:"🔄"},{id:4,title:"Articles (a/an/the)",m:1,clr:"amber",ico:"🏛️"},{id:5,title:"Past Simple",m:1,clr:"amber",ico:"📅"},{id:6,title:"Past Continuous",m:1,clr:"amber",ico:"⏳"},{id:7,title:"Prepositions",m:1,clr:"amber",ico:"📍"},
  {id:8,title:"Future (will/going to)",m:2,clr:"coral",ico:"🔮"},{id:9,title:"Modal Verbs 1",m:2,clr:"coral",ico:"🛡️"},{id:10,title:"Modal Verbs 2",m:2,clr:"coral",ico:"⚖️"},{id:11,title:"Present Perfect",m:2,clr:"coral",ico:"✅"},{id:12,title:"PP vs Past Simple",m:2,clr:"coral",ico:"⚖️"},{id:13,title:"Adjectives & Adverbs",m:2,clr:"coral",ico:"📊"},
  {id:14,title:"Countable/Uncountable",m:3,clr:"teal",ico:"🔢"},{id:15,title:"Passive Voice",m:3,clr:"teal",ico:"🎭"},{id:16,title:"Conditionals 0,1,2",m:3,clr:"teal",ico:"🎲"},{id:17,title:"Past Perfect",m:3,clr:"teal",ico:"⏪"},{id:18,title:"Reported Speech",m:3,clr:"teal",ico:"💬"},
  {id:19,title:"Relative Clauses",m:4,clr:"purple",ico:"🧩"},{id:20,title:"Linking Words",m:4,clr:"purple",ico:"🔗"},{id:21,title:"Type 3 + Mixed",m:4,clr:"purple",ico:"🚀"},{id:22,title:"Advanced Modals",m:4,clr:"purple",ico:"🎯"}
];
const ALL_L=(window.ALL_LESSONS_DATA||_ALL_L_FALLBACK).map(l=>({id:l.id,title:l.title,m:l.month||l.m,clr:l.color||l.clr,ico:l.icon||l.ico}));
const MN=Object.fromEntries([1,2,3,4].map(n=>[n,{n:n+"-oy",t:CFG.MONTHS[n].name,clr:CFG.MONTHS[n].color}]));
const CX={amber:"#F0B429",coral:"#F07A5A",teal:"#2DD4B0",purple:"#9B8FE8",violet:"#9B8FE8",gold:"#C9A96E",green:"#4ADE80"};
const AC={b1:"#1E293B",b2:"#334155",b3:"#475569",p:"#818CF8",t:"#2DD4B0",i:"#6366F1",s:"#64748B",l:"#94A3B8"};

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
function setDashView(view) {
  _dashView = view;
  document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
  const btn = document.getElementById('dashNav' + (view === 'home' ? 'Home' : 'Stats'));
  if (btn) btn.classList.add('active');
  rU();
}

function rU(){
  const el = document.getElementById('root');
  const p0 = el.querySelector('.dash-init'); if (p0) p0.remove();
  el.innerHTML = '';
  const S = document.createElement('div'); S.className = 'dash';
  const goalsHtml = typeof renderGoalBadge === 'function' ? '<div id="goalBadgeContainer" style="margin:0 0 1rem">' + renderGoalBadge() + '</div>' : '';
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
  <div class="dp"><div class="dp-glow"></div><div class="dp-body">
    <div class="dp-ring-w"><svg viewBox="0 0 120 120" width="120" height="120"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#C9A96E"/><stop offset="100%" stop-color="#E8C98A"/></linearGradient></defs><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,.04)" stroke-width="6"/><circle cx="60" cy="60" r="54" fill="none" stroke="url(#rg)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${cir}" stroke-dashoffset="${off}" transform="rotate(-90,60,60)" style="filter:drop-shadow(0 0 6px rgba(201,169,110,.3));transition:stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)"/><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(201,169,110,.15)" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 8" transform="rotate(-90,60,60)"/></svg><div class="dp-ring-pct">${pct}<span>%</span></div></div>
    <div class="dp-info"><div class="dp-nm">${esc(gu()?.name||'English Learner')}</div><div class="dp-badges"><span class="dp-bg gold">A2 → B2</span><span class="dp-bg green">🔥 ${r} kun</span><span class="dp-bg teal">${done.length}/${ALL_L.length} dars</span></div><div class="dp-qs"><span><strong>${done.length}</strong> tugallangan</span><span class="dp-dot">·</span><span><strong>${sh.length}</strong> speaking</span><span class="dp-dot">·</span><span><strong>${Object.keys(gS().activity||{}).length}</strong> faol kun</span></div>${cl?`<div style="margin-top:10px"><span onclick="location='#lesson-${cl.id}'" style="display:inline-flex;align-items:center;gap:6px;padding:7px 16px;border-radius:10px;border:none;font-size:12px;font-weight:500;cursor:pointer;font-family:'DM Sans',sans-serif;background:linear-gradient(135deg,#C9A96E,#E8C98A);color:#08090C;transition:all .25s cubic-bezier(.4,0,.2,1);box-shadow:0 4px 16px rgba(201,169,110,.2)" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 24px rgba(201,169,110,.3)'" onmouseout="this.style.transform='';this.style.boxShadow='0 4px 16px rgba(201,169,110,.2)'">▶ ${esc(cl.title)}ni davom ettirish</span></div>`:`<div class="dp-start"><div class="dp-start-txt">👋 Xush kelibsiz! 22 ta dars, 4 oy — har kuni 15–20 daqiqa yetarli.</div><a class="dp-start-btn" href="#lesson-1">🚀 1-darsni boshlash</a></div>`}</div>
  </div></div>
  <div class="dg">${[1,2,3,4].map(n=>{const M=CFG.MONTHS[n];return{i:M.icon,t:CFG.monthTitle(n),s:M.lessons+" dars · "+M.levels,m:n,clr:M.color}}).map((c,j)=>{const ld=ALL_L.filter(l=>l.m===c.m).filter(l=>iD(l.id)).length,lt=ALL_L.filter(l=>l.m===c.m).length;return`<div class="dg-c ${c.clr}" onclick="location='#month-${c.m}'" style="animation-delay:${j*0.08}s"><div class="dg-cbg"></div><div class="dg-ct"><span>${c.i}</span>${c.t}</div><div class="dg-cs">${c.s}</div><div class="dg-cbar"><div style="width:${ld/lt*100}%"></div></div><div class="dg-cst"><span>${ld}/${lt}</span><span>${Math.round(ld/lt*100)}%</span></div>${lt&&ld===lt&&typeof showCertificate==='function'?`<button type="button" class="dg-cert" onclick="event.stopPropagation();showCertificate(${c.m})">🎓 Sertifikat</button>`:''}</div>`}).join('')}</div>${done.length&&done.length>=ALL_L.length&&typeof showCertificate==='function'?`<button type="button" class="dg-cert dg-cert-all" onclick="showCertificate('all')">🏆 To'liq kurs sertifikatini olish</button>`:''}
  <div class="dx"><div class="dx-h"><span>📋 Barcha darslar</span><span class="dx-hr">${done.length}/${ALL_L.length} tugatilgan</span></div><div class="dl">${ALL_L.map((l,i)=>{const dd=iD(l.id),clr=CX[l.clr];return`<a href="#lesson-${l.id}" class="dl-d ${dd?'done':''}" style="animation-delay:${i*0.035}s;${dd?`border-color:${clr}44`:'border-color:rgba(255,255,255,.04)'}"><span class="dl-e">${l.ico}</span><span class="dl-n">${l.title}</span><span class="dl-s">${dd?'✓':''}</span></a>`}).join('')}</div></div>`;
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
  <div class="dx"><div class="dx-h"><span>📈 Haftalik faollik</span><span class="dx-hr">so\'nggi 7 kun</span></div><div class="dch">${wk.map((d,i)=>`<div class="dch-b" style="animation-delay:${i*0.07}s"><div class="dch-f" style="height:${Math.max(d.c/mx*100,3)}%"></div><div class="dch-l">${d.l}</div></div>`).join('')}</div></div>
  <div class="dx"><div class="dx-h"><span>🏆 Yutuqlar va XP</span><span class="dx-hr">${e.length}/${aps.total} ta</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <div onclick="if(typeof showAchievementsModal==='function')showAchievementsModal()" style="background:var(--bg3);border:1px solid var(--border2);border-radius:14px;padding:1rem;cursor:pointer;display:flex;flex-direction:column;gap:6px;transition:all .25s cubic-bezier(.4,0,.2,1)" onmouseover="this.style.borderColor='rgba(201,169,110,.25)';this.style.background='rgba(201,169,110,.04)'" onmouseout="this.style.borderColor='var(--border2)';this.style.background='var(--bg3)'"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:20px">🏆</span><div><div style="font-size:10px;color:var(--text3)">Yutuqlar</div><div style="font-size:16px;font-weight:700;color:var(--gold)">${e.length}</div></div></div><div style="font-size:10px;color:var(--text3)">${e.length} ta yutuq ochilgan</div><div style="height:4px;background:rgba(255,255,255,.06);border-radius:3px;overflow:hidden"><div style="height:100%;width:${Math.min(e.length/aps.total*100,100)}%;background:linear-gradient(90deg,var(--gold),#E8C98A);border-radius:3px"></div></div></div>
    <div onclick="if(typeof showLeaderboardModal==='function')showLeaderboardModal()" style="background:var(--bg3);border:1px solid var(--border2);border-radius:14px;padding:1rem;cursor:pointer;display:flex;flex-direction:column;gap:6px;transition:all .25s cubic-bezier(.4,0,.2,1)" onmouseover="this.style.borderColor='rgba(201,169,110,.25)';this.style.background='rgba(201,169,110,.04)'" onmouseout="this.style.borderColor='var(--border2)';this.style.background='var(--bg3)'"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:20px">📊</span><div><div style="font-size:10px;color:var(--text3)">Daraja</div><div style="font-size:16px;font-weight:700;color:var(--gold)">${lvl.icon} ${lvl.title}</div></div></div><div style="font-size:10px;color:var(--text3)">${lvl.nextTitle?lvl.xpToNext+' XP qoldi':'Maksimal daraja!'}</div><div style="height:4px;background:rgba(255,255,255,.06);border-radius:3px;overflow:hidden"><div style="height:100%;width:${lvl.progress}%;background:linear-gradient(90deg,var(--gold),#E8C98A);border-radius:3px"></div></div></div>
  </div></div>
  <div class="dx2"><div class="dx"><div class="dx-h"><span>🎯 Oy natijalari</span></div>${mS.map((m,i)=>{const mc=MN[m.n],clr=CX[mc.clr];const ld=ALL_L.filter(l=>l.m===m.n).filter(l=>iD(l.id)).length,lt=ALL_L.filter(l=>l.m===m.n).length;return`<div class="dm" style="animation-delay:${i*0.08}s"><span class="dm-l" style="color:${clr}">${mc.n}</span><div class="dm-bg"><div class="dm-f" style="width:${m.avg}%;background:${clr}"></div></div><span class="dm-v">${m.avg}%</span><span class="dm-s">${ld}/${lt}</span></div>`}).join('')}</div><div class="dx"><div class="dx-h"><span>📋 Bugun</span></div><div class="dt">${[{i:"📚",l:"Darslar",v:td.lessonsDone},{i:"🎯",l:"Testlar",v:td.quizzesPassed},{i:"🎤",l:"Speaking",v:td.speakingCount}].map(d=>`<div class="dt-i"><span>${d.i} ${d.l}</span><span class="dt-v">${d.v}</span></div>`).join('')}</div>${(()=>{const sm=mS.filter(m=>m.avg>0);if(sm.length<1)return'';const ss=[...sm].sort((a,b)=>b.avg-a.avg);const b=ss[0],w=ss[ss.length-1];return`<div class="dx-h" style="margin-top:1rem"><span>⚡ Tahlil</span></div><div class="da"><div class="da-i da-good"><span>✅ Kuchli</span><span style="color:${CX[MN[b.n].clr]};font-weight:700">${MN[b.n].n} · ${b.avg}%</span></div><div class="da-i da-warn"><span>🔧 Ishlash kerak</span><span style="color:${CX[MN[w.n].clr]};font-weight:700">${MN[w.n].n} · ${w.avg}%</span></div></div>`})()}</div></div>
  ${xpStats ? `
  <div class="dx"><div class="dx-h"><span>⭐ XP Tahlili</span><span class="dx-hr">Bugun ${xpStats.today}/${xpStats.dailyCap} · Haftalik ${xpStats.weekly}</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
      <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:14px;padding:1rem"><div style="font-size:10px;color:var(--text3)">Jami XP</div><div style="font-size:22px;font-weight:700;color:var(--gold);margin-top:4px">${xpStats.total}</div></div>
      <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:14px;padding:1rem"><div style="font-size:10px;color:var(--text3)">Daraja</div><div style="font-size:18px;font-weight:700;color:var(--teal);margin-top:4px">${lvl.icon} ${lvl.title}</div><div style="font-size:10px;color:var(--text3);margin-top:4px">${lvl.nextTitle?lvl.xpToNext+' XP → '+lvl.nextTitle:'🏆 Maksimal'}</div></div>
    </div>
    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:14px;padding:1rem"><div style="font-size:11px;font-weight:600;color:var(--text);margin-bottom:8px">📊 XP manbalari (top 5)</div>${topSources.length?topSources.map(([src,amt])=>`<div style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:12px"><span>${sourceIcons[src]||'📌'}</span><span style="flex:1;color:var(--text2)">${src}</span><span style="font-weight:600;color:var(--gold)">+${amt}</span></div>`).join(''):'<div style="font-size:12px;color:var(--text3);padding:4px 0">Hali XP yo\'q</div>'}</div>
  </div>` : ''}
  ${sh.length ? `
  <div class="dx"><div class="dx-h"><span>🎤 Speaking tarixi</span><span class="dx-hr">${sh.reduce((s,x)=>s+(x.duration||0),0)>60?Math.round(sh.reduce((s,x)=>s+(x.duration||0),0)/60)+' daqiqa':sh.reduce((s,x)=>s+(x.duration||0),0)+' soniya'} · ${sh.reduce((s,x)=>s+(x.words||0),0)} so'z</span></div>
    <div class="ds">${sh.slice(-5).reverse().map(h=>{const ll=ALL_L.find(l=>l.id===h.lessonId);return`<div class="ds-i" onclick="location='#lesson-${h.lessonId||1}'"><span class="ds-c" style="${h.score?'background:rgba(45,212,176,.12);color:#2DD4B0':'background:rgba(100,116,139,.08);color:#94A3B8'}">${h.score?h.score+'/10':'🎤'}</span><span class="ds-t">${esc(h.lessonTitle||h.topic||'Speaking')}</span><span class="ds-m">${h.duration>60?Math.round(h.duration/60)+'m':h.duration+'s'} · ${h.words||0}w</span></div>`}).join('')}</div>
  </div>` : ''}
  <div style="text-align:center;padding:1.5rem;color:var(--text3);font-size:11px">Ma\'lumotlar har 10 soniyada saqlanadi</div>`;
}

var _dI=null;
async function rA(){
  const el=document.getElementById('root');
  const p0=el.querySelector('.dash-init');if(p0)p0.remove();
  el.innerHTML='<div style="text-align:center;padding:3rem"><div style="width:36px;height:36px;border:3px solid rgba(129,140,248,.12);border-top-color:#818CF8;border-radius:50%;animation:sp .6s linear infinite;margin:0 auto 1rem"></div><div style="color:#64748B;font-size:14px">Yuklanmoqda...</div></div><style>@keyframes sp{to{transform:rotate(360deg)}}';
  if(!_dI)_dI={sr:'',pg:1,so:'created_at',sd:'desc'};
  try{
    const s=await af('/admin/stats');
    if(!s)return;
    const a=await af('/admin/analytics');
    const qp=`?search=${encodeURIComponent(_dI.sr)}&page=${_dI.pg}&limit=10&sort=${_dI.so}&dir=${_dI.sd}`;
    const u=await af('/admin/users'+qp);
    const mx=Math.max(...(s.dailyActivity||[]).map(d=>d.users),1);
    const users=u?.users||[];const today=users.filter(x=>x.activity_count>0).length;

    function ac(n,i,v,c){
      return`<div style="background:linear-gradient(145deg,var(--bg2),var(--bg3));border:1px solid rgba(100,116,139,.12);border-radius:16px;padding:1.4rem 1.6rem;position:relative;overflow:hidden;transform:perspective(800px) rotateX(2deg);box-shadow:0 4px 24px rgba(0,0,0,.3),0 1px 0 rgba(255,255,255,.03) inset;transition:all .35s cubic-bezier(.4,0,.2,1)" onmouseover="this.style.transform='perspective(800px) rotateX(0deg) translateY(-4px)';this.style.boxShadow='0 12px 48px rgba(0,0,0,.45),0 1px 0 rgba(255,255,255,.05) inset'" onmouseout="this.style.transform='perspective(800px) rotateX(2deg)';this.style.boxShadow='0 4px 24px rgba(0,0,0,.3),0 1px 0 rgba(255,255,255,.03) inset'"><div style="font-size:2rem;font-weight:800;font-family:'Playfair Display',serif;background:linear-gradient(135deg,${c},${c}cc);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.2">${n}</div><div style="font-size:12px;color:#64748B;margin-top:5px">${i}</div><div style="position:absolute;top:-15px;right:-5px;font-size:4rem;opacity:.04;pointer-events:none">${v||'📊'}</div></div>`;
    }

    const tp=Math.ceil((u?.total||0)/10);
    el.innerHTML=`<style>
      .ab{animation:ab .5s both}
      @keyframes ab{from{opacity:0;transform:perspective(800px) rotateX(5deg) translateY(20px)}to{opacity:1;transform:perspective(800px) rotateX(0deg) translateY(0)}}
      .ab2{animation:ab2 .4s both}
      @keyframes ab2{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
      .rAg{display:grid;grid-template-columns:3fr 1fr;gap:12px;margin-bottom:1.2rem}
      .rA2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:1rem}
      .rAs{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:1.2rem}
      @media(max-width:700px){.rAg{grid-template-columns:1fr}.rA2{grid-template-columns:1fr}.rAs{grid-template-columns:1fr 1fr}}
    </style>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.2rem;flex-wrap:wrap;gap:10px">
      <div><div style="font-family:'Playfair Display',serif;font-size:1.4rem;font-weight:800;color:#F1F5F9;letter-spacing:-.02em">📊 Admin panel</div><div style="font-size:12px;color:#64748B;margin-top:4px">Platforma statistikasi va foydalanuvchilar</div></div>
      <div style="display:flex;gap:8px"><a href="admin.html" style="display:inline-flex;align-items:center;gap:6px;padding:8px 18px;border-radius:12px;border:none;font-size:13px;font-weight:500;cursor:pointer;font-family:DM Sans,sans-serif;background:linear-gradient(135deg,#6366F1,#818CF8);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.2);text-decoration:none;transition:all .25s cubic-bezier(.4,0,.2,1);box-shadow:0 4px 16px rgba(99,102,241,.2)" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 24px rgba(99,102,241,.3)'" onmouseout="this.style.transform='';this.style.boxShadow='0 4px 16px rgba(99,102,241,.2)'">⚙️ To'liq panel →</a></div>
    </div>
    <div class="ab rAs">
      ${ac(s.totalUsers,'Foydalanuvchilar','👥','#818CF8')}
      ${ac(s.activeToday,'Bugun faol','⚡','#2DD4B0')}
      ${ac(s.totalLessonsDone||0,'Tugatilgan darslar','📚','#F0B429')}
      ${ac(s.totalSpeaking||0,'Speaking mashqlar','🎤','#A78BFA')}
    </div>
    <div class="ab rAg">
      <div style="background:linear-gradient(145deg,var(--bg2),var(--bg3));border:1px solid rgba(100,116,139,.12);border-radius:16px;padding:1.2rem 1.4rem;transform:perspective(800px) rotateX(2deg);box-shadow:0 4px 24px rgba(0,0,0,.3),0 1px 0 rgba(255,255,255,.03) inset">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem"><span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748B">📈 Haftalik faollik</span><span style="font-size:10px;color:#475569;font-family:'JetBrains Mono',monospace">7 kun</span></div>
        <div style="display:flex;align-items:flex-end;gap:8px;height:120px;padding:4px 0">${(s.dailyActivity||[]).map((d,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end" class="ab" style="animation-delay:${i*0.06}s"><div style="width:100%;max-width:44px;background:linear-gradient(180deg,#818CF8,#6366F1);border-radius:5px 5px 0 0;transition:height .4s;height:${Math.max(d.users/mx*100,3)}%;box-shadow:0 0 20px rgba(129,140,248,.15);position:relative;overflow:hidden"><div style="position:absolute;top:0;left:0;right:0;height:50%;background:rgba(255,255,255,.12);border-radius:5px 5px 0 0"></div></div><div style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#64748B;margin-top:6px;text-align:center">${d.label}<br><span style="color:#A5B4FC;font-weight:700">${d.users}</span></div></div>`).join('')}</div>
      </div>
      <div style="background:linear-gradient(145deg,var(--bg2),var(--bg3));border:1px solid rgba(100,116,139,.12);border-radius:16px;padding:1.2rem 1.4rem;transform:perspective(800px) rotateX(2deg);box-shadow:0 4px 24px rgba(0,0,0,.3),0 1px 0 rgba(255,255,255,.03) inset">
        <div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748B;margin-bottom:.8rem">⚡ Tezkor amallar</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <button onclick="location='admin.html'" style="background:linear-gradient(135deg,rgba(129,140,248,.1),transparent);border:1px solid rgba(129,140,248,.15);border-radius:12px;padding:10px 14px;color:#C7D2FE;font-size:13px;cursor:pointer;text-align:left;font-family:'DM Sans',sans-serif;transition:all .25s cubic-bezier(.4,0,.2,1)" onmouseover="this.style.background='linear-gradient(135deg,rgba(129,140,248,.15),rgba(129,140,248,.05))';this.style.transform='translateX(3px)'" onmouseout="this.style.background='linear-gradient(135deg,rgba(129,140,248,.1),transparent)';this.style.transform=''">👥 Foydalanuvchilarni boshqarish</button>
          <button onclick="location='admin.html'" style="background:linear-gradient(135deg,rgba(45,212,176,.1),transparent);border:1px solid rgba(45,212,176,.15);border-radius:12px;padding:10px 14px;color:#99F6E4;font-size:13px;cursor:pointer;text-align:left;font-family:'DM Sans',sans-serif;transition:all .25s cubic-bezier(.4,0,.2,1)" onmouseover="this.style.background='linear-gradient(135deg,rgba(45,212,176,.15),rgba(45,212,176,.05))';this.style.transform='translateX(3px)'" onmouseout="this.style.background='linear-gradient(135deg,rgba(45,212,176,.1),transparent)';this.style.transform=''">➕ Yangi foydalanuvchi qo'shish</button>
          <button onclick="location='admin.html'" style="background:linear-gradient(135deg,rgba(167,139,250,.1),transparent);border:1px solid rgba(167,139,250,.15);border-radius:12px;padding:10px 14px;color:#DDD6FE;font-size:13px;cursor:pointer;text-align:left;font-family:'DM Sans',sans-serif;transition:all .25s cubic-bezier(.4,0,.2,1)" onmouseover="this.style.background='linear-gradient(135deg,rgba(167,139,250,.15),rgba(167,139,250,.05))';this.style.transform='translateX(3px)'" onmouseout="this.style.background='linear-gradient(135deg,rgba(167,139,250,.1),transparent)';this.style.transform=''">📊 To'liq statistika</button>
        </div>
      </div>
    </div>
    <div class="ab" style="background:linear-gradient(145deg,var(--bg2),var(--bg3));border:1px solid rgba(100,116,139,.12);border-radius:16px;padding:1.2rem 1.4rem;margin-bottom:1rem;transform:perspective(800px) rotateX(2deg);box-shadow:0 4px 24px rgba(0,0,0,.3),0 1px 0 rgba(255,255,255,.03) inset">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;flex-wrap:wrap;gap:8px">
        <span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748B">👥 Foydalanuvchilar</span>
        <div style="display:flex;gap:8px;align-items:center">
           <input id="_ds" placeholder="🔍 Qidirish..." value="${esc(_dI.sr)}" oninput="clearTimeout(window._dt);window._dt=setTimeout(()=>{_dI.sr=document.getElementById('_ds').value;_dI.pg=1;rA()},300)" style="background:var(--bg3);border:1px solid rgba(100,116,139,.12);border-radius:10px;padding:6px 12px;color:#E2E8F0;font-size:13px;font-family:'DM Sans',sans-serif;outline:none;width:180px;max-width:100%">
          <span style="font-size:11px;color:#475569;font-family:'JetBrains Mono',monospace">${u?.total||0} ta</span>
        </div>
      </div>
      <div style="overflow-x:auto">${users.length?`<table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th onclick="_dI.so='name';_dI.sd=_dI.sd==='asc'?'desc':'asc';_dI.pg=1;rA()" style="cursor:pointer;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:${_dI.so==='name'?'#818CF8':'#475569'};padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.1);font-weight:500">Ism ${_dI.so==='name'?(_dI.sd==='asc'?'▲':'▼'):'▽'}</th><th onclick="_dI.so='email';_dI.sd=_dI.sd==='asc'?'desc':'asc';_dI.pg=1;rA()" style="cursor:pointer;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:${_dI.so==='email'?'#818CF8':'#475569'};padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.1);font-weight:500">Email</th><th onclick="_dI.so='role';_dI.sd=_dI.sd==='asc'?'desc':'asc';_dI.pg=1;rA()" style="cursor:pointer;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:${_dI.so==='role'?'#818CF8':'#475569'};padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.1);font-weight:500">Rol</th><th onclick="_dI.so='done_count';_dI.sd=_dI.sd==='asc'?'desc':'asc';_dI.pg=1;rA()" style="cursor:pointer;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:${_dI.so==='done_count'?'#818CF8':'#475569'};padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.1);font-weight:500">Dars</th><th onclick="_dI.so='level';_dI.sd=_dI.sd==='asc'?'desc':'asc';_dI.pg=1;rA()" style="cursor:pointer;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:${_dI.so==='level'?'#818CF8':'#475569'};padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.1);font-weight:500">Level</th><th onclick="_dI.so='last_active';_dI.sd=_dI.sd==='asc'?'desc':'asc';_dI.pg=1;rA()" style="cursor:pointer;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:${_dI.so==='last_active'?'#818CF8':'#475569'};padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.1);font-weight:500">Oxirgi</th></tr>${users.map((x,i)=>`<tr style="cursor:pointer;transition:background .1s" onclick="location='admin.html'" class="ab2" style="animation-delay:${i*0.02}s" onmouseover="this.style.background='rgba(129,140,248,.03)'" onmouseout="this.style.background=''"><td style="padding:8px 10px;color:#E2E8F0;border-bottom:1px solid rgba(100,116,139,.04);font-weight:500">${esc(x.name)}</td><td style="padding:8px 10px;color:#64748B;border-bottom:1px solid rgba(100,116,139,.04);font-size:12px">${esc(x.email)}</td><td style="padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.04)"><span style="display:inline-block;padding:2px 10px;border-radius:6px;font-size:10px;font-weight:600;background:${x.role==='admin'?'rgba(129,140,248,.12)':'rgba(100,116,139,.08)'};color:${x.role==='admin'?'#818CF8':'#64748B'};border:1px solid ${x.role==='admin'?'rgba(129,140,248,.18)':'rgba(100,116,139,.08)'}">${esc(x.role)}</span></td><td style="padding:8px 10px;color:${x.done_count>0?'#F0B429':'#475569'};border-bottom:1px solid rgba(100,116,139,.04);font-family:'JetBrains Mono',monospace;font-size:12px">${x.done_count}</td><td style="padding:8px 10px;border-bottom:1px solid rgba(100,116,139,.04)"><span style="display:inline-block;padding:2px 10px;border-radius:6px;font-size:10px;font-weight:600;background:rgba(45,212,176,.08);color:#2DD4B0;border:1px solid rgba(45,212,176,.15)">${esc(x.level||'A2')}</span></td><td style="padding:8px 10px;color:#475569;border-bottom:1px solid rgba(100,116,139,.04);font-family:'JetBrains Mono',monospace;font-size:11px">${x.last_active?new Date(x.last_active).toLocaleDateString('uz-UZ',{day:'numeric',month:'short'}):'-'}</td></tr>`).join('')}</table>`:'<div style="color:#475569;font-size:14px;text-align:center;padding:1.5rem">Foydalanuvchi topilmadi'}</div>
      ${tp>1?`<div style="display:flex;align-items:center;justify-content:center;gap:6px;margin-top:10px;padding:6px 0">${[[1,'«'],[_dI.pg-1,'‹'],[null,null],[_dI.pg+1,'›'],[tp,'»']].map(([p,l])=>p?`<button onclick="_dI.pg=${p};rA()" style="background:${_dI.pg===p?'#6366F1':'var(--bg3)'};border:1px solid ${_dI.pg===p?'#818CF8':'rgba(100,116,139,.12)'};border-radius:8px;padding:5px 12px;color:${_dI.pg===p?'#fff':'#CBD5E1'};font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s cubic-bezier(.4,0,.2,1)" ${p<1||p>tp?'disabled':''} onmouseover="this.style.borderColor='rgba(129,140,248,.2)'" onmouseout="this.style.borderColor=''">${l}</button>`:'<span style="color:#475569;font-size:12px">...</span>').join('')}</div>`:''}
    </div>
    <div class="rA2">
      <div class="ab" style="background:linear-gradient(145deg,var(--bg2),var(--bg3));border:1px solid rgba(100,116,139,.12);border-radius:16px;padding:1.2rem 1.4rem;transform:perspective(800px) rotateX(2deg);box-shadow:0 4px 24px rgba(0,0,0,.3),0 1px 0 rgba(255,255,255,.03) inset">
        <div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748B;margin-bottom:.8rem">📊 Darslar bo'yicha tugallanish</div>
        ${(a?.lessonStats||[]).slice(0,8).map(l=>{const cl=l.rate>=70?'#2DD4B0':l.rate>=40?'#818CF8':'#F87171';return`<div style="display:flex;align-items:center;gap:8px;padding:5px 0;font-size:12px"><span style="min-width:36px;font-size:10px;color:#475569;font-family:'JetBrains Mono',monospace">${l.rate}%</span><div style="flex:1;height:8px;background:rgba(100,116,139,.1);border-radius:5px;overflow:hidden"><div style="height:100%;width:${l.rate}%;background:${cl};border-radius:5px;transition:width .6s"></div></div><span style="color:#94A3B8;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px">${l.title}</span></div>`}).join('')}
      </div>
      <div class="ab" style="background:linear-gradient(145deg,var(--bg2),var(--bg3));border:1px solid rgba(100,116,139,.12);border-radius:16px;padding:1.2rem 1.4rem;transform:perspective(800px) rotateX(2deg);box-shadow:0 4px 24px rgba(0,0,0,.3),0 1px 0 rgba(255,255,255,.03) inset">
        <div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#64748B;margin-bottom:.8rem">📋 So'nggi faollik</div>
        ${s.recentActivity&&s.recentActivity.length?s.recentActivity.map(r=>`<div style="display:flex;align-items:center;gap:8px;padding:7px 0;font-size:12px;color:#94A3B8;border-bottom:1px solid rgba(100,116,139,.05)" class="ab2"><span style="font-weight:600;font-size:10px;letter-spacing:.05em;color:#818CF8;min-width:44px">📚</span><span style="color:#E2E8F0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.name)}</span><span style="color:#475569;font-size:11px;margin-left:auto;white-space:nowrap">${new Date(r.updated_at).toLocaleDateString('uz-UZ',{day:'numeric',month:'short'})}</span></div>`).join(''):'<div style="color:#475569;font-size:13px">Hali faollik yo\'q'}</div>
    </div>`;
  }catch(e){
    el.innerHTML='<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.12);border-radius:12px;padding:1rem;text-align:center;color:#F87171;font-size:13px">Xatolik: '+esc(e.message)+'</div>';
  }

}

/* === Sidebar === */
let sbOpen=false;
function toggleDashSidebar(){
  sbOpen=!sbOpen;
  const p=document.getElementById('sidebarPanel'),o=document.getElementById('sidebarOverlay'),t=document.getElementById('sidebarToggle');
  if(!p||!o||!t)return;
  p.classList.toggle('open',sbOpen);
  o.classList.toggle('show',sbOpen);
  t.classList.toggle('open',sbOpen);
  t.textContent=sbOpen?'✕':'☰';
  document.body.style.overflow=sbOpen?'hidden':'';
}
function toggleDashDarslar(){
  const sub=document.getElementById('dashDarslarSub');
  const arrow=document.getElementById('dashDarslarArrow');
  if(!sub||!arrow)return;
  sub.classList.toggle('open');
  arrow.style.transform=sub.classList.contains('open')?'rotate(90deg)':'';
}
function showDashStats(){ _dashView='stats';_dashViewSetByUser=true;if(window.location.hash!='#dashboard'){window.location.hash='dashboard'}else{rU();updateSidebarActive()}}
function showDashHome(){ _dashView='home';_dashViewSetByUser=true;if(window.location.hash!='#dashboard'){window.location.hash='dashboard'}else{rU();updateSidebarActive()}}
function showDashSettings(){
  if(typeof showSettingsPanel==='function')showSettingsPanel();
}
function renderDashSidebar(){
  if(document.getElementById('sidebarToggle'))return;
  const u=gu();
  const done=gD();
  const s=gS();
  let streak=0;
  if(s.activity){
    const t=new Date();
    for(let i=0;;i++){
      const d=new Date(t);d.setDate(d.getDate()-i);
      const k=d.toISOString().split('T')[0];
      if(s.activity[k])streak++;else break;
    }
  }
  const isAdmin=u&&u.role==='admin';
  const learningHTML=isAdmin?'':[
    '<button class="sidebar-item" id="dashDarslarToggle" onclick="toggleDashDarslar()">',
      '<span class="sidebar-item-icon">📚</span>Darslar',
      '<span class="sidebar-item-arrow" id="dashDarslarArrow">▶</span>',
    '</button>',
    '<div class="sidebar-sub" id="dashDarslarSub">',
      [1,2,3,4].map(n=>'<a class="sidebar-sub-item" href="#month-'+n+'" onclick="toggleDashSidebar()"><span style="font-size:14px">'+CFG.MONTHS[n].icon+'</span>'+CFG.monthTitle(n)+'</a>').join(''),
    '</div>',
    '<div class="sidebar-section-title">O\'yinlar</div>',
    '<button class="sidebar-item" id="dashNavFlashcards" onclick="toggleDashSidebar();if(typeof currentLesson!==\'undefined\'&&currentLesson)showVocabCards();else window.toast(\'Avval dars oching\',\'warning\')"><span class="sidebar-item-icon">🃏</span>Flashcards</button>',
    '<button class="sidebar-item" id="dashNavSRS" onclick="toggleDashSidebar();if(typeof currentLesson!==\'undefined\'&&currentLesson)srsReviewNow();else window.toast(\'Avval dars oching\',\'warning\')"><span class="sidebar-item-icon">🧠</span>Spaced Repetition<span class="sidebar-count green">'+(typeof srsDueCount==='function'?srsDueCount():0)+'</span></button>',
    '<button class="sidebar-item" id="dashNavWriting" onclick="toggleDashSidebar();if(typeof loadWriting===\'function\')loadWriting();else window.toast(\'Writing yuklanmadi\',\'warning\')"><span class="sidebar-item-icon">✍️</span>Writing</button>',
    '<button class="sidebar-item" id="dashNavGrammar" onclick="toggleDashSidebar();if(typeof showGrammarCheck===\'function\')showGrammarCheck();else window.toast(\'Grammar yuklanmadi\',\'warning\')"><span class="sidebar-item-icon">📝</span>Grammar Check</button>',
    '<div class="sidebar-section-title">Speaking</div>',
    '<button class="sidebar-item" id="dashNavSpeaking" onclick="toggleDashSidebar();if(typeof currentLesson!==\'undefined\'&&currentLesson){switchTab(\'ai\',document.querySelectorAll(\'.tab\')[3]);switchAIMode(\'speaking\');renderAI();}else window.toast(\'Avval dars oching\',\'warning\')"><span class="sidebar-item-icon">🎤</span>Speaking mashg\'ulot</button>',
    '<button class="sidebar-item" id="dashNavShadowing" onclick="toggleDashSidebar();if(typeof currentLesson!==\'undefined\'&&currentLesson)loadDrill(\'shadow\');else window.toast(\'Avval dars oching\',\'warning\')"><span class="sidebar-item-icon">🔊</span>Shadowing</button>',
    '<button class="sidebar-item" id="dashNavQA" onclick="toggleDashSidebar();if(typeof currentLesson!==\'undefined\'&&currentLesson)loadDrill(\'qa\');else window.toast(\'Avval dars oching\',\'warning\')"><span class="sidebar-item-icon">❓</span>Q&A Drill</button>'
  ].join('');
  const sb=document.createElement('div');
  sb.innerHTML=`
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <button class="sidebar-toggle" id="sidebarToggle" onclick="toggleDashSidebar()">☰</button>
    <div class="sidebar-panel" id="sidebarPanel">
      <div class="sidebar-header">
        <div class="sidebar-user">
          <div class="sidebar-avatar">${u?(u.name||u.email||'U')[0].toUpperCase():'U'}</div>
          <div class="sidebar-user-info">
            <div class="sidebar-user-name">${esc(u?.name||u?.email||'English Learner')}</div>
            <div class="sidebar-user-level">${isAdmin?'<span>🔧 Admin</span>':'<span>'+done.length+'/'+ALL_L.length+' dars</span><span>·</span><span>🔥 '+streak+' kun</span>'}</div>
          </div>
        </div>
      </div>
      <nav class="sidebar-nav">
        <div class="sidebar-section-title">Navigatsiya</div>
        <button class="sidebar-item" id="dashNavHome" onclick="toggleDashSidebar();showDashHome()"><span class="sidebar-item-icon">🏠</span>Bosh sahifa</button>
        <button class="sidebar-item" id="dashNavStats" onclick="toggleDashSidebar();showDashStats()"><span class="sidebar-item-icon">📊</span>Statistika</button>
        <button class="sidebar-item" id="dashNavAchievements" onclick="toggleDashSidebar();showAchievementsModal()"><span class="sidebar-item-icon">🏆</span>Yutuqlar <span style="margin-left:auto;font-size:10px;background:var(--bg4);padding:2px 8px;border-radius:8px;color:var(--gold)">${getAchievementStats().earned}/${getAchievementStats().total}</span></button>
        <button class="sidebar-item" id="dashNavLeaderboard" onclick="toggleDashSidebar();showLeaderboardModal()"><span class="sidebar-item-icon">📋</span>Reyting <span style="margin-left:auto;font-size:10px;background:rgba(201,169,110,.08);padding:2px 8px;border-radius:8px;color:var(--gold)">${typeof xpEngine!=='undefined'?xpEngine.getLevel().icon+' '+(xpEngine.getLevel().title||'A2'):'🌱 A2'}</span></button>

        ${learningHTML}

        <div class="sidebar-section-title">Qo'shimcha</div>
        <button class="sidebar-item ielts-btn" id="dashNavIELTS" onclick="toggleDashSidebar();if(typeof openIELTS==='function')openIELTS();else window.toast('IELTS yuklanmadi','warning')"><span class="sidebar-item-icon">📋</span>IELTS Mock Test</button>
        <button class="sidebar-item" onclick="toggleDashSidebar();window.toggleTheme()" id="dashNavTheme"><span class="sidebar-item-icon">🌓</span>Yorug\'/Qorong\'i rejim</button>

        <button class="sidebar-item" id="dashNavSettings" onclick="toggleDashSidebar();showDashSettings()"><span class="sidebar-item-icon">⚙️</span>Sozlamalar</button>
      </nav>
      <div class="sidebar-footer">
        <button class="sidebar-footer-item" onclick="handleLogout()"><span>🚪</span>Chiqish</button>
      </div>
    </div>`;
  document.body.prepend(sb);
  document.addEventListener('click',function(e){if(e.target.closest('#sidebarOverlay')&&sbOpen)toggleDashSidebar()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&sbOpen)toggleDashSidebar()});
}

function updateSidebarActive(){
  const hash=window.location.hash.slice(1)||'';
  document.querySelectorAll('.sidebar-item').forEach(el=>el.classList.remove('active'));
  const sub=document.getElementById('dashDarslarSub');
  const arrow=document.getElementById('dashDarslarArrow');
  if(!hash||hash==='dashboard'){
    if(_dashView==='stats'){
      const btn=document.getElementById('dashNavStats');
      if(btn)btn.classList.add('active');
    }else{
      const btn=document.getElementById('dashNavHome');
      if(btn)btn.classList.add('active');
    }
    if(sub&&sub.classList.contains('open')){
      sub.classList.remove('open');
      if(arrow)arrow.style.transform='';
    }
  }else if(hash.startsWith('month-')||hash.startsWith('lesson-')){
    const toggle=document.getElementById('dashDarslarToggle');
    if(toggle)toggle.classList.add('active');
    if(sub&&!sub.classList.contains('open')){
      sub.classList.add('open');
      if(arrow)arrow.style.transform='rotate(90deg)';
    }
  }
}
window.addEventListener('hashchange',updateSidebarActive);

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
/* ── Sidebar yuklanganda darhol render bo'ladi (rD() dan oldin) ── */
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',renderDashSidebar);
}else{
  renderDashSidebar();
}
