/* Shape of ru_progress.data. The client (js/ru/ru-state.js) writes the same shape and documents what the fields mean.
     {resetAt?: ms, lessons: {"6": {s:[step,at,ms], a:{key:[val,ms,correct,stage?,day?]}, b:[best,ms], f:[last,ms], k:[talk,ms], x:[skipped,ms]}},
      days: {"2026-12-29": {device: count}}}
   A wrong type or an unknown field rejects the whole save: nothing is dropped silently. */
export const RU_MAX_BYTES=512*1024;
const MAX_KEYS=500,MAX_DAYS=4000,MAX_DEVICES=50,T_MAX=1e14;
const UNSAFE=['__proto__','constructor','prototype'];

const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const int=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
const time=v=>int(v,T_MAX,1);
const list=(v,min,max=min)=>Array.isArray(v)&&v.length>=min&&v.length<=max;
const key=k=>typeof k==='string'&&/^[\p{L}\p{N} _.:#/-]{1,60}$/u.test(k)&&!UNSAFE.includes(k);
const day=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const lessonId=k=>/^(?:0[ab]?|[1-9]\d?|100|[1-9]\.[1-9])$/.test(k); // \"1.1\": stage.lesson of the new course
const only=(o,fields)=>Object.keys(o).every(k=>fields.includes(k));
const every=(o,max,ok)=>{const e=Object.entries(o);return e.length<=max&&e.every(([k,v])=>ok(k,v))};

const answer=v=>list(v,3,5)&&['1','2','3'].includes(v[0])&&time(v[1])&&int(v[2],1)&&(v.length<4||int(v[3],4))&&(v.length<5||day(v[4]));
const scored=v=>list(v,2)&&typeof v[0]==='number'&&v[0]>=0&&v[0]<=100&&time(v[1]);
const step=v=>list(v,3)&&typeof v[0]==='string'&&/^[a-z0-9-]{1,20}$/.test(v[0])&&(int(v[1],9999)||key(v[1]))&&time(v[2]);
const lesson=v=>isObj(v)&&only(v,['s','a','b','f','k','x'])
  &&(v.s===undefined||step(v.s))
  &&(v.a===undefined||(isObj(v.a)&&every(v.a,MAX_KEYS,(k,x)=>key(k)&&answer(x))))
  &&(v.x===undefined||(list(v.x,2)&&int(v.x[0],1)&&time(v.x[1])))
  &&['b','f','k'].every(k=>v[k]===undefined||scored(v[k]));

/* '' = valid, otherwise the reason */
export function ruDataError(data){
  if(!isObj(data)||!only(data,['resetAt','lessons','days']))return 'Noto\'g\'ri qiymat';
  if(data.resetAt!==undefined&&!int(data.resetAt,T_MAX))return 'Noto\'g\'ri qiymat';
  if(data.lessons!==undefined&&!(isObj(data.lessons)&&every(data.lessons,184,(k,v)=>lessonId(k)&&lesson(v))))return 'Noto\'g\'ri qiymat';
  if(data.days!==undefined&&!(isObj(data.days)&&every(data.days,MAX_DAYS,(k,v)=>day(k)&&isObj(v)&&every(v,MAX_DEVICES,(d,n)=>/^[a-z0-9]{1,12}$/.test(d)&&int(n,1e6)))))return 'Noto\'g\'ri qiymat';
  if(Buffer.byteLength(JSON.stringify(data))>RU_MAX_BYTES)return 'Ma\'lumot juda katta';
  return '';
}
