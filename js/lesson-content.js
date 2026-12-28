/* Dars mazmuni bilan ishlaydigan sof funksiyalar: holat, tarmoq va ekranga tegmaydi.
   splitTheory, buildRuleCards — nazariyani kartalarga bo'lish
   questionInfo, checkAnswer   — mashq savolining turi va javobini tekshirish
   sentenceKind, checkSentence — to'liq gap yoziladigan mashqlar (order, listen, translate)
   estimateMinutes             — dars davomiyligi
   highlightGrammar            — misoldagi grammatik so'zlarni ajratish (esc: config.js) */
(function(){

/* ── Nazariya ── */
const LEADING_ICON=/^(?:\p{Extended_Pictographic}|\uFE0F|\u200D|\s)+/u;

/* html → [{title, html}]. Har .section-label yangi bo'lak boshlaydi, .theory-intro birinchi bo'lakka qo'shiladi. */
function splitTheory(html){
  const tpl=document.createElement('template');
  tpl.innerHTML=html||'';
  const chunks=[];
  let intro=null,cur={title:'',nodes:[]};
  const flush=()=>{if(cur.title||cur.nodes.length)chunks.push(cur)};
  tpl.content.childNodes.forEach(node=>{
    const isEl=node.nodeType===1;
    if(!isEl&&!node.textContent.trim())return;
    if(isEl&&node.classList.contains('section-label')){
      flush();
      cur={title:node.textContent.replace(LEADING_ICON,'').trim(),nodes:[]};
    }else if(isEl&&!intro&&!chunks.length&&!cur.title&&!cur.nodes.length&&node.classList.contains('theory-intro')){
      intro=node;
    }else cur.nodes.push(node);
  });
  flush();
  if(intro){
    if(chunks.length)chunks[0].nodes.unshift(intro);
    else chunks.push({title:'',nodes:[intro]});
  }
  const untitled=chunks.length>1?'Qachon ishlatiladi':'Asosiy qoida';
  return chunks.map(c=>{
    const box=document.createElement('div');
    c.nodes.forEach(n=>box.appendChild(n.cloneNode(true)));
    return{title:c.title||untitled,html:box.innerHTML};
  });
}

/* "Qoida" bosqichi kartalari: nazariya bo'laklari, keyin formulalar+maslahatlar, oxirida xatolar.
   Data'dagi rule=N shu ro'yxatning N-kartasi (1 dan). */
function buildRuleCards(lesson){
  const cards=splitTheory(lesson.theory).map((c,i)=>({kind:'theory',rule:i+1,title:c.title,html:c.html}));
  const formulas=lesson.formulas||[],tips=lesson.tips||[],mistakes=lesson.commonMistakes||[];
  if(formulas.length||tips.length)cards.push({kind:'formulas',title:'Formulalar va maslahatlar',formulas,tips});
  if(mistakes.length)cards.push({kind:'mistakes',title:"Ko'p uchraydigan xatolar",mistakes});
  return cards;
}

/* ── Mashq savollari ── */
const BLANK=/_{2,}/g;
const NO_ARTICLE='—';
const APOSTROPHES=/[\u2018\u2019\u02BC\u02BB\u0060\u00B4\u2032]/g;
const DASH=/^[-\u2010-\u2015\u2212]$/;
const splitAlternatives=a=>String(a).split('/').map(s=>s.trim()).filter(Boolean);

/* Faqat yozuv farqini tekislaydi: registr, bo'sh joy, tinish belgisi, apostrof va chiziqcha turi */
function normalize(s){
  const t=String(s??'').replace(APOSTROPHES,"'").normalize('NFKC').toLowerCase()
    .replace(/["\u201C\u201D.,!?;:]+/g,' ').replace(/\s+/g,' ').trim();
  return DASH.test(t)?NO_ARTICLE:t;
}

/* Qisqartmalar faqat KUTILGAN javobdan hosil qilinadi. O'quvchi yozgani kengaytirilmaydi,
   aks holda "He's" ham "He is", ham "He has" bo'lib, noto'g'ri javob o'tib ketadi. */
const NEGATIVE={"can't":['cannot','can not'],"won't":['will not'],"shan't":['shall not']};
const SHORT={am:"'m",is:"'s",are:"'re",has:"'s",have:"'ve",had:"'d",will:"'ll",would:"'d"};
const HAVE_AFTER=/^(must|might|should|could|would) have\b/;

function expand(answer,afterSubject,aloneIsAux){
  const base=normalize(answer);
  const out=new Set([base]);
  const words=base.split(' ');
  words.forEach((w,i)=>{
    const full=Object.hasOwn(NEGATIVE,w)?NEGATIVE[w]:/.n't$/.test(w)?[w.slice(0,-3)+' not']:[];
    full.forEach(f=>out.add([...words.slice(0,i),f,...words.slice(i+1)].join(' ')));
  });
  [...out].forEach(v=>{if(HAVE_AFTER.test(v))out.add(v.replace(' have',"'ve"))});
  // "'s reading", "'d studied": bo'shliq ega'dan keyin kelsa va so'z yordamchi fe'l bo'lsa
  if(afterSubject)[...out].forEach(v=>{
    const [first,...rest]=v.split(' ');
    if(!Object.hasOwn(SHORT,first)||rest[0]==='to')return;
    if(rest.length||aloneIsAux)out.add([SHORT[first],...rest].join(' '));
  });
  return out;
}

function questionShape(question){
  const segments=String(question.q).split(BLANK);
  if(segments.length===1)segments.push('');
  return{blanks:segments.length-1,segments};
}

/* Savol tahlili. kind: 'choice' (tugmalar) | 'blanks' (2+ maydon) | 'sentence' (to'liq gap) | 'input' (bitta maydon).
   segments — bo'shliqlar orasidagi matn (blanks+1 ta), bo'shliq yo'q bo'lsa maydon gapdan keyin turadi. */
function questionInfo(question,exercise){
  const typed=sentenceKind(exercise);
  if(typed)return{kind:typed,blanks:1,segments:[String(question.q),''],options:null};
  const text=String(question.q);
  const {blanks,segments}=questionShape(question);
  const inline=blanks===1&&text.match(/_{2,}\s*\(([^()/]+)\/([^()/]+)\)/);
  let options=question.opts||(exercise&&exercise.opts)||null;
  if(!options&&inline){
    const pair=[inline[1].trim(),inline[2].trim()];
    if(pair.some(o=>checkAnswer(question,[o]).ok))options=pair;
  }
  const kind=blanks>1?'blanks':options?'choice':/→\s*_{2,}$/.test(text)?'sentence':'input';
  return{kind,blanks,segments,options};
}

/* Har bo'shliq uchun qabul qilinadigan javoblar: 1 bo'shliqda "/" — muqobil, 2+ bo'shliqda — ajratuvchi */
function acceptedAnswers(question){
  const {blanks}=questionShape(question);
  const parts=splitAlternatives(question.a);
  if(blanks===1)return[[...parts,...(question.alt||[])]];
  return parts.length===blanks?parts.map(p=>[p]):Array.from({length:blanks},()=>[]);
}

/* values: har bo'shliqqa bittadan matn (bitta bo'shliqda satr ham bo'ladi)
   → {ok, parts:boolean[], expected:string, near?:'apostrophe'} */
function checkAnswer(question,values,exercise){
  if(sentenceKind(exercise))return checkSentence(question,values,exercise);
  const given=(Array.isArray(values)?values:[values]).map(normalize);
  const accepted=acceptedAnswers(question);
  const {segments}=questionShape(question);
  let onlyApostrophes=true;
  const parts=accepted.map((alts,i)=>{
    const value=given[i]||'';
    const afterSubject=/\p{L}\s*$/u.test(segments[i]),aloneIsAux=/^\s*\p{L}/u.test(segments[i+1]);
    const ok=!!value&&alts.some(a=>expand(a,afterSubject,aloneIsAux).has(value));
    if(!ok&&!(value&&alts.some(a=>normalize(a).includes("'")&&normalize(a).replaceAll("'",'')===value)))onlyApostrophes=false;
    return ok;
  });
  const ok=parts.every(Boolean);
  const result={ok,parts,expected:expectedText(question)};
  if(!ok&&onlyApostrophes)result.near='apostrophe';
  return result;
}

/* ── To'liq gap: so'zlardan tuzish, eshitib yozish, tarjima ──
   Kutilgan gapdan qisqartmali va qisqartmasiz hamma ko'rinishi yasaladi (did not = didn't, I am = I'm). Bu yerda ham
   o'quvchi yozgani kengaytirilmaydi. */
const SENTENCE_KINDS=['order','listen','translate'];
const HEARD='ovoz'; // values[1]: gap ovozda eshitilgan
const sentenceKind=e=>e&&SENTENCE_KINDS.includes(e.type)?e.type:'';
const setOf=s=>new Set(s.split(' '));
const NOT_VERBS=setOf('is are was were do does did have has had would should could must might need');
const PRONOUNS=setOf('i you he she it we they that there who');
const S_WORDS=setOf('he she it that there here who what where when how why this everyone everybody someone somebody');
const PERFECT=setOf('been gone done got gotten had made seen taken given written known come become begun broken brought built bought caught chosen cost cut drawn driven drunk eaten fallen felt found flown forgotten grown heard held hit hurt kept left lent let lost meant met paid put read ridden risen run said sent set shown shut sung sat slept spoken spent stood stolen swum taught told thought thrown understood woken worn won');
const SAME_FORM=setOf('come become cost cut hit hurt let put read run set shut'); // asl shakli ham shu
const BETWEEN=setOf('not never just already always recently ever also only still');

/* Matn → [{w: tekislangan so'z, src: [asl so'z raqami]}] */
function sentenceTokens(text){
  return String(text??'').trim().split(/\s+/).flatMap((part,i)=>{
    const n=normalize(part);
    return !n||n===NO_ARTICLE?[]:n.split(' ').map(w=>({w,src:[i]}));
  });
}
/* Bitta qisqartmani ochish yoki yig'ish bilan chiqadigan qo'shni ko'rinishlar */
function contractionSteps(t){
  const out=[];
  t.forEach((x,i)=>{
    const put=(n,...words)=>out.push([...t.slice(0,i),...words.map(w=>({w,src:t.slice(i,i+n).flatMap(y=>y.src)})),...t.slice(i+n)]);
    const prev=i?t[i-1].w:'',next=t[i+1]?.w;
    let k=i+1;
    while(t[k]&&BETWEEN.has(t[k].w))k++;
    const verb=t[k]?.w||'',perfect=/[a-z]{2}ed$/.test(verb)||PERFECT.has(verb),plain=!perfect||SAME_FORM.has(verb);
    /* did not ↔ didn't */
    if(x.w==="can't"){put(1,'cannot');put(1,'can','not')}
    else if(x.w==='cannot'){put(1,"can't");put(1,'can','not')}
    else if(x.w==="won't")put(1,'will','not');
    else if(x.w==="shan't")put(1,'shall','not');
    else if(/n't$/.test(x.w)&&NOT_VERBS.has(x.w.slice(0,-3)))put(1,x.w.slice(0,-3),'not');
    if(next==='not'){
      if(NOT_VERBS.has(x.w))put(2,x.w+"n't");
      else if(x.w==='can'){put(2,'cannot');put(2,"can't")}
      else if(x.w==='will')put(2,"won't");
      else if(x.w==='shall')put(2,"shan't");
    }
    /* I'm → I am */
    const m=x.w.match(/^(.+)'(m|re|ve|ll|d|s)$/),base=m&&m[1];
    if(!m);
    else if(m[2]==='m')put(1,base,'am');
    else if(m[2]==='re')put(1,base,'are');
    else if(m[2]==='ve')put(1,base,'have');
    else if(m[2]==='ll')put(1,base,'will');
    else if(m[2]==='d'){
      if(perfect||verb==='better')put(1,base,'had');
      if(plain&&verb!=='better')put(1,base,'would');
    }else if(base==='let')put(1,'let','us');
    else if(S_WORDS.has(base)){ // boshqa so'zda 's egalik qo'shimchasi
      if(verb!=='been'&&verb!=='got')put(1,base,'is');
      if(perfect)put(1,base,'has');
    }
    /* I am → I'm: gap oxirida va egasiz qisqarmaydi; have/has/had faqat yordamchi fe'l bo'lsa */
    if(!next||!prev||!/^[a-z]+$/.test(prev))return;
    const join=s=>out.push([...t.slice(0,i-1),{w:prev+"'"+s,src:[...t[i-1].src,...x.src]},...t.slice(i+1)]);
    if(x.w==='am'&&prev==='i')join('m');
    else if(x.w==='are'&&/^(you|we|they)$/.test(prev))join('re');
    else if(x.w==='is'&&!/s$/.test(prev)||x.w==='is'&&prev==='this')join('s');
    else if(x.w==='has'&&perfect&&!/s$/.test(prev))join('s');
    else if(x.w==='have'&&perfect&&/^(i|you|we|they|would|could|should|might|must)$/.test(prev))join('ve');
    else if(x.w==='had'&&(perfect||verb==='better')&&PRONOUNS.has(prev))join('d');
    else if(x.w==='will'&&PRONOUNS.has(prev))join('ll');
    else if(x.w==='would'&&PRONOUNS.has(prev))join('d');
  });
  return out;
}
const joined=t=>t.map(x=>x.w).join(' ');
function sentenceForms(answer){
  const first=sentenceTokens(answer),seen=new Map([[joined(first),first]]);
  for(const t of seen.values()){ // Map aylanayotganda qo'shilgani ham ko'riladi
    if(seen.size>200)break;
    contractionSteps(t).forEach(n=>{const k=joined(n);if(!seen.has(k))seen.set(k,n)});
  }
  return seen;
}
/* Ikki gapning umumiy so'zlari (tartibi saqlangan): [given'dagi raqamlar, form'dagi raqamlar] */
function commonWords(a,b){
  const L=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)L[i][j]=a[i].w===b[j].w?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const x=new Set(),y=new Set();
  for(let i=0,j=0;i<a.length&&j<b.length;){
    if(a[i].w===b[j].w){x.add(i++);y.add(j++)}
    else if(L[i+1][j]>=L[i][j+1])i++;else j++;
  }
  return[x,y];
}
/* Asl matn so'zlari, umumiy qismga tushmagani belgilangan: [{t, off}] */
function markWords(text,tokens,common){
  const off=new Set(tokens.flatMap((x,i)=>common.has(i)?[]:x.src));
  return String(text).trim().split(/\s+/).map((t,i)=>({t,off:off.has(i)}));
}
/* → {ok, parts, expected, near?, diff?:{given, right}}. expected: xatoda o'quvchi javobiga eng yaqin to'g'ri gap.
   Eshitib yozishda faqat aytilgan gap to'g'ri, alt tarjimalar ovozsiz rejim uchun */
function checkSentence(question,values,exercise){
  const list=Array.isArray(values)?values:[values],text=String(list[0]??''),given=sentenceTokens(text),key=joined(given);
  const heard=sentenceKind(exercise)==='listen'&&list[1]===HEARD;
  const answers=[question.a,...(heard?[]:question.alt||[])];
  if(!given.length)return{ok:false,parts:[false],expected:question.a};
  const forms=answers.map(sentenceForms);
  if(forms.some(f=>f.has(key)))return{ok:true,parts:[true],expected:question.a};
  let best=null;
  forms.forEach((set,n)=>set.forEach(t=>{
    const c=commonWords(given,t),cost=given.length+t.length-2*c[0].size;
    if(!best||cost<best.cost)best={cost,n,t,c};
  }));
  const expected=answers[best.n],bare=s=>s.replaceAll("'",'');
  const result={ok:false,parts:[false],expected,diff:{given:markWords(text,given,best.c[0]),right:markWords(expected,best.t,best.c[1])}};
  if(forms.some(f=>[...f.keys()].some(k=>k.includes("'")&&bare(k)===key)))result.near='apostrophe';
  return result;
}
/* order: bosiladigan so'zlar. Tartibi savolga bog'liq va doim bir xil: qayta chizilganda joyi almashmaydi */
function orderWords(question){
  const right=String(question.a).trim().replace(/[.!?]+$/,'').split(/\s+/);
  const words=[...right,...(question.extra||[])];
  const mixed=shuffle(words,question.a);
  return mixed.every((w,i)=>w===words[i])?mixed.reverse():mixed;
}
/* Urug' (seed) matniga bog'liq aralashtirish */
function shuffle(items,seed){
  let h=2166136261;
  for(const c of String(seed))h=Math.imul(h^c.codePointAt(0),16777619);
  const out=[...items];
  for(let i=out.length-1;i>0;i--){
    h=Math.imul(h^(h>>>15),2246822507)+i;
    const j=(h>>>0)%(i+1);
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}

/* ── Mashq savollarining ko'rsatilish tartibi ──
   Qaytadi: savollarning data'dagi tekis raqamlari (ex satridagi o'rni), ko'rsatiladigan navbat bilan. Bo'shliqli savollar va
   to'liq gaplar 2-3 tadan navbatlashadi: gap tuzish ertaroq, tarjima oxirroq. Faqat data'dan hisoblanadi, shuning uchun hamma
   qurilmada bir xil. Har turning o'z ichidagi tartibi saqlanadi, to'liq gapsiz darsda tartib data'dagidek */
const KIND_RANK={order:0,listen:1,translate:2};
function exerciseOrder(lesson){
  const lists={},kinds=['',...Object.keys(KIND_RANK)];
  (lesson.exercises||[]).flatMap(e=>e.questions.map(()=>sentenceKind(e)||'')).forEach((kind,i)=>(lists[kind]=lists[kind]||[]).push(i));
  const parts=items=>{
    const n=Math.ceil(items.length/3);
    return Array.from({length:n},(_,k)=>items.slice(Math.ceil(k*items.length/n),Math.ceil((k+1)*items.length/n)));
  };
  const typed=kinds.slice(1).flatMap(kind=>parts(lists[kind]||[]).map((items,k)=>({items,at:KIND_RANK[kind]+k*1.5}))).sort((a,b)=>a.at-b.at);
  const blanks=parts(lists['']||[]),b=blanks.length,t=typed.length,out=[];
  let used=0;
  /* k-to'liq gap bo'lagidan oldin `before` ta bo'shliqli bo'lak turadi: birinchisi doim bo'shliqli, qolgani teng taqsimlanadi */
  typed.forEach(({items},k)=>{
    const before=Math.min(b,1+Math.round(k*(b-1)/Math.max(1,b>t?t:t-1)));
    for(;used<before;used++)out.push(...blanks[used]);
    out.push(...items);
  });
  for(;used<b;used++)out.push(...blanks[used]);
  return out;
}

/* Ekranga chiqadigan to'g'ri javob: "Does … work", "which / that", "don't eat" */
function expectedText(question){
  const parts=splitAlternatives(question.a);
  return parts.length<2?optionLabel(question.a):parts.join(questionShape(question).blanks>1?' … ':' / ');
}
function optionLabel(option){
  return option===NO_ARTICLE?'— (artikl kerak emas)':option;
}

/* ── Davomiylik ── */
const countWords=s=>(String(s||'').replace(/<[^>]*>/g,' ').match(/\S+/g)||[]).length;

/* Darsning taxminiy vaqti, butun daqiqada. Soniyalar: o'rganuvchi sekinroq o'qiydi va o'ylaydi. */
function estimateMinutes(lesson){
  const len=k=>(lesson[k]||[]).length;
  const questions=(lesson.exercises||[]).reduce((n,e)=>n+e.questions.length*(sentenceKind(e)?35:20),0); // to'liq gap uzoqroq yoziladi
  const seconds=countWords(lesson.theory)*0.6
    +(len('formulas')+len('tips')+len('commonMistakes'))*6
    +len('vocabulary')*(lesson.practice?16:6)
    +len('checks')*12+len('timelines')*10
    +(len('examples')+len('dialogues'))*8
    +questions
    +len('quiz')*30
    +(len('speaking')?180:0)+(len('writingPrompts')?120:0);
  return Math.max(1,Math.round(seconds/60));
}

/* ── Misollar ── */
function escapeRegExp(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function highlightGrammar(text){
  const kws=['was','were','have','has','had','would','will','could','should','must','might','going to','is being','has been','have been','would have','should have','could have','must have','can\'t have','although','despite','however','whereas','because','therefore','consequently'];
  let r=esc(text);
  kws.forEach(kw=>{r=r.replace(new RegExp('\\b('+escapeRegExp(kw).replace(/\\'/g,"'?").replace(/\\s/g,'\\s+')+'(?:n\\\'t)?)\\b','gi'),'<span class="ex-highlight">$1</span>')});
  return r;
}

Object.assign(window,{splitTheory,buildRuleCards,questionInfo,checkAnswer,sentenceKind,orderWords,exerciseOrder,shuffleBy:shuffle,normalizeAnswer:normalize,HEARD_ANSWER:HEARD,optionLabel,estimateMinutes,escapeRegExp,highlightGrammar});
})();
