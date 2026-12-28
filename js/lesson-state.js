/* ── Dars holati ──
   Sinxronlanadigan joy: eng_appStats.lessons[id] (saveStats orqali, u markDirty chaqiradi):
     { r:1,              urinish raqami; restart() r+1
       t:1767000000000,  oxirgi haqiqiy harakat vaqti; darsni shunchaki ochish t ni o'zgartirmaydi
       step:'mashq',     oxirgi bosqich
       at:{mashq:6},     bosqich ichidagi joy
       seen:['qoida'],   tugagan bosqichlar
       ex:'1120',        mashq savollari tekis tartibda: 0 javobsiz, 1 birinchi urinishda to'g'ri, 2 xato, 3 xato, keyin to'g'ri
       qz:'02-1', qs:0 } test tanlovlari ('-' = tanlanmagan) va "topshirildi" belgisi
   Lokal qoralama: eng_lessonDraft_<id> = {r, ans:{...}, left} (yozilgan matn, testda qolgan sekund), serverga ketmaydi.
   Xotirada nusxa saqlanmaydi: har yozuv localStorage'dan qayta o'qib, faqat o'z maydonini o'zgartiradi.
   Shu sabab bir darsdagi ikki tab bir-birining javobini bosmaydi. */
(function(){
const STEPS=['boshlash','qoida','sozlar','misollar','mashq','gapirish','test','natija'];
const MAX_ID=22,EX_MAX=200,QZ_MAX=60,AT_MAX=9999,R_MAX=1e6,T_MAX=1e14;

const isPlain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const plain=v=>isPlain(v)?v:{};
const validId=id=>{const n=Number(id);return Number.isInteger(n)&&n>=1&&n<=MAX_ID&&String(n)===String(id)};
const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const sortSteps=list=>STEPS.filter(s=>list.includes(s));

/* ── Sof funksiyalar: tozalash va birlashtirish ── */

/* Yozuv kutilgan shaklda bo'lmasa null (tashlanadi). Chiqishda maydonlar tartibi doim bir xil */
function cleanLessonPos(v){
  if(!isPlain(v))return null;
  const{r,t,step,ex,qz}=v;
  if(!Number.isInteger(r)||r<1||r>R_MAX)return null;
  if(!Number.isInteger(t)||t<1||t>T_MAX)return null;
  if(!STEPS.includes(step))return null;
  if(ex!=null&&(typeof ex!=='string'||ex.length>EX_MAX||!/^[0-3]*$/.test(ex)))return null;
  if(qz!=null&&(typeof qz!=='string'||qz.length>QZ_MAX||!/^[0-3-]*$/.test(qz)))return null;
  const out={r,t,step,at:{},seen:sortSteps(Array.isArray(v.seen)?v.seen:[]),qs:0};
  const at=plain(v.at);
  for(const s of STEPS)if(inRange(at[s],AT_MAX))out.at[s]=at[s];
  if(ex)out.ex=ex;
  if(qz){out.qz=qz;out.qs=v.qs===1?1:0}
  return out;
}
function cleanLessons(v){
  const out={};
  for(const[id,rec]of Object.entries(plain(v))){
    const c=validId(id)?cleanLessonPos(rec):null;
    if(c)out[id]=c;
  }
  return out;
}
/* Taqqoslash uchun: ikki holat teng bo'lsa satrlari ham teng */
function canonLessons(v){return JSON.stringify(Object.entries(cleanLessons(v)))}

/* t teng bo'lganda tanlov: uzunroq, keyin alifbo bo'yicha kattasi (ikki tomonda ham bir xil chiqadi) */
const maxStr=(a,b)=>a.length!==b.length?(a.length>b.length?a:b):(a>b?a:b);

/* Darsga yangi mashq savollari faqat oxiriga qo'shiladi, shuning uchun qisqa ex '0' bilan to'ldiriladi (savollar 10 → 25).
   Hammasiga javob berilgan qisqa ex: mashq yangi savollar chiqishidan oldin tugagan, bosqich tugaganicha qoladi */
const outgrown=(ex,n)=>!!ex&&ex.length<n&&!ex.includes('0');
const exSeen=(seen,ex,n)=>outgrown(ex,n)&&!seen.includes('mashq')?sortSteps([...seen,'mashq']):seen;

/* Katta r to'liq yutadi. r teng: bosqich va joy yangisidan (katta t), seen birlashadi, ex har belgida
   0 dan boshqasi (ikkalasida bor bo'lsa yangisi), test tanlovi yangisidan. t ham teng bo'lsa har maydonda
   kattasi olinadi. Natija tartibga bog'liq emas va qayta birlashtirilsa o'zgarmaydi: ikki qurilma bir xil
   holatga keladi va bir-biriga cheksiz POST yubormaydi. */
function mergeLessonPos(a,b){
  const x=cleanLessonPos(a),y=cleanLessonPos(b);
  if(!x||!y)return x||y;
  if(x.r!==y.r)return x.r>y.r?x:y;
  const tie=x.t===y.t,[n,o]=x.t>=y.t?[x,y]:[y,x];
  const out={r:n.r,t:n.t,step:tie&&STEPS.indexOf(o.step)>STEPS.indexOf(n.step)?o.step:n.step,at:{},seen:sortSteps([...o.seen,...n.seen]),qs:0};
  for(const s of STEPS){
    const p=n.at[s],q=o.at[s];
    if(p!==undefined||q!==undefined)out.at[s]=p===undefined?q:q===undefined?p:tie?Math.max(p,q):p;
  }
  if(n.ex&&o.ex){
    const len=Math.max(n.ex.length,o.ex.length),p=n.ex.padEnd(len,'0'),q=o.ex.padEnd(len,'0');
    out.ex=[...p].map((c,i)=>tie?maxStr(c,q[i]):c!=='0'?c:q[i]).join('');
    out.seen=exSeen(exSeen(out.seen,n.ex,len),o.ex,len);
  }else if(n.ex||o.ex)out.ex=n.ex||o.ex;
  /* qz va qs birga yuradi: test qayta boshlanganda eski tanlovlar boshqa qurilmadan qaytib kelmaydi */
  let q=n.qz?n:o.qz?o:null;
  if(tie&&n.qz&&o.qz&&(o.qs>n.qs||(o.qs===n.qs&&maxStr(n.qz,o.qz)!==n.qz)))q=o;
  if(q){out.qz=q.qz;out.qs=q.qs}
  return out;
}
function mergeLessons(a,b){
  const l=cleanLessons(a),s=cleanLessons(b),out={};
  for(const id of Object.keys({...s,...l}))out[id]=mergeLessonPos(l[id],s[id]);
  return out;
}

/* ── O'qish ── */
const allLocal=()=>plain(plain(getStats()).lessons);
function get(id){return validId(id)?cleanLessonPos(allLocal()[id]):null}
const blank=()=>({r:1,t:0,step:STEPS[0],at:{},seen:[],qs:0});
const doneBefore=id=>typeof isDone==='function'&&isDone(Number(id));
const fits=(s,n,max)=>typeof s==='string'&&inRange(n,max)&&n>0&&s.length===n;

/* Player uchun ko'rinish. counts={ex,qz}: savollar soni; uzunligi mos kelmagan qz (data o'zgargan) bo'sh qaytadi, ex to'ldiriladi.
   legacyDone: dars yangi player'dan oldin tugatilgan (done bor, yozuv yo'q) */
function view(id,counts){
  const rec=get(id),c=plain(counts),v=rec||blank();
  const out={...v,exists:!!rec,legacyDone:!rec&&doneBefore(id)};
  if(c.ex!==undefined){
    const n=inRange(c.ex,EX_MAX)?c.ex:0;
    out.ex=(v.ex||'').slice(0,n).padEnd(n,'0');
    out.seen=exSeen(v.seen,v.ex,n);
  }
  if(c.qz!==undefined){
    const ok=fits(v.qz,c.qz,QZ_MAX);
    out.qz=ok?v.qz:'-'.repeat(inRange(c.qz,QZ_MAX)?c.qz:0);
    if(!ok)out.qs=0;
  }
  return out;
}
/* "Davom etish" qayerga olib boradi; yozuv yo'q bo'lsa null */
function resume(id){const r=get(id);return r?{step:r.step,at:r.at[r.step]||0}:null}

/* ── Yozish ── */
const sig=r=>JSON.stringify({...r,t:0});
/* mutate faqat o'z maydonini o'zgartiradi. Hech narsa o'zgarmasa yozilmaydi va t yangilanmaydi */
function write(id,mutate){
  if(!validId(id))return null;
  try{
    const stats=plain(getStats()),all=plain(stats.lessons);
    const old=cleanLessonPos(all[id]);
    /* Yangi pleyerdan oldin tugatilgan dars: birinchi yozuvda hamma bosqich tugagan bo'lib qoladi */
    const base=old||{...blank(),seen:doneBefore(id)?[...STEPS]:[]};
    const draft=JSON.parse(JSON.stringify(base));
    mutate(draft);
    const next=cleanLessonPos({...draft,t:1});
    if(!next||sig(next)===sig(base))return old;
    /* Soat orqaga surilgan yoki boshqa qurilma soati oldinda bo'lsa ham yangi harakat eskisidan keyin turadi */
    next.t=Math.min(Math.max(Date.now(),base.t+1),T_MAX);
    stats.lessons={...all,[id]:next};
    saveStats(stats);
    return next;
  }catch(e){console.warn('Dars holati saqlanmadi:',e);return get(id)}
}
const isStep=s=>STEPS.includes(s);
const setChar=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1);

function setStep(id,step){return isStep(step)?write(id,r=>{r.step=step}):get(id)}
/* Bosqich ichidagi joy (karta yoki savol raqami, 0 dan) */
function setAt(id,step,n){return isStep(step)&&inRange(n,AT_MAX)?write(id,r=>{r.step=step;r.at[step]=n}):get(id)}
/* Bosqich tugadi. next berilsa joriy bosqich ham shu yozuvda almashadi (bitta POST).
   30 s lik debounce har javobda qaytadan boshlanadi, shuning uchun bosqich tugaganda darhol yuboriladi */
function complete(id,step,next){
  if(!isStep(step))return get(id);
  const before=get(id),was=!!before&&before.seen.includes(step);
  const rec=write(id,r=>{if(!r.seen.includes(step))r.seen.push(step);if(isStep(next))r.step=next});
  if(!was&&rec&&rec.seen.includes(step)&&typeof syncImmediate==='function')syncImmediate();
  return rec;
}
/* Mashq javobi. total = darsdagi hamma mashq savollari soni. Qaytaradi: shu savolning yangi belgisi yoki null */
function markEx(id,index,ok,total){
  if(!inRange(total,EX_MAX)||!inRange(index,total-1))return null;
  const rec=write(id,r=>{
    r.seen=exSeen(r.seen,r.ex,total);
    const ex=(r.ex||'').padEnd(total,'0'),c=ex[index]; // uzunroq bo'lsa (boshqa qurilmada dars yangiroq) oxiri saqlanadi
    r.ex=setChar(ex,index,c==='0'?(ok?'1':'2'):c==='2'&&ok?'3':c);
  });
  return rec&&rec.ex&&rec.ex.length>=total?rec.ex[index]:null;
}
/* Test tanlovi: choice 0..3, null = tanlov olib tashlandi */
function pickQuiz(id,index,choice,total){
  if(!inRange(total,QZ_MAX)||!inRange(index,total-1))return get(id);
  const c=choice==null?'-':inRange(choice,3)?String(choice):null;
  if(c===null)return get(id);
  return write(id,r=>{r.qz=setChar(fits(r.qz,total,QZ_MAX)?r.qz:'-'.repeat(total),index,c)});
}
/* choices = {savol:tanlov}, ball shundan hisoblangan. Saqlangan tanlovlar shu bilan almashadi: test paytida boshqa
   qurilmadan boshqa tanlov kelgan bo'lsa ham Natija ekrani va ball bir xil chiqadi */
function submitQuiz(id,total,choices){
  if(!inRange(total,QZ_MAX)||!total)return get(id);
  return write(id,r=>{
    if(choices)r.qz=Array.from({length:total},(_,i)=>inRange(choices[i],3)?choices[i]:'-').join('');
    else if(!fits(r.qz,total,QZ_MAX))r.qz='-'.repeat(total);
    r.qs=1;
  });
}
/* Testni qayta topshirish: tanlovlar va belgi tozalanadi, urinish raqami o'zgarmaydi */
function resetQuiz(id,total){
  if(!inRange(total,QZ_MAX)||!total)return get(id);
  return write(id,r=>{r.qz='-'.repeat(total);r.qs=0});
}
/* Qaytadan boshlash: r+1, hammasi boshidan. Boshqa qurilmadagi eski urinish bunga yutqazadi */
function restart(id){
  clearDraft(id);
  return write(id,r=>{r.r+=1;r.step=STEPS[0];r.at={};r.seen=[];delete r.ex;delete r.qz;r.qs=0});
}

/* ── Mashq savollarining tekis tartibi ── */
const exList=lesson=>(Array.isArray(lesson&&lesson.exercises)?lesson.exercises:[]).map(e=>Array.isArray(e&&e.questions)?e.questions.length:0);
function exTotal(lesson){return exList(lesson).reduce((a,n)=>a+n,0)}
function exIndex(lesson,ei,qi){
  const list=exList(lesson);
  if(!inRange(ei,list.length-1)||!inRange(qi,list[ei]-1))return -1;
  return list.slice(0,ei).reduce((a,n)=>a+n,0)+qi;
}

/* ── Lokal qoralama (serverga ketmaydi; user almashsa switchOwner o'chiradi) ── */
const draftKey=id=>'lessonDraft_'+id;
/* Oldingi urinishdan qolgan qoralama hisobga olinmaydi */
function draft(id){
  const rec=get(id),r=rec?rec.r:1,d=validId(id)?plain(gll(draftKey(id))):{};
  if(d.r!==r)return{r,ans:{},left:null};
  return{r,ans:plain(d.ans),left:typeof d.left==='number'&&isFinite(d.left)&&d.left>=0?d.left:null};
}
/* patch={ans:{kalit:qiymat|null},left}: faqat berilgan kalitlar o'zgaradi, null kalitni o'chiradi */
function saveDraft(id,patch){
  if(!validId(id))return;
  try{
    const d=draft(id),p=plain(patch),ans={...d.ans};
    for(const[k,v]of Object.entries(plain(p.ans))){if(v==null)delete ans[k];else ans[k]=v}
    sll(draftKey(id),{r:d.r,ans,left:'left' in p?p.left:d.left});
  }catch(e){console.warn('Qoralama saqlanmadi:',e)}
}
function clearDraft(id){if(validId(id))rls(draftKey(id))}

Object.assign(window,{LESSON_STEPS:STEPS,LESSON_COUNT:MAX_ID,cleanLessonPos,cleanLessons,canonLessons,mergeLessonPos,mergeLessons});
window.LessonState={STEPS,get,view,resume,setStep,setAt,complete,markEx,pickQuiz,submitQuiz,resetQuiz,restart,exTotal,exIndex,draft,saveDraft,clearDraft};
})();
