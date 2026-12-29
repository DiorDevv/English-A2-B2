/* ── Rus tili: o'qib berish, tinglab tushunish, o'zini yozib eshitish ──
   Ovoz yoki mikrofon bo'lmasa canSpeak()/canListen() false: dars yozma rejimda o'tadi.
   Javob funksiyalari bir martadan chaqiriladi: onend({ok,reason}) (say), onend(matn,{reason}) (listen).
   Mikrofon yozuvi faqat shu sahifa xotirasida turadi, hech qayerga yuborilmaydi. */
(function(){
const synth=()=>typeof window.SpeechSynthesisUtterance==='function'?window.speechSynthesis:null;
const getSR=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
const online=()=>navigator.onLine!==false;
const secure=()=>window.isSecureContext!==false;
const ua=()=>navigator.userAgent||'';
const isAndroid=()=>/Android/i.test(ua());
const isIOS=()=>/iPhone|iPad|iPod/i.test(ua())||(/Macintosh/i.test(ua())&&navigator.maxTouchPoints>1);
const isSafari=()=>/Safari/i.test(ua())&&!/Chrome|Chromium|Edg|Android/i.test(ua());
/* Telefon va Safari'da mikrofonni bir paytda faqat bittasi oladi: yo yozuv, yo nutqni tanish */
const canBoth=()=>!isAndroid()&&!isIOS()&&!isSafari();

const ERR={
  denied:"Mikrofonga ruxsat berilmagan. Manzil qatoridagi sayt sozlamalarini ochib, mikrofonga ruxsat bering va qayta bosing. Hozircha javobni yozib berishingiz mumkin.",
  nomic:"Mikrofon topilmadi. Mikrofon yoki garniturani ulab, qayta bosing. Hozircha javobni yozib berishingiz mumkin.",
  busy:"Mikrofon band. Uni ishlatayotgan boshqa oyna yoki dasturni yopib, qayta bosing.",
  silent:"Ovozingiz eshitilmadi. Mikrofonga yaqinroq va balandroq gapirib, qayta urinib ko'ring.",
  network:"Nutqni tanib bo'lmadi: buning uchun internet kerak. Aloqani tekshirib, qayta bosing yoki javobni yozing.",
  noservice:"Bu brauzerda ruscha nutqni tanish xizmati ishlamaydi. Sahifani Google Chrome yoki Edge'da oching yoki javobni yozing.",
  unsupported:"Bu brauzer nutqni matnga aylantira olmaydi. Sahifani Google Chrome yoki Edge'da oching yoki javobni yozing.",
  norecord:"Bu brauzer ovoz yozishni qo'llamaydi. Ovoz chiqarib gapiring, yozuvsiz ham mashq hisoblanadi.",
  shared:"Bu qurilmada nutqni tanish va ovoz yozish birga ishlamaydi. Avval bittasini tugating.",
  fail:"Mikrofon ishga tushmadi. Sahifani yangilab, qayta urinib ko'ring yoki javobni yozing."
};
const err=code=>({code,text:ERR[code]});
const CODE={NotAllowedError:'denied',SecurityError:'denied',NotFoundError:'nomic',OverconstrainedError:'nomic',NotReadableError:'busy',AbortError:'busy',
  'not-allowed':'denied','service-not-allowed':'noservice','language-not-supported':'noservice','audio-capture':'nomic',network:'network',aborted:'busy'};
const codeOf=n=>CODE[n]||'fail';

/* ══ Imkoniyat o'zgarsa (ovozlar kech keldi, ruxsat berildi) obunachilar qayta chizadi ══ */
const subs=new Set();
let last='';
function changed(){
  const s=canSpeak()+'|'+canListen();
  if(s===last)return;
  last=s;[...subs].forEach(fn=>fn());
}

/* ══ Ruscha ovoz ══ */
const bad=new Set(); // ro'yxatda bor, lekin amalda gapirmagan ovozlar
const idOf=v=>v.voiceURI||v.name;
/* Tabiiy ovoz ustun, robotga o'xshagani (eSpeak) oxirida */
function rank(v){
  const n=(v.name||'')+' '+(v.voiceURI||'');
  return(/natural|neural|premium|siri/i.test(n)?40:/enhanced|google/i.test(n)?30:0)
    -(/espeak/i.test(n)?50:/compact/i.test(n)?5:0)+(/^ru[-_]RU/i.test(v.lang)?3:0)+(v.default?1:0);
}
function pick(skip){
  const s=synth();
  if(!s)return null;
  return s.getVoices().filter(v=>/^ru([-_]|$)/i.test(v.lang)&&!bad.has(idOf(v))&&!(skip&&skip.has(idOf(v)))&&(v.localService!==false||online()))
    .sort((a,b)=>rank(b)-rank(a))[0]||null;
}
const canSpeak=()=>!!pick();

/* Urg'u belgisi va bo'sh joy chiziqchalari o'qilmaydi; й, ё butun qoladi */
const clean=t=>String(t??'').normalize('NFC').replace(/[\u0300\u0301]/g,'').replace(/[*`#]/g,'').replace(/_+/g,' ').replace(/\s+/g,' ').trim();
/* Chrome 15 soniyadan uzun bo'lakni yarmida uzadi: gaplarga, uzun gap esa vergul yoki so'z chegarasida bo'linadi */
function chunks(text,max){
  const out=[];
  for(let s of (text.match(/.+?(?:[.!?…]+(?=\s|$)|$)/g)||[])){
    s=s.trim();
    while(s.length>max){
      const head=s.slice(0,max+1);
      let i=Math.max(...[',',';',':','—'].map(c=>head.lastIndexOf(c+' ')))+1;
      if(i<max/3)i=head.lastIndexOf(' ');
      if(i<=0)i=max;
      out.push(s.slice(0,i).trim());s=s.slice(i).trim();
    }
    if(/[\p{L}\p{N}]/u.test(s))out.push(s);
  }
  return out;
}

let cur=null; // hozir o'qilayotgan matn
function endSay(c,ok,reason){
  if(cur!==c)return;
  cur=null;clearTimeout(c.timer);clearInterval(c.watch);
  if(!ok&&c.used){const s=synth();if(s)s.cancel()}
  if(c.onend)c.onend({ok,reason});
}
const hush=()=>{if(cur)endSay(cur,false,'stop')};

function say(text,{slow=false,onend}={}){
  stopMic();
  const old=cur,busy=!!(old&&old.used);
  hush();
  if(cur){cur.onend=null;hush()} // eski onend ichidan boshlangan o'qish yangisiga xalaqit bermaydi
  const c=cur={slow,onend,parts:chunks(clean(text),slow?90:160),i:0,skip:new Set(),used:false};
  if(!c.parts.length)return endSay(c,false,'empty');
  if(!synth())return endSay(c,false,'novoice');
  let tries=8;
  (function wait(){ // ovozlar ro'yxati kechikishi mumkin: 2 soniyagacha kutiladi
    if(cur!==c)return;
    // Chrome cancel() dan keyin darrov berilgan speak() ni yutib yuboradi
    if(pick())busy?c.timer=setTimeout(()=>speakPart(c),80):speakPart(c);
    else if(tries--)c.timer=setTimeout(wait,250);
    else endSay(c,false,'novoice');
  })();
}
function speakPart(c){
  if(cur!==c)return;
  const s=synth(),v=pick(c.skip);
  if(!v)return endSay(c,false,'error');
  const u=c.utt=new SpeechSynthesisUtterance(c.parts[c.i]); // havola saqlanadi: Chrome aks holda onend ni yo'qotadi
  u.voice=v;u.lang='ru-RU';u.rate=c.slow?.6:.9;u.pitch=1;
  let over=false;
  const once=fn=>e=>{
    if(over)return;
    over=true;clearTimeout(c.timer);clearInterval(c.watch);
    if(cur===c)fn(e);
  };
  const next=once(()=>{++c.i<c.parts.length?speakPart(c):endSay(c,true,'end')});
  const fail=once(e=>{
    const code=e&&e.error;
    if(code==='interrupted'||code==='canceled')return endSay(c,false,'stop');
    if(code==='not-allowed')return endSay(c,false,'blocked'); // foydalanuvchi hali sahifaga tegmagan
    (code==='network'?c.skip:bad).add(idOf(v));
    s.cancel();changed();
    if(cur===c)c.timer=setTimeout(()=>speakPart(c),80); // boshqa ruscha ovoz bo'lsa, o'sha bilan
  });
  u.onstart=()=>{
    if(over)return;
    clearTimeout(c.timer);
    let idle=0; // onend kelmay qolsa, jimlikdan bilinadi
    c.watch=setInterval(()=>{idle=s.speaking||s.pending?0:idle+1;if(idle>1)next()},1000);
  };
  u.onend=next;u.onerror=fail;
  c.timer=setTimeout(()=>fail({error:'silent'}),6000); // ba'zi brauzer xato bermay jim turadi
  c.used=true;
  if(s.paused)s.resume();
  s.speak(u);
}

/* ══ Mikrofon holati ══ */
let block='',netFails=0,perm=null; // block: canListen() false bo'lishining sababi (ERR kaliti)
const micReason=()=>!getSR()||!secure()?'unsupported':block||(online()?'':'network');
const canListen=()=>!micReason();
const canRecord=()=>secure()&&typeof window.MediaRecorder==='function'&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&block!=='denied'&&block!=='nomic';
function setBlock(code){
  if(code==='denied'&&perm&&perm.state==='prompt')return; // oyna shunchaki yopilgan: yana so'rash mumkin
  block=code;changed();
}
async function watchMic(){
  try{
    const p=perm=await navigator.permissions.query({name:'microphone'});
    const sync=()=>{if(p.state==='denied')setBlock('denied');else if(block==='denied')setBlock('')};
    p.onchange=sync;sync();
  }catch(e){} // brauzer bu so'rovni bilmaydi: ruxsat birinchi bosishda ma'lum bo'ladi
  const md=navigator.mediaDevices;
  if(!md||!md.enumerateDevices)return;
  const look=async()=>{
    try{
      const list=await md.enumerateDevices();
      if(!list.length)return; // maxfiylik rejimida ro'yxat berilmaydi
      if(list.some(d=>d.kind==='audioinput')){if(block==='nomic')setBlock('')}
      else if(!block)setBlock('nomic');
    }catch(e){}
  };
  if(md.addEventListener)md.addEventListener('devicechange',look);
  look();
}

/* ══ Nutqni tanish ══ Bir vaqtda bitta seans. Brauzer o'zi to'xtab qolsa, maxMs gacha qayta ulanadi */
let ses=null,dying=null;
const join=(a,b)=>(a+' '+b).trim();
/* Android har safar gapni boshidan qayta beradi: oldingisini davom ettirgani uning o'rniga o'tadi */
function textOf(results){
  const list=[];
  for(const r of Array.from(results)){
    const t=r[0].transcript.trim(),p=list[list.length-1];
    if(!t)continue;
    if(isAndroid()&&p&&t.toLowerCase().startsWith(p.toLowerCase()))list[list.length-1]=t;else list.push(t);
  }
  return list.join(' ');
}
function detach(sr){sr.onstart=sr.onresult=sr.onerror=sr.onend=null}
/* Eski seans tugamasdan yangisi boshlansa, Chrome yangisini uzadi: uning onend'i kutiladi */
function kill(sr){
  detach(sr);dying=sr;
  sr.onend=()=>{if(dying===sr)dying=null};
  try{sr.abort()}catch(e){dying=null}
}
function endListen(l,reason,code){
  if(ses!==l)return;
  ses=null;
  [l.timer,l.limit,l.quiet].forEach(clearTimeout);
  if(l.sr&&!l.closed)kill(l.sr);
  const text=join(l.base,l.part);
  if(code&&l.onerror)l.onerror(err(code));
  if(l.onend)l.onend(text,{reason});
}
/* stop() dan keyin ham oxirgi so'zlar keladi, shuning uchun biroz kutiladi */
function finish(l,reason){
  if(ses!==l||l.reason)return;
  l.reason=reason;
  clearTimeout(l.limit);clearTimeout(l.quiet);clearTimeout(l.timer);
  if(!l.sr||l.closed)return done(l);
  l.timer=setTimeout(()=>done(l),1500);
  try{l.sr.stop()}catch(e){done(l)}
}
const done=l=>endListen(l,l.reason,l.reason==='time'&&!join(l.base,l.part)?'silent':'');

/* silence: oxirgi so'zdan keyin shuncha ms jimlik bo'lsa, o'zi tugaydi (0 = maxMs gacha kutadi) */
function listen({onresult,onend,onerror,maxMs=15000,silence=0}={}){
  hush();
  if(ses)endListen(ses,'replaced');
  const l=ses={onresult,onend,onerror,maxMs,silence,base:'',part:'',reason:'',closed:true,fast:0};
  const api={stop(){finish(l,'stop')}};
  const no=micReason();
  // Xato javobi listen() qaytgandan keyin beriladi: chaqiruvchi o'zgaruvchisi tayyor bo'ladi
  if(no&&no!=='denied'&&no!=='nomic')l.timer=setTimeout(()=>endListen(l,'error',no),0);
  else if(rec&&!canBoth())l.timer=setTimeout(()=>endListen(l,'error','shared'),0);
  else open(l,3);
  return api;
}
function open(l,waits){
  if(ses!==l||l.reason)return;
  if(dying&&waits){l.timer=setTimeout(()=>open(l,waits-1),120);return}
  const sr=l.sr=new(getSR())(),t0=Date.now();
  let got=false,code='';
  l.closed=false;
  sr.lang='ru-RU';sr.interimResults=true;sr.maxAlternatives=1;sr.continuous=!isAndroid(); // Android'da continuous so'zlarni takrorlaydi
  sr.onstart=()=>{
    clearTimeout(l.timer);
    if(!l.limit)l.limit=setTimeout(()=>finish(l,'time'),l.maxMs); // ruxsat so'ralgan vaqt hisobga kirmaydi
  };
  sr.onresult=e=>{
    if(ses!==l)return;
    got=true;netFails=0;l.fast=0;
    if(block)setBlock('');
    l.part=textOf(e.results);
    const text=join(l.base,l.part),fin=e.results.length>0&&!!e.results[e.results.length-1].isFinal;
    clearTimeout(l.quiet);
    if(l.silence&&text&&!l.reason)l.quiet=setTimeout(()=>finish(l,'silence'),l.silence);
    if(text&&l.onresult)l.onresult(text,fin);
  };
  sr.onerror=e=>{
    if(ses!==l||e.error==='no-speech'||(l.reason&&e.error==='aborted'))return;
    code=codeOf(e.error);
  };
  sr.onend=()=>{
    l.closed=true;detach(sr);
    if(ses!==l)return;
    clearTimeout(l.timer);
    if(code){
      if(code==='network'&&online()&&(navigator.brave||++netFails>1))code='noservice'; // Chromium, Brave: xizmat umuman yo'q
      if(code==='denied'||code==='nomic'||code==='noservice')setBlock(code);
      if(ses===l)endListen(l,'error',code);
      return;
    }
    if(l.reason)return done(l);
    l.base=join(l.base,l.part);l.part='';
    if(!got&&Date.now()-t0<400&&++l.fast>3)return endListen(l,'error','fail'); // ochilib-yopilaverish
    l.timer=setTimeout(()=>open(l,3),150);
  };
  l.timer=setTimeout(()=>endListen(l,'error','fail'),30000); // ruxsat oynasi javobsiz qoldi
  try{sr.start()}catch(e){l.closed=true;detach(sr);clearTimeout(l.timer);l.timer=setTimeout(()=>endListen(l,'error','fail'),0)}
}

/* ══ O'zini qayta eshitish ══
   record() → Promise {stop(), url, done, error, free()}. Hech qachon reject bo'lmaydi: yozib bo'lmasa url null, error {code,text}.
   stop() va done → Promise<url|null>: yozuv tayyor bo'lganda (maxMs tugaganda ham). */
let rec=null;
const urls=[]; // oxirgi 3 yozuv (3 urinishni solishtirish uchun), eskisi bo'shatiladi
function dropUrl(u){const i=urls.indexOf(u);if(i>=0){urls.splice(i,1);URL.revokeObjectURL(u)}}
const free=()=>[...urls].forEach(dropUrl);
const mime=()=>['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';

async function record({maxMs=120000}={}){
  hush();
  if(rec)rec.stop();
  const h={url:null,error:null,free(){if(h.url){dropUrl(h.url);h.url=null}}};
  let ready,stream=null,mr=null,timer=0,ended=false;
  h.done=new Promise(ok=>{ready=ok});
  const close=(url,code)=>{
    if(ended)return;
    ended=true;clearTimeout(timer);
    if(stream)stream.getTracks().forEach(t=>t.stop());
    if(rec===h)rec=null;
    h.url=url;if(code)h.error=err(code);
    ready(url);
  };
  h.stop=()=>{
    if(!ended&&!mr)close(null); // ruxsat kutilayotganda bekor qilindi
    else if(!ended&&mr.state!=='inactive'){clearTimeout(timer);timer=setTimeout(()=>close(null,'fail'),2000);try{mr.stop()}catch(e){close(null,'fail')}}
    return h.done;
  };
  if(!canRecord()){close(null,block==='denied'||block==='nomic'?block:'norecord');return h}
  if(ses&&!canBoth()){close(null,'shared');return h}
  rec=h;
  try{
    const got=await navigator.mediaDevices.getUserMedia({audio:true});
    if(ended){got.getTracks().forEach(t=>t.stop());return h}
    stream=got;
    const type=mime(),data=[];
    const r=new MediaRecorder(stream,type?{mimeType:type}:{});
    r.ondataavailable=e=>{if(e.data&&e.data.size)data.push(e.data)};
    r.onerror=()=>close(null,'fail');
    r.onstop=()=>{
      if(ended)return;
      if(!data.length)return close(null,'silent');
      const url=URL.createObjectURL(new Blob(data,{type:r.mimeType||type||'audio/webm'}));
      urls.push(url);
      if(urls.length>3)dropUrl(urls[0]);
      close(url);
    };
    r.start();mr=r;
    timer=setTimeout(h.stop,maxMs);
  }catch(e){
    const code=codeOf(e&&e.name);
    close(null,code);
    if(code==='denied'||code==='nomic')setBlock(code);
  }
  return h;
}

/* ══ To'xtatish ══ */
function stopMic(){
  if(ses)endListen(ses,'stop');
  if(rec)rec.stop();
}
/* Hammasi to'xtaydi: o'qish, tinglash, yozish. Tayyor yozuv (url) qoladi, uni free() bo'shatadi */
function stop(){hush();stopMic()}

/* ══ Yo'riqnomalar ══ */
function voiceHelp(){
  if(canSpeak())return'';
  const how=!synth()?"Bu brauzer matnni o'qib bera olmaydi. Sahifani Google Chrome, Edge yoki Safari'da oching."
    :isAndroid()?"Android: Sozlamalar qidiruviga \"Text-to-speech\" (Matnni ovozga aylantirish) deb yozing. Google ovoz tizimi yonidagi sozlamani oching, \"Ovoz ma'lumotlarini o'rnatish\" dan Русский ni yuklab oling."
    :isIOS()?"iPhone: Sozlamalar, Universal kirish (Accessibility), Spoken Content (yangi iOS'da Read & Speak), Voices, Russian bo'limidan bitta ovozni yuklab oling."
    :/Windows/i.test(ua())?"Windows: eng osoni, sahifani Microsoft Edge'da oching, unda ruscha ovoz tayyor. Yoki Sozlamalar, Vaqt va til, Nutq (Speech), Ovoz qo'shish (Add voices) dan Русский ni tanlang."
    :/Macintosh/i.test(ua())?"Mac: Tizim sozlamalari, Accessibility, Spoken Content, System voice, Manage Voices dan Russian ovozini yuklab oling."
    :"Linux: eng osoni, sahifani Google Chrome'da oching (Chromium emas), ruscha ovoz internet orqali ishlaydi. Yoki speech-dispatcher va espeak-ng paketlarini o'rnatib, Firefox'da oching.";
  return"Qurilmangizda ruscha ovoz topilmadi. "+how+" Keyin brauzerni yopib, qayta oching. Ovozsiz ham darsni yozma mashqlar bilan to'liq o'tasiz.";
}
/* Nega mikrofon tugmasi yo'qligi; hammasi joyida bo'lsa '' */
const micHelp=()=>ERR[micReason()]||'';

/* ══ Hodisalar ══ */
const hide=()=>{if(document.hidden)stop()};
document.addEventListener('visibilitychange',hide);
window.addEventListener('pagehide',stop);
window.addEventListener('offline',changed);
window.addEventListener('online',()=>{bad.clear();netFails=0;changed()});
last=canSpeak()+'|'+canListen();
if(synth()){
  if(synth().addEventListener)synth().addEventListener('voiceschanged',()=>{bad.clear();changed()});
  let n=12; // Safari voiceschanged bermaydi
  (function poll(){changed();if(!canSpeak()&&n--)setTimeout(poll,250)})();
}
watchMic();

window.RuSpeech={canSpeak,canListen,canRecord,canBoth,say,stop,listen,record,free,voiceHelp,micHelp,
  on(fn){subs.add(fn);return()=>subs.delete(fn)}};
})();
