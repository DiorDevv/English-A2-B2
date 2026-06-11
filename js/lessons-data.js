(function(){
var INDEX=[
{id:1,month:1,week:"1-hafta",level:"A1/A2",duration:"90 min",icon:"📐",title:"Sentence Structure & Word Order",uzbekTitle:"Gap Tuzilishi va So'z Tartibi",color:"amber"},
{id:2,month:1,week:"1-hafta",level:"A2",duration:"90 min",icon:"⏰",title:"Present Simple",uzbekTitle:"Oddiy Hozirgi Zamon",color:"amber"},
{id:3,month:1,week:"1-hafta",level:"A2",duration:"90 min",icon:"🔄",title:"Present Continuous",uzbekTitle:"Davom Etayotgan Hozirgi Zamon",color:"amber"},
{id:4,month:1,week:"2-hafta",level:"A2",duration:"90 min",icon:"🏛️",title:"Articles (a/an/the)",uzbekTitle:"Artikllar (a/an/the)",color:"amber"},
{id:5,month:1,week:"2–3-hafta",level:"A2",duration:"90 min",icon:"⏪",title:"Past Simple",uzbekTitle:"Oddiy O'tgan Zamon",color:"amber"},
{id:6,month:1,week:"3-hafta",level:"A2+",duration:"90 min",icon:"⏯",title:"Past Continuous",uzbekTitle:"Davom Etayotgan O'tgan Zamon",color:"amber"},
{id:7,month:1,week:"4-hafta",level:"A2+",duration:"90 min",icon:"📍",title:"Prepositions of Time & Place",uzbekTitle:"O'rin va Vaqt Predloglari",color:"amber"},
{id:8,month:2,week:"5-hafta",level:"A2+",duration:"90 min",icon:"🔮",title:"Future: Will & Going to",uzbekTitle:"Kelasi Zamon",color:"coral"},
{id:9,month:2,week:"5-hafta",level:"A2+",duration:"90 min",icon:"🛡️",title:"Modal Verbs 1: can/could/may/might",uzbekTitle:"Modal Fe'llar 1: Qobiliyat va Ruxsat",color:"coral"},
{id:10,month:2,week:"6-hafta",level:"A2+",duration:"90 min",icon:"⚖️",title:"Modal Verbs 2: must/have to/should",uzbekTitle:"Modal Fe'llar 2: Majburiyat va Maslahat",color:"coral"},
{id:11,month:2,week:"6-hafta",level:"B1",duration:"90 min",icon:"✅",title:"Present Perfect",uzbekTitle:"Tugallangan Hozirgi Zamon",color:"coral"},
{id:12,month:2,week:"7-hafta",level:"B1",duration:"90 min",icon:"⚖️",title:"Present Perfect vs Past Simple",uzbekTitle:"PP va PS Farqi",color:"coral"},
{id:13,month:2,week:"8-hafta",level:"B1",duration:"90 min",icon:"📊",title:"Adjectives, Adverbs & Comparison",uzbekTitle:"Sifat, Ravish va Solishtirish",color:"coral"},
{id:14,month:3,week:"9-hafta",level:"B1",duration:"90 min",icon:"🔢",title:"Countable/Uncountable & Quantifiers",uzbekTitle:"Sanaluvchi/Sanalmaydigan va Miqdor So'zlari",color:"teal"},
{id:15,month:3,week:"9–10-hafta",level:"B1",duration:"90 min",icon:"🎭",title:"Passive Voice",uzbekTitle:"Noaniq Kelishik (Passive)",color:"teal"},
{id:16,month:3,week:"10-hafta",level:"B1",duration:"90 min",icon:"🎲",title:"Conditionals (Type 0, 1, 2)",uzbekTitle:"Shart Gaplar",color:"teal"},
{id:17,month:3,week:"11-hafta",level:"B1+",duration:"90 min",icon:"⏪",title:"Past Perfect",uzbekTitle:"O'tgan Zamondan Oldingi Zamon",color:"teal"},
{id:18,month:3,week:"11–12-hafta",level:"B1+",duration:"90 min",icon:"💬",title:"Reported Speech",uzbekTitle:"Bilvosita Nutq",color:"teal"},
{id:19,month:4,week:"13-hafta",level:"B1+",duration:"90 min",icon:"🔗",title:"Relative Clauses",uzbekTitle:"Nisbiy Gaplar",color:"violet"},
{id:20,month:4,week:"13–14-hafta",level:"B1+",duration:"90 min",icon:"🔀",title:"Linking Words (Connectors)",uzbekTitle:"Bog'lovchi So'zlar",color:"violet"},
{id:21,month:4,week:"14-hafta",level:"B2",duration:"90 min",icon:"🎲",title:"Conditionals (Type 3 & Mixed)",uzbekTitle:"Shart Gaplar 3-tur va Aralash",color:"violet"},
{id:22,month:4,week:"15-hafta",level:"B2",duration:"90 min",icon:"🎯",title:"Advanced Modal Verbs & Review",uzbekTitle:"Murakkab Modal Fe'llar va Takrorlash",color:"violet"}
];

var _fullCache=null;
var _fullLoading=null;

window.ALL_LESSONS_DATA=INDEX;

window.LESSONS_READY=new Promise(function(resolve){
  window.__lessonsReady=resolve;
});

function fetchWithTimeout(url,ms){
  var controller=new AbortController();
  var timer=setTimeout(function(){controller.abort()},ms);
  return fetch(url,{signal:controller.signal}).finally(function(){clearTimeout(timer)});
}

function fetchFull(){
  if(_fullCache) return Promise.resolve(_fullCache);
  if(_fullLoading) return _fullLoading;
  _fullLoading=fetchWithTimeout('/data/lessons.json',15000).then(function(r){
    if(!r.ok) throw new Error('Failed to load lessons');
    return r.json();
  }).then(function(data){
    _fullCache=data;
    window.ALL_LESSONS_DATA=data;
    window.__lessonsReady(data);
    return data;
  }).catch(function(err){
    _fullLoading=null;
    if(err.name==='AbortError'){
      console.warn('Lessons fetch timed out, retrying once');
      return fetchFull();
    }
    window.__lessonsReady(INDEX);
    console.warn('Lessons fetch failed, using index:', err);
    return INDEX;
  });
  return _fullLoading;
}

window.getLesson=function(id){
  if(_fullCache){
    var found=_fullCache.find(function(l){return l.id===id});
    if(found) return Promise.resolve(found);
  }
  return fetchFull().then(function(data){
    return data.find(function(l){return l.id===id})||INDEX.find(function(l){return l.id===id});
  });
};

window.getLessonIndex=function(){
  return INDEX;
};

if(typeof window.requestIdleCallback==='function'){
  window.requestIdleCallback(fetchFull);
}else{
  setTimeout(fetchFull,200);
}
})();
