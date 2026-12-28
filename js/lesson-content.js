/* Dars mazmuni bilan ishlaydigan sof funksiyalar: holat, tarmoq va ekranga tegmaydi.
   splitTheory, buildRuleCards — nazariyani kartalarga bo'lish
   questionInfo, checkAnswer   — mashq savolining turi va javobini tekshirish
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
function checkAnswer(question,values){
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
  const questions=(lesson.exercises||[]).reduce((n,e)=>n+e.questions.length,0);
  const seconds=countWords(lesson.theory)*0.6
    +(len('formulas')+len('tips')+len('commonMistakes'))*6
    +len('vocabulary')*6
    +(len('examples')+len('dialogues'))*8
    +questions*20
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

Object.assign(window,{splitTheory,buildRuleCards,questionInfo,checkAnswer,optionLabel,estimateMinutes,escapeRegExp,highlightGrammar});
})();
