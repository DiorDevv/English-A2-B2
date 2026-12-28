/* ── Dars bosqichlari ekranlari ── (qobiq va ekran shartnomasi: js/lesson-player.js)
   Nazariya HTML'idan boshqa hamma matn (savol, so'z, izoh, foydalanuvchi yozgani) esc() orqali chiqadi. */
(function(){
const S=LessonState,PASS=80,WORD_SET=10,EX_PAGE=4,TEST_SECONDS=120;
const list=(l,k)=>Array.isArray(l[k])?l[k]:[];
const chunk=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));
/* So'z to'plamlari. Mashqli darsda oxirgi to'plam 3-6 so'zlik bo'lib qolmasin uchun so'zlar teng bo'linadi: 23 → 8, 8, 7 */
function wordSets(l){
  const words=list(l,'vocabulary'),n=words.length,k=Math.ceil(n/WORD_SET);
  return l.practice?Array.from({length:k},(_,i)=>words.slice(Math.ceil(i*n/k),Math.ceil((i+1)*n/k))):chunk(words,WORD_SET);
}
const setEnd=(sets,k)=>sets.slice(0,k+1).reduce((n,s)=>n+s.length,0);
const at=(l,slug,max)=>Math.min(S.view(l.id).at[slug]||0,Math.max(0,max));
const redraw=()=>LessonPlayer.redraw();
const canSpeak=()=>'speechSynthesis' in window;

/* ── Umumiy bo'laklar ── */
const mainBtn=(label,act='next',ic='next')=>`<button type="button" class="btn lp-main" data-act="${act}">${label}${ic?icon(ic):''}</button>`;
const textBtn=(label,act,attrs='')=>`<button type="button" class="btn-text" data-act="${act}" ${attrs}>${label}</button>`;
const foot=(left,right)=>`<div class="lp-foot"><div class="lp-foot-in">${left||''}${right}</div></div>`;
const split=(main,pan,cls='')=>`<div class="sp ${cls}"><div class="sp-main">${main}</div><aside class="pan">${pan}</aside></div>`;
const sayBtn=(text,label='Tinglash')=>canSpeak()?`<button type="button" class="icon-btn say" data-act="say" data-text="${esc(text)}" aria-label="${label}: ${esc(text)}">${icon('sound')}</button>`:'';
/* speakText gapirayotganda bosilsa faqat to'xtatadi: boshqa gap tanlangan bo'lsa u darhol o'qilsin */
function say(text){
  if(isSpeaking){window.speechSynthesis.cancel();isSpeaking=false}
  speakText(text,null);
}
const goOn=slug=>'Davom etish: '+LessonSteps[slug].name;

/* ── Nazariya HTML'i: emoji o'rniga ikonka, jadval tor ekranda kartochka bo'ladi (data o'zgarmaydi) ── */
const EMOJI=/(\p{Extended_Pictographic})\uFE0F?\s*/gu;
const ROW_LABEL=/^(Tasdiq|Inkor|So'roq|Doim|Mumkin|Xayoliy)/;
const MARKS={'✅':['check','is-ok',"To'g'ri: "],'❌':['x','is-bad','Xato: ']};
function theoryHtml(html){
  const tpl=document.createElement('template');
  tpl.innerHTML=html||'';
  const root=tpl.content;
  root.querySelectorAll('.warning-icon').forEach(el=>{el.innerHTML=icon(/💡|🎉/u.test(el.textContent)?'info':'warn')});
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{
    const text=node.data;
    if(text.search(EMOJI)<0)return;
    const out=document.createElement('template');
    let last=0,html='';
    text.replace(EMOJI,(m,ch,i)=>{
      const rest=text.slice(i+m.length),mark=!ROW_LABEL.test(rest)&&MARKS[ch];
      html+=esc(text.slice(last,i))+(mark?`<span class="mark ${mark[1]}">${icon(mark[0])}<span class="vh">${mark[2]}</span></span>`:'');
      last=i+m.length;
    });
    out.innerHTML=html+esc(text.slice(last));
    node.replaceWith(out.content);
  });
  root.querySelectorAll('table').forEach(t=>{
    const heads=[...t.querySelectorAll('th')].map(th=>th.textContent.trim());
    t.className='table lesson-table';t.setAttribute('role','table'); // display o'zgarganda ham jadval bo'lib o'qilsin
    t.querySelectorAll('tr').forEach(tr=>{
      tr.setAttribute('role','row');
      if(tr.querySelector('th'))tr.classList.add('is-head');
      [...tr.children].forEach((c,i)=>{
        const head=c.tagName==='TH';
        c.setAttribute('role',head?'columnheader':'cell');
        if(!head&&heads[i])c.dataset.label=heads[i];
      });
    });
    const wrap=document.createElement('div');wrap.className='table-wrap';
    t.replaceWith(wrap);wrap.append(t);
  });
  const box=document.createElement('div');box.append(root);
  return box.innerHTML;
}

/* ── Qoida kartalari ── */
const cardCache=new WeakMap();
function rules(l){
  if(!cardCache.has(l))cardCache.set(l,buildRuleCards(l));
  return cardCache.get(l);
}
function ruleBody(c){
  if(c.kind==='formulas')return `
    ${c.formulas.length?`<dl class="formulas">${c.formulas.map(f=>`<div><dt>${esc(f.label)}</dt><dd>${f.text.split(' | ').map(t=>`<span>${esc(t)}</span>`).join('')}</dd></div>`).join('')}</dl>`:''}
    ${c.tips.length?`<h2>Maslahatlar</h2><ul class="tips">${c.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}`;
  if(c.kind==='mistakes')return `<ul class="mistakes">${c.mistakes.map(m=>`
    <li><p class="is-bad">${icon('x')}<span><span class="vh">Xato: </span>${esc(m.mistake)}</span></p>
      <p class="is-ok">${icon('check')}<span><span class="vh">To'g'ri: </span>${esc(m.correction)}</span></p>
      ${m.explanation?`<p class="muted">${esc(m.explanation)}</p>`:''}</li>`).join('')}</ul>`;
  return `<div class="theory">${theoryHtml(c.html)}</div>`;
}
/* Savoldan chiqmasdan qoidani ko'rish */
function showRule(n,l=currentLesson){
  const c=rules(l)[n-1];
  if(c)openModal({id:'lessonRuleModal',sheet:true,title:c.title,body:`<div class="rule-body">${ruleBody(c)}${RuleExtras.timelines(l,n)}</div>`,actions:[{label:LessonPlayer.step==='natija'?'Natijaga qaytish':'Savolga qaytish',primary:true}]});
}
window.showLessonRule=(l,n)=>showRule(n,l); // Takrorlash ekrani (js/review-view.js)
const ruleBtn=n=>n?textBtn("Qoidani ko'rish",'rule',`data-rule="${n}"`):'';
const ruleAct=el=>showRule(Number(el.dataset.rule));

/* ── Savol matni ── */
/* "Manba gap → javob gapi": manba kichikroq, javob gapi katta chiqadi */
function questionParts(q,info,fromExercise){
  const segs=[...info.segments],arrow=segs[0].lastIndexOf('→');
  let source='';
  if(arrow>=0){source=segs[0].slice(0,arrow).trim();segs[0]=segs[0].slice(arrow+1).trimStart()}
  // "(beautiful/beautifully)": variantlar tugmada turibdi, gapda takrorlanmaydi
  if(info.kind==='choice'&&!fromExercise)segs[1]=segs[1].replace(/^\s*\([^()]*\/[^()]*\)/,'');
  return{source,segs,inline:/_{2,}/.test(q.q)&&info.kind!=='sentence'};
}
const segText=s=>esc(s).replace(/\(([^()]*)\)/g,'<span class="q-hint">($1)</span>');
const sizeOf=n=>n<=46?'':n<=80?' is-mid':' is-long';
function questionHtml(p,slot,attrs){
  const text=p.segs.map((s,i)=>segText(s)+(p.inline&&i<p.segs.length-1?slot(i):'')).join('');
  return `${p.source?`<p class="q-src" lang="en">${segText(p.source)}</p>`:''}
    <p class="q-text${sizeOf(p.segs.join('').length)}" id="qText" tabindex="-1" ${attrs}>${text}</p>
    ${p.inline?'':`<div class="q-line">${slot(0)}</div>`}`;
}
/* mark(i): '' | 'is-ok' | 'is-bad' */
function optionsHtml(opts,chosen,mark,locked,lang='en'){
  return `<div class="opts" role="group" aria-labelledby="qText">${opts.map((o,i)=>{
    const m=mark(i);
    return `<button type="button" class="option ${m}" data-act="pick" data-i="${i}" aria-pressed="${i===chosen}"${locked?' disabled':''}><kbd aria-hidden="true">${i+1}</kbd><span lang="${lang}">${esc(optionLabel(o))}</span>${m?icon(m==='is-ok'?'check':'x')+`<span class="vh">${m==='is-ok'?"to'g'ri javob":'siz tanlagan, xato'}</span>`:''}</button>`}).join('')}</div>`;
}
const ticks=marks=>`<div class="q-ticks" aria-hidden="true">${marks.map(m=>`<i class="${m}"></i>`).join('')}</div>`;
/* Javobdan keyingi panel: hukm, to'g'ri javob, nega shunday */
function verdict(ok,title,lines){
  return `<h2 class="verdict ${ok?'is-ok':'is-bad'}">${icon(ok?'check':'x')}${title}</h2>${lines.filter(Boolean).map(t=>`<p>${t}</p>`).join('')}`;
}

/* ── Mashq ── */
const canQueue=()=>typeof qzTrackEx==='function'; // js/srs-flashcards.js: mashq savolini Takrorlash navbatiga qo'yadi
function exFlat(l){return list(l,'exercises').flatMap((e,ei)=>e.questions.map((q,qi)=>({e,ei,q,qi,key:ei+'_'+qi})))}
/* Olingan mukofotlar ro'yxati serverga ketmaydi, shuning uchun guruh (va butun mashq) mukofotini faqat uning oxirgi ochiq savoliga
   javob bergan qurilma oladi: javoblar ikki qurilmaga bo'linsa ham bunday qurilma bitta. Shu yerda yopilganlar qoralamada: ans.g.
   Bu ro'yxatsiz (eski) qoralamada hamma javobi shu yerda yozilgan guruh shu yerda yopilgan hisoblanadi */
const ALL='all';
function closedHere(l,marks){
  const flat=exFlat(l),ans=S.draft(l.id).ans,parts=[[ALL,flat],...list(l,'exercises').map((_,ei)=>[String(ei),flat.filter(f=>f.ei===ei)])];
  const full=parts.filter(([,a])=>a.every(f=>marks[flat.indexOf(f)]!=='0')),here=full.filter(([,a])=>a.every(f=>ans[f.key])).map(([id])=>id);
  return{ids:ans.g||here,here,full:full.map(([id])=>id)};
}
/* i-savolga birinchi marta javob berildi. Bosqich boshqa qurilmada tugagan bo'lsa (darsga savol qo'shilgan), faqat hamma javobi shu yerda yozilgani yopiladi */
function closeGroups(l,marks,i){
  const{ids,here,full}=closedHere(l,marks),own=[ALL,String(exFlat(l)[i].ei)],may=S.view(l.id).seen.includes('mashq')?here:full;
  S.saveDraft(l.id,{ans:{g:[...new Set([...ids,...own.filter(id=>may.includes(id))])]}});
}
function finishExercises(l,marks){
  const flat=exFlat(l),first=marks.filter(m=>m==='1').length,{ids}=closedHere(l,marks);
  if(ids.includes(ALL))xpAward('exercise',l.title+' — mashq',Math.round(first/flat.length*100));
  list(l,'exercises').forEach((e,ei)=>{
    const own=marks.filter((_,i)=>flat[i].ei===ei),pct=Math.round(own.filter(m=>m==='1').length/own.length*100);
    if(pct>=PASS&&ids.includes(String(ei)))xpEngine.awardOnce(l.id,'exercise_bonus_'+ei,'exercise',xpEngine.RULES.exercise.bonus80,`${l.title} — ${e.title}, bonus ${pct}%`);
  });
}
function exerciseSummary(l,flat,order,marks,ui){
  const first=marks.filter(m=>m==='1').length,open=marks.filter(m=>m==='2').length,fixed=marks.filter(m=>m==='3').length;
  const look={1:['is-ok','check',"To'g'ri"],3:['is-rev','repeat',"Qaytarishda to'g'ri"],2:['is-bad','x','Xato']};
  const lead=open?`${open} ta savol hali xato turibdi. Izohini o'qib, yana bir ishlab ko'ring: testda shu qoidalar qaytadi.`
    :fixed?`Xato ketgan ${fixed} ta savolni qaytarishda to'g'ri topdingiz. Bu qoidalarni testda yana bir sinab ko'rasiz.`
    :"Bu darsning qoidalari joyida. Endi ularni gapirib ko'ring.";
  const html=`<div class="lp-col"><h1 tabindex="-1">${flat.length} savoldan ${first} tasi birinchi urinishda to'g'ri</h1>
    <p class="ld">${lead}</p>
    <ol class="rows q-list">${order.map(i=>[flat[i],i]).map(([f,i])=>`<li><button type="button" class="row" data-act="open" data-i="${i}">
      <span class="${look[marks[i]][0]}">${icon(look[marks[i]][1])}<span class="vh">${look[marks[i]][2]}</span></span>
      ${sentenceKind(f.e)?`<span class="grow"><span lang="en">${esc(f.q.a)}</span><br><span class="muted">${esc(f.q.q)}</span></span>`
        :`<span class="grow" lang="en">${esc(f.q.q.replace(/_{2,}/g,'…'))}</span><span class="track-m" lang="en">${esc(checkAnswer(f.q,[]).expected)}</span>`}</button></li>`).join('')}</ol></div>
    ${foot(open?textBtn('Xatolarni qaytarish','redo'):'',mainBtn(goOn('gapirish')))}`;
  /* Kunlik XP chegarasi to'lgan kuni mukofot berilmagan bo'lsa shu yerda olinadi (awardOnce takrorlamaydi) */
  return{html,ready(){finishExercises(l,marks)},on:{
    open(el){ui.look=true;S.setAt(l.id,'mashq',Number(el.dataset.i));redraw()},
    redo(){startRedo(l,flat,order,marks)}}};
}
/* Xatolar qaytarig'i: joy REDO+savol raqami bo'lib saqlanadi. Har xato savol bir marta qaytadi: to'g'ri bo'lsa
   belgisi 2→3, yana xato bo'lsa 2 qoladi va Takrorlash navbatiga (qzTrackEx) tushadi.
   Qoralamadagi 'r'+kalit: shu qaytariqda javob berilgan, sahifa yangilansa savol javobi bilan ochiladi */
const REDO=1000;
/* at.mashq — savolning data'dagi raqami (ex satridagi o'rni), ko'rsatilish tartibi esa exerciseOrder: yangi turlarsiz eski
   versiyada ishlayotgan qurilma ham shu joyni to'g'ri tushunadi. Ochiq savol bo'lsa doim navbatdagi birinchi ochiq savol
   chiqadi; javob berilgani faqat izohi shu qurilmada turgan yoki "Oldingi savol" bilan kelingan (ui.back) bo'lsa ko'rinadi.
   Qaytadi: {i, redo}, i=savollar soni bo'lsa xulosa */
function exercisePlace(l,flat,order,marks,ui){
  const pos=S.view(l.id).at.mashq||0,total=flat.length,free=order.find(i=>marks[i]==='0');
  if(pos>=REDO&&'23'.includes(marks[pos-REDO]||' '))return{i:pos-REDO,redo:true};
  if(free===undefined)return{i:Math.min(pos,total)};
  return{i:pos<total&&marks[pos]!=='0'&&(ui.back||S.draft(l.id).ans[flat[pos].key])?pos:free};
}
function startRedo(l,flat,order,marks){
  S.saveDraft(l.id,{ans:Object.fromEntries(flat.map(f=>['r'+f.key,null]))});
  S.setAt(l.id,'mashq',REDO+order.find(i=>marks[i]==='2'));redraw();
}
function drawExercises(l,ui){
  const flat=exFlat(l),total=flat.length;
  if(!total)return emptyStep('Bu darsda mashq yo\'q');
  const order=exerciseOrder(l),marks=[...S.view(l.id,{ex:total}).ex],{i:now,redo}=exercisePlace(l,flat,order,marks,ui);
  const freeQ=()=>order.find(i=>marks[i]==='0')??-1;
  if(now<total)return drawAt(now);
  ui.look=false;
  return exerciseSummary(l,flat,order,marks,ui);

  function drawAt(i){
    const k=order.indexOf(i); // ekrandagi raqami
    const{e,q,key}=flat[i],info=questionInfo(q,e),drafts=S.draft(l.id).ans,again=redo&&!drafts['r'+key],saved=again?null:drafts[key];
    const values=Array.isArray(saved)?saved.map(String):null;
    const answered=marks[i]!=='0'&&!again,typed=sentenceKind(e);
    const result=answered?checkAnswer(q,values||[],e):null;
    /* Boshqa qurilmada javob berilgan: yozilgan matn bu yerda yo'q, belgi va to'g'ri javob ko'rsatiladi */
    const known=answered&&values,ok=answered&&(known?result.ok:marks[i]!=='2'),expected=result?result.expected:'';
    const p=questionParts(q,info,!!(q.opts||e.opts));
    const slot=n=>{
      if(info.kind==='choice'){
        const text=ok||!answered?(known?values[0]:answered?expected:''):expected;
        return p.inline?`<span class="gap ${answered?'is-ok':''}">${text?esc(optionLabel(text)):'<span class="vh">bo\'sh joy</span>&nbsp;'}</span>`:'';
      }
      if(answered){
        const right=!known||result.parts[n],shown=known?values[n]||'—':expected.split(' … ')[info.blanks>1?n:0]||expected;
        return `<span class="gap ${right?'is-ok':'is-bad'}">${esc(shown)}</span>`;
      }
      const label=info.kind==='sentence'?'To\'liq gap':info.blanks>1?`${n+1}-bo'sh joy`:'Javobingiz';
      const attrs=`data-q="${key}" data-n="${n}" lang="en" aria-label="${label}" aria-describedby="qText" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="200" value="${esc(values?values[n]||'':'')}" ${n?'':'data-focus'}`;
      return p.inline?`<input class="input-gap" size="8" ${attrs}>`:`<input class="input" placeholder="${label}" ${attrs}>`;
    };
    const wrong=marks.filter(m=>m==='2').length,nextWrong=order.slice(k+1).find(n=>marks[n]==='2')??-1;
    /* Hammasiga javob berilgach (yoki ro'yxatdan ochilganda) oldinda savol qolmaydi */
    const over=ui.look||(freeQ()<0&&(ui.fresh||k===total-1));
    const nextLabel=redo?(nextWrong>=0?'Keyingi savol':'Natijani ko\'rish'):!over?'Keyingi savol':ui.look?"Ro'yxatga qaytish":wrong?`Xatolarni qaytarish: ${wrong} ta`:'Natijani ko\'rish';
    /* To'liq gap savoli: order'da qo'yilgan so'zlar qoralamada 'o'+kalit bilan turadi */
    const picked=typed==='order'?(drafts['o'+key]||[]).map(Number):[];
    const task={kind:typed,q,id:'qText',key,mute:ui.mute,picked,value:values?values[0]:'',done:answered?(known?{values,result}:{}):null};
    const pick=info.kind==='choice'?optionsHtml(info.options,known?info.options.findIndex(o=>o===values[0]):-1,
      k=>!answered?'':checkAnswer(q,[info.options[k]]).ok?'is-ok':known&&info.options[k]===values[0]?'is-bad':'',answered):'';
    const main=`<div class="q-meta"><span>${redo?`Xatolar qaytarig'i`:`Savol <span class="num">${k+1} / ${total}</span>`}</span>${redo?`<span class="num">${k+1}-savol</span>`:k&&!ui.look?textBtn('Oldingi savol','prevQ'):''}</div>
      ${ticks(order.map(n=>({1:'is-ok',2:'is-bad',3:'is-rev'}[marks[n]]||'')+(n===i?' is-now':'')))}
      <h1 class="q-task">${esc(e.title)}</h1>${e.desc?`<p class="q-desc">${esc(e.desc)}</p>`:''}
      ${typed?SentenceTask.html(task):questionHtml(p,slot,answered||info.kind==='choice'?'lang="en" data-focus':'lang="en"')}${pick}`;
    const why=q.why?esc(q.why):'';
    const pan=answered?`${verdict(ok,ok?(marks[i]==='3'?"Endi to'g'ri":"To'g'ri"):'Xato',[
        typed?`<span class="right"><span>${ok?'':"To'g'ri javob: "}${known?SentenceTask.right(result):`<b lang="en">${esc(expected)}</b>`}</span>${sayBtn(expected)}</span>`:!ok&&`To'g'ri javob: <b lang="en">${esc(expected)}</b>`,
        !ok&&known&&result.near==='apostrophe'&&"Faqat apostrof tushib qolgan: shuni qo'shsangiz bo'ldi.",why,
        !ok&&!ui.look&&(redo?canQueue()&&"<span class=\"muted\">Takrorlash navbatiga qo'shildi, keyinroq yana chiqadi.</span>":'<span class="muted">Bu savol oxirida yana keladi.</span>')])}
        <div class="pan-act">${mainBtn(nextLabel,'next','')}<div class="pan-links">${ruleBtn(q.rule??e.rule)}</div></div>`
      :`<h2>Izoh</h2><p class="pan-hint">Javob berganingizdan keyin shu yerda to'g'ri javob va sababi chiqadi.</p>
        <p class="q-need is-warn" id="qNeed" hidden>${typed==='order'?"Avval so'zlardan gap tuzing":'Avval javobni yozing'}. Bilmasangiz «Javobni ko'rish»ni bosing.</p>
        <div class="pan-act">${info.kind==='choice'?'':mainBtn('Tekshirish','check','')}<div class="pan-links">${info.kind==='choice'?'':textBtn("Javobni ko'rish",'reveal')}${ruleBtn(q.rule??e.rule)}</div></div>`;

    const inputs=()=>[...document.querySelectorAll('#lpStage :is(input,textarea)[data-n]')];
    /* Javob darhol yoziladi: shu ondan sahifa yangilansa ham savol javobi bilan ochiladi */
    function answer(vals){
      if(typed)vals=SentenceTask.values(typed==='order'?SentenceTask.sentenceOf(q,picked):vals[0]||'');
      const r=checkAnswer(q,vals,e);
      S.saveDraft(l.id,{ans:{[key]:vals,['o'+key]:null,...(redo&&{['r'+key]:['1']})}});
      S.setAt(l.id,'mashq',redo?REDO+i:i);
      const all=marks.filter((m,k)=>k!==i&&m==='0').length===0,wasLeft=marks[i]==='0';
      marks[i]=S.markEx(l.id,i,r.ok,total)||marks[i];
      if(wasLeft)closeGroups(l,marks,i);
      if(all&&wasLeft)finishExercises(l,marks);
      if(redo&&!r.ok&&canQueue())qzTrackEx(l.id,flat[i].ei,flat[i].qi,false);
      ui.fresh=true;ui.back=false;
      LessonPlayer.redraw();
      document.querySelector('#lpStage .lp-main')?.focus({preventScroll:true});
      if(typed)SentenceTask.showAnswer(document.getElementById('lpStage'));
      LessonPlayer.announce((r.ok?"To'g'ri. ":`Xato. To'g'ri javob: ${r.expected}. `)+(q.why||''));
    }
    const step=(n,back=false)=>{S.setAt(l.id,'mashq',n);ui.fresh=false;ui.back=back;redraw()};
    function place(el,now){
      const{act,i:word}=el.dataset;
      S.saveDraft(l.id,{ans:{['o'+key]:now.map(String)}});
      LessonPlayer.refresh(true);
      SentenceTask.focusWord(document.getElementById('lpStage'),act,word);
      LessonPlayer.announce(SentenceTask.sentenceOf(q,now)||"Gap bo'sh");
    }
    return{html:split(main,pan,'is-q'),
      ready(){
        if(answered||info.kind==='choice')return;
        inputs().forEach(el=>el.addEventListener('input',()=>{
          document.getElementById('qNeed').hidden=true;
          if(!redo)S.saveDraft(l.id,{ans:{[key]:inputs().map(x=>x.value)}});
        }));
        /* Gap maydoni ikki qatorli, lekin Enter tekshiradi: javob bitta gap */
        if(typed)inputs().forEach(el=>el.addEventListener('keydown',ev=>{
          if(ev.key!=='Enter'||ev.isComposing)return;
          ev.preventDefault();
          if(!ev.repeat)document.querySelector('#lpStage .lp-main').click();
        }));
      },
      on:{
        pick(el){answer([info.options[Number(el.dataset.i)]])},
        check(){
          if(typed==='order'&&!picked.length){document.getElementById('qNeed').hidden=false;LessonPlayer.announce("Avval so'zlardan gap tuzing");return}
          const els=inputs(),empty=els.find(x=>!x.value.trim());
          if(empty){
            // Ikki bo'shliqda Enter keyingi maydonga olib o'tadi
            const moved=empty!==document.activeElement&&els.some(x=>x.value.trim());
            document.getElementById('qNeed').hidden=moved;
            if(!moved)LessonPlayer.announce("Avval javobni yozing");
            empty.focus();return;
          }
          answer(els.map(x=>x.value.trim()));
        },
        reveal(){answer(inputs().map(x=>x.value.trim()))},
        rule:ruleAct,
        say(el){say(el.dataset.text)},
        hear(el){SentenceTask.speak(q.a,!!el.dataset.slow)},
        mute(){ui.mute=!ui.mute;redraw()},
        put:el=>place(el,[...picked,Number(el.dataset.i)]),
        take:el=>place(el,picked.filter(k=>k!==Number(el.dataset.i))),
        prevQ(){step(order[k-1],true)},
        next(){
          if(redo)step(nextWrong>=0?REDO+nextWrong:total);
          else if(!over)step(ui.fresh||k===total-1?freeQ():order[k+1],ui.back);
          else if(ui.look||!wrong)step(total);
          else{ui.fresh=false;startRedo(l,flat,order,marks)}
        }
      }};
  }
}

/* ── Test ── */
/* Vaqt faqat Test ekrani ochiq turganda ketadi. Qolgan sekund qoralamada (draft.left): har 5 s da, ekrandan
   chiqishda va sahifa yopilishida yoziladi, shuning uchun yangilash vaqtni qaytadan boshlamaydi */
let clockTimer=null,saveClock=null;
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function startClock(l){
  stopClock();
  let left=Math.min(S.draft(l.id).left??Infinity,l.quiz.length*TEST_SECONDS);
  const end=Date.now()+left*1000;
  /* Boshqa tabda user almashgan yoki dars qaytadan boshlangan bo'lsa bu vaqt endi begona */
  const{r}=S.draft(l.id);
  saveClock=()=>{if(ownerOk()&&S.draft(l.id).r===r)S.saveDraft(l.id,{left})};
  const tick=()=>{
    left=Math.max(0,Math.ceil((end-Date.now())/1000));
    const el=document.getElementById('quizTimer');
    if(el){el.textContent=clockText(left);el.classList.toggle('is-low',left<=60)}
    if(left===60)LessonPlayer.announce('Bir daqiqa qoldi');
    if(left>0){if(left%5===0)saveClock();return}
    resetClock(l.id);
    if(Object.keys(quizAnswers).length){window.toast("Vaqt tugadi, test topshirildi",'warning');submitQuiz()}
    else{window.toast("Vaqt tugadi. Javob belgilanmagani uchun test boshidan boshlandi",'warning');redraw()}
  };
  clockTimer=setInterval(tick,1000);tick();
}
function stopClock(){
  clearInterval(clockTimer);clockTimer=null;
  if(saveClock)saveClock();
  saveClock=null;
}
function resetClock(id){saveClock=null;stopClock();S.saveDraft(id,{left:null})}
window.addEventListener('pagehide',()=>{if(saveClock)saveClock()});

function quizMarks(l){return l.quiz.map((q,i)=>quizAnswers[i]===q.a)}
function drawTest(l,ui){
  const total=list(l,'quiz').length;
  if(!total)return emptyStep('Bu darsda test yo\'q');
  const review=quizSubmitted,i=review?ui.at??Math.max(0,l.quiz.findIndex((x,k)=>quizAnswers[k]!==x.a)):at(l,'test',total-1),q=l.quiz[i],chosen=quizAnswers[i];
  const ok=chosen===q.a,given=Object.keys(quizAnswers).length;
  const p={source:'',segs:[q.q],inline:true};
  const move=n=>{if(review)ui.at=n;else S.setAt(l.id,'test',n);redraw()};
  const main=`<div class="q-meta"><span>Savol <span class="num">${i+1} / ${total}</span></span>${i?textBtn('Oldingi savol','prevQ'):''}
      ${review?'':`<span class="q-time">${icon('clock')}<span class="vh">Qolgan vaqt: </span><span class="num" id="quizTimer" role="timer"></span></span>`}</div>
    ${ticks(l.quiz.map((x,k)=>(review?(quizAnswers[k]===x.a?'is-ok':'is-bad'):quizAnswers[k]!==undefined?'is-set':'')+(k===i?' is-now':'')))}
    <h1 class="q-task">${review?'Topshirilgan test':'Bitta javobni tanlang'}</h1>
    ${questionHtml(p,()=>'','data-focus')}
    ${optionsHtml(q.opts,chosen??-1,k=>!review?'':k===q.a?'is-ok':k===chosen?'is-bad':'',review)}`;
  const last=i===total-1;
  const pan=review?`${verdict(ok,ok?"To'g'ri":chosen===undefined?'Javob berilmagan':'Xato',[!ok&&`To'g'ri javob: <b lang="en">${esc(q.opts[q.a])}</b>`,q.why&&esc(q.why)])}
      <div class="pan-act">${last?mainBtn('Natijaga qaytish','result',''):mainBtn('Keyingi savol','next','')}<div class="pan-links">${ruleBtn(q.rule)}${textBtn('Testni qayta topshirish','retake')}</div></div>`
    :`<h2>Test</h2><p class="pan-hint">Javoblar oxirida birga tekshiriladi. Darsni tugatish uchun ${PASS}% kerak.</p>
      <p class="pan-count" id="quizGiven">${givenText(given,total)}</p>
      <div class="pan-act">${last?mainBtn('Testni yakunlash','submit',''):mainBtn('Keyingi savol','next','')}</div>`;
  return{html:split(main,pan,'is-q'),
    ready(){if(!review)startClock(l)},
    leave:stopClock,
    on:{
      pick(el){selectQuiz(i,Number(el.dataset.i))},
      next(){move(i+1)},
      prevQ(){move(i-1)},
      rule:ruleAct,
      retake,
      result(){LessonPlayer.go('natija')},
      submit(){
        const free=l.quiz.map((_,k)=>k).filter(k=>quizAnswers[k]===undefined);
        if(!free.length||free.length===total){submitQuiz();return}
        openModal({id:'lessonSubmitModal',title:`${free.length} ta savol javobsiz qoldi`,
          body:`<p>Javobsiz savol xato hisoblanadi: ${free.map(k=>k+1).join(', ')}-savol.</p>`,
          actions:[{label:'Baribir yakunlash',onClick(close){close();submitQuiz()}},{label:"Javobsiziga o'tish",primary:true,onClick(close){close();move(free[0])}}]});
      }
    }};
}
const givenText=(n,total)=>!n?'Hali javob belgilanmagan.':n===total?'Hamma savolga javob berildi.':`${n} ta savolga javob berildi, ${total-n} ta qoldi.`;

window.selectQuiz=function(qi,oi){
  const l=currentLesson;
  if(quizSubmitted||!l||!l.quiz)return;
  quizAnswers[qi]=oi;
  S.pickQuiz(l.id,qi,oi,l.quiz.length);
  if(LessonPlayer.step!=='test'||at(l,'test',l.quiz.length-1)!==qi)return;
  document.querySelectorAll('#lpStage .option').forEach((o,i)=>o.setAttribute('aria-pressed',i===oi));
  document.querySelectorAll('#lpStage .q-ticks i')[qi]?.classList.add('is-set');
  const n=document.getElementById('quizGiven');
  if(n)n.textContent=givenText(Object.keys(quizAnswers).length,l.quiz.length);
};

window.submitQuiz=function(){
  const l=currentLesson;
  if(quizSubmitted||!l||!l.quiz)return;
  if(!Object.values(quizAnswers).some(a=>a!==undefined)){window.toast('Avval test savollariga javob bering!','warning');return}
  quizSubmitted=true;resetClock(l.id);
  const marks=quizMarks(l),pct=Math.round(marks.filter(Boolean).length/marks.length*100);
  S.submitQuiz(l.id,marks.length,quizAnswers);
  marks.forEach((ok,qi)=>qzTrack(l.id,qi,ok));
  if(typeof updateGoal==='function'){const g=getTodayGoals?.()||{quiz:0};updateGoal('quiz',(g.quiz||0)+1)}
  recordActivity('quiz');
  recordScore(l.id,pct);
  xpAward('quiz',l.title+' — test',pct);
  if(pct>=100)xpAward('quizPerfect',l.title+' — mukammal test');
  if(pct>=PASS){
    if(isDone(l.id))noteDone(l.id); // XP va tabrik takrorlanmaydi, faqat vaqti yoziladi
    else{setDone(l.id);celebrate()} // Natija ekranining o'zi aytadi
  }
  if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast(n+' ta yangi yutuq!','success',4000);celebrate();if(typeof syncToServer==='function')syncToServer()}}
  S.complete(l.id,'test','natija');
  openLesson(l.id,'natija');
};

/* Eng yaxshi ball va berilgan XP saqlanadi, faqat tanlovlar tozalanadi */
function retake(){
  const l=currentLesson;
  quizAnswers={};quizSubmitted=false;resetClock(l.id);
  S.resetQuiz(l.id,l.quiz.length);
  S.setAt(l.id,'test',0);
  openLesson(l.id,'test');
}

/* ── Natija ── */
/* Yarim doira: har savolga bitta bo'lak */
function dial(marks,numbered){
  const R=232,cx=280,cy=288,gap=.035,n=marks.length,pt=(r,a)=>[cx-r*Math.cos(a),cy-r*Math.sin(a)].map(v=>v.toFixed(1)).join(' ');
  return `<svg viewBox="0 0 560 300" aria-hidden="true">${marks.map((ok,i)=>{
    const a=Math.PI*i/n+gap,b=Math.PI*(i+1)/n-gap,[tx,ty]=pt(R+30,(a+b)/2).split(' ');
    return `<path class="${ok?'is-ok':'is-bad'}" pathLength="1" d="M${pt(R,a)}A${R} ${R} 0 0 1 ${pt(R,b)}"/>${numbered?`<text class="${ok?'':'is-bad'}" x="${tx}" y="${Number(ty)+6}" text-anchor="middle">${i+1}</text>`:''}`}).join('')}</svg>`;
}
function lessonXp(l){return xpEngine.getLog().filter(e=>String(e.detail||'').startsWith(l.title+' — ')).reduce((s,e)=>s+e.amount,0)}
/* Xatolar qaysi qoidada ko'p bo'lsa, o'sha birinchi */
function weakRules(l,marks){
  const n={};
  l.quiz.forEach((q,i)=>{if(!marks[i]&&q.rule)n[q.rule]=(n[q.rule]||0)+1});
  return Object.keys(n).filter(r=>rules(l)[r-1]).sort((a,b)=>n[b]-n[a]);
}
function resultText(l,marks,best){
  const total=marks.length,correct=marks.filter(Boolean).length,pct=Math.round(correct/total*100);
  const nx=l.id<LESSON_COUNT&&!isLessonLocked(l.id+1)?` ${l.id+1}-dars ochiq.`:'';
  if(correct===total)return `Birorta ham xato yo'q.${nx}`;
  const n=weakRules(l,marks).length,where=total-correct>1&&n===1?" Hamma xato bitta qoidaga borib taqaladi, uni tez yopish mumkin.":'';
  if(pct>=PASS)return `Dars tugatildi: kerakli ${PASS}% dan o'tdingiz.${nx}${where}`;
  const need=Math.ceil(total*PASS/100)-correct,kept=best>=PASS?` Eng yaxshi natijangiz ${best}% saqlanib turibdi.`:'';
  return `${PASS}% uchun yana ${need} ta to'g'ri javob yetmadi.${where}${kept}`;
}
/* Xato ketgan savollar: savol, to'g'ri javob, tanlangan javob, sababi va qoidasi. Bitta qoida ustun bo'lsa sarlavhada o'sha turadi */
function analysis(l,marks){
  const wrong=l.quiz.map((q,i)=>({q,i})).filter(x=>!marks[x.i]);
  if(!wrong.length)return '';
  const n={};wrong.forEach(({q})=>{if(q.rule)n[q.rule]=(n[q.rule]||0)+1});
  const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0],title=top&&rules(l)[top-1]?.title,focus=title&&(n[top]>1||wrong.length===1);
  const sub=!focus?`${wrong.length} ta xato turli qoidalarda. Har birining izohini ochib o'qing.`
    :n[top]===wrong.length?(wrong.length>1?`${wrong.length} ta xatoning hammasi shu qoidada: bittasini tushunsangiz, qolgani ham yopiladi.`:'Yagona xato shu qoidada.')
    :`${wrong.length} ta xatodan ${n[top]} tasi shu qoidada.`;
  return `<h2>${focus?esc(title):'Xatolar tahlili'}</h2><p class="muted">${sub}</p>
    <div class="errs">${wrong.map(({q,i},k)=>{const c=quizAnswers[i];return `<details${k?'':' open'}><summary>${icon('x')}<span>${esc(q.q)}</span>${icon('down')}</summary>
      <div class="err-a"><p class="is-ok"><span class="vh">To'g'ri javob: </span>${esc(q.opts[q.a])}</p>
      <p class="muted">${i+1}-savol. ${c===undefined?'Javob belgilanmagan.':`Siz «${esc(q.opts[c])}» deb javob bergansiz.`}</p>
      ${q.why?`<p>${esc(q.why)}</p>`:''}${ruleBtn(q.rule)}</div></details>`}).join('')}</div>`;
}
function drawResult(l){
  const total=list(l,'quiz').length,done=isDone(l.id),best=(getStats().scores||{})[l.id];
  const marks=quizSubmitted?quizMarks(l):null,correct=marks?marks.filter(Boolean).length:0;
  const pct=marks?Math.round(correct/total*100):best,scored=pct!==undefined;
  const last=l.id>=LESSON_COUNT,nextL=last?null:(window.ALL_LESSONS_DATA||[]).find(x=>x.id===l.id+1);
  const monthEnd=!(window.ALL_LESSONS_DATA||[]).some(x=>x.month===l.month&&x.id>l.id);
  const cert=last&&isCertificateEarned('all')?'all':monthEnd&&isCertificateEarned(l.month)?l.month:null;
  const certBtn=`<button type="button" class="btn-2 btn-block" data-act="cert">${icon('medal')}${cert==='all'?'Kurs sertifikati':l.month+'-oy sertifikati'}</button>`;
  const doneRow=done?`<p class="done-row is-ok">${icon('check')}Dars tugatilgan</p>`:textBtn('Darsni tugatdim','done');
  const passed=done||(marks&&pct>=PASS);

  const title=marks?`${total} savoldan ${correct} tasi to'g'ri`:done?'Bu dars tugatilgan':scored?`Eng yaxshi natija ${best}%`:"Natija testdan keyin chiqadi";
  const lead=marks?resultText(l,marks,best):done?(scored?`Eng yaxshi test natijangiz ${best}%. Testni yana topshirsangiz ham shu ball saqlanib qoladi.`:'Test topshirilmagan. Topshirsangiz, qaysi qoida bo\'sh qolganini ko\'rasiz.')
    :scored?`Darsni tugatish uchun ${PASS}% kerak.`:`${total} ta savol, ${total*TEST_SECONDS/60} daqiqa. Darsni tugatish uchun ${PASS}% kerak.`;
  const exTotal=S.exTotal(l),ex=S.view(l.id,{ex:exTotal}).ex,exDone=[...ex].filter(c=>c!=='0').length;
  const words=list(l,'vocabulary').filter(w=>getVocabState(l.id,w.word)==='known').length,xp=lessonXp(l);
  const facts=[exDone&&['Mashq',`${[...ex].filter(c=>c==='1').length} / ${exTotal}`],words&&["O'rganilgan so'z",words],xp&&['Tajriba',`+${xp} XP`]].filter(Boolean);

  const weak=marks?weakRules(l,marks)[0]:null;
  let act;
  if(passed)act=(nextL?mainBtn(`Keyingi dars: ${nextL.id}. ${esc(nextL.title)}`,'nextLesson'):cert?'':mainBtn("Darslar ro'yxati",'exit'))
    +(cert?(nextL?certBtn:certBtn.replace('btn-2','btn lp-main')):'')
    +(marks&&correct<total?textBtn("Hamma javobni ko'rish",'answers'):'')+textBtn(scored?'Testni qayta topshirish':'Testni topshirish','retake');
  else if(marks&&weak)act=mainBtn('Qoidani takrorlash','study')+`<button type="button" class="btn-2 btn-block" data-act="retake">Testni qayta topshirish</button>`;
  else act=mainBtn(marks||scored?'Testni qayta topshirish':'Testni boshlash',scored?'retake':'test');
  const nextText=passed?(nextL?esc(nextL.uzbekTitle):'Kursning oxirgi darsi ham tugadi.'):marks?(weak?`Avval «${esc(rules(l)[weak-1].title)}» kartasini qayta o'qing, keyin testni yana bir topshiring.`:'Testni yana bir topshiring.'):"Boshlasangiz, vaqt hisobi ham boshlanadi.";
  const errors=marks?analysis(l,marks):'';
  const html=`<div class="gz${scored?'':' is-bare'}">
      ${scored?`<div class="dial">${marks?dial(marks,true):dial(Array.from({length:10},(_,i)=>i<Math.round(pct/10)))}<p class="wide">${pct}%</p></div>`:''}
      <div class="res-text"><h1 tabindex="-1">${title}</h1><p class="ld">${lead}</p>
      ${facts.length?`<dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join('')}</dl>`:''}
      </div></div>
    <div class="sp2${errors?'':' is-bare'}">${errors?`<section class="res-err">${errors}</section>`:''}
      <section class="pan"><h2>Keyingi qadam</h2><p>${nextText}</p><div class="pan-act">${act}</div><div class="pan-links">${doneRow}</div></section></div>`;
  return{html,
    ready(){if(marks)setTimeout(()=>LessonPlayer.announce(`${title}. ${lead}`),100)},
    on:{
      retake,rule:ruleAct,
      study(){S.setAt(l.id,'qoida',weak-1);LessonPlayer.go('qoida')},
      answers(){LessonPlayer.go('test')},
      test(){LessonPlayer.go('test')},
      done(){toggleDone();LessonPlayer.refresh(true)},
      cert(){showCertificate(cert)}
    }};
}

/* ── So'zlar ── */
const POS={n:'ot',v:"fe'l",adj:'sifat',adv:'ravish',prep:'predlog',conj:"bog'lovchi",pron:'olmosh',phrase:'ibora'};
const posName=p=>String(p||'').split('/').map(x=>POS[x]||x).join(', ');
function markWord(l,word,known){
  let d={};
  try{d=JSON.parse(localStorage.getItem(getVocabKey(l.id))||'{}')}catch(e){console.warn("So'z holati o'qilmadi:",e)}
  d[word]=known?'known':'review';
  localStorage.setItem(getVocabKey(l.id),JSON.stringify(d));
  srsReview(l.id,word,known?4:2);
  if(known)xpAward('flashcard',`${l.title} — «${word}» o'rganildi`);
}
/* So'z mashqi (practice:true, js/lesson-practice.js) joyi: DRILL + to'plam raqami */
const DRILL=1000;
function drawWords(l,ui){
  const words=list(l,'vocabulary'),n=words.length;
  if(!n)return emptyStep("Bu darsda yangi so'z yo'q");
  const pos=S.view(l.id).at.sozlar||0,sets=wordSets(l),endOf=k=>setEnd(sets,k);
  const drill=k=>{WordPractice.reset(l,k);ui.turn=ui.pairs=null;ui.flipped=false;S.setAt(l.id,'sozlar',DRILL+k);redraw()};
  const setOf=word=>sets.findIndex((_,k)=>word<endOf(k));
  let i=at(l,'sozlar',n);
  if(l.practice&&!ui.list&&pos>=DRILL&&pos-DRILL<sets.length){
    const k=pos-DRILL,screen=WordPractice.draw(l,ui,k,()=>{S.setAt(l.id,'sozlar',endOf(k));ui.setEnd=endOf(k)<n;redraw()});
    if(screen)return screen;
    i=endOf(k);ui.setEnd=i<n;
  }
  const state=w=>getVocabState(l.id,w.word),knownIn=a=>a.filter(w=>state(w)==='known').length;
  const jump=k=>{S.setAt(l.id,'sozlar',k);ui.flipped=false;ui.setEnd=false;redraw()};
  const finish=()=>{S.setAt(l.id,'sozlar',0);LessonPlayer.next()};
  const base={say(el){say(el.dataset.text)},view(){ui.list=!ui.list;ui.flipped=false;redraw()},
    set(el){ui.list=false;jump(endOf(Number(el.dataset.i)-1))},finish,srs(){srsReviewNow()},
    toggle(el){toggleVocabWord(l.id,words[Number(el.dataset.i)].word)}};

  if(ui.list){
    const due=srsDueCount();
    return{html:`<div class="lp-col"><div class="q-meta"><span>${n} ta so'z, ${knownIn(words)} tasini bilasiz</span>${textBtn('Kartochkalar','view')}</div>
      <h1 tabindex="-1">So'zlar ro'yxati</h1><p class="ld">So'zni bossangiz belgisi almashadi: bilaman, takrorlayman, belgisiz.</p>
      <ul class="rows words">${words.map((w,k)=>{const s=state(w);return `<li><button type="button" class="row" data-act="toggle" data-i="${k}">
        <span class="grow"><b lang="en">${esc(w.word)}</b> <span class="muted">${esc(posName(w.pos))}</span><br>${esc(w.def)}<span class="w-ex" lang="en">${esc(w.ex)}</span></span>
        ${s?`<span class="badge ${s==='known'?'is-ok':'is-warn'}">${s==='known'?'Bilaman':'Takrorlayman'}</span>`:''}</button>${sayBtn(w.word)}</li>`}).join('')}</ul></div>
      ${foot(due?textBtn(`Takrorlash navbati: ${due} ta so'z`,'srs'):'',mainBtn(goOn('misollar'),'finish'))}`,on:base};
  }
  if(i>=n||ui.setEnd){
    const end=i>=n,set=sets[setOf(i-1)],review=words.filter(w=>state(w)==='review').length;
    return{html:`<div class="lp-col is-mid"><h1 tabindex="-1">${end?`${n} ta so'zdan ${knownIn(words)} tasini bilasiz`:`To'plam tugadi: ${set.length} ta so'zdan ${knownIn(set)} tasini bilasiz`}</h1>
      <p class="ld">${review?`${review} ta so'z takrorlash navbatida turibdi, ertaga yana chiqadi.`:'Bilgan so\'zlaringiz ham bir necha kundan keyin takrorga chiqadi.'}${end?'':` Yana ${n-i} ta so'z qoldi.`}</p>
      <div class="lp-links">${textBtn("Ro'yxatni ko'rish",'view')}${end?textBtn('Boshidan ko\'rish','again'):textBtn(goOn('misollar'),'finish')}</div></div>
      ${foot('',end?mainBtn(goOn('misollar'),'finish'):mainBtn(`Keyingi ${sets[setOf(i)].length} ta so'z`,'more'))}`,
      on:{...base,again(){jump(0)},more(){if(pos>=DRILL)S.setAt(l.id,'sozlar',i);ui.setEnd=false;redraw()}}};
  }
  const w=words[i],si=setOf(i),inSet=i-endOf(si-1),last=i+1===endOf(si);
  const rate=known=>{
    if(Date.now()-ui.flippedAt<350)return; // «Ma'nosini ko'rish» ikki marta bosildi: ikkinchisi shu tugmaga tushgan
    markWord(l,w.word,known);
    if(l.practice&&last){drill(si);return}
    S.setAt(l.id,'sozlar',i+1);
    ui.flipped=false;ui.setEnd=last&&i+1<n;
    redraw();
  };
  return{html:`<div class="lp-col">
      <div class="q-meta"><span>So'z <span class="num">${inSet+1} / ${sets[si].length}</span></span>${l.practice?textBtn("Mashqqa o'tish",'drill'):''}${textBtn("Ro'yxat",'view')}</div>
      ${ticks(sets[si].map((x,k)=>(state(x)==='known'?'is-ok':state(x)==='review'?'is-rev':'')+(k===inSet?' is-now':'')))}
      ${sets.length>1?`<div class="sets" role="group" aria-label="To'plamlar">${sets.map((s,k)=>`<button type="button" class="chip num" data-act="set" data-i="${k}" aria-pressed="${k===si}">${endOf(k-1)+1}–${endOf(k)}</button>`).join('')}</div>`:''}
      <div class="word"><div class="word-top"><h1 lang="en" tabindex="-1">${esc(w.word)}</h1>${sayBtn(w.word)}</div><p class="muted">${esc(posName(w.pos))}</p>
        ${ui.flipped?`<div class="word-def" tabindex="-1" data-focus><p>${esc(w.def)}</p><p class="word-ex" lang="en">${esc(w.ex)}</p></div>`:''}</div></div>
    ${ui.flipped?foot(`<button type="button" class="btn-2" data-act="review">Takrorlayman</button>`,mainBtn('Bilaman','known','check'))
      :foot(i?textBtn("Oldingi so'z",'prevW'):'',mainBtn("Ma'nosini ko'rish",'flip',''))}`,
    on:{...base,drill(){drill(si)},flip(){ui.flipped=true;ui.flippedAt=Date.now();redraw()},known(){rate(true)},review(){rate(false)},prevW(){jump(i-1)}}};
}

/* ── Misollar ── */
function drawExamples(l){
  const pages=chunk(list(l,'examples'),EX_PAGE),talk=list(l,'dialogues'),n=pages.length+(talk.length?1:0);
  if(!n)return emptyStep("Bu darsda misol yo'q");
  const i=at(l,'misollar',n-1),page=pages[i];
  const body=page?`<h1 tabindex="-1">Misollar</h1><ul class="rows examples">${page.map(e=>`<li><div class="grow"><p class="ex-en" lang="en">${highlightGrammar(e.en)}</p><p>${esc(e.uz)}</p>${e.note?`<p class="muted">${esc(e.note)}</p>`:''}</div>${sayBtn(e.en)}</li>`).join('')}</ul>`
    :`<div class="ttl"><h1 tabindex="-1">Dialog</h1>${canSpeak()?`<button type="button" class="btn-2 btn-s" data-act="say" data-text="${esc(talk.map(d=>d.text).join(' '))}">${icon('sound')}Hammasini tinglash</button>`:''}</div>
      <ul class="rows examples talk">${talk.map(d=>`<li><b class="who">${esc(d.speaker)}</b><p class="grow ex-en" lang="en">${highlightGrammar(d.text)}</p>${sayBtn(d.text)}</li>`).join('')}</ul>`;
  const move=k=>{S.setAt(l.id,'misollar',k);redraw()};
  return{html:`<div class="lp-col"><div class="q-meta"><span>Sahifa <span class="num">${i+1} / ${n}</span></span></div>${body}</div>
    ${foot(textBtn(i?'Oldingi sahifa':'Orqaga','prevP'),mainBtn(i<n-1?(pages[i+1]?'Keyingi misollar':'Dialogga o\'tish'):goOn('mashq')))}`,
    on:{
      say(el){say(el.dataset.text);xpEngine.awardOnce(l.id,'examples_audio','examples',xpEngine.RULES.examples.amount,l.title+' — misollar tinglandi')},
      prevP(){if(i)move(i-1);else LessonPlayer.back()},
      next(){if(i<n-1)move(i+1);else{S.setAt(l.id,'misollar',0);LessonPlayer.next()}}
    }};
}

/* ── Qoida ── */
function drawRules(l){
  const cards=rules(l),n=cards.length,i=at(l,'qoida',n-1),c=cards[i];
  const move=k=>{S.setAt(l.id,'qoida',k);redraw()};
  return{html:`<article class="lp-col"><div class="q-meta"><span>Qoida <span class="num">${i+1} / ${n}</span></span></div>
      <h1 tabindex="-1">${esc(c.title)}</h1><div class="rule-body">${ruleBody(c)}${RuleExtras.timelines(l,i+1)}${RuleExtras.checks(l,i+1)}</div></article>
    ${foot(textBtn(i?'Oldingi qoida':'Orqaga','prevR'),mainBtn(i<n-1?'Keyingi qoida':goOn('sozlar')))}`,
    on:{
      check(el){RuleExtras.answer(l,el)},
      prevR(){if(i)move(i-1);else LessonPlayer.back()},
      next(){
        if(i<n-1){move(i+1);return}
        xpEngine.awardOnce(l.id,'theory_scroll','theory',xpEngine.RULES.theory.amount,l.title+" — qoida o'qildi");
        S.setAt(l.id,'qoida',0);LessonPlayer.next();
      }
    }};
}

/* ── Gapirish va yozish ── Mashqlarning o'zi js/speaking-view.js da, #panel-ai ichiga chiziladi */
window.sendWritingPrompt=function(p){
  aiMode='chat';renderAI();
  const inp=document.getElementById('chatInput');
  if(!inp)return;
  inp.value='Writing: '+p+'. Ingliz tilida yozib bering va men tekshirib, tuzataman.';
  sendMessage();
  document.getElementById('chatArea')?.scrollIntoView({block:'center'});
};
function drawSpeaking(l){
  const prompts=list(l,'writingPrompts');
  if(document.documentElement.classList.contains('no-ai'))aiMode='speaking'; // yozma suhbat AI'siz ishlamaydi
  return{html:`<div class="lp-col"><h1 tabindex="-1">Gapirish va yozish</h1>
      <p class="ld">Shu darsdagi qoidani o'z gapingizda ishlating. Vaqtingiz bo'lmasa, testga o'tib, keyin qaytsangiz ham bo'ladi.</p>
      <div id="panel-ai"></div>
      ${l.modelAnswer?`<details class="model"><summary>Namuna javob</summary><p lang="en">${esc(l.modelAnswer)}</p>${sayBtn(l.modelAnswer)}</details>`:''}
      ${prompts.length?`<h2>Yozma mashq</h2><ul class="rows prompts">${prompts.map((p,i)=>`<li><span class="grow">${esc(p)}</span><button type="button" class="btn-2 btn-s" data-act="writeAI" data-i="${i}" data-requires-ai>AI bilan yozish</button></li>`).join('')}</ul>
      ${textBtn("Yozuv daftarini ochish",'journal')}`:''}</div>
    ${foot('',mainBtn(goOn('test')))}`,
    ready(){renderAI()},
    leave(){if(typeof stopRecognition==='function')stopRecognition()},
    on:{say(el){say(el.dataset.text)},writeAI(el){sendWritingPrompt(prompts[Number(el.dataset.i)])},journal(){loadWriting()}}};
}

/* ── Boshlash ── */
function exerciseLabel(l){
  const flat=exFlat(l),order=exerciseOrder(l),{i,redo}=exercisePlace(l,flat,order,S.view(l.id,{ex:flat.length}).ex,{});
  return redo?"xatolar qaytarig'i":i<flat.length?`${order.indexOf(i)+1}-savol`:'';
}
/* "Davom etish" qayerga olib boradi: {slug, label} */
function resumePoint(l){
  const v=S.view(l.id,{ex:S.exTotal(l),qz:list(l,'quiz').length}),r=S.resume(l.id);
  if(v.legacyDone)return{slug:'qoida',label:'Takrorlash',start:true};
  if(!r||r.step==='boshlash')return{slug:'qoida',label:'Boshlash',start:true};
  const name=LessonSteps[r.step].name,k=r.at+1;
  const place={qoida:`${k}-karta`,sozlar:r.at>=DRILL?"so'z mashqi":r.at<list(l,'vocabulary').length?`${k}-so'z`:'',mashq:exerciseLabel(l),test:v.qs?'':`${k}-savol`}[r.step];
  if(r.step==='natija')return{slug:'natija',label:"Natijani ko'rish"};
  return{slug:r.step,label:`Davom etish: ${name}${place?', '+place:''}`};
}
function drawStart(l){
  const goals=list(l,'objectives'),p=resumePoint(l),done=isDone(l.id);
  return{html:split(`
      <p class="start-meta">${[esc(l.level),`${estimateMinutes(l)} daqiqa`,esc(l.week)].map(t=>`<span>${t}</span>`).join('')}${done?`<span class="is-ok">${icon('check')}Tugatilgan</span>`:''}</p>
      <h1 class="start-h" tabindex="-1" lang="en">${esc(l.title)}</h1><p class="ld">${esc(l.uzbekTitle)}</p>
      ${goals.length?`<h2>Bu darsda</h2><ul class="goals">${goals.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`:''}`,
      `<h2>Dars rejasi</h2>${LessonPlayer.trackList(LessonPlayer.trackItems().filter(s=>s.slug!=='boshlash'))}<div class="pan-act">${mainBtn(p.label,'start')}</div>`,'is-start'),
    on:{start(){
      if(!p.start){LessonPlayer.go(p.slug);return}
      S.complete(l.id,'boshlash',p.slug);openLesson(l.id,p.slug);
    }}};
}

function emptyStep(text){
  return{html:`<div class="empty">${icon('info')}<h1 tabindex="-1">${text}</h1><p>Keyingi bosqichga o'tishingiz mumkin.</p></div>${foot('',mainBtn('Davom etish'))}`,on:{}};
}

const place=(v,slug,total,unit)=>!v.legacyDone&&!v.seen.includes(slug)&&v.at[slug]?`${Math.min(v.at[slug]+1,total)} / ${total}`:`${total} ${unit}`;
/* js/lesson-practice.js shu bo'laklardan foydalanadi */
window.LessonParts={mainBtn,textBtn,split,sayBtn,say,optionsHtml,verdict,markWord,posName,wordSets};
window.LessonSteps={
  boshlash:{name:'Boshlash',meta:l=>estimateMinutes(l)+' daqiqa',draw:drawStart},
  qoida:{name:'Qoida',meta:(l,v)=>place(v,'qoida',rules(l).length,'karta'),draw:drawRules},
  sozlar:{name:"So'zlar",meta:(l,v)=>place(v.at.sozlar>=DRILL?{...v,at:{sozlar:setEnd(wordSets(l),v.at.sozlar-DRILL)-1}}:v,'sozlar',list(l,'vocabulary').length,"so'z"),draw:drawWords},
  misollar:{name:'Misollar',meta:l=>list(l,'examples').length+' misol, dialog',draw:drawExamples},
  mashq:{name:'Mashq',meta(l,v){const n=v.ex.length,k=[...v.ex].filter(c=>c!=='0').length;return k?`${k} / ${n}`:n+' savol'},draw:drawExercises},
  gapirish:{name:'Gapirish va yozish',meta:l=>list(l,'speaking').length+' mavzu',draw:drawSpeaking},
  test:{name:'Test',meta(l,v){const k=[...v.qz].filter(c=>c!=='-').length;return v.qs?'topshirildi':k?`${k} / ${v.qz.length}`:v.qz.length+' savol'},draw:drawTest},
  natija:{name:'Natija',meta(l){const b=(getStats().scores||{})[l.id];return b===undefined?'':b+'%'},draw:drawResult}
};
})();
