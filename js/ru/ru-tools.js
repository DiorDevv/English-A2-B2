/* ── Darsdan tashqari bo'limlar ── #grammatika (jadvallar), #lugat (hamma so'z va kartalar), #gapirish (darslardagi suhbatlar mashqi).
   Mazmun: data/ru/grammatika.json (qo'lda), lugat.json va suhbatlar.json (scripts/ru-bolimlar.mjs darslardan yig'adi).
   Dars natijasiga tegilmaydi: bu yerda ball va xatolar navbati yozilmaydi */
const RuTools=(function(){
  const ui=RuLesson.ui,root=()=>document.getElementById('root'),$=s=>root().querySelector(s);
  const plain=t=>RuCheck.plain(String(t).replace(/[{}[\]]/g,''));
  const fold=t=>plain(t).toLowerCase().replace(/ё/g,'е').replace(/[ʻʼ‘’`]/g,"'");
  let view=null,mic=null,offVoice=null,run=0; // view: ochiq bo'limning tugmalari

  /* ── Ovoz ── */
  function say(text,onend){
    RuSpeech.stop();const my=++run;
    const paint=on=>root().querySelectorAll('.ru-say').forEach(b=>b.classList.toggle('is-on',on&&b.dataset.text===text));
    if(!RuSpeech.canSpeak())return;
    paint(true);RuSpeech.say(text,{onend(){if(my!==run)return;paint(false);onend?.()}});
  }
  function leave(){if(!view)return;view=null;run++;mic=null;offVoice?.();offVoice=null;RuSpeech.stop()}
  function open(acts,html,title){
    leave();view={acts};document.title=title+' | LinguaLevel';root().innerHTML=html;
    offVoice=RuSpeech.on(()=>view?.acts.voice?.());
  }
  document.addEventListener('click',e=>{
    if(!view)return;
    const el=e.target.closest('#root [data-act]');if(!el)return;
    if(el.dataset.act==='say')say(el.dataset.text);else view.acts[el.dataset.act]?.(el);
  });

  document.addEventListener('input',e=>{if(e.target.matches('#root .rt-q'))view?.acts.find?.(e.target.value)});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.matches('#root .rt-in')&&view){e.preventDefault();view.acts.check()}});

  const stages=course=>course.stages.map(s=>({id:s.id,name:RuHome.stageName(s),title:s.title,lessons:(s.lessons||[]).filter(l=>l.ready)})).filter(s=>s.lessons.length);
  /* Boshlanishda o'quvchi turgan bosqich tanlanadi */
  const nowStage=course=>{const n=RuHome.next(course,RuState.summary()).lesson;return course.stages[n?RuHome.stageAt(course,n.id):0].id};
  const stageOf=id=>String(id).split('.')[0];
  const head=(h,lead)=>`<header class="rt-top"><h1 tabindex="-1">${h}</h1><p>${lead}</p></header>`;
  const chips=(list,now,label)=>`<div class="rt-chips" role="group" aria-label="${label}">${list.map(([v,t])=>`<button type="button" class="chip" data-act="stage" data-v="${esc(v)}" aria-pressed="${v===now}">${esc(t)}</button>`).join('')}</div>`;
  const noVoice=()=>RuSpeech.canSpeak()?'':`<div class="note rt-note">${icon('info')}<div><p>${esc(RuSpeech.voiceHelp())}</p></div></div>`;

  /* ── Grammatika ── */
  function grammar(data,course){
    const S=data.sections,topic=id=>RuHome.lessonsOf(course).find(l=>l.id===id)?.topic||'';
    const draw=()=>`<div class="rt">${head('Grammatika','Kursdagi hamma qoida bitta sahifada. Dars o\'rnini bosmaydi: esdan chiqqan jadvalni tez topish uchun.')}${noVoice()}
      <nav class="rt-chips" aria-label="Mavzular">${S.map(s=>`<button type="button" class="chip" data-act="sect" data-v="${s.id}">${ui.mix(s.title)}</button>`).join('')}</nav>
      ${S.map(s=>`<section class="ru-th-s" id="gr-${s.id}"><h2 tabindex="-1">${ui.mix(s.title)}</h2>${s.blocks.map(b=>b.h?`<h3>${ui.mix(b.h)}</h3>`:ui.block(b,s)).join('')}
        <p class="rt-src">To'liq tushuntirish: ${s.lessons.map(id=>`<a href="#dars-${id}/nazariya">${id}-dars<span class="vh">: ${esc(topic(id))}</span></a>`).join(' ')}</p></section>`).join('')}</div>`;
    open({
      voice(){const y=scrollY;root().innerHTML=draw();window.scrollTo(0,y)},
      sect(el){const h=$(`#gr-${el.dataset.v} h2`);h.scrollIntoView?.({block:'start'});h.focus({preventScroll:true})}
    },draw(),'Grammatika');
  }

  /* ── Lug'at ── */
  const ROUND=10,SHOW=60;
  const mixUp=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function words(all,course){
    const W=all.map(([id,ru,uz,form,ex,exUz])=>({id,ru,uz,form,ex,exUz,key:fold(ru)+' '+fold(uz)}));
    let stage=nowStage(course),q='',limit=SHOW,deck=null,shown=false,known=0,total=0;
    const pool=()=>stage==='hammasi'?W:W.filter(w=>stageOf(w.id)===stage);
    const found=()=>{const f=fold(q.trim());return f?W.filter(w=>w.key.includes(f)):pool()}; // qidiruv hamma so'zdan
    const item=w=>`<li class="rt-w">${ui.sayBtn(w.ru)}<div><p class="rt-w-h"><b lang="ru">${ui.mk(w.ru)}</b> <span>${esc(w.uz)}</span></p>${w.form?`<p class="rt-w-f">${ui.mix(w.form)}</p>`:''}${w.ex?`<p class="rt-w-x"><span lang="ru">${ui.mk(w.ex)}</span> ${esc(w.exUz)}</p>`:''}</div><a href="#dars-${w.id}/sozlar" aria-label="${w.id}-darsda ochish">${w.id}</a></li>`;
    const list=()=>{const L=found();return`<p class="rt-count" role="status">${L.length?`${L.length} ta so'z`:'Bunday so\'z topilmadi. Ruscha yoki o\'zbekcha boshqacha yozib ko\'ring.'}</p><ul class="rt-ws">${L.slice(0,limit).map(item).join('')}</ul>${L.length>limit?`<button type="button" class="btn-2 rt-more" data-act="more">Yana ${Math.min(SHOW,L.length-limit)} tasini ko'rsatish</button>`:''}`};
    const page=()=>`<div class="rt">${head("Lug'at",`Kursdagi ${W.length} ta so'z. Izlang, tinglang yoki kartada o'zingizni sinang.`)}${noVoice()}
      <input class="input rt-q" type="search" placeholder="Ruscha yoki o'zbekcha izlang" aria-label="So'z izlash" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(q)}">
      ${chips([...stages(course).map(s=>[s.id,s.name]),['hammasi','Hammasi']],stage,'Bosqich')}
      <button type="button" class="btn rt-go" data-act="cards">${icon('cards')}${ROUND} ta so'zni sinash</button><div class="rt-list">${list()}</div></div>`;
    const card=()=>{const w=deck[0];return`<div class="rt rt-one"><header class="rt-bar"><button type="button" class="btn-text" data-act="back">${icon('prev')}Lug'atga</button><span>${known} / ${total}</span></header><div class="progress" aria-hidden="true"><i style="--v:${Math.round(known/total*100)}%"></i></div>
      <p class="rt-ask">Ruscha ovoz chiqarib ayting</p><h1 class="rt-word" tabindex="-1">${esc(w.uz)}</h1>
      ${shown?`<div class="rt-ans"><p class="rt-ru" lang="ru">${ui.mk(w.ru)}</p>${ui.sayBtn(w.ru)}${w.form?`<p class="rt-w-f">${ui.mix(w.form)}</p>`:''}${w.ex?`<p class="rt-w-x"><span lang="ru">${ui.mk(w.ex)}</span> ${esc(w.exUz)}</p>`:''}</div><div class="rt-acts"><button type="button" class="btn" data-act="yes">Bildim</button><button type="button" class="btn-2" data-act="no">Bilmadim</button></div>`
        :`<div class="rt-acts"><button type="button" class="btn" data-act="show">Javobni ko'rish</button></div>`}</div>`};
    const end=()=>`<section class="empty ru-empty">${icon('check')}<h1 tabindex="-1">${total} ta so'zni aytdingiz</h1><p>Bilmaganlaringiz ham qaytarilib, oxirida aytildi.</p><button type="button" class="btn" data-act="cards">Yana ${ROUND} ta so'z</button><p><button type="button" class="btn-text" data-act="back">Lug'atga qaytish</button></p></section>`;
    const show=(html,sel='h1')=>{root().innerHTML=html;window.scrollTo(0,0);$(sel)?.focus({preventScroll:true})};
    const relist=()=>{$('.rt-list').innerHTML=list()};
    const step=()=>show(deck.length?card():end());
    open({
      voice(){if(!deck)relist();else if(deck.length&&shown)step()},
      stage(el){stage=el.dataset.v;q='';limit=SHOW;$('.rt-q').value='';root().querySelectorAll('.rt-chips .chip').forEach(b=>b.setAttribute('aria-pressed',b===el));relist()},
      find(v){q=v;limit=SHOW;relist()},
      more(){const n=limit;limit+=SHOW;relist();$(`.rt-ws li:nth-child(${n+1}) a`)?.focus({preventScroll:true})},
      cards(){deck=mixUp([...pool()]).slice(0,ROUND);total=deck.length;known=0;shown=false;step()},
      show(){shown=true;root().innerHTML=card();$('[data-act=yes]').focus({preventScroll:true});say(plain(deck[0].ru))},
      yes(){RuSpeech.stop();deck.shift();known++;shown=false;step()},
      no(){RuSpeech.stop();deck.push(deck.shift());shown=false;step()},
      back(){deck=null;RuSpeech.stop();show(page())}
    },page(),"Lug'at");
  }

  /* ── Gapirish: ro'yxat ── */
  function talks(list,course){
    const now=nowStage(course),topic=id=>RuHome.lessonsOf(course).find(l=>l.id===id)?.topic||'';
    open({},`<div class="rt">${head('Gapirish',`${list.length} ta hayotiy suhbat. Suhbatdosh gapiradi, siz javob berasiz: ovoz bilan yoki yozib.`)}${noVoice()}
      ${stages(course).map(s=>`<details class="rt-stage"${s.id===now?' open':''}><summary class="ruh-stage"><b>${esc(s.id)}</b><span>${esc(s.title)}</span><span class="muted">${list.filter(t=>stageOf(t.id)===s.id).length} ta suhbat</span></summary><ul class="rt-talks">${list.filter(t=>stageOf(t.id)===s.id).map(t=>{const id=t.id.split('.').slice(0,2).join('.');return`<li><a href="#gapirish/${t.id}"><b>${ui.mix(t.scene)}</b><span>${ui.mix(t.bot)}. ${t.n} ta gap. ${id}-dars: ${esc(topic(id))}</span>${icon('next')}</a></li>`}).join('')}</ul></details>`).join('')}</div>`,'Gapirish');
  }

  /* ── Gapirish: bitta suhbat ── tekshirish darsdagi bilan bir xil: aniq mos kelsa "to'g'ri", mazmuni yetsa "tushunarli" */
  function talk(T){
    const X=T.turns,said=[];let i=0,help=0,uz=false,done=null,bad='',alone=0,draft='';
    const bot=(t,cls='')=>`<li class="ru-ln is-a ${cls}"><div class="ru-who">${ui.mix(T.bot)}</div><div class="ru-bub">${ui.ru(t.bot)}${uz?ui.uz(t.botUz):''}</div>${ui.sayBtn(t.bot)}</li>`;
    const me=t=>`<li class="ru-ln is-b"><div class="ru-who">Siz</div><div class="ru-bub"><p class="ru-t" lang="ru">${esc(t)}</p></div>${ui.sayBtn(t)}</li>`;
    const keys=x=>(x.keys||[]).length?x.keys.map(k=>k.split('|')[0]):RuCheck.order(x.a).slice(0,3);
    const html=()=>{
      const x=X[i],hist=X.slice(0,i).map((t,k)=>bot(t)+me(said[k])).join('');
      if(!x)return`<div class="rt rt-one"><header class="rt-bar"><a class="btn-text" href="#gapirish">${icon('prev')}Suhbatlar</a></header><h1 tabindex="-1">Suhbat tugadi</h1><p class="rt-ask">${X.length} ta javobdan ${alone} tasini yordamsiz aytdingiz.</p><ol class="ru-dlg">${hist}</ol><div class="rt-acts"><button type="button" class="btn" data-act="again">Yana bir marta</button><a class="btn-2" href="#gapirish">Boshqa suhbat</a></div></div>`;
      const H=[['Vazifa',ui.mix(x.task)],["So'zlar",`<span lang="ru">${keys(x).map(k=>RuCheck.stress(k)).join(', ')}</span>`],['Javob',`<span lang="ru">${ui.mk(x.a)}</span> ${ui.sayBtn(x.a)}`]];
      return`<div class="rt rt-one"><header class="rt-bar"><a class="btn-text" href="#gapirish">${icon('prev')}Suhbatlar</a><span>${i+1} / ${X.length}</span></header>
        <h1 class="vh" tabindex="-1">Suhbat, ${i+1}-gap</h1><p class="ru-scene">${ui.mix(T.scene)} ${ui.mix(T.you)}</p>
        <ol class="ru-dlg">${hist}${bot(x,done?'':'is-now')}${done?me(done.given):''}</ol>
        ${done?`<div class="ru-fb ${done.full?'is-ok':'is-near'}" role="status"><p class="ru-fb-h">${icon(done.full?'check':'info')}${done.full?"To'g'ri":"Tushunarli. To'liq gap:"}</p>${done.full?'':`<p class="rt-right"><span lang="ru">${ui.mk(x.a)}</span>${ui.sayBtn(x.a)}</p>`}</div>`
          :`<div class="ru-help">${H.slice(0,help+1).map(([a,b])=>`<p class="ru-help-i is-on"><b>${a}</b> ${b}</p>`).join('')}</div>
          <div class="rt-form"><textarea class="textarea rt-in" lang="ru" rows="2" aria-label="Javobingiz" placeholder="${RuSpeech.canListen()?'Gapiring yoki yozing':'Ruscha yozing'}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">${esc(draft)}</textarea>
          ${RuSpeech.canListen()?`<button type="button" class="btn-2 ru-mic" data-act="mic" aria-pressed="false">${icon('mic')}<span>Gapirish</span></button>`:''}</div><p class="rt-bad" role="status">${bad?icon('x')+ui.mix(bad):''}</p>${!i&&!RuSpeech.canListen()&&RuSpeech.micHelp()?`<p class="rt-ask">${esc(RuSpeech.micHelp())}</p>`:''}`}
        <div class="rt-acts">${done?`<button type="button" class="btn" data-act="next">${i<X.length-1?'Keyingi gap':'Yakunlash'}</button>`:`<button type="button" class="btn" data-act="check">Javob berish</button>${help<2?`<button type="button" class="btn-2" data-act="help">${help?"Javobni ko'rsatish":"So'zlar bilan yordam"}</button>`:`<button type="button" class="btn-2" data-act="told">Ovoz bilan aytdim</button>`}`}<button type="button" class="btn-text" data-act="uz">${uz?'Tarjimani yopish':'Savol tarjimasi'}</button></div></div>`;
    };
    const draw=sel=>{root().innerHTML=html();const el=$(sel||'h1');el?.focus({preventScroll:true});$('.rt-acts')?.scrollIntoView?.({block:'nearest'})};
    const keep=()=>{const f=$('.rt-in');if(f)draft=f.value};
    const hush=()=>{mic=null;run++;RuSpeech.stop()};
    const typeAt=()=>matchMedia('(hover:hover)').matches?'.rt-in':'h1'; // telefonda klaviatura suhbatni yopmasin
    const ask=()=>{draw(typeAt());if(X[i])say(plain(X[i].bot))};
    const next=t=>{said[i]=t;i++;help=0;done=null;bad='';draft='';ask()};
    const warn=t=>{bad=t;$('.rt-bad').innerHTML=t?icon('x')+ui.mix(t):''};
    const acts={
      voice(){keep();if(!mic)draw(document.activeElement?.matches?.('.rt-in')?'.rt-in':'')},
      check(){
        keep();hush();const v=draft.trim(),x=X[i];
        if(!v||RuCheck.latin(v)&&!/[а-яё]/i.test(v)){warn(v?'Bu lotincha. Ruscha harflar bilan yozing yoki gapiring.':'Avval javob bering: gapiring yoki yozing.');$('.rt-in').focus();return}
        const r=RuCheck.check(v,x),h=r.ok?null:RuCheck.heard(v,x);
        if(!r.ok&&!h.ok){bad='Hali tushunarli emas. '+(r.tip||"Vazifani qayta o'qing yoki yordamni oching.");draw('.rt-in');return}
        done={given:v,full:r.ok};bad='';if(help<2)alone++;draw('[data-act=next]');
      },
      next(){hush();next(done.given)},told(){hush();next(plain(X[i].a))},
      help(){keep();help++;draw('[data-act=help],[data-act=told]')},
      uz(){keep();uz=!uz;draw('[data-act=uz]')},
      again(){i=0;alone=0;said.length=0;ask()},
      mic(b){
        if(mic){mic.stop();return}
        hush();warn('');
        const on=v=>{b.classList.toggle('is-on',v);b.setAttribute('aria-pressed',v);b.querySelector('span').textContent=v?"To'xtatish":'Gapirish'};
        on(true);
        const mine=mic=RuSpeech.listen({maxMs:20000,silence:1500,
          onresult(t){if(mic===mine&&b.isConnected)$('.rt-in').value=t},
          onerror(e){if(mic===mine)setTimeout(()=>{if(b.isConnected)warn(e?.text||'Ovoz eshitilmadi. Javobni yozing.')})},
          onend(){if(mic!==mine)return;mic=null;if(!b.isConnected)return;on(false);keep();if(draft.trim())$('[data-act=check]').focus({preventScroll:true})}});
      }
    };
    open(acts,html(),'Suhbat');
    ask();
  }

  /* r: RuApp.parse natijasi. load: RuApp'niki, xato bo'lsa umumiy "Yuklab bo'lmadi" ekrani chiqadi */
  async function start(r,course,load,live){
    if(r.view==='gapirish'&&r.talk){
      const at=r.talk.lastIndexOf('.'),l=RuHome.lessonsOf(course).find(x=>x.id===r.talk.slice(0,at)&&x.ready);
      const T=l&&[].concat((await load('lesson-'+l.id)).talk||[])[+r.talk.slice(at+1)];
      if(live())T?talk(T):location.replace('#gapirish');
      return;
    }
    const data=await load({grammatika:'grammatika',lugat:'lugat',gapirish:'suhbatlar'}[r.view]);
    if(live())({grammatika:grammar,lugat:words,gapirish:talks})[r.view](data,course);
  }
  return{start,leave};
})();
