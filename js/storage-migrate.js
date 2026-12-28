/* ── Progress kalitlari bitta joyga ──
   v31 gacha ayrim kalitlar ikki marta old qo'shimcha olgan (eng_eng_srs_data), eskiroqlari esa qo'shimchasiz qolgan
   (srs_data). Hammasi eng_X ga yig'iladi. "Bir marta" bayrog'i yo'q: har yuklanishda ishlaydi va takrorlansa hech
   narsani o'zgartirmaydi, chunki ochiq qolgan v31 tab eng_eng_X ga yana yozishi mumkin.
   Tartib: birlashtir → eng_X ga yoz → o'qib tekshir → eskisini o'chir. Qaysi joyda uzilsa ham ma'lumot butun.
   api.js dan (claimOwner) keyin yuklanadi. */

/* Shu kalitlar faqat loadStore/saveStore orqali o'qiladi va yoziladi */
const STORE_KEYS=['srs_data','quizSRS','dailyGoals','writingJournal','aiTutorHistory'];
const storeKey=name=>LS_PREFIX+name;
/* Eskisidan yangisiga: tengda keyingisi ustun. v31 doim eng_eng_X ni birinchi o'qigan, demak u eng yangisi */
const storeCopies=name=>[name,storeKey(name),LS_PREFIX+LS_PREFIX+name];

const _plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const _num=v=>typeof v==='number'&&isFinite(v)?v:0;
function _parseStore(raw){
  if(raw===null)return undefined;
  try{return JSON.parse(raw)}catch{return undefined}
}

/* ── Birlashtirish: a — eskiroq, b — yangiroq nusxa ── */
/* So'z va savol kartasi: oxirgi takrorlangani; vaqti yo'q bo'lsa keyingi sanasi kechrog'i */
function _mergeCard(a,b){
  if(!_plain(a)||!_plain(b))return _plain(a)?a:b;
  const newer=['lastReview','nextDate'].map(k=>String(a[k]||'').localeCompare(String(b[k]||''))).find(Boolean)>0?a:b;
  const wrong=Math.max(_num(a.wrongCount),_num(b.wrongCount));
  return wrong?{...newer,wrongCount:wrong}:newer;
}
/* Kunlik maqsad: sonlar kattasi, "bajarildi" saqlanadi, tugatilgan darslar birlashadi */
function _mergeDay(a,b){
  if(!_plain(a)||!_plain(b))return _plain(a)?a:b;
  const out={...a,...b};
  ['lessons','speaking','srs','quiz','writing'].forEach(k=>{if(k in out)out[k]=Math.max(_num(a[k]),_num(b[k]))});
  if('done' in out)out.done=!!(a.done||b.done);
  if(a.lessonIds||b.lessonIds)out.lessonIds=[...new Set([].concat(a.lessonIds||[],b.lessonIds||[]))];
  return out;
}
/* Ro'yxat: id bir xil bo'lsa bitta yozuv, id'siz bir xil yozuvlar soni bo'yicha moslanadi (ikki marta "yes" ikkita qoladi) */
function _mergeList(a,b){
  const key=x=>_plain(x)&&x.id!=null?'id:'+x.id:JSON.stringify(x);
  const inB=new Map(),old=new Map();
  b.forEach(x=>inB.set(key(x),(inB.get(key(x))||0)+1));
  const onlyA=a.filter(x=>{
    const k=key(x),n=inB.get(k)||0;
    if(!n)return true;
    inB.set(k,k.startsWith('id:')?n:n-1);old.set(k,x);
    return false;
  });
  const both=b.map(x=>{const k=key(x);return k.startsWith('id:')&&old.has(k)?{...old.get(k),...x}:x});
  return[onlyA,both];
}
function mergeStore(name,a,b){
  if(a==null)return b;
  if(b==null)return a;
  if(Array.isArray(a)&&Array.isArray(b)){
    const[onlyA,both]=_mergeList(a,b);
    if(name!=='writingJournal')return[...onlyA,...both]; // suhbat: eskisi oldin
    const time=x=>Number(x&&x.id)||0; // yozma ishlar: yangisi oldin
    return[...both,...onlyA].map((x,i)=>[x,i]).sort((x,y)=>time(y[0])-time(x[0])||x[1]-y[1]).map(x=>x[0]);
  }
  if(!_plain(a)||!_plain(b))return _plain(a)||Array.isArray(a)?a:b;
  const item=name==='srs_data'||name==='quizSRS'?_mergeCard:name==='dailyGoals'?_mergeDay:(x,y)=>y;
  const out={...a};
  for(const k of Object.keys(b))out[k]=Object.hasOwn(a,k)?item(a[k],b[k]):b[k];
  return out;
}

/* ── O'qish va yozish ── hamma nusxa hisobga olinadi: ko'chish tugamagan bo'lsa ham ma'lumot ko'rinadi */
function loadStore(name){
  return storeCopies(name).map(k=>_parseStore(localStorage.getItem(k))).reduce((a,b)=>mergeStore(name,a,b),null)??null;
}
function saveStore(name,value){
  const[bare,main,twice]=storeCopies(name),raw=JSON.stringify(value);
  try{localStorage.setItem(main,raw)}
  catch(e){
    // Joy to'lgan. Eski nusxa bor bo'lsa uning o'rniga yoziladi: v31 ham shu joyga yozar edi
    if(localStorage.getItem(twice)===null)throw e;
    localStorage.setItem(twice,raw);
    return;
  }
  localStorage.removeItem(twice);localStorage.removeItem(bare);
}

function migrateStorage(){
  const names=new Set(STORE_KEYS),twice=LS_PREFIX+LS_PREFIX;
  Object.keys(localStorage).forEach(k=>{
    if(k.startsWith(twice))names.add(k.slice(twice.length));
    else if(/^vocab_\d+$/.test(k))names.add(k);
  });
  names.forEach(name=>{
    const main=storeKey(name),old=storeCopies(name).filter(k=>k!==main).map(k=>[k,localStorage.getItem(k)]).filter(x=>x[1]!==null);
    if(!old.length)return;
    try{
      const value=loadStore(name);
      if(value===null)return; // o'qib bo'lmaydigan yozuv: tegilmaydi
      const raw=JSON.stringify(value);
      if(localStorage.getItem(main)!==raw)localStorage.setItem(main,raw);
      if(localStorage.getItem(main)!==raw)return;
      // Shu orada boshqa tab yozgan yoki o'qib bo'lmagan nusxa qoladi
      old.forEach(([k,seen])=>{if(_parseStore(seen)!==undefined&&localStorage.getItem(k)===seen)localStorage.removeItem(k)});
    }catch(e){console.warn('Kalit ko\'chmadi, keyingi ochilishda qayta uriniladi:',name,e)}
  });
}
/* v31 izi ko'chirishdan oldin qaraladi. aiTutorHistory hisobga kirmaydi: uni yangi versiya ham eng_eng_ ga yozadi */
const _fromV31=['dailyGoals','srs_data','quizSRS'].some(n=>localStorage.getItem(n)!==null||localStorage.getItem(LS_PREFIX+LS_PREFIX+n)!==null);
migrateStorage();

/* ── Ketma-ket kunlar ──
   v31 kunni UTC bo'yicha yozgan: Toshkentda 00:00–05:00 dagi mashq kechagi kunga tushgan. Mahalliy sanaga o'tilgan
   kunda shu sabab bitta bo'sh kun chiqishi mumkin, u ketma-ketlikni uzmaydi (sanalmaydi ham).
   Faqat v31 ishlagan brauzerda: yangi qurilmada bo'sh kun haqiqiy tanaffus. */
const DAY_SINCE_KEY=LS_PREFIX+'dayKeySince';
try{if(_fromV31&&!localStorage.getItem(DAY_SINCE_KEY))localStorage.setItem(DAY_SINCE_KEY,dayKey())}catch(e){console.warn(e)}
function dayBefore(key,n=1){
  const[y,m,d]=key.split('-').map(Number);
  return dayKey(new Date(y,m-1,d-n,12));
}
/* days: {'2026-12-28': bor}. from kuni bo'sh bo'lsa 0 */
function streakOf(days,from=dayKey()){
  if(!days)return 0;
  const since=localStorage.getItem(DAY_SINCE_KEY);
  let n=0,bridge=!!since;
  for(let k=from;;k=dayBefore(k)){
    if(days[k])n++;
    else if(n&&bridge&&(k===since||k===dayBefore(since))&&days[dayBefore(k)])bridge=false;
    else return n;
  }
}
