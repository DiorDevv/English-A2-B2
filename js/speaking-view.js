/* ── Gapirish bosqichi, ovoz yozish va dars suhbati ──
   renderAI() #panel-ai ichini chizadi: aiMode 'speaking' (asosiy) yoki 'chat' (faqat AI yoqilganda).
   Bosiladigan joylar: data-sp="<amal>", ishlovchisi ACT da. Dars pleyerining data-act'i bilan aralashmaydi.
   Ovoz yozish bitta joyda: mountRec(host,{...}). drills.js va boshqa oynalar ham shundan foydalanadi. */
(function(){
const $=id=>document.getElementById(id);
const aiOff=()=>document.documentElement.classList.contains('no-ai');
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const countWords=t=>(String(t||'').trim().match(/\S+/g)||[]).length;
const mine=()=>typeof ownerOk!=='function'||ownerOk(); // boshqa tabda boshqa user kirgan bo'lsa yozilmaydi

/* ══ Ovoz yozish ══ */
const getSR=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
const canRecord=()=>typeof MediaRecorder!=='undefined'&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const MIC_ERR={
  denied:["Mikrofonga ruxsat berilmagan","Manzil qatoridagi sayt sozlamalarini ochib, mikrofonga ruxsat bering. Keyin qayta bosing."],
  nomic:["Mikrofon topilmadi","Mikrofon yoki garniturani ulab, qayta bosing."],
  busy:["Mikrofon band","Uni ishlatayotgan boshqa dasturni yopib, qayta bosing."],
  silent:["Ovozingiz eshitilmadi","Mikrofonga yaqinroq va balandroq gapirib, qayta urinib ko'ring."],
  net:["Nutqni tanib bo'lmadi","Buning uchun internet kerak. Aloqani tekshirib, qayta bosing."],
  nosr:["Bu brauzer ovoz yozishni qo'llamaydi","Sahifani Chrome, Edge yoki Safari'da oching. Hozircha yozuvsiz, ovoz chiqarib mashq qilishingiz mumkin."],
  notext:["Bu brauzer nutqni matnga aylantira olmaydi","Mashq uchun sahifani Chrome yoki Edge'da oching. So'zlarni tinglab, ovoz chiqarib takrorlashingiz mumkin."],
  fail:["Yozib olish boshlanmadi","Sahifani yangilab, qayta urinib ko'ring."]
};
const errCode=n=>({NotAllowedError:'denied',SecurityError:'denied',NotFoundError:'nomic',OverconstrainedError:'nomic',NotReadableError:'busy',AbortError:'busy',
  'not-allowed':'denied','service-not-allowed':'denied','audio-capture':'nomic','no-speech':'silent',network:'net'}[n]||'fail');

window.getAudioMime=function(){
  if(typeof MediaRecorder==='undefined')return null;
  return['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/mp4;codecs=mp4a.40.2','audio/aac','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t))||'';
};
window.getAudioExt=mime=>/mp4/.test(mime)?'.mp4':/aac/.test(mime)?'.aac':/ogg/.test(mime)?'.ogg':'.webm';

/* Bir vaqtda bitta yozuv. o:{audio, silence, draw(run), done(res), fail(code)} */
let run=null;
function release(r){
  clearInterval(r.tick);clearTimeout(r.quiet);
  if(r.stream)r.stream.getTracks().forEach(t=>t.stop());
}
function failRun(r,code){
  if(run!==r)return;
  run=null;
  if(r.sr)try{r.sr.abort()}catch(e){}
  release(r);r.o.fail(code);
}
function cancelRun(){
  const r=run;if(!r)return;
  run=null;
  if(r.sr)try{r.sr.abort()}catch(e){}
  release(r);r.o.fail(null);
}
async function startRun(o){
  cancelRun();stopDictation();hush();
  const SR=getSR(),audio=o.audio!==false&&canRecord();
  const r=run={o,phase:'asking',text:'',sec:0,chunks:[]};
  if(!SR&&!audio)return failRun(r,o.audio===false?'notext':'nosr');
  o.draw(r);
  if(audio){
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(run!==r){stream.getTracks().forEach(t=>t.stop());return} // kutish paytida bekor qilingan
      r.stream=stream;
      const mime=getAudioMime();
      r.rec=new MediaRecorder(stream,mime?{mimeType:mime}:{});
      r.mime=mime||r.rec.mimeType||'audio/webm';
      r.rec.ondataavailable=e=>{if(e.data&&e.data.size)r.chunks.push(e.data)};
      r.rec.start();
    }catch(e){
      if(run!==r)return;
      const code=errCode(e&&e.name);
      if(!r.stream&&(code==='denied'||code==='nomic'||!SR))return failRun(r,code);
      r.rec=null;
    }
  }
  r.phase='rec';r.t0=Date.now();
  if(SR)listen(r,SR);
  if(run!==r)return;
  if(!r.rec&&!r.sr)return failRun(r,'fail');
  r.tick=setInterval(()=>{
    r.sec=Math.floor((Date.now()-r.t0)/1000);
    if(r.sec>=CFG.SPEAKING_MAX_DURATION)stopRun();else o.draw(r);
  },500);
  o.draw(r);
}
function listen(r,SR){
  const sr=new SR();
  sr.lang='en-US';sr.interimResults=true;sr.continuous=true;
  sr.onresult=e=>{
    r.text=Array.from(e.results,x=>x[0].transcript.trim()).join(' ').trim();
    clearTimeout(r.quiet);
    if(run===r&&r.phase==='rec'){r.quiet=setTimeout(stopRun,r.o.silence||6000);r.o.draw(r)}
  };
  sr.onerror=e=>{
    if(run!==r||e.error==='aborted')return;
    // Nutq tanilmasa ham ovoz yozilyapti: mashq to'xtamaydi, faqat matn chiqmaydi
    if(r.rec&&e.error!=='no-speech'){r.srDead=true;r.o.draw(r)}
    else if(!r.text)failRun(r,errCode(e.error));
  };
  sr.onend=()=>{r.srEnded=true;if(r.onEnd)r.onEnd();else if(run===r&&!r.srDead&&r.phase==='rec')stopRun()};
  try{sr.start();r.sr=sr}catch(e){r.srDead=true}
}
async function stopRun(){
  const r=run;if(!r||r.phase!=='rec')return;
  r.phase='saving';r.sec=Math.round((Date.now()-r.t0)/1000);
  clearInterval(r.tick);clearTimeout(r.quiet);r.o.draw(r);
  if(r.sr&&!r.srEnded&&!r.srDead)await new Promise(ok=>{ // oxirgi so'zlar stop() dan keyin keladi
    r.onEnd=ok;setTimeout(ok,1500);
    try{r.sr.stop()}catch(e){ok()}
  });
  let blob=null;
  if(r.rec&&r.rec.state!=='inactive')await new Promise(ok=>{r.rec.onstop=ok;setTimeout(ok,2000);r.rec.stop()});
  if(r.chunks.length)blob=new Blob(r.chunks,{type:r.mime});
  if(run!==r){release(r);return}
  if(!r.text&&!(blob&&(r.srDead||!r.sr)))return failRun(r,'silent');
  run=null;release(r);
  r.o.done({text:r.text,sec:r.sec,words:countWords(r.text),blob,mime:r.mime||''});
}

/* Yozish tugmasi, holat va natija. o:{main, idle, audio, silence, onDone(res,w)}
   → {start, stop, out: natija joyi, destroy} */
window.mountRec=function(host,o){
  const id=n=>o.main?` id="${n}"`:'';
  host.innerHTML=`<div class="rec${o.main?' is-main':''}">
    <button type="button" class="rec-btn"${id('speakBtn')}>${icon('mic')}</button>
    <div class="rec-info"><p class="rec-status"${id('speakStatus')} role="status"></p>
      <p class="rec-meta num" hidden><span${id('speakTimer')}>0:00</span><span${id('speakWords')}>0 so'z</span></p></div>
  </div><p class="rec-live" lang="en" hidden></p><div class="rec-out"></div>`;
  const q=s=>host.querySelector(s),box=q('.rec'),btn=q('.rec-btn'),status=q('.rec-status'),meta=q('.rec-meta'),live=q('.rec-live'),out=q('.rec-out');
  const idle=o.idle||'Bosing va gapiring';
  let url=null;
  const say=t=>{if(status.textContent!==t)status.textContent=t};
  function look(phase,label,ic){
    if(box.dataset.phase===phase)return;
    box.dataset.phase=phase;btn.setAttribute('aria-label',label);btn.innerHTML=icon(ic);
    btn.disabled=phase==='asking'||phase==='saving';
    meta.hidden=phase!=='rec'&&phase!=='saving';
  }
  const rest=t=>{look('idle','Yozishni boshlash','mic');say(t||idle);live.hidden=true};
  const w={
    out,
    start(){
      out.innerHTML='';w.free();
      return startRun({audio:o.audio,silence:o.silence,
        draw(r){
          if(r.phase==='asking'){look('asking','Kutilmoqda','mic');say('Mikrofonga ruxsat bering');return}
          if(r.phase==='saving'){look('saving','Kutilmoqda','stop');say('Tayyorlanmoqda');return}
          look('rec',"Yozishni to'xtatish",'stop');
          say(r.srDead?"Yozilmoqda. Matn chiqmaydi, lekin ovozingiz saqlanadi":"Tinglayapman. Tugatgach, to'xtatishni bosing");
          meta.children[0].textContent=clock(r.sec);meta.children[1].textContent=countWords(r.text)+" so'z";
          live.hidden=!r.text;live.textContent=r.text;
        },
        done(res){
          if(res.blob)res.url=url=URL.createObjectURL(res.blob);
          rest('Yana urinish uchun bosing');
          o.onDone(res,w);
        },
        fail(code){
          rest();
          if(code)out.innerHTML=`<div class="note is-bad" role="alert">${icon('warn')}<div><p><strong>${MIC_ERR[code][0]}</strong></p><p>${MIC_ERR[code][1]}</p></div></div>`;
        }});
    },
    stop:stopRun,
    free(){if(url){URL.revokeObjectURL(url);url=null}},
    destroy(){if(box.dataset.phase!=='idle')cancelRun();w.free()}
  };
  btn.addEventListener('click',()=>{box.dataset.phase==='rec'?stopRun():w.start()});
  rest();
  return w;
};
const audioTag=url=>url?`<audio controls src="${esc(url)}"></audio>`:'';
window.recAudio=audioTag;

/* ══ So'zma-so'z solishtirish ══ */
const SHORT={"won't":'will not',"can't":'can not',cannot:'can not',"let's":'let us'};
function pieces(word){
  const w=word.toLowerCase().replace(/[’ʼ‘`]/g,"'").replace(/[^a-z0-9']/g,'').replace(/^'+|'+$/g,'');
  if(!w)return[];
  return(SHORT[w]||w.replace(/n't$/,' not').replace(/'m$/,' am').replace(/'re$/,' are').replace(/'ll$/,' will').replace(/'ve$/,' have').replace(/'s$/,' is')).split(' ');
}
/* → {pct, words:[{w, ok}]}: tartib ham hisobga olinadi (eng uzun umumiy ketma-ketlik) */
window.compareSpeech=function(spoken,target){
  const words=String(target||'').split(/\s+/).filter(Boolean).map(w=>({w,p:pieces(w)}));
  const b=words.flatMap((x,i)=>x.p.map(t=>({t,i}))),a=String(spoken||'').split(/\s+/).flatMap(pieces);
  const L=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)L[i][j]=a[i]===b[j].t?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const hit=new Set();
  for(let i=0,j=0;i<a.length&&j<b.length;){
    if(a[i]===b[j].t){hit.add(j);i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++;
  }
  return{pct:b.length?Math.round(hit.size/b.length*100):0,
    words:words.map((x,i)=>({w:x.w,ok:b.every((y,j)=>y.i!==i||hit.has(j))}))};
};
window.calcShadowScore=(spoken,target)=>compareSpeech(spoken,target).pct;
/* Solishtirish natijasi: foiz, belgilangan gap va qayta aytiladigan so'zlar */
window.compareHtml=function(res,target){
  if(!res.text)return`<div class="note">${icon('info')}<div><p>Nutqingiz matnga aylanmadi, shuning uchun foiz chiqmadi. Yozuvingizni namuna bilan solishtiring.</p></div></div>${audioTag(res.url)}`;
  const c=compareSpeech(res.text,target),miss=c.words.filter(x=>!x.ok).map(x=>x.w.replace(/[.,!?;:"]/g,''));
  const good=c.pct>=80;
  return`<p class="cmp-pct ${good?'is-ok':'is-warn'}"><b class="num">${c.pct}%</b> ${c.pct===100?"Hamma so'z eshitildi":good?'Yaxshi':'Yana bir urinib ko\'ring'}</p>
    <p class="cmp" lang="en">${c.words.map(x=>x.ok?esc(x.w):`<span class="miss">${esc(x.w)}</span>`).join(' ')}</p>
    ${miss.length?`<p class="muted">Eshitilmadi yoki boshqacha eshitildi: <span lang="en">${esc(miss.join(', '))}</span></p>`:''}
    <p class="muted">Siz aytdingiz: <span lang="en">${esc(res.text)}</span></p>${audioTag(res.url)}`;
};

/* ══ Yozuvni saqlash ══ */
window.getSpeakHistory=()=>{const h=gll('speakHistory');return Array.isArray(h)?h:[]};
const findHist=id=>getSpeakHistory().find(x=>x.id===id);
function patchHist(id,patch){
  if(!mine()||!findHist(id))return false;
  sll('speakHistory',getSpeakHistory().map(x=>x.id===id?{...x,...patch}:x));markDirty();
  return true;
}
window.saveSpeakHistory=function(transcript,duration,words,id,topic){
  const history=getSpeakHistory();
  history.push({id:id||String(Date.now()),date:getDate(),lessonId:currentLesson?.id||0,lessonTitle:currentLesson?.title||'',
    topic:String(topic||transcript).substring(0,80),transcript,duration,words,score:null,status:'done'});
  if(history.length>50)history.splice(0,history.length-50);
  sll('speakHistory',history);
  recordActivity('speaking');
  if(currentLesson?.id)setSpeakDone(currentLesson.id);
  xpAward('speaking',(currentLesson?currentLesson.title+' — ':'')+'speaking');
  if(typeof renderSpeakProgress==='function')renderSpeakProgress();
};
/* Har bir mashqdan o'tgan yozuv: tarix, XP va serverga yuklash. → tarixdagi id */
window.saveRecording=function(res,{topic,drill}={}){
  const id=String(Date.now());
  saveSpeakHistory(res.text,res.sec,res.words,id,topic);
  if(drill)xpAward('drill',drill);
  upload(res,id);
  drawHistory();
  return id;
};
async function upload(res,id){
  const token=gt();
  if(!res.blob||res.blob.size<=100||!token)return;
  if(res.blob.size>CFG.MAX_AUDIO_BYTES){window.toast('Yozuv 2 MB dan katta, serverga yuklanmadi. Matni saqlandi.','warning');return}
  const q=new URLSearchParams({lessonId:currentLesson?.id||'',duration:String(res.sec),words:String(res.words)});
  if(!currentLesson)q.delete('lessonId');
  try{
    const r=await fetch(API+'/speaking/upload-blob/'+getAudioExt(res.mime).slice(1)+'?'+q,{method:'POST',body:res.blob,
      // sarlavhada faqat ASCII bo'lishi mumkin, aks holda fetch xato beradi
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/octet-stream','X-Transcript':res.text.replace(/[‘’]/g,"'").replace(/[^\x20-\x7e]/g,' ').slice(0,2000)}});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const d=await r.json();
    if(d&&d.id&&patchHist(id,{serverId:d.id}))postScore(id);
  }catch(e){
    console.warn('Audio yuklanmadi:',e);
    window.toast('Ovoz serverga yuklanmadi. Matni saqlandi.','warning');
  }
}
/* Baho serverga faqat yozuv yuklangan bo'lsa ketadi; yuklanmagan bo'lsa lokal qoladi */
function postScore(id){
  const h=findHist(id);
  if(!h||!h.serverId||!h.score||!gt())return;
  af('/speaking/score',{method:'POST',body:JSON.stringify({historyId:h.serverId,score:h.score})},{silent:true}).catch(e=>console.warn('Baho serverga yuborilmadi:',e));
}
window.setSpeakScore=function(id,score){
  score=parseInt(score);
  if(!score||!patchHist(id,{score}))return;
  postScore(id);drawHistory();
};
window.deleteSpeakHistory=function(id){
  sll('speakHistory',getSpeakHistory().filter(x=>x.id!==id));
  markSpeakDeleted(id);markDirty();syncImmediate(); // serverdagi nusxadan qaytib kelmasin
  drawHistory();
};
function histMeta(h){return[h.date,h.duration?h.duration+' soniya':'',h.words?h.words+" so'z":'',h.lessonTitle].filter(Boolean).map(x=>esc(x)).join(' · ')}
function drawHistory(){
  const box=$('speakHist');if(!box)return;
  const list=getSpeakHistory().slice(-10).reverse();
  box.hidden=!list.length;
  box.querySelector('.rows').innerHTML=list.map(h=>`<button type="button" class="row" data-sp="hist" data-id="${esc(h.id)}">
    <span class="grow"><span class="sp-t">${esc(h.topic||h.transcript||'Yozuv')}</span><span class="muted">${histMeta(h)}</span></span>${h.score?`<span class="badge is-ok num">${esc(h.score)}/10</span>`:''}</button>`).join('');
}
window.viewSpeakHistory=function(id){
  const h=findHist(id);if(!h)return;
  const m=openModal({id:'historyModal',title:'Gapirish natijasi',sheet:true,body:`<p class="muted">${histMeta(h)}</p>
    ${h.topic&&h.topic!==h.transcript?`<p><b>${esc(h.topic)}</b></p>`:''}
    <blockquote class="said" lang="en">${h.transcript?esc(h.transcript):'Matn aniqlanmagan'}</blockquote>
    <div class="field"><label for="selfScore">Bahoingiz</label><select class="select" id="selfScore"><option value="">Tanlanmagan</option>${[1,2,3,4,5,6,7,8,9,10].map(s=>`<option value="${s}"${Number(h.score)===s?' selected':''}>${s} / 10</option>`).join('')}</select></div>
    <div class="acts">${h.transcript?'<button type="button" class="btn-2 btn-s" data-x="ai" data-requires-ai>AI bilan tahlil</button>':''}<button type="button" class="btn-danger btn-s" data-x="del">O'chirish</button></div>`});
  m.body.querySelector('select').addEventListener('change',e=>{
    if(e.target.value){setSpeakScore(id,e.target.value);window.toast('Baho saqlandi','success',2000)}
    else e.target.value=findHist(id)?.score||'';
  });
  m.body.addEventListener('click',e=>{
    const x=e.target.closest('[data-x]')?.dataset.x;if(!x)return;
    m.close();
    if(x==='del')deleteSpeakHistory(id);else analyze(id);
  });
};
/* AI tahlili shu yozuvga baho qo'yadi (javobdagi "Overall: 7/10") */
function analyze(id){
  const h=findHist(id);if(!h)return;
  sendQuickPrompt(`Men gapirgan gapni tahlil qiling va baho bering. Mavzu: ${h.topic}. Aytganim: "${h.transcript}"`,id);
}

/* ══ O'zini baholash ══ */
window.showSelfEval=function(transcript,duration,words,historyId){
  const l=currentLesson,checks=[['fluency',"To'xtab qolmay gapirdim"],['grammar',(l?l.title+' ':'Dars ')+'qoidasini ishlatdim'],['vocab',"Yangi so'zlar ishlatdim"],['duration','30 soniyadan ko\'p gapirdim'],['coherence','Fikrim izchil chiqdi']];
  const m=openModal({id:'evalModal',title:"O'zingizni baholang",sheet:true,body:`
    <p class="muted">${esc(duration)} soniya · ${esc(words)} so'z</p>
    <blockquote class="said" lang="en">${transcript?esc(transcript):'Matn aniqlanmagan'}</blockquote>
    <fieldset class="scores"><legend>Umumiy baho</legend><div>${[1,2,3,4,5,6,7,8,9,10].map(s=>`<button type="button" class="chip" data-score="${s}" aria-pressed="false">${s}</button>`).join('')}</div></fieldset>
    <fieldset class="checks"><legend>Nimalar chiqdi?</legend>${checks.map(([k,t])=>`<label><input type="checkbox" class="eval-check" data-key="${k}"><span>${esc(t)}</span></label>`).join('')}</fieldset>
    ${l&&l.modelAnswer?`<details class="fold"><summary>Namuna javob</summary><p lang="en">${esc(l.modelAnswer)}</p></details>`:''}
    <p class="field-error" role="alert" hidden>Avval 1 dan 10 gacha baho tanlang.</p>`,
    actions:[{label:'Bekor qilish'},{label:'Bahoni saqlash',primary:true,onClick(){submitSelfEval(historyId)}}]});
  m.body.addEventListener('click',e=>{
    const b=e.target.closest('[data-score]');if(!b)return;
    m.body.querySelectorAll('[data-score]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    m.body.querySelector('.field-error').hidden=true;
  });
};
window.submitSelfEval=function(historyId){
  const box=$('evalModal');if(!box)return;
  const score=parseInt(box.querySelector('[data-score][aria-pressed=true]')?.dataset.score);
  if(!score){box.querySelector('.field-error').hidden=false;return}
  patchHist(historyId,{score,selfEval:true,checks:Array.from(box.querySelectorAll('.eval-check:checked'),c=>c.dataset.key)});
  postScore(historyId);drawHistory();
  dismissDialog(box);
  window.toast('Baho saqlandi','success');
  xpAward('speakingScore','Gapirish bahosi: '+score+'/10',score*10);
  if(score>=8)xpAward('speakingHigh','Gapirishda yuqori ball: '+score+'/10');
  if(sp.res&&sp.res.id===historyId)drawResult();
};

/* ══ Asosiy ekran ══ */
const DRILLS={repeat:'Takrorlash',read:"O'qib berish",qa:'Savol-javob'};
/* 18-darsdagi misollar "Direct: … → Reported: …" ko'rinishida: faqat aytiladigan gap olinadi */
const sayable=t=>String(t||'').replace(/^.*Reported:\s*/,'').trim();
const samples=l=>(l.examples||[]).filter(e=>e&&e.en).map(e=>({q:sayable(e.en),uz:/Reported:/.test(e.en)?'':e.uz||'',en:true}));
let sp={lid:0,kind:'free',i:0,scores:[],res:null},rec=null;
function items(l){
  if(sp.kind==='repeat')return samples(l);
  if(sp.kind==='read'){
    const s=samples(l),out=[];
    for(let i=0;i<s.length;i+=2)out.push({q:s.slice(i,i+2).map(e=>e.q).join(' '),uz:s.slice(i,i+2).map(e=>e.uz).filter(Boolean).join(' '),en:true});
    return out;
  }
  const t=(l.speaking||[]).filter(Boolean);
  if(t.length)return t.map(q=>({q}));
  return sp.kind==='qa'?['Tell me about yourself.','Describe your daily routine.','What are your future plans?'].map(q=>({q,en:true}))
    :[`${l.title} haqida 3 ta gap ayting`,"Kundalik hayotingizdan shu qoidaga misollar keltiring","O'zingiz haqingizda gapirib bering"].map(q=>({q}));
}
const MORE=[
  ['repeat','repeat','Takrorlash','Gapni tinglab, aynan takrorlaysiz'],
  ['read','book',"O'qib berish",'Matnni ovoz chiqarib o\'qiysiz'],
  ['shadow','sound','Shadowing','Diktor ortidan bir xil ohangda aytasiz'],
  ['qa','question','Savol-javob','Savollarga ketma-ket javob berasiz'],
  ['pron','mic','Talaffuz',"O'xshash so'zlarni farqlaysiz"],
  ['dialogue','chat','Dialog','Hayotiy vaziyatda rol o\'ynaysiz'],
  ['stress','chart','Urg\'u va ohang','Gapdagi urg\'uli so\'zlarni topasiz'],
  ['listening','play','Tinglab tushunish','Matnni tinglab, savollarga javob berasiz'],
  ['writing','pen','Yozish','Mavzu bo\'yicha matn yozasiz'],
  ['grammar','spell','Grammatikani tekshirish','Yozgan gapingizdagi xatolarni topadi'],
  ['mistakes','exam','Xatolar ustida ishlash','Testdagi xatolaringizni qayta yechasiz']
];
function speakingHtml(){
  return`<section class="sp-task" id="spTask" aria-label="Gapirish mashqi"></section>
    <details class="fold" id="spMore"><summary>Yana mashqlar <span class="muted num">${MORE.length}</span></summary><div class="rows sp-more">${MORE.map(([v,ic,t,d])=>`<button type="button" class="row" data-sp="drill" data-v="${v}">${icon(ic)}<span class="grow"><span class="sp-t">${t}</span><span class="muted">${d}</span></span></button>`).join('')}</div></details>
    <details class="fold" id="speakHist" hidden><summary>Oldingi yozuvlar</summary><div class="rows"></div></details>
    <div id="speakProgressBadge"></div>
    <details class="fold"><summary>Qanday mashq qilaman?</summary><ol class="steps"><li>Mavzuni o'qing va bir daqiqa o'ylab oling.</li><li>Mikrofonni bosib, inglizcha gapiring. 6 soniya jim qolsangiz, yozuv o'zi to'xtaydi.</li><li>Yozuvni tinglang, xatolaringizni toping va qayta gapiring.</li></ol></details>`;
}
function drawTask(){
  const l=currentLesson,box=$('spTask');if(!box||!l)return;
  if(rec)rec.destroy();
  const list=items(l),n=list.length,free=sp.kind==='free';
  sp.i=Math.max(0,Math.min(sp.i,n-1));
  const it=list[sp.i];
  if(!it){box.innerHTML='<div class="empty"><h3>Bu darsda misol yo\'q</h3><p>Boshqa mashqni tanlang.</p></div>';return}
  box.innerHTML=`<div class="sp-top"><p class="sp-k num">${free?'Mavzu':esc(DRILLS[sp.kind])} ${sp.i+1} / ${n}</p>${free?'':'<button type="button" class="btn-text" data-sp="drill" data-v="free">Erkin gapirishga qaytish</button>'}</div>
    <p class="sp-q"${it.en?' lang="en"':''}>${esc(it.q)}</p>${it.uz?`<p class="muted">${esc(it.uz)}</p>`:''}
    ${it.en?`<button type="button" class="btn-2 btn-s sp-hear" data-sp="hear">${icon('sound')}<span>Tinglash</span></button>`:''}
    <div id="spRec"></div>
    ${n>1?`<div class="sp-nav"><button type="button" class="btn-2 btn-s" data-sp="move" data-v="-1"${sp.i?'':' disabled'}>Oldingi</button><button type="button" class="btn-2 btn-s" data-sp="move" data-v="1"${sp.i<n-1?'':' disabled'}>Keyingi</button></div>`:''}`;
  rec=mountRec($('spRec'),{main:true,idle:sp.kind==='read'?"Bosing va ovoz chiqarib o'qing":sp.kind==='repeat'?'Bosing va takrorlang':'Bosing va inglizcha gapiring',onDone(res){
    res.id=saveRecording(res,{topic:it.q,drill:DRILLS[sp.kind]});
    audioUrl=res.url||null;sp.res=res;
    if(sp.kind!=='free')sp.scores[sp.i]=it.en&&sp.kind!=='qa'?(res.text?compareSpeech(res.text,it.q).pct:null):res.words;
    drawResult();
  }});
}
function drawResult(){
  const r=sp.res,it=items(currentLesson)[sp.i];if(!r||!rec||!it)return;
  const check=sp.kind==='repeat'||sp.kind==='read';
  const n=items(currentLesson).length,got=Array.from({length:n},(_,i)=>sp.scores[i]),nums=got.filter(x=>typeof x==='number');
  const over=sp.kind!=='free'&&got.every(x=>x!==undefined),avg=nums.length?Math.round(nums.reduce((a,b)=>a+b,0)/nums.length):0;
  const score=findHist(r.id)?.score;
  rec.out.innerHTML=(check?compareHtml(r,it.q):`<p class="muted num">${clock(r.sec)} · ${r.words} so'z${score?` · bahoingiz ${esc(score)}/10`:''}</p>
      ${r.text?`<blockquote class="said" lang="en">${esc(r.text)}</blockquote>`:`<div class="note">${icon('info')}<div><p>Ovozingiz yozildi, lekin matnga aylanmadi. Yozuvni tinglab, o'zingizni baholang.</p></div></div>`}${audioTag(r.url)}
      ${sp.kind==='qa'&&r.text&&r.words<10?"<p class=\"muted\">Javob qisqa chiqdi. Sabab yoki misol qo'shib, kamida 10 ta so'z aytib ko'ring.</p>":''}
      <div class="acts"><button type="button" class="btn-2 btn-s" data-sp="eval">O'zingizni baholang</button>${r.text?'<button type="button" class="btn-2 btn-s" data-sp="analyze" data-requires-ai>AI bilan tahlil</button>':''}</div>`)
    +(over?`<div class="note is-tip">${icon('check')}<div><p><strong>Mashq tugadi.</strong> ${check?(nums.length?`O'rtacha moslik ${avg}%.`:''):`Hamma savolga javob berdingiz, o'rtacha ${avg} so'zdan.`}</p></div></div>`:'');
}
window.renderAI=function(){
  const l=currentLesson,panel=$('panel-ai');
  if(!panel||!l)return;
  if(rec){rec.destroy();rec=null}
  if(sp.lid!==l.id)sp={lid:l.id,kind:'free',i:0,scores:[],res:null};
  sp.res=null;audioUrl=null;
  const chat=aiMode==='chat'&&!aiOff();
  panel.innerHTML=`<div class="ai-mode-toggle" role="group" aria-label="Mashq turi" data-requires-ai>
      <button type="button" class="chip" data-sp="mode" data-v="speaking" aria-pressed="${!chat}">Gapirish</button>
      <button type="button" class="chip" data-sp="mode" data-v="chat" aria-pressed="${chat}">Yozma suhbat</button>
    </div>${chat?chatHtml():speakingHtml()}`;
  if(chat){drawPrompts();drawChat()}
  else{drawTask();drawHistory();if(typeof renderSpeakProgress==='function')renderSpeakProgress()}
  // AI o'chiqligi sahifa chizilgandan keyin ma'lum bo'lishi mumkin
  if(chat)getAppConfig().then(c=>{if(c&&c.features&&c.features.ai===false&&aiMode==='chat'&&$('chatArea')){aiMode='speaking';document.documentElement.classList.add('no-ai');renderAI()}});
};
window.switchAIMode=mode=>{aiMode=mode;renderAI()};

/* Mashqni ochish. shadow va oynali mashqlar istalgan sahifada, qolganlari #panel-ai da ishlaydi */
window.loadDrill=function(type){
  if(!currentLesson){window.toast('Avval dars oching','warning');return}
  if(type==='shadow'){startShadowing();return}
  if(aiMode!=='speaking'||!$('spTask')){aiMode='speaking';renderAI()}
  sp={lid:currentLesson.id,kind:DRILLS[type]?type:'free',i:0,scores:[],res:null};
  drawTask();
  $('spTask')?.scrollIntoView({block:'start',behavior:'smooth'});
};
window.startSpeakWithTopic=function(topic){
  if(aiMode!=='speaking'||!$('spTask')){aiMode='speaking';renderAI()}
  sp.kind='free';sp.res=null;sp.i=Math.max(0,items(currentLesson).findIndex(x=>x.q===topic));
  drawTask();if(rec)rec.start();
};
/* Asosiy yozish tugmasi. Sahifada gapirish ekrani bo'lmasa (masalan IELTS) alohida oyna ochiladi */
window.toggleSpeaking=function(){
  const btn=$('speakBtn');
  if(btn)btn.click();else openRecorder().start();
};
window.clearRecording=function(){sp.res=null;audioUrl=null;if(rec){rec.free();rec.out.innerHTML=''}};
/* Bitta savolga ovozli javob oynasi: openRecorder({title, prompt, onDone}) */
window.openRecorder=function({title='Gapirish',prompt='',onDone}={}){
  let w=null;
  const m=openModal({id:'speakModal',title,sheet:true,body:`${prompt?`<p class="sp-q">${esc(prompt)}</p>`:''}<div class="host"></div>`,onClose(){w.destroy()}});
  w=mountRec(m.body.querySelector('.host'),{main:!$('speakBtn'),onDone(res){
    const id=saveRecording(res,{topic:prompt||title});
    w.out.innerHTML=`<p class="muted num">${clock(res.sec)} · ${res.words} so'z</p>${res.text?`<blockquote class="said" lang="en">${esc(res.text)}</blockquote>`:''}${audioTag(res.url)}<div class="acts"><button type="button" class="btn-2 btn-s">O'zingizni baholang</button></div>`;
    w.out.querySelector('.acts button').addEventListener('click',()=>showSelfEval(res.text,res.sec,res.words,id));
    if(onDone)onDone(res,id);
  }});
  return w;
};

/* ══ Shadowing ══ */
function startShadowing(){
  const list=samples(currentLesson),scores=[];
  if(!list.length){window.toast("Bu darsda misollar yo'q",'warning');return}
  let i=0,w=null;
  const m=openModal({id:'shadowModal',title:'Shadowing',sheet:true,onClose(){if(w)w.destroy();hush()}});
  function draw(){
    const s=list[i],nums=scores.filter(x=>typeof x==='number');
    if(w)w.destroy();
    m.body.innerHTML=`<p class="muted num">${i+1} / ${list.length}<span class="sh-avg">${nums.length?` · o'rtacha ${Math.round(nums.reduce((a,b)=>a+b,0)/nums.length)}%`:''}</span></p>
      <p class="sp-q" id="shadowText" lang="en">${esc(s.q)}</p>${s.uz?`<p class="muted">${esc(s.uz)}</p>`:''}
      <button type="button" class="btn-2 btn-s sp-hear" data-x="hear">${icon('sound')}<span>Tinglash</span></button><div class="host"></div>
      <div class="sp-nav"><button type="button" class="btn-2 btn-s" data-x="prev"${i?'':' disabled'}>Oldingi</button><button type="button" class="btn-2 btn-s" data-x="next"${i<list.length-1?'':' disabled'}>Keyingi</button></div>`;
    w=mountRec(m.body.querySelector('.host'),{idle:'Bosing va diktor kabi takrorlang',silence:3000,onDone(res){
      saveRecording(res,{topic:s.q,drill:'Shadowing'});
      if(res.text)scores[i]=Math.max(scores[i]||0,compareSpeech(res.text,s.q).pct);
      w.out.innerHTML=compareHtml(res,s.q);
      const all=scores.filter(x=>typeof x==='number');
      if(all.length)m.body.querySelector('.sh-avg').textContent=` · o'rtacha ${Math.round(all.reduce((a,b)=>a+b,0)/all.length)}%`;
    }});
  }
  const hear=()=>speakText(list[i].q,m.body.querySelector('[data-x=hear]'));
  m.body.addEventListener('click',e=>{
    const x=e.target.closest('[data-x]')?.dataset.x;if(!x)return;
    if(x==='hear'){hear();return}
    i+=x==='next'?1:-1;hush();draw();hear();
  });
  draw();hear();
}

/* ══ Matnni o'qib berish ══ Qayta bosilsa to'xtaydi. btn berilsa, uning yozuvi almashib turadi */
let tts=null;
function hush(){
  const t=tts;tts=null;isSpeaking=false;
  if(window.speechSynthesis)window.speechSynthesis.cancel();
  if(t&&t.btn)t.btn.innerHTML=t.html;
}
window.stopSpeech=hush;
window.speakText=function(text,btn){
  if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){window.toast("Bu brauzer matnni o'qib bera olmaydi",'warning');return}
  const same=isSpeaking&&tts&&tts.text===text;
  hush();
  if(same)return;
  const clean=String(text||'').replace(/[*_`#]/g,'').replace(/\s+/g,' ').trim().slice(0,4000);
  if(!clean)return;
  // Uzun matn gaplarga bo'linadi: Chrome bitta uzun bo'lakni yarmida uzib qo'yadi
  const parts=clean.match(/[^.!?]+[.!?]*\s*/g)||[clean];
  const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'));
  const t=tts={text,btn,html:btn?btn.innerHTML:''};
  isSpeaking=true;
  if(btn)btn.innerHTML=icon('stop')+(btn.querySelector('span')?"<span>To'xtatish</span>":'');
  const end=()=>{if(tts===t){tts=null;isSpeaking=false;if(btn)btn.innerHTML=t.html}};
  parts.forEach((p,i)=>{
    const u=new SpeechSynthesisUtterance(p.trim());
    u.lang='en-US';u.rate=window.__speakRate||0.9;u.pitch=window.__speakPitch||1;
    if(voices.length)u.voice=voices[ttsVoiceIdx%voices.length];
    if(i===parts.length-1)u.onend=end;
    u.onerror=end;
    window.speechSynthesis.speak(u);
  });
};
window.showVoiceSettings=function(){
  const voices=window.speechSynthesis?.getVoices().filter(v=>v.lang.startsWith('en'))||[];
  const rate=window.__speakRate||0.9,pitch=window.__speakPitch||1;
  const m=openModal({id:'voiceModal',title:'Ovoz sozlamalari',sheet:true,body:`<div class="stack">
    <div class="field"><label for="voiceSelect">Ovoz</label><select class="select" id="voiceSelect"${voices.length?'':' disabled'}>${voices.map((v,i)=>`<option value="${i}"${i===ttsVoiceIdx?' selected':''}>${esc(v.name)}</option>`).join('')||'<option>Inglizcha ovoz topilmadi</option>'}</select></div>
    <div class="field"><label for="rateRange">Tezlik: <output class="num">${rate}</output></label><input type="range" id="rateRange" min="0.3" max="2" step="0.1" value="${rate}"></div>
    <div class="field"><label for="pitchRange">Ohang balandligi: <output class="num">${pitch}</output></label><input type="range" id="pitchRange" min="0.5" max="2" step="0.1" value="${pitch}"></div></div>`,
    actions:[{label:'Bekor qilish'},{label:'Saqlash',primary:true,onClick(close){applyVoiceSettings();close()}}]});
  m.body.addEventListener('input',e=>{const o=e.target.closest('.field').querySelector('output');if(o)o.textContent=e.target.value});
};
window.applyVoiceSettings=function(){
  const v=parseInt($('voiceSelect')?.value);
  if(!isNaN(v))ttsVoiceIdx=v;
  window.__speakRate=parseFloat($('rateRange').value);window.__speakPitch=parseFloat($('pitchRange').value);
  sst({...gst(),ttsVoiceIdx,ttsRate:window.__speakRate,ttsPitch:window.__speakPitch});
};

/* ══ Diktovka: gapirgani maydonga yoziladi ══ */
let dict=null;
function stopDictation(){if(dict){const d=dict;dict=null;try{d.rec.stop()}catch(e){}d.off()}}
/* inp: maydon, btn: mikrofon tugmasi, onEnd(matn): tugaganda */
window.dictate=function(inp,btn,onEnd){
  if(dict){stopDictation();return}
  const SR=getSR();
  if(!SR){window.toast("Bu brauzer ovozni matnga aylantira olmaydi. Chrome yoki Edge'da ochib ko'ring.",'warning');return}
  cancelRun();hush();
  const r=new SR(),before=inp.value?inp.value.trimEnd()+' ':'';
  let heard='';
  r.lang='en-US';r.interimResults=true;r.continuous=!onEnd;
  const d=dict={rec:r,off(){
    recognitionActive=false;currentRecognition=null;
    btn.classList.remove('is-rec');btn.setAttribute('aria-pressed','false');
  }};
  recognitionActive=true;currentRecognition=r;
  btn.classList.add('is-rec');btn.setAttribute('aria-pressed','true');
  r.onresult=e=>{
    heard=Array.from(e.results,x=>x[0].transcript.trim()).join(' ');
    inp.value=before+heard;inp.dispatchEvent(new Event('input',{bubbles:true}));
  };
  r.onerror=e=>{if(e.error!=='aborted'&&e.error!=='no-speech'){const m=MIC_ERR[errCode(e.error)];window.toast(m[0]+'. '+m[1],'error',6000)}};
  r.onend=()=>{if(dict===d){dict=null;d.off()}if(onEnd&&heard.trim()&&inp.isConnected)onEnd(heard.trim())};
  try{r.start()}catch(e){dict=null;d.off()}
};
window.startMicInput=window.toggleDictate=()=>{const i=$('chatInput'),b=$('micBtn');if(i&&b)dictate(i,b)};
/* Dars yoki bosqich almashganda chaqiriladi: mikrofon ochiq qolmaydi */
window.stopRecognition=function(){stopDictation();cancelRun()};

/* ══ Dars suhbati ══ */
let promptCat=0;
function promptCats(l){
  return[
    ['Grammatika',[`${l.title} nima va qachon ishlatiladi?`,"Keng tarqalgan xatolar va ulardan qochish yo'llari",`${l.title} uchun qoida jadvalini ko'rsating`]],
    ['Mashq',["Menga 5 ta bo'sh joy to'ldirish mashqi bering",'Men yozgan gaplarni tekshiring va tuzating',"O'zimni sinab ko'rish uchun test savol bering"]],
    ['Suhbat',[`"${(l.examples||[])[0]?.en||'I am learning English'}" gapini tahlil qiling`,'Inglizcha gapira boshlayman, tekshiring','Real hayotdan misol bering']],
    ['Gapirish',["Vaqt olish iboralarini o'rgating",'Javobni bilmasam, nima deyman?','IELTS Speaking Part 2 uchun maslahat bering','Talaffuzdagi keng tarqalgan xatolarni tushuntiring',"Shu mavzuda namuna javob ko'rsating"]]
  ];
}
function chatHtml(){
  return`<div class="chat-area" id="chatArea" role="log" aria-label="Suhbat" tabindex="0"></div>
    <form class="chat-form" id="chatForm"><textarea class="textarea" id="chatInput" rows="2" aria-label="Xabar" placeholder="Savol bering yoki inglizcha yozing"></textarea>
      ${getSR()?`<button type="button" class="icon-btn mic" id="micBtn" data-sp="dictate" aria-pressed="false" aria-label="Diktovka">${icon('mic')}</button>`:''}
      <button type="submit" class="btn-2 btn-s" id="sendBtn">Yuborish</button></form>
    <div class="chat-tools"><button type="button" class="btn-text" id="autoReadBtn" data-sp="autoread" aria-pressed="${autoRead}">Javobni o'qib berish: ${autoRead?'yoqilgan':"o'chiq"}</button><button type="button" class="btn-text" data-sp="voice">Ovoz sozlamalari</button><button type="button" class="btn-text" data-sp="clear">Suhbatni tozalash</button></div>
    <h3 class="sp-h">Tezkor savollar</h3><div id="quickPrompts"></div>`;
}
function drawPrompts(){
  const box=$('quickPrompts');if(!box)return;
  const cats=promptCats(currentLesson);
  box.innerHTML=`<div class="chips" role="group" aria-label="Savol turi">${cats.map(([n],i)=>`<button type="button" class="chip" data-sp="cat" data-v="${i}" aria-pressed="${i===promptCat}">${n}</button>`).join('')}</div>
    <div class="rows">${cats[promptCat][1].map(p=>`<button type="button" class="row" data-sp="prompt"><span class="grow">${esc(p)}</span>${icon('next')}</button>`).join('')}</div>`;
}
function bubble(role,html){
  const d=document.createElement('div');
  d.className='chat-msg '+(role==='user'?'user':'ai');d.innerHTML=html;
  return d;
}
/* Nusxa va eshitish: matn tugmada emas, xabarning o'zida turadi (data-text) */
window.buildMsgActions=text=>`<div class="msg-actions"><button type="button" class="btn-text" data-sp="msgHear" data-text="${esc(text)}">${icon('sound')}<span>Tinglash</span></button><button type="button" class="btn-text" data-sp="msgCopy" data-text="${esc(text)}">Nusxa olish</button></div>`;
const aiBubble=t=>bubble('ai',`<div class="ai-msg-content">${renderMarkdown(t)}</div>${buildMsgActions(t)}`);
function drawChat(){
  const area=$('chatArea');if(!area)return;
  area.innerHTML='';
  if(!chatHistory.length)area.innerHTML=`<p class="chat-empty">${esc(currentLesson.title)} mavzusida savol bering yoki pastdagi tayyor savollardan birini tanlang.</p>`;
  chatHistory.forEach(m=>area.append(m.role==='user'?bubble('user',esc(m.content)):aiBubble(m.content)));
  area.scrollTop=area.scrollHeight;
}
window.copyMsg=function(btn,text){
  const done=()=>{const old=btn.dataset.label||(btn.dataset.label=btn.textContent);btn.textContent='Nusxa olindi';setTimeout(()=>{btn.textContent=old},2000)};
  if(!navigator.clipboard){window.toast("Nusxa olib bo'lmadi",'error');return}
  navigator.clipboard.writeText(text).then(done,()=>window.toast("Nusxa olib bo'lmadi",'error'));
};
window.clearChat=function(){chatHistory=[];hush();drawChat()};

/* AI matni: avval esc(), keyin oddiy belgilash */
function inline(s){
  return s.replace(/`([^`]+)`/g,'<code>$1</code>')
    .replace(/\*\*\*(?=\S)(.+?)\*\*\*/g,'<strong><em>$1</em></strong>')
    .replace(/\*\*(?=\S)(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(?=[^\s*])([^*]+?)\*/g,'<em>$1</em>')
    // "She ____ to school": bo'sh joy chiziqlari yozuv belgisi emas
    .replace(/(^|[^\w_])__(?=[^\s_])([^_]+)__(?![\w_])/g,'$1<strong>$2</strong>')
    .replace(/(^|[^\w_])_(?=[^\s_])([^_]+)_(?![\w_])/g,'$1<em>$2</em>');
}
window.renderMarkdown=function(text){
  if(!text)return'';
  let out='',list='',para=[],code=null;
  const flush=()=>{if(para.length)out+='<p>'+para.join('<br>')+'</p>';para=[];if(list)out+=`</${list}>`;list=''};
  esc(text).replace(/&#96;/g,'`').split('\n').forEach(line=>{
    if(/^\s*```/.test(line)){if(code===null){flush();code=[]}else{out+='<pre><code>'+code.join('\n')+'</code></pre>';code=null}return}
    if(code!==null){code.push(line);return}
    const s=line.trim();let m;
    if(!s){flush();return}
    if(m=/^(?:[-*•]|(\d+)[.)])\s+(.+)$/.exec(s)){
      const tag=m[1]?'ol':'ul';
      if(list!==tag){flush();out+=`<${tag}${m[1]&&m[1]!=='1'?` start="${m[1]}"`:''}>`;list=tag}
      out+='<li>'+inline(m[2])+'</li>';return;
    }
    if(m=/^#{1,6}\s+(.+)$/.exec(s)){flush();out+='<p class="block-h">'+inline(m[1])+'</p>';return}
    if(m=/^(✅|❌)\s*(.+)$/u.exec(s)){flush();out+=m[1]==='✅'?`<p class="correct-block">${icon('check')}<span class="vh">To'g'ri: </span>${inline(m[2])}</p>`:`<p class="wrong-block">${icon('x')}<span class="vh">Xato: </span>${inline(m[2])}</p>`;return}
    if(m=/^&gt;\s*(.+)$/.exec(s)){flush();out+='<blockquote>'+inline(m[1])+'</blockquote>';return}
    if(list)flush();
    para.push(inline(s));
  });
  if(code!==null)out+='<pre><code>'+code.join('\n')+'</code></pre>';
  flush();
  return out;
};

/* AI uchun dars konteksti: aiPrompt, bosqich va ekrandagi savol. Server 2000 belgidan uzunini kesadi */
const STEP_EN={boshlash:'introduction',qoida:'grammar rule',sozlar:'vocabulary',misollar:'examples and dialogues',mashq:'exercises',gapirish:'speaking and writing',test:'final test',natija:'results'};
window.aiLessonContext=function(l){
  if(!l)return'';
  let s=l.aiPrompt||`You are an English teacher helping an Uzbek student learn "${l.title}".`;
  const r=typeof parseRoute==='function'?parseRoute(window.location.hash):{};
  if(r.view==='lesson'&&r.lessonId===l.id&&r.step){
    const topic=r.step==='gapirish'?sp.lid===l.id&&items(l)[sp.i]?.q:document.querySelector('#lpStage h1')?.textContent;
    s+=`\nThe student is now at the "${STEP_EN[r.step]}" step of the lesson.`+(topic?` On screen: "${topic.replace(/\s+/g,' ').trim().slice(0,160)}".`:'');
    if(r.step==='test')s+=' Give hints and explain the rule, but do not reveal the test answer.';
  }
  return s;
};
/* scoreId berilsa, javobdagi umumiy baho o'sha yozuvga qo'yiladi */
window.sendQuickPrompt=function(text,scoreId){
  if(aiOff()){window.toast("AI o'qituvchi hozir o'chiq",'info');return}
  if(!$('chatInput')){aiMode='chat';renderAI()}
  const inp=$('chatInput');if(!inp)return;
  _lastSpeakId=typeof scoreId==='string'?scoreId:null;
  inp.value=text;sendMessage();
  $('chatArea').scrollIntoView({block:'center'});
};
/* Kechikkan javob o'quvchi boshqa bosqich yoki sahifaga o'tib ketgan bo'lsa ovoz chiqarmaydi */
function chatShown(l){
  const r=parseRoute(window.location.hash);
  return!!$('chatArea')&&!!l&&r.view==='lesson'&&r.lessonId===l.id;
}
let sending=false;
window.sendMessage=async function(){
  const inp=$('chatInput'),area=$('chatArea'),btn=$('sendBtn'),text=inp?.value.trim();
  if(!text||!area||sending)return;
  stopDictation();hush();
  const hist=chatHistory,lesson=currentLesson,scoreId=_lastSpeakId;
  _lastSpeakId=null;sending=true;inp.value='';btn.disabled=true;
  area.querySelector('.chat-empty')?.remove();
  hist.push({role:'user',content:text});
  const mineEl=bubble('user',esc(text)),wait=bubble('ai','<span class="typing-dots" role="status"><span class="vh">AI javob yozmoqda</span><i></i><i></i><i></i></span>');
  area.append(mineEl,wait);area.scrollTop=area.scrollHeight;
  xpAward('aiChat','AI chat: savol yuborildi');
  const system=aiLessonContext(lesson)+`\n\nFormatting: **bold** for key terms, ### for headings, ✅ for correct and ❌ for wrong examples (one per line). Keep responses practical.
When evaluating speaking, score each line as "**Fluency:** 7/10 — comment" for Fluency, Grammar, Vocabulary, Coherence, then "**Overall:** 7/10", then give a model answer.`;
  try{
    const d=await af('/ai/chat',{method:'POST',body:JSON.stringify({messages:hist.slice(-12),system})},{silent:true});
    const reply=d&&d.content?.[0]?.text;
    if(!reply)throw new Error('AI javob bermadi');
    hist.push({role:'assistant',content:reply});
    if(wait.isConnected)wait.replaceWith(aiBubble(reply));
    else if(hist===chatHistory)drawChat(); // kutish paytida ekran qayta chizilgan
    if(autoRead&&hist===chatHistory&&chatShown(lesson))speakText(reply,null);
    const sc=scoreId&&/Overall:?\**:?\s*(\d+)/i.exec(reply);
    if(sc)setSpeakScore(scoreId,Math.min(10,Math.max(1,parseInt(sc[1]))));
  }catch(e){
    if(hist[hist.length-1]?.role==='user')hist.pop(); // javobsiz savol keyingi so'rovga qo'shilmaydi
    if(wait.isConnected){
      wait.className='note is-bad';wait.setAttribute('role','alert');
      wait.innerHTML=`${icon('warn')}<div><p>Javob olinmadi. ${esc(e.message||'')}</p><button type="button" class="btn-2 btn-s">Qayta yuborish</button></div>`;
      wait.querySelector('button').addEventListener('click',()=>{wait.remove();mineEl.remove();_lastSpeakId=scoreId;$('chatInput').value=text;sendMessage()});
    }
  }
  sending=false;
  if($('sendBtn'))$('sendBtn').disabled=false;
  if(area.isConnected)area.scrollTop=area.scrollHeight;
};

/* ══ Bosish ══ */
const OPEN={shadow:()=>loadDrill('shadow'),pron:()=>loadPronunciation(),dialogue:()=>loadDialogue(),stress:()=>loadIntonation(),listening:()=>loadListening(),
  writing:()=>loadWriting(),grammar:()=>showGrammarCheck(),mistakes:()=>qzShowReview()};
const ACT={
  mode(b){switchAIMode(b.dataset.v)},
  drill(b){const v=b.dataset.v;if(OPEN[v])OPEN[v]();else loadDrill(v)},
  hear(b){speakText(items(currentLesson)[sp.i].q,b)},
  move(b){hush();sp.i+=Number(b.dataset.v);sp.res=null;drawTask()},
  eval(){const r=sp.res;if(r)showSelfEval(r.text,r.sec,r.words,r.id)},
  analyze(){if(sp.res)analyze(sp.res.id)},
  hist(b){viewSpeakHistory(b.dataset.id)},
  dictate(){startMicInput()},
  autoread(b){autoRead=!autoRead;b.setAttribute('aria-pressed',autoRead);b.textContent="Javobni o'qib berish: "+(autoRead?'yoqilgan':"o'chiq")},
  voice(){showVoiceSettings()},
  clear(){clearChat()},
  cat(b){promptCat=Number(b.dataset.v);drawPrompts();$('quickPrompts').querySelector('[aria-pressed=true]').focus()},
  prompt(b){sendQuickPrompt(b.textContent.trim())},
  msgHear(b){speakText(b.dataset.text,b)},
  msgCopy(b){copyMsg(b,b.dataset.text)}
};
window.toggleAutoRead=()=>{const b=$('autoReadBtn');if(b)ACT.autoread(b);else autoRead=!autoRead};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(b&&ACT[b.dataset.sp])ACT[b.dataset.sp](b)});
document.addEventListener('submit',e=>{if(e.target.id==='chatForm'){e.preventDefault();sendMessage()}});
document.addEventListener('keydown',e=>{if(e.target.id==='chatInput'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendMessage()}});
})();
