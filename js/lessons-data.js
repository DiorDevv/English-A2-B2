(function(){
var INDEX=[
{id:1,month:1,week:"1-hafta",level:"A1/A2",duration:"90 min",icon:"📐",title:"Sentence Structure & Word Order",uzbekTitle:"Gap Tuzilishi va So'z Tartibi",color:"amber"},
{id:2,month:1,week:"1-hafta",level:"A2",duration:"90 min",icon:"⏰",title:"Present Simple",uzbekTitle:"Oddiy Hozirgi Zamon",color:"amber"},
{id:3,month:1,week:"1-hafta",level:"A2",duration:"90 min",icon:"🔄",title:"Present Continuous",uzbekTitle:"Davom Etayotgan Hozirgi Zamon",color:"amber"},
{id:4,month:1,week:"2-hafta",level:"A2",duration:"90 min",icon:"🏛️",title:"Articles (a/an/the)",uzbekTitle:"Artikllar (a/an/the)",color:"amber"},
{id:5,month:1,week:"2\u20133-hafta",level:"A2",duration:"90 min",icon:"\u23ea",title:"Past Simple",uzbekTitle:"Oddiy O'tgan Zamon",color:"amber"},
{id:6,month:1,week:"3-hafta",level:"A2+",duration:"90 min",icon:"\u23ef",title:"Past Continuous",uzbekTitle:"Davom Etayotgan O'tgan Zamon",color:"amber"},
{id:7,month:1,week:"4-hafta",level:"A2+",duration:"90 min",icon:"\u{1F4CD}",title:"Prepositions of Time & Place",uzbekTitle:"O'rin va Vaqt Predloglari",color:"amber"},
{id:8,month:2,week:"5-hafta",level:"A2+",duration:"90 min",icon:"\u{1F52E}",title:"Future: Will & Going to",uzbekTitle:"Kelasi Zamon",color:"coral"},
{id:9,month:2,week:"5-hafta",level:"A2+",duration:"90 min",icon:"\u{1F6E1}\uFE0F",title:"Modal Verbs 1: can/could/may/might",uzbekTitle:"Modal Fe'llar 1: Qobiliyat va Ruxsat",color:"coral"},
{id:10,month:2,week:"6-hafta",level:"A2+",duration:"90 min",icon:"\u2696\uFE0F",title:"Modal Verbs 2: must/have to/should",uzbekTitle:"Modal Fe'llar 2: Majburiyat va Maslahat",color:"coral"},
{id:11,month:2,week:"6-hafta",level:"B1",duration:"90 min",icon:"\u2705",title:"Present Perfect",uzbekTitle:"Tugallangan Hozirgi Zamon",color:"coral"},
{id:12,month:2,week:"7-hafta",level:"B1",duration:"90 min",icon:"\u2696\uFE0F",title:"Present Perfect vs Past Simple",uzbekTitle:"Present Perfect va Past Simple farqi",color:"coral"},
{id:13,month:2,week:"8-hafta",level:"B1",duration:"90 min",icon:"\u{1F4CA}",title:"Adjectives, Adverbs & Comparison",uzbekTitle:"Sifat, Ravish va Solishtirish",color:"coral"},
{id:14,month:3,week:"9-hafta",level:"B1",duration:"90 min",icon:"\u{1F522}",title:"Countable/Uncountable & Quantifiers",uzbekTitle:"Sanaluvchi/Sanalmaydigan va Miqdor So'zlari",color:"teal"},
{id:15,month:3,week:"9\u201310-hafta",level:"B1",duration:"90 min",icon:"\u{1F3AD}",title:"Passive Voice",uzbekTitle:"Majhul nisbat (Passive)",color:"teal"},
{id:16,month:3,week:"10-hafta",level:"B1",duration:"90 min",icon:"\u{1F3B2}",title:"Conditionals (Type 0, 1, 2)",uzbekTitle:"Shart Gaplar",color:"teal"},
{id:17,month:3,week:"11-hafta",level:"B1+",duration:"90 min",icon:"\u23ea",title:"Past Perfect",uzbekTitle:"O'tgan Zamondan Oldingi Zamon",color:"teal"},
{id:18,month:3,week:"11\u201312-hafta",level:"B1+",duration:"90 min",icon:"\u{1F4AC}",title:"Reported Speech",uzbekTitle:"Bilvosita Nutq",color:"teal"},
{id:19,month:4,week:"13-hafta",level:"B1+",duration:"90 min",icon:"\u{1F517}",title:"Relative Clauses",uzbekTitle:"Nisbiy Gaplar",color:"violet"},
{id:20,month:4,week:"13\u201314-hafta",level:"B1+",duration:"90 min",icon:"\u{1F500}",title:"Linking Words (Connectors)",uzbekTitle:"Bog'lovchi So'zlar",color:"violet"},
{id:21,month:4,week:"14-hafta",level:"B2",duration:"90 min",icon:"\u{1F3B2}",title:"Conditionals (Type 3 & Mixed)",uzbekTitle:"Shart Gaplar 3-tur va Aralash",color:"violet"},
{id:22,month:4,week:"15-hafta",level:"B2",duration:"90 min",icon:"\u{1F3AF}",title:"Advanced Modal Verbs & Review",uzbekTitle:"Murakkab Modal Fe'llar va Takrorlash",color:"violet"}
];

var _monthCache={};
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

function fetchMonth(month){
  if(_fullCache) return Promise.resolve(_fullCache.filter(function(l){return (l.month||l.m)===month}));
  if(_monthCache[month]) return Promise.resolve(_monthCache[month]);
  return fetchWithTimeout('/data/lessons-month-'+month+'.json',8000).then(function(r){
    if(!r.ok) throw new Error('Failed');
    return r.json();
  }).then(function(data){
    _monthCache[month]=data;
    return data;
  }).catch(function(){
    return fetchFull().then(function(all){
      return all.filter(function(l){return (l.month||l.m)===month});
    });
  });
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
  var idx=INDEX.find(function(l){return l.id===id});
  if(!idx) return Promise.resolve(null);
  var month=idx.month||1;
  if(_fullCache){
    var found=_fullCache.find(function(l){return l.id===id});
    if(found) return Promise.resolve(found);
  }
  if(_monthCache[month]){
    var found=_monthCache[month].find(function(l){return l.id===id});
    if(found) return Promise.resolve(found);
  }
  return fetchMonth(month).then(function(data){
    return data.find(function(l){return l.id===id})||idx;
  });
};

window.getLessonMonth=function(month){
  if(_fullCache) return Promise.resolve(_fullCache.filter(function(l){return (l.month||l.m)===month}));
  if(_monthCache[month]) return Promise.resolve(_monthCache[month]);
  return fetchMonth(month);
};

window.getLessonIndex=function(){
  return INDEX;
};

if(typeof window.requestIdleCallback==='function'){
  window.requestIdleCallback(function(){
    fetchMonth(1);
  });
}else{
  setTimeout(function(){fetchMonth(1)},200);
}
})();
