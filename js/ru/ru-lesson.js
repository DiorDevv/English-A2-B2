/* ── Rus tili darsi: 5 bo'limli ekran ── RuLesson.mount(el,lesson,{step,onStep,onExit}), unmount()
   O'quvchi 5 bo'limni ko'radi (UNITS), ichida 10 bosqich: manzil, qoralama va javob kalitlari bosqich bo'yicha. Kelishuv: docs/ru/5-BOLIM.md
   Har bosqich SCREENS[slug](d) → {html, at, on:{amal(el)}, ready?(), leave?(), busy?()}; data-act="amal" bosilganda on[amal] ishlaydi, at = tepadagi joy.
   d = bosqich qoralamasi (RuState.draft): joy (pos), yozilayotgan matn (v) va ochiq javob (cur). Sahifa yangilansa hammasi qaytadi.
   .ru-next ekranda bitta: Enter ham shuni bosadi.
   Javob kalitlari ru-app.js dagi takrorlash bilan bir xil (0 dan): kirish.<n>, qoida.<karta>.<n>, qoida.<karta>.s (o'zi aytgan gap), sozlar.<n>, mashq.<guruh>.<savol>,
   zanjir.<zanjir>.<qadam>, test.<n>. ozim.<n> va suhbat.<n> faqat '1' bo'ladi: ularni takrorlash ekrani so'ray olmaydi.
   Data'dagi belgilar: {qo'shimcha} → .ru-end, [bog'lovchi so'z] → .ru-prep; ovoz, solishtirish va aria'ga bare() orqali belgisiz o'tadi. */
(function(){
const STEPS=['kirish','qoida','sozlar','mashq','zanjir','ozim','suhbat','nutq','test','natija'];
const UNITS=[['Qoida',['kirish','qoida']],["So'zlar",['sozlar']],['Mashq',['mashq','zanjir']],['Gapirish',['ozim','suhbat','nutq']],['Test',['test','natija']]];
/* 0a, 0b: harf va o'qish. Rod esa 2-darsda o'tiladi, undan oldin kartada ko'rinmaydi */
const early=()=>/^0/.test(L.id);
const rod=g=>+L.id>1||!'mfn'.includes(g)?GENDER[g]:'';
const GENDER={m:'erkak rod',f:'ayol rod',n:"o'rta rod",pl:"ko'plik",v:"fe'l"};
const PASS=80;
let flow=STEPS; // shu darsda bor bosqichlar
let root=null,L=null,opt={},step=null,scr=null,d=null,u={},caps='',offSpeech=null,run=0,kbOpen=false,mute=false,mic=null;

const $=s=>root&&root.querySelector(s);
const $$=s=>root?[...root.querySelectorAll(s)]:[];
const st=s=>RuCheck.stress(s||'');
const bare=s=>String(s??'').replace(/[{}[\]]/g,'');
const plain=s=>RuCheck.plain(bare(s));
const vh=t=>`<span class="vh">${t}</span>`;
const pct=(a,b)=>b?Math.round(a/b*100):0;
/* Avval bo'shatiladi: aks holda ketma-ket bir xil matnni ekran o'quvchi qayta aytmaydi */
let liveT=0;
const live=t=>{const el=$('#ruLive');if(!el)return;clearTimeout(liveT);el.textContent='';liveT=setTimeout(()=>{el.textContent=plain(t)},60)};
const listOf=k=>Array.isArray(L[k])?L[k]:[];
/* Suhbat bitta yoki bir nechta: navbatlar ketma-ket sanaladi */
const talks=()=>[].concat(L.talk||[]).filter(t=>t.turns&&t.turns.length);
const flowOf=()=>STEPS.filter(x=>({kirish:()=>L.intro?.lines?.length,suhbat:()=>talks().length,nutq:()=>L.speech}[x]||(()=>listOf({qoida:'rules',sozlar:'words',mashq:'drills',zanjir:'chain',ozim:'own'}[x]||'quiz').length))());
const units=()=>UNITS.map(([name,all])=>({name,list:all.filter(x=>flow.includes(x))})).filter(p=>p.list.length);
const unitAt=x=>units().findIndex(p=>p.list.includes(x));
const after=(x=step)=>flow[flow.indexOf(x)+1];
const label=()=>/^\d+$/.test(L.id)&&+L.id?`${L.id}-dars.`:'Tayyorgarlik.';
const cyr=s=>/[а-яё]/i.test(s);
const onlyRu=s=>cyr(s)&&!/[a-z]/i.test(s);

/* ── Saqlash ── */
function load(slug){
  return sound(slug,RuState.draft(L.id,slug));
}
/* Qoralama eski mazmundan qolgan yoki buzilgan bo'lishi mumkin: darsda yo'q savolga ko'rsatgan raqamlar tashlanadi, qolgani saqlanadi */
const int=(x,n=1e6)=>Number.isInteger(x)&&x>=0&&x<n;
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const isStr=x=>x==null||typeof x==='string';
const ints=(a,n)=>Array.isArray(a)?[...new Set(a.filter(x=>int(x,n)))]:[];
const goodCur=c=>{
  if(!isObj(c)||!isStr(c.given)||!isStr(c.end)||c.missed!=null&&!(Array.isArray(c.missed)&&c.missed.every(x=>typeof x==='string')))return false;
  const r=c.res,D=r?.diff,part=a=>a==null||Array.isArray(a)&&a.every(w=>isObj(w)&&typeof w.t==='string');
  return r==null?!!c.shown:isObj(r)&&isStr(r.tip)&&(D==null||isObj(D)&&part(D.given)&&part(D.right));
};
function sound(slug,raw){
  const old=isObj(raw)&&raw.z!==2,d={...(isObj(raw)?raw:{})},cap=n=>{d.pos=Math.min(d.pos,Math.max(0,n))};
  d.pos=int(d.pos)?d.pos:0;
  d.v=Object.fromEntries(Object.entries(isObj(d.v)?d.v:{}).filter(([,x])=>typeof x==='string'));
  if(d.cur!=null&&!goodCur(d.cur))d.cur=null;
  if(!int(d.tries))d.tries=0;
  if(slug==='_yol')d.seen=Array.isArray(d.seen)?d.seen.filter(x=>STEPS.includes(x)):[];
  if(slug==='kirish'){
    const F=L.intro?.find||[];
    for(const k of Object.keys(d))if(/^f\d+$/.test(k)&&!int(d[k],F[k.slice(1)]?.opts.length||0))delete d[k];
    cap((L.intro?.lines||[]).length+F.length);
  }
  /* Qoida va so'zlarda z=2: joy 5 bo'limli ekranniki. Eski qoralamada pos mayda ekranlarni sanardi, yangi joyga o'giriladi */
  if(slug==='qoida'){
    const R=L.rules||[];d.z=2;
    d.c=Object.fromEntries(Object.entries(isObj(d.c)?d.c:{}).filter(([k,x])=>{const[i,q]=k.split('.');return int(x,R[i]?.checks?.[q]?.opts.length||0)}));
    d.s=Object.fromEntries(Object.entries(isObj(d.s)?d.s:{}).filter(([i,x])=>R[i]?.say&&goodCur(x)));
    if(!isObj(d.let))d.let={};
    if(old){
      let p=d.pos,i=0,asks=0;
      for(;i<R.length;i++){const r=R[i];asks=(r.checks||[]).length+(r.say?1:0);const size=!!(r.uzbek||r.text)+!!r.letters?.length+!!r.table?.rows?.length+!!(r.examples?.length||r.warn)+asks;if(p<size){asks=p>=size-asks;break}p-=size}
      if(d.cur&&R[i]?.say)d.s[i]=d.cur;
      const all=ruleScreens(),want=all.findIndex(x=>x.i===i&&(x.kind==='check')===!!asks),card=all.findIndex(x=>x.i===i);
      p=want>=0?want:card>=0?card:all.length;
      const lim=ruleOpen(d,i);d.pos=all[p]&&all[p].i===all[lim]?.i?p:Math.min(p,lim);
      delete d.cur;delete d.tries;
    }
    cap(ruleScreens().length);
  }
  if(slug==='sozlar'){
    const sets=wordSets(),si=Math.min(Math.floor(d.pos/100),sets.length),ids=sets[si]?.ids||[],n=ids.length,same=d.set===si;
    let p=n?d.pos-si*100:0;
    if(old){d.hard=d.rep;p=Math.max(0,p-n-(same?ints(d.rep).filter(i=>ids.includes(i)).length:0)+1);delete d.rep;delete d.open}
    else if(!same)p=0;
    d.z=2;d.set=si;d.hard=same?ints(d.hard).filter(i=>ids.includes(i)):[];
    if(!n||!p||!same){d.quiz=null;d.cur=null}
    if(n&&p){
      /* Har so'z bir martadan bo'lmasa (eski 6 savollik mashq ham shunday), mashq qaytadan tuziladi va boshidan */
      const Q=d.quiz,fine=Array.isArray(Q)&&Q.length===n&&Q.every(q=>Array.isArray(q)&&int(q[1],2))&&ids.every(i=>Q.some(q=>q[0]===i));
      if(!fine){d.quiz=quizOf(ids,d.hard);d.cur=null;p=1}
      p=Math.min(p,n);
    }
    d.pos=si*100+(n?p:0);
  }
  if(slug==='mashq'){
    const all=listOf('drills').flatMap(g=>g.items.map(it=>({it,type:g.type}))),n=all.length;
    d.miss=ints(d.miss,n);cap(n+d.miss.length);
    const x=all[d.pos<n?d.pos:d.miss[d.pos-n]],size=x?.type==='order'?RuCheck.order(x.it.a,x.it.extra||[],x.it.alt).length:0;
    d.pick=ints(d.pick,size);
  }
  if(slug==='zanjir')cap(listOf('chain').reduce((n,c)=>n+c.steps.length,0));
  if(slug==='ozim')cap(listOf('own').length);
  if(slug==='suhbat'){
    const n=talks().reduce((n,t)=>n+t.turns.length,0);
    cap(n);d.said=(Array.isArray(d.said)?d.said:[]).slice(0,n).map(x=>typeof x==='string'?x:'');d.good=(Array.isArray(d.good)?d.good:[]).slice(0,n);d.help=int(d.help,3)?d.help:0;
  }
  if(slug==='nutq'){cap((L.speech?.rounds||[60,45,30]).length);if(!Array.isArray(d.tick))d.tick=[]}
  if(slug==='test'){
    const Q=listOf('quiz'),n=Q.length;
    d.a=Object.fromEntries(Object.entries(isObj(d.a)?d.a:{}).filter(([k,x])=>int(x,Q[k]?.opts.length||0)));
    if(!int(d.n))d.n=0;
    if(!int(d.score,101))delete d.score;
    cap(n);
    /* Topshirilmagan testda javobsiz savol o'tkazib yuborilmaydi */
    if(d.score==null){const open=turnOf(n,d.n).findIndex(i=>d.a[i]==null);d.pos=Math.max(0,Math.min(d.pos,open<0?n-1:open,n-1))}
  }
  return d;
}
/* Birinchi javobsiz qoida kartasi (ekran raqami). Xato qolgan savol ham javobsiz, agar undan keyingi kartaga (from) o'tilmagan bo'lsa */
function ruleOpen(d,from=0){
  const keys=(r,i)=>[...(r.checks||[]).map((q,k)=>[i+'.'+k,d.c[i+'.'+k]===q.a]),...(r.say?[[i+'.s',!!(d.s[i]?.shown||d.s[i]?.res?.ok)]]:[])],val=k=>valOf('qoida.'+k);
  const R=L.rules||[],last=R.reduce((m,r,i)=>keys(r,i).some(([k,ok])=>ok||val(k))?Math.max(m,i):m,from),i=R.findIndex((r,i)=>!keys(r,i).every(([k,ok])=>ok||(i<last?val(k):'13'.includes(val(k)||'-'))));
  const all=ruleScreens(),p=all.findIndex(x=>x.i===i);
  return p<0?all.length:p;
}
/* Testning har urinishida savollar boshqa joydan boshlanadi */
const turnOf=(n,k)=>Array.from({length:n},(_,i)=>(i+k*3)%n);
const store=(slug,v)=>RuState.draft(L.id,slug,v);
const save=()=>store(step,d);
const mark=(key,val)=>RuState.answer(L.id,step+'.'+key,val);
const valOf=key=>(RuState.lesson(L.id).ans||{})[key];
const seenList=()=>load('_yol').seen||[];
function seen(slug){const s=seenList();if(!s.includes(slug))store('_yol',{seen:[...s,slug]})}
/* Bosqich ichida yangi joy. Bosqich tugasa, bo'lim ichida darrov keyingisi ochiladi */
function to(pos){d.pos=pos;save();RuState.setStep(L.id,step,pos);draw();if(scr.end&&!scr.rest)next()}

/* ── Ovoz ── onend(ok): ok=false bo'lsa to'xtatilgan yoki ovoz yo'q */
function say(text,{slow=false,onend}={}){
  text=bare(text);
  if(!RuSpeech.canSpeak())return;
  RuSpeech.stop();
  const my=++run,paint=on=>$$('.ru-say,[data-act=hear]').forEach(b=>b.classList.toggle('is-on',on&&b.dataset.text===text&&!!b.dataset.slow===slow));
  paint(true);
  RuSpeech.say(text,{slow,onend(r){if(my!==run)return;run++;paint(false);if(onend)onend(!r||r.ok!==false)}});
}
function hush(){run++;mic=null;RuSpeech.stop()}

/* ── Bo'laklar ── */
const btn=(label,act='next',cls='btn ru-next',attrs='',ic='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${ic?icon(ic):''}${label}</button>`;
const text=(label,act,attrs='')=>btn(label,act,'btn-text',attrs);
const second=(label,act,ic='')=>btn(label,act,'btn-2','',ic);
const sayBtn=t=>RuSpeech.canSpeak()?`<button type="button" class="icon-btn ru-say" data-act="say" data-text="${esc(bare(t))}" aria-label="Tinglash: ${esc(plain(t))}">${icon('sound')}</button>`:'';
const ru=(s,cls='')=>`<p class="ru-t ${cls}" lang="ru">${mk(s)}</p>`;
const uz=s=>s?`<p class="ru-uz">${mix(s)}</p>`:'';
const hint=t=>`<p class="ru-sub">${t}</p>`;
const h1=(t,focus=true)=>`<h1 class="ru-h" tabindex="-1" ${focus?'data-focus':''}>${t}</h1>`;
const split=(main,side,acts)=>`<div class="ru-split"><div class="ru-main">${main}</div><aside class="ru-side">${side||''}<div class="ru-act">${acts||''}</div></aside></div>`;
/* Tepadagi joy: qism nomi (bo'lsa), i-savol, jami n; part: bosqichning o'tilgan ulushi 0..1 */
const at=(name,i,n,part=i/n)=>({name,num:`${Math.min(i+1,n)} / ${n}`,part});
const mineRow=(l,html)=>`<p class="ru-diff"><span class="ru-diff-l">${l}</span><span lang="ru">${html}</span></p>`;

/* Belgilangan bo'laklar <mark> bo'ladi. Aralash matn: ruscha bo'laklar lang="ru" va urg'u bilan, ___ bo'sh joy bo'lib chiqadi; word berilsa (javobdan keyin) o'rniga to'g'ri so'z turadi */
const MARKS=/(\{[^{}]*\}|\[[^[\]]*\])/;
const marked=(s,fn)=>String(s??'').split(MARKS).map((p,i)=>i%2?`<mark class="${p[0]==='{'?'ru-end':'ru-prep'}">${fn(p.slice(1,-1))}</mark>`:fn(p)).join('');
const mix=(s,word)=>marked(s,t=>mixPart(t,word));
const mixPart=(s,word)=>s.split(/([А-Яа-яЁё\u0301][А-Яа-яЁё\u0301\s,.!?:;«»-]*[А-Яа-яЁё\u0301.!?]|[А-Яа-яЁё])/).map((p,i)=>i%2?`<span lang="ru">${st(p)}</span>`:esc(p)).join('').replace(/_{2,}/g,()=>word?`<span class="ru-gap is-ok" lang="ru">${st(word)}</span>`:`<span class="ru-gap">?${vh(" (bo'sh joy)")}</span>`);
const mk=s=>marked(s,st);

/* Variantlar. final: yopiladi va to'g'risi ko'rinadi */
function opts(list,{act='pick',chosen=-1,right=-1,final=chosen>=0,off=false,attrs='',label='Variantlar'}={}){
  return `<div class="ru-opts" role="group" aria-label="${esc(label)}">${list.map((o,i)=>{
    const m=(final||i===chosen)&&i===right?'is-ok':i===chosen?'is-bad':'';
    return `<button type="button" class="option ${m}" data-act="${act}" data-i="${i}" ${attrs} aria-pressed="${i===chosen}"${final||off?' disabled':''}><span>${mix(o)}</span>${m?icon(m==='is-ok'?'check':'x')+vh(m==='is-ok'?"to'g'ri":'xato'):''}</button>`}).join('')}</div>`;
}

/* ── Ruscha yozish maydoni va ekran klaviaturasi ── */
const ROWS=['йцукенгшщзхъ','фывапролджэ','ячсмитьбюё'];
/* Fizik tugma o'rni (e.code) → ruscha harf: ekran klaviaturasi ochiq paytda lotin tugmalari ham ruscha yozadi */
const CODES={BracketLeft:'х',BracketRight:'ъ',Semicolon:'ж',Quote:'э',Comma:'б',Period:'ю',Backquote:'ё'};
['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((r,k)=>[...r].forEach((c,i)=>{CODES['Key'+c]=ROWS[k][i]}));
const key=(c,label=c,cls='',aria='')=>`<button type="button" class="ru-key ${cls}" data-act="key" data-c="${c}" ${cyr(c)?'lang="ru"':''}${aria?` aria-label="${aria}"`:''}>${label}</button>`;
const keyboard=()=>`<div class="ru-kb" id="ruKb" role="group" aria-label="Ruscha harflar"${kbOpen?'':' hidden'}>${ROWS.map(r=>`<div class="ru-kb-row">${[...r].map(c=>key(c)).join('')}</div>`).join('')}
  <div class="ru-kb-row is-last">${key(' ',"Bo'shliq",'is-wide')}${key(',',',','','Vergul')}${key('.','.','','Nuqta')}${key('?','?','',"So'roq belgisi")}<button type="button" class="ru-key is-del" data-act="del" aria-label="Oxirgi harfni o'chirish">O'chirish</button></div></div>`;
const inAttrs=(q,label)=>`data-q="${esc(q)}" lang="ru" aria-label="${esc(label)}" aria-describedby="ruLat" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" ${kbOpen?'inputmode="none"':''}`;
const tools=canMic=>`<p class="ru-lat" id="ruLat" hidden></p>
  <div class="ru-tools"><button type="button" class="btn-2 btn-s ru-kb-t" data-act="kb" aria-expanded="${kbOpen}" aria-controls="ruKb">Ruscha klaviatura</button>${canMic&&RuSpeech.canListen()?`<button type="button" class="btn-2 btn-s ru-mic" data-act="mic" aria-pressed="false">${icon('mic')}<span>Gapirish</span></button>`:''}</div>${keyboard()}`;
const field=(q,{label="To'liq gap",ph='Ruscha yozing',focus=true,rows=2,start='',max=300,canMic=true}={})=>`<div class="ru-field"><textarea class="textarea ru-in" rows="${rows}" maxlength="${max}" placeholder="${esc(ph)}" ${focus?'data-focus':''} ${inAttrs(q,label)}>${esc(d.v[q]??start)}</textarea>${tools(canMic)}</div>`;
const typed=()=>($('.ru-in')?.value||'').trim();
function setTyped(v,pos=v.length){
  const el=$('.ru-in');if(!el)return;
  el.value=v;el.setSelectionRange(pos,pos);
  el.dispatchEvent(new Event('input',{bubbles:true}));
}
function insert(c){
  const el=$('.ru-in');if(!el)return;
  const a=el.selectionStart,b=el.selectionEnd;
  if(el.maxLength>0&&el.value.length-(b-a)+c.length>el.maxLength)return;
  setTyped(el.value.slice(0,a)+c+el.value.slice(b),a+c.length);
}
/* Maydon ostidagi ogohlantirish; '' yashiradi */
function warn(msg,focus){
  const p=$('#ruLat');if(!p)return;
  if(p.textContent!==msg||p.hidden!==!msg){p.hidden=!msg;p.textContent=msg;if(msg)live(msg)}
  if(focus)$('.ru-in')?.focus();
}
const latHint=()=>warn(RuCheck.latin($('.ru-in')?.value||'')?"Lotincha yozyapsiz. «Ruscha klaviatura»ni oching: shunda kompyuter tugmalari ham ruscha yozadi.":'');
/* Bo'sh yoki lotincha javob tekshirilmaydi: xato hisoblanmaydi */
function need(v){
  if(v&&!(RuCheck.latin(v)&&!cyr(v)))return true;
  warn(v?"Bu lotincha. «Ruscha klaviatura»ni ochib, ruscha harflar bilan yozing.":'Avval javobni yozing.',true);
  return false;
}
function dictate(b){
  if(mic){mic.stop();return}
  hush();
  const label=on=>{b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=on?"To'xtatish":'Gapirish'};
  label(true);
  const me=mic=RuSpeech.listen({maxMs:20000,silence:1500,
    onresult(t){if(b.isConnected){setTyped(t);u.spoken=t.trim()}},
    onerror(e){if(mic===me)setTimeout(()=>warn(e&&e.text||"Ovoz eshitilmadi. Javobni yozing."))},
    onend(){if(mic!==me)return;mic=null;if(b.isConnected){label(false);if(typed())focusNext()}onSpeech()}});
}

/* ── Javob izohi ── */
const words=(list,cls,note='')=>list.map(w=>w.off?`<span class="ru-w ${cls}">${st(w.t)}${note?vh(note):''}</span>`:st(w.t)).join(' ');
const minehtml=(res,given)=>res.diff?.given?.length?words(res.diff.given,'is-bad',' (xato)'):esc(given||'—');
const verdict=(cls,label,body='')=>`<div class="ru-fb ${cls}"><p class="ru-fb-h">${icon(cls==='is-ok'?'check':cls==='is-near'?'info':'x')}${label}</p>${body}</div>`;
/* Aniq sabab topilmasa (tip bo'sh) ham xato izohsiz qolmaydi: savolning o'z sababi, u ham yo'q bo'lsa nimaga qarash kerakligi */
const reason=(res,why,open)=>res.tip||why||(res.diff?.given?.some(w=>w.off)?`Belgilangan so'z boshqacha: ${open?"to'g'ri gap bilan solishtiring.":"oxirini va so'zning o'zini qayta tekshiring."}`:open?"Ikki gapni so'zma-so'z solishtiring.":"Gapda so'z yetishmayapti yoki tartibi boshqacha.");
function feedback(res,{given,right,why,mean,again,head}){
  const cls=res.ok?'is-ok':res.near?'is-near':'is-bad';
  return verdict(cls,head||(res.ok?"To'g'ri":res.near?"Deyarli to'g'ri":'Xato'),`${res.ok?'':mineRow('Siz',minehtml(res,given))}
    <p class="ru-diff"><span class="ru-diff-l">${res.ok?(/\s/.test(right.trim())?'Gap':"So'z"):"To'g'ri"}</span><span lang="ru">${!res.ok&&res.diff?.right?.length?words(res.diff.right,'is-ok'):st(right)}</span>${voiced(right)?sayBtn(right):''}</p>
    ${!res.ok&&(res.tip||given&&!why)?`<p class="ru-tip">${mix(reason(res,'',true))}</p>`:''}${why||mean?`<p class="ru-why">${mix(why||mean)}</p>`:''}
    ${again?'<p class="ru-again">Bu savol oxirida yana bir marta keladi.</p>':''}`);
}
const tell=(res,right)=>live(res.ok?"To'g'ri.":`${res.near?"Deyarli to'g'ri":'Xato'}. To'g'ri javob: ${right}. ${res.tip||''}`);
const focusNext=()=>$('.ru-next')?.focus({preventScroll:true});

/* ── Yordamchilar ── */
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const ruleAt=q=>(q.rule||0)-1;
/* Aralash, lekin har ochilganda bir xil tartib */
const spread=(n,from=0)=>Array.from({length:n},(_,i)=>(from+i*(n>7&&n%7?7:1))%n);
/* Savol to'liq ruscha gapmi: shunda izohda butun gap, aks holda faqat tanlangan javob ko'rsatiladi */
const inRu=it=>onlyRu(fill(it.q,it.opts[it.a]));
/* 0a, 0b da yakka harf o'qitilmaydi: ovoz uning tovushini emas, nomini aytadi */
const voiced=t=>onlyRu(t)&&!(early()&&plain(t).trim().length<2);
const fill=(q,o)=>/_{2,}/.test(q)?q.replace(/_{2,}/,o):o;
/* Qolipga maslahat qo'yiladi: to'liq gap bo'lsa o'zi, qolipdagi "в" maslahatda takrorlansa bittasi qoladi */
function frame(f,h){
  if(/[.!?]$/.test(h))return h;
  return String(f||'').replace(/([^\s_]*)(\s*)_{2,}/,(_,w,sp)=>w&&RuCheck.norm(h).startsWith(RuCheck.norm(w)+' ')?h:w+sp+h);
}
const hasRoot=(v,m)=>RuCheck.norm(v).split(' ').some(w=>m.length<3?w===RuCheck.norm(m):w.startsWith(RuCheck.norm(m)));
/* Bo'lim oxiri: qisqa yakun, "Bugunga yetadi" keyingi bo'limdan davom ettiradi. Bo'lim ichidagi bosqich oxiri faqat qaytib kirilganda ko'rinadi */
function learned(){
  const n=k=>listOf(k).length,D=listOf('drills').flatMap((g,a)=>g.items.map((_,b)=>valOf(`mashq.${a}.${b}`)));
  return{Qoida:`${n('rules')} ta qoida${L.uz?`. Mavzu: ${mix(L.uz)}`:''}.`,"So'zlar":`${n('words')} ta yangi so'z.`,Mashq:`${D.length} ta savol, birinchi urinishda to'g'ri: ${D.filter(v=>v==='1').length}.${n('chain')?" Endi uzun gapni o'zingiz tuza olasiz.":''}`,Gapirish:"Bugungi gaplar bilan o'zingiz gapirdingiz."}[units()[unitAt(step)].name]||'';
}
function done(title,body,extra='',on={}){
  const n=after(),U=units(),p=unitAt(step),rest=unitAt(n)!==p;
  return{end:true,rest,at:{name:'',num:'',part:1},
    html:split((rest?`<div class="ru-rest"><p class="badge is-ok">${icon('check')}${p+1}-bo'lim tugadi</p>${h1(title)}<p class="ru-text">${learned()}</p></div>`:h1(title))+body,
      rest?hint("Shu yerda dam olsangiz ham bo'ladi: joyingiz saqlanadi."):'',btn('Davom etish'+(rest?': '+U[p+1].name:''))+(rest?second('Bugunga yetadi','stopday'):'')+extra+text("Bo'limni boshidan",'over')),
    on:{next(){next()},stopday(){seen(step);RuState.setStep(L.id,n,load(n).pos);shellActs.exit()},
      /* O'zi haqida yozganlari o'chmaydi: qayta o'tganda tayyor turadi */
      over(){const list=U[p].list;list.forEach(s=>store(s,s==='ozim'?{pos:0,v:load(s).v}:''));RuState.setStep(L.id,list[0],0);if(list[0]===step)open(step);else go(list[0])},...on}};
}
function finishTest(){
  const Q=listOf('quiz');
  if(d.score!=null)return;
  d.score=pct(Q.filter((q,i)=>(d.a||{})[i]===q.a).length,Q.length);save();
  if(d.score<PASS)return; // o'tmagan urinish darsni tugatmaydi
  RuState.finish(L.id,d.score);
  /* Dars tugadi: mashq qoralamalari kerak emas. Test (natija ekrani) va o'zi haqidagi hikoya qoladi */
  flow.forEach(s=>{if(!['ozim','test','natija'].includes(s))store(s,'')});
}
function retry(){
  const v={pos:0,v:{},n:(load('test').n||0)+1};
  store('test',v);RuState.setStep(L.id,'test',0);
  if(step==='test'){d=v;draw()}else go('test');
}

/* Harf kartasi: ovoz harf nomini ("бэ") emas, misol so'zni o'qiydi; o'sha harf so'zda belgilanadi (urg'ulisi bo'lsa, o'sha) */
const inWord=l=>{const c=String(l.l).split(/\s+/).pop(),w=bare(l.ex.ru),m=w.match(new RegExp(c+'\u0301','i'))||w.match(new RegExp(c,'i'));return m?w.slice(0,m.index)+`{${m[0]}}`+w.slice(m.index+m[0].length):w};
/* Har qoida 2 ekran: tushuntirish va tekshiruv */
const ruleScreens=()=>(L.rules||[]).flatMap((r,i)=>[(r.uzbek||r.text||r.letters?.length||r.table?.rows?.length||r.examples?.length||r.warn)&&{kind:'text',i},(r.checks?.length||r.say)&&{kind:'check',i}].filter(Boolean));
/* To'plamlar words[].set bo'yicha; set yo'q bo'lsa teng, 8 tadan oshmaydigan bo'laklar */
function wordSets(){
  const W=listOf('words'),size=Math.ceil(W.length/Math.ceil(W.length/8)),by=new Map();
  W.forEach((w,i)=>{const k=w.set||Math.floor(i/size)+1;by.set(k,[...(by.get(k)||[]),i])});
  return[...by.keys()].sort((a,b)=>a-b).map(k=>({name:listOf('sets')[k-1]||'',ids:by.get(k)}));
}
/* To'plam mashqi: har so'z bir marta. Oxirgi 2 tasi yozish ("Qiyin" deb belgilanganlari birinchi navbatda), qolgani ma'no tanlash */
function quizOf(ids,hard){
  const s=[...new Set([...hard,...spread(ids.length).map(k=>ids[k])])];
  return[...s.slice(2).map(i=>[i,0]),...s.slice(0,2).map(i=>[i,1])];
}
const big=s=>plain(s).split(/[\s-]/).some(x=>x.length>9)?' is-long':''; // telefonda bir qatorga sig'sin
const retryNote=(cur,why)=>verdict(cur.res.near?'is-near':'is-bad',cur.res.near?"Deyarli to'g'ri":"Hali to'g'ri emas",mineRow('Siz',minehtml(cur.res,cur.given))+`<p class="ru-tip">${mix(reason(cur.res,why))}</p>`);

/* ── Bosqichlar ── */
const SCREENS={
kirish(d){
  const lines=L.intro.lines,find=L.intro.find||[],n=lines.length,q=d.pos-n;
  const dlg=(list,now,cls='')=>`<ol class="ru-dlg ${cls}">${list.map((x,i)=>`<li class="ru-ln ${x.who==='B'?'is-b':'is-a'}${i===now?' is-now':''}"><div class="ru-who" lang="ru">${st(x.name)}</div><div class="ru-bub">${ru(x.ru)}<p class="ru-uz"${d.uz?'':' hidden'}>${esc(x.uz)}</p></div>${sayBtn(x.ru)}</li>`).join('')}</ol>`;
  const tr=text(d.uz?'Tarjimani yopish':"Tarjimani ko'rsatish",'uz');
  const on={uz(){d.uz=!d.uz;save();draw(true)},
    all(){let i=0;const go=ok=>{if(ok&&i<n&&step==='kirish')say(lines[i++].ru,{onend:go})};go(true)}};
  if(q<0){
    const k=d.pos,last=k===n-1;
    return{at:at('Suhbat',k,n,(k+1)/(n+find.length)),html:split(`${h1('Avval tinglang')}${k?'':`<p class="ru-info">${icon('clock')}${L.minutes?`≈${esc(L.minutes)} daqiqa, `:''}${units().length} bo'lim</p>`}<p class="ru-scene">${mix(L.intro.scene)}</p>${dlg(lines.slice(0,k+1),k)}`,
      `<h2>Bu darsdan keyin</h2><ul class="ru-goals">${listOf('goals').map(g=>`<li>${mix(g)}</li>`).join('')}</ul>${RuSpeech.canSpeak()?'':`<div class="note">${icon('info')}<div><p>${esc(RuSpeech.voiceHelp())}</p></div></div>`}`,
      btn(last?'Qoidani topish':'Keyingi gap')+(last&&RuSpeech.canSpeak()?second('Hammasini tinglash','all','play'):'')+tr),
      on:{...on,next(){to(k+1);if(!last){say(lines[k+1].ru);live(lines[k+1].ru)}}},
      ready(){if(k)$('.ru-ln.is-now')?.scrollIntoView?.({block:'center',behavior:'instant'})}};
  }
  const f=find[q];
  if(!f)return done("Qoidani o'zingiz topdingiz",dlg(lines,-1,'is-small'),tr,on);
  const c=d['f'+q]??-1,ok=c===f.a;
  return{at:at("Qoidani o'zingiz toping",q,find.length,(d.pos+ok)/(n+find.length)),html:split(`${h1(mix(f.q))}<div class="ru-q"></div>${opts(f.opts,{chosen:c,right:f.a,final:ok})}<div class="ru-q"></div>${dlg(lines,-1,'is-small')}`,
    c<0?hint('Javob suhbatning ichida. Gaplarga qarab toping.'):verdict(ok?'is-ok':'is-bad',ok?"To'g'ri":'Suhbatga yana qarang',ok?`<p class="ru-why">${mix(f.why)}</p>`:''),
    (ok?btn(q<find.length-1?'Keyingi savol':'Davom etish'):'')+tr),
    on:{...on,next(){to(d.pos+1)},
      pick(el){const i=+el.dataset.i,right=i===f.a;mark(q,right?(c<0?'1':'3'):'2');d['f'+q]=i;save();draw(true);live(right?"To'g'ri. "+f.why:'Xato, suhbatga yana qarang');if(right)focusNext()}}};
},

/* Har karta 2 ekran: tushuntirish (hammasi birga) va tekshiruv (hamma savol, oxirida o'zi aytadi). pos = ekran raqami.
   d.c[karta.savol] = tanlangan variant, d.s[karta] = o'zi aytgan gap natijasi */
qoida(d){
  const all=ruleScreens(),n=L.rules.length,x=all[d.pos];
  if(!x)return done('Qoidalar tayyor',`<ul class="ru-can">${L.rules.map(r=>`<li>${icon('check')}<span>${mix(r.title)}</span></li>`).join('')}</ul>`);
  const{i,kind}=x,r=L.rules[i],end=d.pos===all.length-1,back=d.ret,pair=all[d.pos-1]?.i===i;
  const on={next(){to(d.pos+1)},prev(){to(d.pos-1)},ret(){delete d.ret;save();go('test')}};
  /* Testdan kelgan bo'lsa asosiy tugma testga qaytaradi, kartani ko'rib chiqish ham mumkin */
  const acts=label=>back?btn('Testga qaytish','ret')+(end?'':second("Davomini ko'rish",'next')):btn(label);
  if(kind==='text'){
    const S=d.let,l=r.letters?.[u.let],ex=r.examples||[];
    const tip=i?'':early()?(/[{[]/.test(r.uzbek?.ru||'')?"Belgilangan harfga e'tibor bering: gap shuning o'qilishi haqida.":"Ovoz chiqarib o'qing."):'Ikki tilni taqqoslang: bir xil belgilangan joylar bir ishni qiladi. Misollarni ovoz chiqarib ayting.';
    const letters=r.letters?.length?`<div class="ru-let-b">${l?`<p class="ru-let-h"><b lang="ru">${esc(l.l)}</b><span>${esc(l.uz)}</span></p>${l.ex?`<p class="ru-let-x"><b lang="ru">${mk(inWord(l))}</b><span>${esc(l.ex.uz)}</span></p>`:''}${l.tip?`<p class="ru-let-t">${mix(l.tip)}</p>`:''}`:`<p class="ru-let-t">${RuSpeech.canSpeak()?"Har harfni bosing: misol so'z o'qiladi. Belgilangan harfning tovushini ilg'ang va qaytaring.":"Har harfni bosing: tovushi va misol so'z shu yerda chiqadi. Ovoz chiqarib qaytaring."}</p>`}</div>
      <div class="ru-lets">${r.letters.map((x,j)=>`<button type="button" class="ru-let${u.let===j?' is-open':''}${S[i+'.'+j]?' is-done':''}" data-act="letter" data-i="${j}" aria-pressed="${u.let===j}"><span class="ru-let-l" lang="ru">${esc(x.l)}</span><span class="ru-let-s">${esc(x.uz)}</span></button>`).join('')}</div>`:'';
    const t=r.table?.rows?.length?r.table:null,table=t?`<div class="table-wrap" tabindex="0" role="region" aria-label="${early()?"Qanday o'qiladi":"Qanday o'zgaradi"}"><table class="table ru-tb">${t.head?`<thead><tr>${t.head.map(v=>`<th scope="col">${mix(v)}</th>`).join('')}</tr></thead>`:''}<tbody>${t.rows.map(row=>`<tr>${row.map(v=>`<td>${mix(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
    const side=letters+table+(ex.length?`<ul class="ru-ex">${ex.map(v=>`<li>${sayBtn(v.ru)}<div>${ru(v.ru)}${uz(v.uz)}</div></li>`).join('')}</ul>`:'');
    return{at:at('',i,n),html:split(`<div class="ru-rule"><div class="ru-rule-a">${h1(mix(r.title))}
      ${r.uzbek?`<div class="ru-vs"><div class="ru-vs-c"><span class="ru-vs-l">O'zbekcha</span><p class="ru-vs-t">${mix(r.uzbek.uz)}</p></div><span class="ru-vs-x" aria-hidden="true">${icon('next')}</span><div class="ru-vs-c is-ru"><span class="ru-vs-l">Ruscha</span><p class="ru-vs-t" lang="ru">${mk(r.uzbek.ru)}</p></div>${r.uzbek.note?`<p class="ru-vs-n">${mix(r.uzbek.note)}</p>`:''}</div>`:''}
      ${tip&&r.uzbek?hint(tip):''}${r.text?`<p class="ru-text">${mix(r.text)}</p>`:''}
      ${r.warn?`<div class="note is-warn">${icon('warn')}<div><p><strong>Tipik xato.</strong> ${mix(r.warn)}</p></div></div>`:''}</div>${side?`<div class="ru-rule-b">${side}</div>`:''}</div>`,
      '',acts(all[d.pos+1]?.i===i?"Savollarga o'tish":end?'Davom etish':'Keyingi qoida')+(d.pos&&!back?text('Orqaga','prev'):'')),
      on:{...on,letter(el){const j=+el.dataset.i,l=r.letters[j];S[i+'.'+j]=1;u.let=j;save();draw(true);if(l.ex)say(l.ex.ru);live(`${l.l}: ${l.uz}. ${l.ex?`${l.ex.ru}, ${l.ex.uz}. `:''}${l.tip||''}`)}}};
  }
  const q=r.say,mine=d.s[i],id=i+'.s',items=[...(r.checks||[]).map((q,k)=>({q,v:d.c[i+'.'+k]??-1,ok:d.c[i+'.'+k]===q.a})),...(q?[{ok:!!(mine?.shown||mine?.res?.ok)}]:[])],now=items.findIndex(x=>!x.ok),asks=!!q&&now===items.length-1;
  /* Bitta savol faol. Izoh o'sha savolning ostida */
  const row=({q:c,v,ok},k)=>{const live=k===now;
    const body=c?`<div class="ru-check-q" tabindex="-1">${mix(c.q,ok&&c.opts[c.a])}</div>${opts(c.opts,{chosen:v,right:c.a,final:ok,off:!live,attrs:`data-k="${k}"`,label:`${k+1}-savol variantlari`})}<div class="ru-check-r">${v<0?'':verdict(ok?'is-ok':'is-bad',ok?"To'g'ri":"Xato, yana urinib ko'ring",ok?`<p class="ru-why">${mix(c.why)}</p>`:'')}</div>`
      :`<div class="ru-check-q" tabindex="-1"><small>Endi o'zingiz ayting</small>${esc(q.uz)}</div>${live?field(id,{label:`Ruscha ayting: ${q.uz}`,ph:RuSpeech.canListen()?'Gapiring yoki yozing':'Ruscha yozing',focus:false}):''}<div class="ru-check-r">${!mine?'':mine.res?.ok?feedback(mine.res,{given:mine.given,right:q.a,why:q.why}):mine.shown?`${ru(q.a,'is-big')}${sayBtn(q.a)}${hint('Gapni ovoz bilan 2 marta ayting, keyin davom eting.')}${q.why?`<p class="ru-why">${mix(q.why)}</p>`:''}`:retryNote(mine,q.why)}</div>`;
    return `<li class="ru-check ${ok?'is-ok':live?'is-now':'is-off'}${c?'':' is-say'}"${live?' aria-current="step"':''}><span class="ru-check-n">${ok?icon('check')+vh('bajarildi'):k+1}</span>${body}</li>`};
  const show=()=>($('.ru-check.is-now')||$('.ru-check:last-child'))?.scrollIntoView?.({block:'nearest',behavior:'instant'});
  /* Javobdan keyin fokus keyingi savolga, hammasi tugasa asosiy tugmaga */
  const move=()=>{const li=$('.ru-check.is-now');show();if(li)(li.querySelector('.ru-in')||li.querySelector('.ru-check-q')).focus({preventScroll:true});else focusNext()};
  return{at:at('',i,n,(i+(1+(now<0?items.length:now)/items.length)/2)/n),html:split(`${h1("Tekshirib ko'ring")}${hint(mix(r.title))}<ol class="ru-checks">${items.map(row).join('')}</ol>`,'',
    (now<0?acts(end?'Davom etish':'Keyingi qoida'):(asks?btn('Tekshirish','check','btn')+text("Ko'rsatish",'show'):'')+(back?second('Testga qaytish','ret'):''))+(pair?text('Qoidaga qarash','prev'):'')),
    ready(){if(now>0&&u.card!==i)show();u.card=i},
    on:{...on,pick(el){const k=+el.dataset.k,w=+el.dataset.i,c=items[k].q,id=i+'.'+k,good=w===c.a;
        mark(id,good?(d.c[id]==null?'1':'3'):'2');d.c[id]=w;save();draw(true);live(good?"To'g'ri. "+c.why:"Xato, yana urinib ko'ring");good?move():show()},
      show(){mark(id,'2');d.s[i]={shown:1};save();draw(true);say(q.a);live(q.a);move()},
      check(){const v=typed();if(!need(v))return;
        let res=RuCheck.check(v,q);
        /* Ovoz bilan aytilgan bo'lsa tanish xatosi kechiriladi, tushib qolgan so'z kechirilmaydi */
        if(!res.ok&&u.spoken===v){const h=RuCheck.heard(v,q);if(h.ok&&!h.missed.length)res={ok:true}}
        mark(id,res.ok?(mine?'3':'1'):'2');d.s[i]={res,given:v};save();draw(true);
        if(res.ok){say(q.a);live("To'g'ri. "+q.a);move()}else{live(`Hali to'g'ri emas. ${reason(res,q.why)}`);show()}}}};
},

/* To'plam: ro'yxat, keyin shu so'zlarning hammasidan mashq. pos = to'plam*100 + joy (0: ro'yxat, 1 dan: mashq savoli). Javob faqat mashqdan yoziladi */
sozlar(d){
  const W=listOf('words'),sets=wordSets(),m=sets.length,si=Math.floor(d.pos/100),set=sets[si];
  if(!set){const left=W.filter((_,i)=>valOf('sozlar.'+i)==='2').length;
    return done("So'zlar tayyor",hint(left?`${left} ta so'z hali mustahkam emas. Ular ertaga takrorlashda chiqadi.`:'Hammasini esladingiz.'))}
  const ids=set.ids,n=ids.length,p=d.pos%100,hard=d.hard;
  if(!p)return{at:at(m>1?"To'plam":'',si,m),html:split(`${h1(set.name?mix(set.name):`${si+1}-to'plam`)}${hint("Har so'zni va misolini ovoz chiqarib ayting. «Qiyin» deb belgilaganingiz mashqda yozish savoliga birinchi tushadi.")}
      <ul class="ru-words">${ids.map(i=>{const w=W[i],on=hard.includes(i);return `<li class="ru-w${on?' is-hard':''}"><div class="ru-w-h"><b class="ru-w-t" lang="ru">${st(w.ru)}</b>${sayBtn(w.ru)}${rod(w.g)?`<span class="badge ru-g is-${w.g}">${rod(w.g)}</span>`:''}</div>
        <p class="ru-w-uz">${esc(w.uz)}</p>${w.form&&w.form!=='-'&&RuCheck.norm(bare(w.form))!==RuCheck.norm(w.ru)?`<p class="ru-w-f" lang="ru">${mk(w.form)}</p>`:''}${w.ex?`<div class="ru-w-x">${ru(w.ex.ru)}${uz(w.ex.uz)}${sayBtn(w.ex.ru)}</div>`:''}
        <button type="button" class="ru-w-k" data-act="hard" data-i="${i}" aria-pressed="${on}">Qiyin${vh(`: <span lang="ru">${st(w.ru)}</span>`)}</button></li>`}).join('')}</ul>`,'',btn(`Mashq: ${n} savol`)),
    on:{hard(el){const i=+el.dataset.i;d.hard=hard.includes(i)?hard.filter(x=>x!==i):[...hard,i];save();draw(true)},next(){d.quiz=quizOf(ids,hard);d.cur=null;to(d.pos+1)}}};
  const[i,write]=d.quiz[p-1],w=W[i],cur=d.cur,end=p>=n;
  const answer=(res,given,x)=>{mark(i,res.ok?'1':'2');d.cur={given,res,...x};save();draw();tell(res,write?w.ru:w.uz);say(w.ru);focusNext()};
  const on={next(){d.cur=null;if(end)Object.assign(d,{set:si+1,hard:[],quiz:null});to(end?(si+1)*100:d.pos+1)},skip(){answer({ok:false},'')}},go2=btn(end&&sets[si+1]?`Keyingi to'plam${sets[si+1].name?': '+mix(sets[si+1].name):''}`:'Davom etish');
  const where=at("So'z mashqi",p-1,n,(si+(p+!!cur)/(n+1))/m);
  if(write)return{at:where,html:split(`${h1('Ruscha yozing',!!cur)}<p class="ru-q">${esc(w.uz)}</p>${cur?'':field('y'+i,{label:`Ruscha so'z: ${w.uz}`,rows:1,max:60})}`,
      cur?feedback(cur.res,{given:cur.given,right:w.ru,mean:w.uz}):hint("O'zbekchasiga qarab ruscha yozing."),cur?go2:btn('Tekshirish','check')+text('Bilmayman','skip')),
    on:{...on,check(){const v=typed();if(need(v))answer(RuCheck.check(v,{a:w.ru}),v)}}};
  /* Boshqa variantlar avval shu to'plamdan */
  const O=[...new Set([...spread(n,ids.indexOf(i)+1).map(k=>ids[k]),...spread(W.length,i+1)])].filter((x,k,a)=>x!==i&&W[x].uz!==w.uz&&a.findIndex(y=>W[y].uz===W[x].uz)===k).slice(0,3);O.splice(i%4,0,i);
  return{at:where,html:split(`${h1("Ma'nosini tanlang",false)}<div class="ru-card is-ask"><p class="ru-card-w${big(w.ru)}" lang="ru" tabindex="-1" data-focus>${st(w.ru)}</p>${sayBtn(w.ru)}</div><div class="ru-q"></div>${opts(O.map(x=>W[x].uz),{chosen:cur?cur.i??-1:-1,right:O.indexOf(i),final:!!cur})}`,
      cur?verdict(cur.res.ok?'is-ok':'is-bad',cur.res.ok?"To'g'ri":'Xato',`<p class="ru-why"><b lang="ru">${st(w.ru)}</b>: ${esc(w.uz)}</p>${w.ex?ru(w.ex.ru):''}`):hint("To'g'ri ma'noni tanlang."),cur?go2:text('Bilmayman','skip')),
    on:{...on,pick(el){const k=+el.dataset.i;answer({ok:O[k]===i},W[O[k]].ru,{i:k})}}};
},

mashq(d){
  const all=listOf('drills').flatMap((g,gi)=>g.items.map((it,i)=>({g,it,key:`${gi}.${i}`}))),miss=d.miss=d.miss||[],n=all.length,seq=[...all.keys(),...miss],N=seq.length;
  if(d.pos>=N){const fixed=miss.filter(i=>valOf('mashq.'+all[i].key)==='3').length;
    return done('Mashq tugadi',hint(`Birinchi urinishda to'g'ri: ${n-miss.length} / ${n}.${miss.length?` Oxirida tuzatildi: ${fixed} / ${miss.length}.`:''}`))}
  const{g,it,key}=all[seq[d.pos]],again=d.pos>=n,cur=d.cur,type=g.type,listen=type==='listen'&&RuSpeech.canSpeak()&&!mute;
  const right=type==='ending'?it.full:type==='choice'?(inRu(it)?fill(it.q,it.opts[it.a]):it.opts[it.a]):it.a;
  const answer=(res,given,x)=>{
    mark(key,res.ok?(again?'3':'1'):'2');
    if(!again&&!res.ok)miss.push(seq[d.pos]);
    d.cur={res,given,...x};save();draw();tell(res,right);focusNext();if(voiced(right))say(right);
  };
  const on={next(){d.cur=d.pick=null;delete d.v[key];to(d.pos+1)},skip(){answer({ok:false},'')},hear(el){say(it.a,{slow:!!el.dataset.slow})},mute(){mute=true;draw()},
    check(){const v=typed();if(need(v))answer(RuCheck.check(v,it),v)}};
  let body,acts=btn('Tekshirish','check')+text('Bilmayman','skip'),task=g.desc;
  if(type==='choice'){
    body=`<p class="ru-q is-big" tabindex="-1" ${cur?'':'data-focus'}>${mix(it.q,cur&&it.opts[it.a])}</p>${uz(it.uz)}${opts(it.opts,{chosen:cur?cur.i??-1:-1,right:it.a,final:!!cur})}`;
    acts=text('Bilmayman','skip');
    on.pick=el=>{const i=+el.dataset.i,ok=i===it.a,mine=inRu(it)?fill(it.q,it.opts[i]):it.opts[i];answer(ok?{ok}:{...(inRu(it)?RuCheck.check(mine,{a:right}):{}),ok:false,near:false},mine,{i})};
  }else if(type==='ending'){
    const[a,b='']=it.q.split(/_{2,}/),stem=RuCheck.norm(a.match(/[^\s]*$/)[0]);
    const slot=cur?`<span class="ru-gap ${cur.res.ok||!cur.end?'is-ok':'is-bad'}">${esc(cur.end||RuCheck.plain(it.a))}</span>`:`<input class="input-gap ru-in" size="4" maxlength="24" data-focus ${inAttrs(key,(early()?'Harf: ':"Qo'shimcha: ")+RuCheck.plain(it.q.replace(/_{2,}/,'…')))} value="${esc(d.v[key]||'')}">`;
    body=`<div class="ru-field"><p class="ru-q is-big" lang="ru">${st(a)}${slot}${st(b)}</p>${uz(it.uz)}${cur?'':tools(false)}</div>`;
    on.check=()=>{const v=typed();if(!need(v))return;
      /* Butun so'z yozilsa ham qabul (RuCheck). Izohda to'liq gap solishtiriladi */
      const w=RuCheck.norm(v),end=stem&&w.startsWith(stem)?w.slice(stem.length):v.replace(/^-/,''),full=a+end+b,res=RuCheck.check(v,it);
      answer({...res,near:false,diff:RuCheck.check(full,{a:it.full}).diff},full,{end})};
  }else if(type==='order'){
    const bank=RuCheck.order(it.a,it.extra||[],it.alt),pick=d.pick=d.pick||[],word=(i,act)=>`<button type="button" class="ru-word" lang="ru" data-act="${act}" data-i="${i}"${act==='put'&&pick.includes(i)?' disabled':''}>${st(bank[i])}</button>`;
    body=`<p class="ru-q" tabindex="-1" ${cur?'':'data-focus'}>${esc(it.uz)}</p>${cur?'':`<div class="ru-ord" role="group" aria-label="Siz tuzgan gap. So'zni bossangiz qaytadi">${pick.map(i=>word(i,'take')).join('')}</div><div class="ru-bank" role="group" aria-label="So'zlar">${bank.map((_,i)=>word(i,'put')).join('')}</div>`}`;
    const move=(i,act)=>{act==='put'?pick.push(i):pick.splice(pick.indexOf(i),1);save();draw(true);
      (act==='put'?$(`.ru-bank [data-i="${i}"]~:not(:disabled)`)||$('.ru-bank :not(:disabled)')||$('.ru-next'):$(`.ru-bank [data-i="${i}"]`))?.focus({preventScroll:true});
      live(pick.map(x=>bank[x]).join(' ')||"Gap bo'sh")};
    Object.assign(on,{put(el){move(+el.dataset.i,'put')},take(el){move(+el.dataset.i,'take')},
      check(){if(!pick.length){live("Avval so'zlarni bosing");$('.ru-bank button')?.focus();return}const v=pick.map(i=>bank[i]).join(' ');answer(RuCheck.check(v,it),v)}});
  }else{
    const hear=(l,slow)=>`<button type="button" class="btn-2" data-act="hear" data-text="${esc(it.a)}" ${slow?'data-slow="1"':cur?'':'data-focus'}>${slow?'':icon('sound')}${l}</button>`;
    if(type==='listen'&&!listen)task="Ovoz yo'q: gapni ruscha tarjima qiling.";
    body=(type==='change'?`<p class="ru-q is-big">${mix(it.q)}</p>${uz(it.uz)}`:listen?`<div class="ru-hear">${hear('Tinglash')}${hear('Sekin',1)}</div>${cur?uz(it.uz):''}`:`<p class="ru-q">${esc(it.uz)}</p>`)
      +(cur?'':field(key,{focus:!listen,canMic:!listen})+(listen?text('Tinglay olmayman, tarjima qilaman','mute'):''));
  }
  return{at:at(again?'Xatolar ustida ishlash':'',d.pos,N,(d.pos+!!cur)/N),html:split(`${h1(mix(again?'Yana bir marta':g.title),!!cur)}${body}`,
    cur?feedback(cur.res,{given:cur.given,right,why:it.why,again:!cur.res.ok&&!again}):hint(mix(task)),cur?btn('Davom etish'):acts),on,
    ready(){if(listen&&!cur&&u.played!==d.pos){u.played=d.pos;say(it.a)}}};
},

/* Oldingi gap maydonda tayyor turadi, o'quvchi yangi qismni qo'shadi. To'g'ri bo'lmaguncha yoki javob ochilmaguncha keyingi qadam yo'q */
zanjir(d){
  const C=listOf('chain'),flat=C.flatMap((c,ci)=>c.steps.map((s,si)=>({s,ci,si}))),n=flat.length,x=flat[d.pos];
  if(!x)return done('Uzun gap tuza oldingiz',`<ol class="ru-chain">${C.map(c=>c.steps[c.steps.length-1]).map(s=>`<li class="is-done">${ru(s.ru)}${uz(s.uz)}${sayBtn(s.ru)}</li>`).join('')}</ol>`+hint('Har gapni bir nafasda, qaramay ayting.'));
  const{s,ci,si}=x,steps=C[ci].steps,base=si?plain(steps[si-1].ru).replace(/[.!?]\s*$/,'')+' ':'',id=`${ci}.${si}`,cur=d.cur,ok=!!cur?.res?.ok,open=ok||!!cur?.shown;
  return{at:at(`${ci+1}-zanjir`,si,steps.length,(d.pos+open)/n),html:split(`${h1(si?'Gapni uzaytiring':'Gapni boshlang',open)}
    <ol class="ru-chain">${steps.slice(0,si).map(p=>`<li class="is-done">${ru(p.ru)}${uz(p.uz)}</li>`).join('')}<li class="${open?'is-done':'is-now'}">${open?ru(s.ru)+uz(s.uz)+sayBtn(s.ru):`<p class="ru-add">${mix(s.add)}</p>${field(id,{start:base,label:`${s.uz} ${RuCheck.plain(s.add||'')}`})}`}</li></ol>`,
    `${open?'':`<h2>${esc(s.uz)}</h2>`}${!cur?hint(si?"Oldingi gap tayyor turibdi. Yangi qismni o'zingiz qo'shing.":'Shu gapni ruscha tuzing.'):ok?feedback(cur.res,{given:cur.given,right:bare(s.ru)}):open?hint('Gapni ovoz bilan 2 marta ayting, keyin davom eting.'):retryNote(cur)}`,
    open?btn(si<steps.length-1?'Yana uzaytirish':ci<C.length-1?'Keyingi zanjir':'Yakunlash'):btn('Tekshirish','check')+text("Javobni ko'rsatish",'show')),
    on:{next(){d.cur=null;d.tries=0;delete d.v[id];to(d.pos+1)},
      show(){mark(id,'2');d.cur={shown:1};save();draw();say(s.ru);live(s.ru);focusNext()},
      check(){const v=typed();if(!need(v))return;
        if(si&&RuCheck.norm(v)===RuCheck.norm(base)){warn("Gapga yangi qism qo'shing.",true);return}
        const it={a:bare(s.ru),alt:s.alt||[]};let res=RuCheck.check(v,it);
        if(!res.ok&&si){const r=RuCheck.check(base+v,it);if(r.ok)res=r} // faqat yangi qism yozilgan
        mark(id,res.ok?(d.tries?'3':'1'):'2');d.tries=(d.tries||0)+1;d.cur={res,given:v};save();
        draw(!res.ok);
        if(res.ok){say(s.ru);live("To'g'ri. "+s.ru);focusNext()}else live(`${res.near?"Deyarli to'g'ri":"Hali to'g'ri emas"}. ${reason(res)}`)}}};
},

/* Erkin javob: xato deyilmaydi. O'quvchi namuna bilan o'zi solishtiradi */
ozim(d){
  const O=listOf('own'),n=O.length,i=d.pos,x=O[i],q='o'+i,mine=d.v[q]||'';
  if(!x)return done("O'zingiz haqingizda aytdingiz",`<ul class="ru-ex">${O.map((o,k)=>d.v['o'+k]?`<li>${sayBtn(d.v['o'+k])}<div><p class="ru-t" lang="ru">${esc(d.v['o'+k])}</p><p class="ru-uz" lang="ru">${st(o.ask)}</p></div></li>`:'').join('')}</ul>`+hint('Shu gaplarni ketma-ket, qaramay ayting. Bu sizning tayyor hikoyangiz.'));
  const model=frame(x.frame,(x.hints||[])[0]||'…'),show=!!d.show,lost=(x.must||[]).find(m=>!hasRoot(mine,m));
  return{at:at("O'zim haqimda",i,n,(i+show)/n),html:split(`${h1(`<span lang="ru">${st(x.ask)}</span>`,show)}${uz(x.uz)}${RuSpeech.canSpeak()?`<div class="ru-hear"><button type="button" class="btn-2" data-act="hear" data-text="${esc(x.ask)}">${icon('sound')}Savolni tinglash</button></div>`:''}
    ${show?`<div class="ru-cmp"><div><span class="ru-diff-l">Sizniki</span><p lang="ru">${esc(mine)}</p></div><div><span class="ru-diff-l">Namuna</span><p lang="ru">${mk(model)}</p>${sayBtn(model)}</div></div>`
      :`<p class="ru-frame" lang="ru">${st(x.frame)}</p>${(x.hints||[]).length?`<div class="ru-hints" role="group" aria-label="Yordamchi so'zlar">${x.hints.map(h=>`<button type="button" class="chip" lang="ru" data-act="hint" data-c="${esc(RuCheck.plain(h))}">${st(h)}</button>`).join('')}</div>`:''}${field(q,{label:'Javobingiz: '+RuCheck.plain(x.ask),ph:"O'zingiz haqingizda yozing"})}`}`,
    show?`<h2>O'xshashmi?</h2>${hint("Javobingiz mazmuni boshqa bo'lishi mumkin. Gap tuzilishi va so'z oxirini solishtiring.")}${lost?`<p class="ru-why">Maslahat: to'liq gapda «<span lang="ru">${esc(lost)}${lost.length<3?'':'…'}</span>» ham bo'ladi. Qisqa javob ham to'g'ri.</p>`:''}`:hint("To'g'ri javob bitta emas: o'zingiz haqingizda rostini yozing."),
    show?btn("O'xshash, davom etish",'same')+second('Farqi bor, tuzataman','fix'):btn('Solishtirish','check')+text("O'tkazib yuborish",'skip')),
    on:{hear(el){say(el.dataset.text)},hint(el){setTyped(frame(RuCheck.plain(x.frame),el.dataset.c));$('.ru-in').focus()},
      check(){const v=typed();if(!need(v))return;
        if(RuCheck.norm(v)===RuCheck.norm(x.ask)){warn("Bu savolning o'zi, javob yozing.",true);return}
        d.v[q]=v;d.show=true;save();draw();live('Namuna: '+model)},
      same(){mark(i,'1');d.show=false;to(i+1)},fix(){d.show=false;save();draw()},skip(){delete d.v[q];to(i+1)}}};
},

suhbat(d){
  const all=talks().flatMap((T,t)=>T.turns.map((x,k)=>({T,t,x,k}))),many=talks().length,n=all.length,i=d.pos,here=all[i]||all[n-1],{T,k:first}=here,x=all[i]?.x,start=(all[i]?i:n)-(all[i]?first:T.turns.length),said=d.said=d.said||[],good=d.good=d.good||[];
  const bot=(t,now='')=>`<li class="ru-ln is-a ${now}"><div class="ru-who">${mix(T.bot)}</div><div class="ru-bub">${ru(t.bot)}${d.uz?uz(t.botUz):''}</div>${sayBtn(t.bot)}</li>`;
  const me=t=>`<li class="ru-ln is-b"><div class="ru-who">Siz</div><div class="ru-bub"><p class="ru-t" lang="ru">${esc(t)}</p></div>${sayBtn(t)}</li>`;
  const past=all.slice(start,i).map((y,k)=>bot(y.x)+(said[start+k]?me(said[start+k]):'')).join(''),uzOn=()=>{d.uz=!d.uz;save();draw(true)};
  const tr=text(d.uz?'Tarjimani yopish':'Savol tarjimasi','uz');
  if(!x)return done('Suhbat tugadi',`<div class="ru-q"></div><ol class="ru-dlg">${past}</ol>`,tr,{uz:uzOn});
  const help=d.help||0,cur=d.cur,ok=!!cur?.ok,K=(x.keys||[]).length?x.keys:RuCheck.order(x.a).slice(0,3);
  const levels=[['Vazifa',mix(x.task)],["So'zlar",`<span lang="ru">${K.map(st).join(', ')}</span>`],['Javob',`<span lang="ru">${mk(x.a)}</span> ${sayBtn(x.a)}`]];
  /* Tushunarli, lekin to'liq emas: qabul qilinadi, eshitilmagan so'z yumshoq aytiladi */
  /* Avval xatoning sababi. Tushib qolgan so'z faqat ekrandagi to'g'ri gapda bo'lsa aytiladi (heard boshqa variantga ham qaraydi) */
  const soft=()=>{const has=RuCheck.norm(x.a).split(' '),m=(cur.missed||[]).filter(w=>has.includes(RuCheck.norm(w)));return{ok:false,near:true,diff:cur.res.diff,tip:cur.res.tip||(m.length?`${m.map(w=>`«${w}»`).join(', ')} tushib qolgan.`:'')}};
  const more=()=>{d.cur=null;d.help=0;if(i===n-1)RuState.talk?.(L.id,pct(good.filter(Boolean).length,n));to(i+1)};
  return{at:at(many>1?`${here.t+1}-suhbat, gap`:'Suhbat',first,T.turns.length,(i+ok)/n),html:split(`${h1('Ruscha javob bering',ok)}${first?'<div class="ru-q"></div>':`<p class="ru-scene">${mix(T.scene)} ${mix(T.you)}</p>`}
    <ol class="ru-dlg">${past}${bot(x,ok?'':'is-now')}${ok?me(cur.given):''}</ol>
    ${ok?'':field('t'+i,{label:'Javobingiz. '+RuCheck.plain(x.task),ph:RuSpeech.canListen()?'Gapiring yoki yozing':'Ruscha yozing'})}`,
    ok?feedback(cur.full?{ok:true}:soft(),{given:cur.given,right:cur.full?cur.given:x.a,head:cur.full?'':"Tushunarli. To'liq gap:"})
      :`<div class="ru-help">${levels.slice(0,help+1).map(([a,b])=>`<p class="ru-help-i is-on"><b>${a}</b> ${b}</p>`).join('')}</div>${cur?verdict('is-bad','Hali tushunarli emas',`<p class="ru-tip">${mix(cur.res.tip||"Vazifani qayta o'qing yoki yordamni oching.")}</p>`):''}${!i&&!RuSpeech.canListen()&&RuSpeech.micHelp?.()?`<p class="ru-why">${esc(RuSpeech.micHelp())}</p>`:''}`,
    (ok?btn(all[i+1]&&all[i+1].t!==here.t?'Keyingi suhbat':'Davom etish'):btn('Javob berish','check')+(help<2?second(help?"Javobni ko'rsatish":"So'zlar bilan yordam",'help'):second('Ovoz bilan aytdim','told')))+tr),
    on:{uz:uzOn,next:more,help(){d.help=help+1;save();draw(true);live(help?x.a:"So'zlar: "+K.join(', '))},
      told(){said[i]=RuCheck.plain(x.a);more()},
      check(){const v=typed();if(!need(v))return;
        const res=RuCheck.check(v,x),h=res.ok?null:RuCheck.heard(v,x),fine=res.ok||h.ok;
        d.cur={ok:fine,full:res.ok,res,given:v,missed:h?h.missed:[]};
        if(fine){said[i]=v;good[i]=help<2;if(help<2)mark(i,'1')}
        save();draw(!fine);live(!fine?'Hali tushunarli emas. '+(res.tip||'Yordamni oching.'):res.ok?"To'g'ri":"Tushunarli. To'liq gap: "+x.a);if(fine)focusNext()}},
    ready(){if(!cur&&u.asked!==i){u.asked=i;say(x.bot)}}};
},

nutq(d){
  const S=L.speech,R=S.rounds||[60,45,30],r=d.pos,sec=R[r],tick=d.tick=d.tick||[],q='n'+r,recs=u.recs=u.recs||[];
  const rounds=`<ol class="ru-rounds" aria-label="Raundlar">${R.map((s,i)=>`<li class="${i<r?'is-done':i===r?'is-now':''}"${i===r?' aria-current="step"':''}><b>${i+1}</b><span>${s} soniya</span></li>`).join('')}</ol>`;
  const model=open=>`<details class="ru-model"${open?' open':''}><summary>${open?'Namuna':"Namunani ko'rish"}${icon('down')}</summary>${ru(S.model)}${uz(S.modelUz)}${sayBtn(S.model)}</details>`;
  const plays=()=>recs.map((h,i)=>h&&h.url?`<p class="ru-uz">${i+1}-raund</p><audio class="ru-audio" controls src="${esc(h.url)}" aria-label="${i+1}-raund yozuvi"></audio>`:'').join('');
  if(sec==null)return done('3 marta gapirdingiz',rounds+hint('Vaqt qisqardi, gap esa ravonlashdi. Ertaga shu hikoyani yana bir marta ayting.')+plays()+model(false));
  const where=at('3 marta gapirish',r,R.length,(r+(d.over?.5:0))/R.length);
  if(d.over)return{at:where,html:split(`${rounds}${h1(r?`${r+1}-raund tugadi`:'Endi tekshiring')}${plays()}
    ${d.write&&d.v[q]?`<div class="ru-cmp"><div><span class="ru-diff-l">Sizniki</span><p lang="ru">${esc(d.v[q])}</p></div></div>`:''}
    <div class="ru-watch" role="group" aria-label="Tekshirish ro'yxati">${(S.watch||[]).map((w,i)=>`<label class="ru-tick"><input type="checkbox" data-act="tick" data-i="${i}"${tick[i]?' checked':''}><span>${mix(w)}</span></label>`).join('')}</div>${model(true)}`,
    hint(recs[r]?.url?"Yozuvni eshiting va ro'yxat bo'yicha tekshiring. Yozuv faqat shu qurilmada turadi.":"Nima deganingizni eslang va ro'yxat bo'yicha tekshiring."),
    btn(r<R.length-1?`${r+2}-raund: ${R[r+1]} soniya`:'Yakunlash')+text('Shu raundni qaytarish','again')),
    on:{tick(el){tick[+el.dataset.i]=el.checked;save()},again(){recs[r]?.free?.();recs[r]=null;d.over=false;save();draw()},next(){d.over=false;d.tick=[];to(r+1)}}};
  let timer=0,rec=null,end=0,alive=true;
  const finish=async()=>{
    if(!end)return;
    clearInterval(timer);end=0;
    if(rec)await rec.stop();
    if(!alive)return;
    recs[r]=rec;d.over=true;save();draw();live('Raund tugadi. Endi tekshiring.');
  };
  return{at:where,html:split(`${rounds}${h1(r?`Yana bir marta, ${sec} soniyada`:"O'zingiz haqingizda gapiring")}${hint(mix(S.task))}
    <div class="ru-clock" role="timer" aria-label="Qolgan vaqt"><span class="num">${clock(sec)}</span></div>
    ${d.write?field(q,{label:'Hikoyangiz',ph:'Shu vaqt ichida yozing',rows:5,max:900,focus:false,canMic:false}):''}`,
    `<h2>Reja</h2><ul class="ru-plan">${(S.plan||[]).map(p=>`<li><span>${mix(p)}</span></li>`).join('')}</ul>${r?model(false):''}<p class="ru-why" id="ruRec"></p>`,
    btn(`Boshlash: ${sec} soniya`,'start')+text(d.write?'Gapiraman':'Gapira olmayman, yozaman','write')),
    busy:()=>!!end||!!rec,
    on:{write(){d.write=!d.write;save();draw()},stop:finish,
      async start(b){
        if(end)return;
        hush();b.disabled=true;
        const note=$('#ruRec');
        if(!d.write){
          note.textContent='Mikrofonga ruxsat bering.';
          const h=await RuSpeech.record({maxMs:sec*1000+1000}).catch(()=>null);
          if(!alive){h?.stop?.();return}
          if(h&&!h.error)rec=h;
          note.textContent=rec?'Yozilmoqda. Yozuv serverga yuborilmaydi.':'Mikrofon yopiq, ovozingiz yozib olinmaydi. Ovoz chiqarib gapiravering, vaqt ketyapti.';
        }
        b.disabled=false;b.dataset.act='stop';b.textContent='Tugatdim';$('[data-act=write]')?.remove();
        const c=$('.ru-clock'),num=c.querySelector('.num');let low=false;
        c.classList.add('is-on');$('.ru-main .ru-sub').hidden=true;end=Date.now()+sec*1000;live('Vaqt ketdi');
        if(d.write)$('.ru-in').focus();else b.focus({preventScroll:true});
        timer=setInterval(()=>{const left=Math.max(0,Math.ceil((end-Date.now())/1000));num.textContent=clock(left);c.style.setProperty('--v',pct(left,sec)+'%');
          if(left<=10&&!low){low=true;c.classList.add('is-low');live('10 soniya qoldi')}if(!left)finish()},250);
      }},
    leave(){alive=false;clearInterval(timer);if(end&&rec)rec.stop();end=0}};
},

test(d){
  const Q=listOf('quiz'),n=Q.length,A=d.a=d.a||{},turn=turnOf(n,d.n||0),i=turn[d.pos],q=Q[i],c=A[i]??-1;
  if(!q){finishTest();return{at:{name:'',num:'',part:1},html:split(h1('Test topshirilgan')+hint(`Ball: ${d.score}%.`),'',btn("Natijani ko'rish")+text('Testni qayta topshirish','retry')),on:{next(){next()},retry}}}
  const ok=c===q.a;
  return{at:at('',d.pos,n,Object.keys(A).length/n),html:split(`${h1(mix(q.q,c>=0&&q.opts[q.a]))}<div class="ru-q"></div>${opts(q.opts,{chosen:c,right:q.a})}`,
    c<0?hint(`O'tish uchun ${PASS}% kerak.`):verdict(ok?'is-ok':'is-bad',ok?"To'g'ri":'Xato',`${ok?'':mineRow("To'g'ri",mix(q.opts[q.a]))}<p class="ru-why">${mix(q.why)}</p>`),
    (c<0?'':btn(d.pos<n-1?'Keyingi savol':"Natijani ko'rish"))+(c<0||ok||!L.rules[ruleAt(q)]?'':text(`${ruleAt(q)+1}-qoidani ochish`,'rule'))),
    on:{pick(el){const v=+el.dataset.i;A[i]=v;mark(i,v===q.a?'1':'2');save();draw(true);live(v===q.a?"To'g'ri. "+q.why:`Xato. To'g'ri javob: ${q.opts[q.a]}. ${q.why}`);focusNext()},
      rule(){openRule(ruleAt(q))},
      next(){if(d.pos<n-1){to(d.pos+1);return}d.pos=n;save();finishTest();next()}}};
},

natija(){
  const t=load('test'),Q=listOf('quiz'),rec=RuState.lesson(L.id);
  if(t.score==null&&!rec.done)return{at:{name:'',num:'',part:0},html:split(h1('Natija testdan keyin chiqadi')+hint(`Avval ${Q.length} savollik testni topshiring.`),'',btn("Testga o'tish",'test')),on:{test(){go('test')}}};
  const nx=opt.next?.(),score=t.score??rec.score,ok=score>=PASS,bad=Q.filter((q,i)=>t.a&&t.a[i]!=null&&t.a[i]!==q.a),weak=Object.values(rec.ans||{}).filter(v=>v==='2').length;
  const up=nx?.level; // keyingi dars boshqa darajada: bu daraja tugadi
  return{at:{name:'Natija',num:'',part:1},html:split(`<div class="ru-res ${ok?'is-ok':'is-bad'}"><p class="ru-score"><b class="num">${score}</b><span>%</span></p>${h1(ok?(up||opt.last?`${esc(L.level)} darajasining oxirgi darsi tugadi`:'Dars tugadi'):`O'tish uchun ${PASS}% kerak`)}</div>
    ${ok?`<div class="ru-q"></div><h2>Endi ayta olasiz</h2><ul class="ru-can">${listOf('goals').map(g=>`<li>${icon('check')}<span>${mix(g)}</span></li>`).join('')}</ul>`:''}
    ${bad.length?`<div class="ru-q"></div><h2>Testdagi xatolar</h2><ol class="ru-miss">${bad.map(q=>`<li><p class="ru-q">${mix(q.q,q.opts[q.a])}</p><p class="ru-t">${mix(q.opts[q.a])}</p><p class="ru-why">${mix(q.why)}</p>${L.rules[ruleAt(q)]?text(`${ruleAt(q)+1}-qoidani ochish`,'rule',`data-i="${ruleAt(q)}"`):''}</li>`).join('')}</ol>`:''}`,
    `<h2>Keyingi qadam</h2>${hint(ok?(weak?`${weak} ta savol ertaga takrorlashda chiqadi. Keyin hikoyangizni yana bir marta ayting.`:'Ertaga hikoyangizni qaramay yana bir marta ayting.'):"Xato ketgan qoidalarni o'qing, keyin testni qayta topshiring.")}`,
    ok?(nx?btn(`<span>${up?`Endi ${esc(up)}`:'Keyingi dars'}: <span lang="ru">${st(nx.title)}</span></span>`,'nextlesson')+second('Bosh sahifaga','exit'):btn('Bosh sahifaga','exit'))+text('Testni qayta topshirish','retry'):btn('Testni qayta topshirish','retry')),
    on:{retry,nextlesson(){shellActs.exit('next')},rule(el){openRule(+el.dataset.i)}}};
}
};
/* Testdan qoidaga: kartadagi asosiy tugma testga qaytaradi */
function openRule(i){store('qoida',{...load('qoida'),pos:Math.max(0,ruleScreens().findIndex(x=>x.i===i)),ret:1});go('qoida')}

/* ── Qobiq ── */
/* Bitta ko'rsatkich: 5 bo'lak, hozirgisi ichidagi ulushcha to'ladi */
function header(){
  const s=seenList(),all=RuState.lesson(L.id).done,ok=x=>all||s.includes(x),U=units(),p=unitAt(step),a=scr.at,full=g=>g.list.every(ok),cls=(g,k)=>k===p?'is-now':full(g)?'is-done':'';
  const share=(g,k)=>pct(k===p?g.list.indexOf(step)+a.part:g.list.filter(ok).length,g.list.length);
  return `<div class="ru-bar"><button type="button" class="icon-btn" data-act="exit" aria-label="Darslar ro'yxatiga qaytish">${icon('prev')}</button>
    <p class="ru-name"><span>${label()}</span> <span lang="ru">${st(L.title)}</span></p>
    <button type="button" class="icon-btn" data-act="track" aria-expanded="false" aria-controls="ruTrack" aria-label="Dars bo'limlari">${icon('menu')}</button></div>
    <button type="button" class="ru-line" data-act="track" data-k="line" aria-expanded="false" aria-controls="ruTrack" aria-label="${esc([U[p].name,a.name,a.num].filter(Boolean).join(', '))}. ${p+1}-bo'lim, jami ${U.length}. Hamma bo'limni ko'rish">
      <span class="ru-line-b">${U.map((g,k)=>`<i style="--v:${share(g,k)}%" class="${cls(g,k)}"></i>`).join('')}</span><span class="ru-line-t"><b>${U[p].name}</b><span>${mix(a.name)} <span class="num">${a.num}</span></span></span></button>
    <nav class="ru-track" id="ruTrack" aria-label="Dars bo'limlari" hidden><ol>${U.map((g,k)=>`<li class="${cls(g,k)}"><button type="button" data-act="step" data-step="${k===p?step:g.list.find(x=>!ok(x))||g.list[0]}"${k===p?' aria-current="step"':''}><span class="ru-track-n num">${full(g)?icon('check'):k+1}</span><span>${g.name}${full(g)?vh(', tugagan'):''}</span></button></li>`).join('')}</ol></nav>`;
}
function toggleTrack(open=$('#ruTrack').hidden){
  $('#ruTrack').hidden=!open;
  $$('[data-act=track]').forEach(b=>b.setAttribute('aria-expanded',open));
  (open?$('#ruTrack [aria-current]'):$('.ru-line'))?.focus();
}
/* keep: joyida yangilanadi, fokus va surilish saqlanadi. Yozilgan matn qoralamadan qaytadi */
const SAME=['act','q','i','k','c','text','slow','step'];
const capsNow=()=>RuSpeech.canSpeak()+'|'+RuSpeech.canListen();
function draw(keep){
  const a=document.activeElement,mine=keep&&root.contains(a)?a:null,sel=mine&&mine.matches('.ru-in')&&[a.selectionStart,a.selectionEnd];
  scr?.leave?.();
  if(mic||!keep)hush();
  caps=capsNow();
  scr=SCREENS[step](d);
  root.firstChild.dataset.step=step;
  $('.ru-head').innerHTML=header();
  const stage=$('.ru-stage');
  stage.className='ru-stage is-'+step;stage.innerHTML=scr.html;
  if(!keep){clearTimeout(liveT);$('#ruLive').textContent='';window.scrollTo({top:0,behavior:'instant'})}
  if(!keep||mine){
    const same=mine&&$$(a.tagName).find(x=>!x.disabled&&SAME.every(k=>x.dataset[k]===a.dataset[k])),f=same||$('[data-focus]')||$('.ru-h');
    f?.focus({preventScroll:true});
    if(f?.matches('.ru-in'))f.setSelectionRange(...(same&&sel||[f.value.length,f.value.length]));
  }
  latHint();
  reveal();
  scr.ready?.();
}
/* Telefonda izoh paneli pastga yopishadi: maydon va ekran klaviaturasi uning ostida qolmaydi */
function reveal(){
  const f=$('.ru-in');if(!f||f.rows>=4)return;
  const side=$('.ru-side'),bar=side.getBoundingClientRect().height?side:$('.ru-act'),b=bar.getBoundingClientRect(),a=f.getBoundingClientRect(),low=(kbOpen?$('#ruKb'):$('.ru-tools')||f).getBoundingClientRect().bottom+12;
  const by=Math.min(low-(b.left<=a.left?Math.min(b.top,innerHeight):innerHeight),a.top-12);
  if(by>0)window.scrollBy({top:by,behavior:'instant'});
}
function leaveStep(){scr?.leave?.();scr=null;hush()}
function open(slug){
  leaveStep();
  if(step==='nutq')RuSpeech.free?.();
  step=slug;u={};d=load(slug);
  const l=RuState.lesson(L.id),far=l.step===slug?Number(l.at)||0:0,raw=RuState.draft(L.id,slug);
  const was=raw?.pos; // kesilmagan joy: mazmun qisqargan bo'lsa bu boshqa qurilma emas
  /* Boshqa qurilmada oldinga ketgan bo'lsa shu joydan; o'sha yerdagi xatolar javoblardan tiklanadi.
     Qoida va so'zlarda u yerdagi joy eski ekranniki ham bo'lishi mumkin: javob berilmagan kartadan va to'plam boshidan nariga o'tilmaydi */
  if(far>d.pos&&!(was>=far)&&slug!=='test'&&slug!=='natija'){
    const pos=slug==='qoida'?(l.done?0:Math.min(far,ruleOpen(d))):slug==='sozlar'?far-far%100:far;
    if(pos>d.pos){
      const wrong=(keys,k)=>{d[k]=keys.flatMap((x,i)=>valOf(slug+'.'+x)==='2'?[i]:[]);d.pos=Math.min(pos,keys.length)};
      d=slug==='qoida'?{...d,pos}:{pos,v:{},z:2};
      if(slug==='mashq')wrong(listOf('drills').flatMap((g,a)=>g.items.map((_,b)=>a+'.'+b)),'miss');
      d=sound(slug,d);
    }
  }
  if(d.z&&isObj(raw)&&raw.z!==2){save();RuState.setStep(L.id,slug,d.pos)} // o'girilgan eski qoralama
  draw();
}
function go(slug){
  RuState.setStep(L.id,slug,load(slug).pos);
  open(slug);
  opt.onStep?.(slug);
}
function next(){
  const to=after();
  seen(step);if(to==='natija')seen(to);
  go(to);
}

const shellActs={
  exit(to){const f=opt.onExit;leaveStep();if(f)f(to==='next'?to:undefined);else location.hash='#bosh'},
  track(){toggleTrack()},
  step(el){if(el.dataset.step===step)toggleTrack(false);else go(el.dataset.step)},
  say(el){if(el.classList.contains('is-on')){hush();el.classList.remove('is-on')}else say(el.dataset.text)},
  kb(el){
    const f=$('.ru-in');
    kbOpen=!kbOpen;$('#ruKb').hidden=!kbOpen;el.setAttribute('aria-expanded',kbOpen);
    /* Ekran klaviaturasi ochiqda telefonniki chiqmaydi */
    if(kbOpen)f.setAttribute('inputmode','none');else f.removeAttribute('inputmode');
    f.blur();f.focus({preventScroll:true});reveal();
  },
  key(el){insert(el.dataset.c)},
  del(){const f=$('.ru-in'),a=f.selectionStart;if(a!==f.selectionEnd)insert('');else if(a)setTyped(f.value.slice(0,a-1)+f.value.slice(a),a-1)},
  mic(el){dictate(el)}
};

/* ── Hodisalar ── */
function onClick(e){
  const el=e.target.closest('[data-act]');
  if(!el||el.disabled||!root.contains(el)||!scr)return;
  const fn=scr.on?.[el.dataset.act]||shellActs[el.dataset.act];
  if(fn)fn(el);
}
function onInput(e){
  const el=e.target.closest('.ru-in');if(!el)return;
  d.v[el.dataset.q]=el.value;save();latHint();
}
/* Ekran tugmasi bosilganda maydondagi kursor yo'qolmaydi */
const onDown=e=>{if(e.target.closest('.ru-key'))e.preventDefault()};
function onKey(e){
  if(!scr||e.isComposing||e.defaultPrevented||document.querySelector('body > [id$="Modal"]'))return;
  if(e.key==='Escape'){if(!$('#ruTrack').hidden)toggleTrack(false);return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target===document.body?null:e.target;
  if(t&&!root.contains(t))return;
  const inField=t?.closest('.ru-in');
  if(inField&&kbOpen&&CODES[e.code]&&e.key.length===1&&!cyr(e.key)){
    e.preventDefault();insert(e.shiftKey?CODES[e.code].toUpperCase():CODES[e.code]);return;
  }
  /* 1–6: variant raqami */
  if(/^[1-6]$/.test(e.key)&&!e.repeat&&!t?.closest('input,textarea,audio')){
    const o=($('.ru-check.is-now')||root).querySelector(`.option[data-i="${e.key-1}"]:not(:disabled)`);
    if(o){e.preventDefault();o.click()}
    return;
  }
  if(e.key!=='Enter'||e.shiftKey)return;
  if(!inField&&t?.closest('button,a,summary,audio,input'))return;
  if(inField&&inField.rows>=4)return; // hikoya: Enter yangi qator
  e.preventDefault();
  if(!e.repeat)($('.ru-stage .ru-next:not(:disabled)')||$('.ru-check.is-now .ru-in')&&$('.ru-act [data-act=check]'))?.click();
}
/* Ovoz yoki mikrofon holati kechikib ma'lum bo'ladi: tugmalar qayta chiziladi, yozilgani va fokus joyida qoladi */
function onSpeech(){
  setTimeout(()=>{if(root&&scr&&!mic&&!scr.busy?.()&&caps!==capsNow()){const w=$('#ruLat'),msg=w&&!w.hidden?w.textContent:'';draw(true);if(msg)warn(msg)}});
}

function mount(el,lesson,o={}){
  /* onStep manzilni almashtirgach router shu bosqichni qayta ochsa, ekran allaqachon chizilgan */
  if(root===el&&L===lesson&&step===o.step&&el.querySelector('.ru-lesson')){opt=o;return}
  unmount();
  root=el;L=lesson;opt=o;mute=false;flow=flowOf();
  el.innerHTML='<div class="ru-lesson"><header class="ru-head"></header><div class="vh" id="ruLive" role="status"></div><div class="ru-stage"></div></div>';
  el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('mousedown',onDown);
  document.addEventListener('keydown',onKey);
  offSpeech=RuSpeech.on?.(onSpeech);
  const l=RuState.lesson(L.id),want=STEPS.includes(o.step)?o.step:l.step,slug=flow.includes(want)?want:flow.find(x=>STEPS.indexOf(x)>STEPS.indexOf(want))||flow[0];
  /* Boshqa qurilmada davom ettirilsa yo'l qoralamasi bu yerda yo'q: javobi bor bosqichlar o'tilgan. Bu uchtasi doim ham javob qoldirmaydi */
  if(!RuState.draft(L.id,'_yol')){
    const keys=Object.keys(l.ans||{}),was=flow.slice(0,Math.max(0,flow.indexOf(l.step))).filter(x=>keys.some(k=>k.startsWith(x+'.'))||keys.length&&['kirish','ozim','nutq'].includes(x));
    if(was.length)store('_yol',{seen:was});
  }
  if(l.step!==slug)RuState.setStep(L.id,slug,load(slug).pos);
  open(slug);
  if(o.step&&slug!==o.step)opt.onStep?.(slug); // bu darsda yo'q bosqich so'ralgan
}
function unmount(){
  if(!root)return;
  leaveStep();RuSpeech.free?.();
  if(typeof offSpeech==='function')offSpeech();
  root.removeEventListener('click',onClick);root.removeEventListener('input',onInput);root.removeEventListener('mousedown',onDown);
  document.removeEventListener('keydown',onKey);
  root.innerHTML='';root=L=step=offSpeech=null;
}
window.RuLesson={mount,unmount};
})();
