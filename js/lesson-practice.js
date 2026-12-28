/* ── Darsdagi qo'shimcha mashqlar ── (data maydonlari ixtiyoriy: yo'q bo'lsa hech narsa chizilmaydi)
   SentenceTask  — to'liq gap savollari: order, listen, translate. Dars (lesson-steps.js) va Takrorlash (review-view.js) uchun umumiy
   RuleExtras    — qoida kartasi ostidagi vaqt o'qi (timelines) va tekshiruv savollari (checks)
   WordPractice  — practice:true darsda har to'plamdan keyingi mashq
   Umumiy tugma va ekran bo'laklari: LessonParts (js/lesson-steps.js). */
(function(){
const S=LessonState;
const vh=t=>`<span class="vh">${t}</span>`;

/* ── Ovoz ── */
const speechOn='speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
const hasVoice=()=>speechOn&&speechSynthesis.getVoices().some(v=>/^en/i.test(v.lang));
/* speakText tezlikni chaqirilgan paytda o'qiydi, shuning uchun sekin o'qish uchun faqat shu lahzada almashtiriladi */
function speak(text,slow){
  const rate=window.__speakRate;
  if(isSpeaking){speechSynthesis.cancel();isSpeaking=false}
  if(slow)window.__speakRate=.55;
  try{speakText(text,null)}finally{window.__speakRate=rate}
}
/* Chrome ovozlar ro'yxatini kechikib beradi: ekrandagi eshitish savoli tarjima rejimida ochilib qolmasin */
if(speechOn){
  speechSynthesis.getVoices();
  speechSynthesis.addEventListener?.('voiceschanged',()=>{if(document.querySelector('#lpStage [data-listen]'))LessonPlayer.refresh()});
}

/* ── To'liq gap savoli ── */
/* o: {kind, q, id (savol matni elementi), key, mute, picked, value, done}. done={values, result} yoki javob boshqa qurilmada bo'lsa {} */
const heard=o=>o.kind==='listen'&&!o.mute&&hasVoice();
function sentenceHtml(o){
  const{kind,q,id,key,done,picked=[]}=o;
  const size=q.q.length<=46?' is-mid':' is-long';
  const text=`<p class="q-text${size}" id="${id}" tabindex="-1" ${done||kind==='order'?'data-focus':''}>${esc(q.q)}</p>`;
  if(done){
    if(!done.values)return text;
    const{result}=done,words=result.diff?result.diff.given:[{t:done.values[0]||'—'}];
    return `${text}<p class="sent ${result.ok?'is-ok':''}" lang="en">${vh('Sizning javobingiz: ')}${words.map(w=>w.off?`<span class="w-off is-bad">${esc(w.t)}${vh(' (xato)')}</span>`:esc(w.t)).join(' ')}</p>`;
  }
  if(kind==='order'){
    const words=orderWords(q);
    return `${text}
      <div class="ord-line" role="group" aria-label="Siz tuzgan gap. So'zni bossangiz qaytadi">${picked.map(i=>`<button type="button" class="word-b" data-act="take" data-i="${i}" lang="en">${esc(words[i])}</button>`).join('')}</div>
      <div class="ord-bank" role="group" aria-label="So'zlar">${words.map((w,i)=>`<button type="button" class="word-b" data-act="put" data-i="${i}" lang="en"${picked.includes(i)?' disabled':''}>${esc(w)}</button>`).join('')}</div>`;
  }
  const listen=heard(o);
  const field=`<textarea class="textarea sent-in" rows="2" data-q="${key}" data-n="0" lang="en" aria-label="To'liq gap" placeholder="Gapni inglizcha yozing" aria-describedby="${id}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="200" ${listen?'':'data-focus'}>${esc(o.value||'')}</textarea>`;
  if(!listen)return `${text}${field}${kind==='listen'?`<p data-listen class="sent-alt">${hasVoice()?LessonParts.textBtn('Eshitib yozish','mute'):'<span class="muted">Bu qurilmada inglizcha ovoz yo\'q, shuning uchun gapni tarjima qiling.</span>'}</p>`:''}`;
  return `<p class="vh" id="${id}">Gapni eshitib, inglizcha yozing</p>
    <div class="hear" data-listen><button type="button" class="btn-2" data-act="hear" data-focus>${icon('sound')}Tinglash</button><button type="button" class="btn-2" data-act="hear" data-slow="1">Sekin</button></div>
    ${field}<p class="sent-alt">${LessonParts.textBtn("Tinglay olmayman, tarjima qilaman",'mute')}</p>`;
}
/* To'g'ri gap: o'quvchida yo'q yoki boshqacha so'zlar ajratiladi */
function rightHtml(result){
  const words=result.diff?result.diff.right:[{t:result.expected}];
  return `<b lang="en">${words.map(w=>w.off?`<span class="w-off is-ok">${esc(w.t)}</span>`:esc(w.t)).join(' ')}</b>`;
}
const sentenceOf=(q,picked)=>picked.map(i=>orderWords(q)[i]).join(' ');
/* Savol qaysi rejimda chizilgan bo'lsa shunday tekshiriladi: ovozlar ro'yxati orada kelgan bo'lishi mumkin */
const sentenceValues=text=>document.querySelector('.hear')?[text,HEARD_ANSWER]:[text];
/* So'z qo'yilgach yoki qaytarilgach fokus: keyingi bosiladigan joy */
function focusWord(root,act,i){
  const el=act==='take'?root.querySelector(`.ord-bank [data-i="${i}"]`)
    :root.querySelector(`.ord-bank [data-i="${i}"]~:not(:disabled)`)||root.querySelector('.ord-bank :not(:disabled)')||root.querySelector('.lp-main');
  el?.focus({preventScroll:true});
}
/* Telefonda izoh paneli pastga yopishib turadi: o'quvchi yozgan gap uning ostida qolsa, sahifa shuncha suriladi */
function showAnswer(root){
  const s=root.querySelector('.sent')?.getBoundingClientRect(),p=root.querySelector('.pan')?.getBoundingClientRect();
  if(s&&p&&p.left<=s.left&&s.bottom>p.top)window.scrollBy({top:s.bottom-p.top+12,behavior:'instant'});
}
window.SentenceTask={showAnswer,html:sentenceHtml,right:rightHtml,sentenceOf,values:sentenceValues,focusWord,speak,hasVoice};

/* ── Vaqt o'qi ── */
const when=(from,to,now)=>to<now?'hozirdan oldin':from>now?'hozirdan keyin':from===to?'hozir':to===now?'hozirgacha davom etadi':'hozir ham davom etadi';
function markText(m,now){
  const from=m.at??m.from,to=m.at??m.to;
  const kind=m.type==='repeat'?`${m.n} marta takrorlangan ish`:m.type==='span'?'davomli holat':'bir martalik ish';
  return `${m.label?m.label+': ':''}${kind}${Number.isFinite(now)?', '+when(from,to,now):''}`;
}
/* Yorliqning taxminiy eni 360 px ekrandagi o'qqa nisbatan (%). Sig'masa keyingi qatorga ko'tariladi */
function placeLabels(marks){
  const rows=[];
  return marks.map(m=>{
    if(!m.label)return null;
    const w=Math.min(100,m.label.length*2.5+1),mid=m.at??(m.from+m.to)/2,left=Math.max(0,Math.min(100-w,mid-w/2));
    let row=rows.findIndex(r=>r.every(([a,b])=>left>=b+2||left+w<=a-2));
    if(row<0)row=rows.push([])-1;
    rows[row].push([left,left+w]);
    return{x:left+w/2,row,mid};
  });
}
function axisHtml(row,now){
  const labels=placeLabels(row.marks),levels=Math.max(0,...labels.map(p=>p?p.row+1:0)),y=levels*20+16,hasNow=Number.isFinite(now);
  const text=(row.marks.map(m=>markText(m,now)).join('; '));
  return `<svg class="tl" width="100%" height="${y+(hasNow?34:14)}" role="img" aria-label="Vaqt o'qi. ${esc(text)}">
    <line class="tl-axis" x1="0" x2="100%" y1="${y}" y2="${y}"/>
    <svg x="100%" y="${y}" overflow="visible"><path class="tl-axis" d="M-8-5 0 0-8 5"/></svg>
    ${hasNow?`<line class="tl-now" x1="${now}%" x2="${now}%" y1="${y-12}" y2="${y+12}"/><text class="tl-now-t" x="${Math.min(94,now)}%" y="${y+29}" text-anchor="middle">hozir</text>`:''}
    ${row.marks.map((m,i)=>{
      const p=labels[i];
      const shape=m.type==='span'?`<line class="tl-span" x1="${m.from}%" x2="${m.to}%" y1="${y}" y2="${y}"/>`
        :(m.type==='repeat'?Array.from({length:m.n},(_,k)=>m.from+(m.to-m.from)*(m.n>1?k/(m.n-1):0)):[m.at]).map(x=>`<circle class="tl-dot" cx="${x}%" cy="${y}" r="6"/>`).join('');
      return `${p&&p.row?`<line class="tl-lead" x1="${p.mid}%" x2="${p.mid}%" y1="${y-p.row*20-10}" y2="${y-9}"/>`:''}${shape}${p?`<text x="${p.x}%" y="${y-14-p.row*20}" text-anchor="middle" lang="en">${esc(m.label)}</text>`:''}`;
    }).join('')}</svg>`;
}
const timelinesFor=(l,rule)=>(l.timelines||[]).filter(t=>t.rule===rule).map(t=>`
  <figure class="tl-box"><figcaption>${esc(t.title)}</figcaption>${t.rows.map(r=>`<div class="tl-row">${axisHtml(r,t.now)}<p lang="en"><b>${esc(r.en)}</b></p><p class="muted">${esc(r.uz)}</p></div>`).join('')}</figure>`).join('');

/* ── Tekshiruv savollari ── Majburiy emas, XP yo'q, tanlov faqat lokal qoralamada: ans['c'+raqam] */
function checksFor(l,rule){
  const ans=S.draft(l.id).ans,mine=(l.checks||[]).map((c,n)=>({c,n})).filter(x=>x.c.rule===rule);
  if(!mine.length)return '';
  return `<section class="checks"><h2>Tekshirib ko'ring</h2>${mine.map(({c,n})=>{
    const saved=ans['c'+n],chosen=saved?Number(saved[0]):-1,ok=chosen===c.a;
    return `<div class="check" role="group" aria-labelledby="check${n}"><p class="check-q" id="check${n}">${esc(c.q)}</p>
      <div class="opts">${c.opts.map((o,i)=>{const m=i!==chosen?'':ok?'is-ok':'is-bad';
        return `<button type="button" class="option ${m}" data-act="check" data-n="${n}" data-i="${i}" aria-pressed="${i===chosen}"${ok?' disabled':''}><span>${esc(o)}</span>${m?icon(ok?'check':'x')+vh(ok?"to'g'ri":'xato'):''}</button>`}).join('')}</div>
      ${chosen<0?'':`<p class="check-why" tabindex="-1" data-why="${n}"><b class="${ok?'is-ok':'is-bad'}">${ok?"To'g'ri.":"Xato, yana urinib ko'ring."}</b> ${esc(c.why)}</p>`}</div>`}).join('')}</section>`;
}
function answerCheck(l,el){
  const n=Number(el.dataset.n),i=Number(el.dataset.i),c=l.checks[n],ok=i===c.a;
  S.saveDraft(l.id,{ans:{['c'+n]:[String(i)]}});
  LessonPlayer.refresh(true);
  if(ok)document.querySelector(`#lpStage [data-why="${n}"]`)?.focus({preventScroll:true}); // variantlar yopildi
  LessonPlayer.announce(`${ok?"To'g'ri.":'Xato.'} ${c.why}`);
}
window.RuleExtras={timelines:timelinesFor,checks:checksFor,answer:answerCheck};

/* ── So'z mashqi ──
   Har so'z bir marta taniladi: 4 tasi juftlashda, qolgani ma'nosini tanlashda. Keyin 4 so'z yoziladi, oxirida xato ketganlari yana bir marta.
   Joy lokal qoralamada: ans['w'+to'plam] = [qadam, ...xato so'zlar (to'plamdagi raqami)], ans['y'+to'plam] = yoziladigan so'zlar.
   Xato so'z darhol SRS navbatiga tushadi. */
const PAIRS=4,WRITES=4;
const draftKey=si=>'w'+si;
const load=(l,si)=>{const[pos=0,...miss]=(S.draft(l.id).ans[draftKey(si)]||[]).map(Number);return{pos,miss}};
const numbers=set=>set.map((_,i)=>i);
/* Ma'nosi qisman bo'lsa ham bir xil so'zlar ("sabab" va "sabab, bois") bitta juftlashga yoki variantlarga birga tushmaydi */
const senses=w=>w.def.toLowerCase().replace(/\(.*?\)/g,' ').split(/[,;/]/).map(x=>x.trim()).filter(Boolean);
const alike=(a,b)=>a.def===b.def||senses(a).some(x=>senses(b).includes(x));
const distinct=(items,max,wordOf,first=[])=>items.reduce((out,x)=>out.length<max&&!out.some(y=>alike(wordOf(x),wordOf(y)))?[...out,x]:out,first);
function pairsOf(set){
  const ids=distinct(shuffleBy(numbers(set),set[0].word+'juft'),PAIRS,i=>set[i]);
  return ids.length>1?ids:[];
}
/* Avval shu mashqda xato ketgan, keyin "Takrorlayman" deyilgan, keyin qolgan so'zlar. Yozish boshlanganda ro'yxat saqlanadi: javoblar uni o'zgartirmasin */
function writesOf(l,si,set,miss,started){
  const saved=S.draft(l.id).ans['y'+si];
  if(saved)return saved.map(Number);
  const rest=shuffleBy(numbers(set),set[0].word),review=rest.filter(i=>getVocabState(l.id,set[i].word)==='review');
  const ids=[...new Set([...miss,...review,...rest])].slice(0,WRITES);
  if(started)S.saveDraft(l.id,{ans:{['y'+si]:ids.map(String)}});
  return ids;
}
function tasksOf(l,si,set,pos,miss){
  const pairs=pairsOf(set),known=[...numbers(set).filter(i=>!pairs.includes(i)).map(i=>({type:'choose',i})),...(pairs.length?[{type:'pairs'}]:[])];
  return[...known,...writesOf(l,si,set,miss,pos>=known.length).map(i=>({type:'write',i})),...miss.map(i=>({type:'write',i,again:true}))];
}
const meanings=(l,w)=>{
  const rest=shuffleBy(l.vocabulary,w.word),near=[...rest.filter(x=>x.pos===w.pos),...rest.filter(x=>x.pos!==w.pos)];
  return shuffleBy(distinct(near,4,x=>x,[w]).map(x=>x.def),w.word+w.def);
};
/* Yozishdagi yordam: birinchi harf. Darsda shu ma'noli boshqa so'z ham shu harfdan boshlansa, farqlaydigan harfgacha: include, involve → "inc" */
function wordHint(l,w){
  const twins=l.vocabulary.filter(x=>x!==w&&alike(x,w));
  let n=1;
  while(n<w.word.length&&twins.some(x=>x.word.startsWith(w.word.slice(0,n))))n++;
  return n===1||n===w.word.length?`Birinchi harfi: ${w.word[0]}`:`Birinchi harflari: ${w.word.slice(0,n)}`;
}
const sameWord=(typed,word)=>[word,...word.split('/')].some(x=>normalizeAnswer(x)===normalizeAnswer(typed));

/* done(): mashq tugadi yoki o'tkazib yuborildi. Tugab bo'lgan bo'lsa null qaytadi */
function drawWordPractice(l,ui,si,done){
  const{mainBtn,textBtn,split,sayBtn,say,optionsHtml,verdict,markWord,posName,wordSets}=LessonParts;
  const set=wordSets(l)[si],{pos,miss}=load(l,si),turn=ui.turn,here=turn?turn.pos:pos;
  const tasks=tasksOf(l,si,set,pos,miss),task=tasks[here];
  if(!task)return null;
  const w=set[task.i];
  const save=p=>S.saveDraft(l.id,{ans:{[draftKey(si)]:[p,...miss].map(String)}});
  const missed=i=>{if(miss.includes(i))return;miss.push(i);markWord(l,set[i].word,false)};
  function answer(ok,given,text){
    if(!ok)missed(task.i);
    save(here+1);
    ui.turn={pos:here,ok,given};
    LessonPlayer.redraw();
    document.querySelector('#lpStage .lp-main')?.focus({preventScroll:true});
    LessonPlayer.announce(text);
  }
  const skip=textBtn("Mashqni o'tkazib yuborish",'skip');
  const meta=`<div class="q-meta"><span>So'z mashqi <span class="num">${here+1} / ${tasks.length}</span></span></div>
    <div class="progress" style="--v:${(here+(turn?1:0))/tasks.length*100}%" aria-hidden="true"><i></i></div>`;
  const after=()=>`${verdict(turn.ok,turn.ok?"To'g'ri":'Xato',[`<b lang="en">${esc(w.word)}</b>: ${esc(w.def)}`,`<span class="muted" lang="en">${esc(w.ex)}</span>`,!turn.ok&&!task.again&&'<span class="muted">Bu so\'z oxirida yana keladi va takrorlash navbatiga tushdi.</span>'])}
    <div class="pan-act">${mainBtn(here<tasks.length-1?'Davom etish':'Yakunlash','next','')}</div>`;
  const before=(hint,act='')=>`<h2>So'z mashqi</h2><p class="pan-hint">${hint}</p><p class="is-warn" id="qNeed" hidden>Avval so'zni yozing. Bilmasangiz «Bilmayman»ni bosing.</p><div class="pan-act">${act}<div class="pan-links">${act?textBtn('Bilmayman','unknown'):''}${skip}</div></div>`;
  const on={
    say(el){say(el.dataset.text)},
    skip(){ui.turn=ui.pairs=null;done()},
    next(){
      ui.turn=ui.pairs=null;
      if(here<tasks.length-1)LessonPlayer.redraw();else done();
    }
  };

  if(task.type==='choose'){
    const opts=meanings(l,w);
    const main=`${meta}<h1 class="q-task">Ma'nosini tanlang</h1>
      <div class="word-top w-ask"><p class="q-text" id="qText" lang="en" tabindex="-1" data-focus>${esc(w.word)}</p>${sayBtn(w.word)}</div>
      ${optionsHtml(opts,turn?opts.indexOf(turn.given):-1,k=>!turn?'':opts[k]===w.def?'is-ok':opts[k]===turn.given?'is-bad':'',!!turn,'uz')}`;
    return{html:split(main,turn?after():before("So'zni o'qing yoki tinglang, keyin ma'nosini tanlang."),'is-q'),
      on:{...on,pick(el){const v=opts[Number(el.dataset.i)],ok=v===w.def;answer(ok,v,ok?"To'g'ri.":`Xato. To'g'ri javob: ${w.def}.`)}}};
  }

  if(task.type==='write'){
    const main=`${meta}<h1 class="q-task">${task.again?'Yana bir marta: so\'zni yozing':'So\'zni inglizcha yozing'}</h1>
      <p class="q-text is-mid" id="qText" tabindex="-1">${esc(w.def)} <span class="q-hint">(${esc(posName(w.pos))})</span></p>
      ${turn?`<p class="sent ${turn.ok?'is-ok':'is-bad'}" lang="en">${vh('Sizning javobingiz: ')}${esc(turn.given||'—')}</p>`
        :`<div class="q-line"><input class="input" data-q="w${si}_${here}" data-n="0" data-focus lang="en" placeholder="${esc(wordHint(l,w))}" aria-label="Inglizcha so'z. ${esc(wordHint(l,w))}" aria-describedby="qText" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="60"></div>`}`;
    const give=v=>{const ok=sameWord(v,w.word);answer(ok,v,ok?"To'g'ri.":`Xato. To'g'ri javob: ${w.word}.`)};
    return{html:split(main,turn?after():before("Ma'nosiga qarab so'zni yozing. Javobdan keyin misoli chiqadi.",mainBtn('Tekshirish','check','')),'is-q'),
      on:{...on,unknown(){give('')},check(){
        const el=document.querySelector('#lpStage input[data-n]'),v=el.value.trim();
        if(v){give(v);return}
        document.getElementById('qNeed').hidden=false;el.focus();LessonPlayer.announce("Avval so'zni yozing");
      }}};
  }

  const p=ui.pairs||(ids=>ui.pairs={ids,right:shuffleBy(ids,ids.map(i=>set[i].def).join()),ok:[],sel:null,bad:null})(pairsOf(set));
  const button=(side,i)=>{
    const ok=p.ok.includes(i),bad=p.bad&&p.bad[side]===i,sel=p.sel&&p.sel.side===side&&p.sel.i===i;
    return `<button type="button" class="option ${ok?'is-ok':bad?'is-bad':''}" data-act="${side==='a'?'pairWord':'pairMeaning'}" data-k="${i}" aria-pressed="${!!sel}"${ok?' disabled':''}${side==='a'?' lang="en"':''}><span>${esc(side==='a'?set[i].word:set[i].def)}</span>${ok?icon('check')+vh('topildi'):''}</button>`;
  };
  const tap=side=>el=>{
    const i=Number(el.dataset.k);
    p.bad=null;
    if(!p.sel||p.sel.side===side)p.sel=p.sel&&p.sel.i===i?null:{side,i};
    else{
      const a=side==='a'?i:p.sel.i,b=side==='a'?p.sel.i:i;
      p.sel=null;
      if(a===b){p.ok.push(a);LessonPlayer.announce(`To'g'ri: ${set[a].word}, ${set[a].def}`)}
      else{p.bad={a,b};missed(a);save(here);LessonPlayer.announce('Mos emas')}
    }
    if(p.ok.length<p.ids.length){LessonPlayer.refresh(true);return}
    answer(true,'',"Hamma juft topildi.");
  };
  const main=`${meta}<h1 class="q-task" id="qText" tabindex="-1">So'z va ma'nosini juftlang</h1>
    <div class="pairs"><div role="group" aria-label="So'zlar">${p.ids.map(i=>button('a',i)).join('')}</div><div role="group" aria-label="Ma'nolar">${p.right.map(i=>button('b',i)).join('')}</div></div>`;
  const pan=turn?`${verdict(true,'Hammasi topildi',[])}<div class="pan-act">${mainBtn('Davom etish','next','')}</div>`:before("Avval so'zni, keyin ma'nosini bosing. Xato bo'lsa, yana urinib ko'ring.");
  return{html:split(main,pan,'is-q'),on:{...on,pairWord:tap('a'),pairMeaning:tap('b')}};
}
window.WordPractice={draw:drawWordPractice,reset:(l,si)=>S.saveDraft(l.id,{ans:{[draftKey(si)]:null,['y'+si]:null}})};
})();
