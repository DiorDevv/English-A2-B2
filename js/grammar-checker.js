/* ── Grammatikani tekshirish: brauzerning o'zida, AI'siz ──
   Tamoyil: to'g'ri gapni xato deyishdan ko'ra xatoni o'tkazib yuborgan yaxshi. Qoida faqat to'g'ri inglizchada
   uchramaydigan ko'rinishga yoziladi; darslardagi hamma to'g'ri gap testda shu tekshiruvdan o'tadi
   (tests/speaking-tools.test.js). Tuzatish (fix) faqat aniq bo'lsa beriladi. */
const sForm=v=>({have:'has',are:'is'}[v.toLowerCase()]||v+'s');

/* Fe'l shakllari: faqat shu ro'yxatdagilar tan olinadi, "need", "bring", "nothing" kabilar adashtirmaydi */
const VERBS='play work watch walk talk cook clean help visit study learn listen start look call ask wait want jump paint travel live love like use make take have give write drive come dance ride smoke move close arrive leave go do eat drink sleep swim run read speak sit get buy see meet teach stop shop plan'.split(' ');
const DOUBLE=['swim','run','sit','get','stop','shop','plan'];
const PAST={went:'go',did:'do',ate:'eat',drank:'drink',slept:'sleep',swam:'swim',ran:'run',spoke:'speak',sat:'sit',got:'get',bought:'buy',saw:'see',met:'meet',taught:'teach',made:'make',took:'take',had:'have',gave:'give',wrote:'write',drove:'drive',came:'come',rode:'ride',left:'leave'};
const addIng=v=>DOUBLE.includes(v)?v+v.slice(-1)+'ing':/[^e]e$/.test(v)?v.slice(0,-1)+'ing':v+'ing';
const addEd=v=>DOUBLE.includes(v)?v+v.slice(-1)+'ed':/e$/.test(v)?v+'d':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ied':v+'ed';
const ING=Object.fromEntries(VERBS.map(v=>[addIng(v),v]));
const PASTS={...Object.fromEntries(VERBS.filter(v=>!Object.values(PAST).includes(v)&&v!=='read').map(v=>[addEd(v),v])),...PAST};
const SFORMS={goes:'go',does:'do',has:'have',studies:'study',watches:'watch',teaches:'teach',...Object.fromEntries('play work walk talk cook clean help visit learn listen start look call ask wait want travel live love like use make take give write drive come leave eat drink sleep run read speak get buy see know need think'.split(' ').map(v=>[v+'s',v]))};
const any=o=>'(?:'+Object.keys(o).join('|')+')';
const lastTo=map=>m=>m[0].replace(/\w+$/,w=>map[w.toLowerCase()]);

/* Gap boshi: "The man next to you is…" dagi "you is" xato emas */
const START=String.raw`(?<=(?:^|[.!?,;:\n]|\b(?:because|so|when))\s*)`;
const SENTENCE=String.raw`(?<=(?:^|[.!?\n])\s*)`;
const NOT_AND=String.raw`(?<!\b(?:and|or|nor)\s+)`; // "He and she were" to'g'ri
const AUX=String.raw`(?<!\b(?:do|does|did|will|would|can|could|should|must|may|might|shall)(?:n't|\snot)?\s+)(?<!\bcan't\s+|\bwon't\s+)`;
const UNREAL=String.raw`(?<!\b(?:if|wish|wishes|wished|though|suppose|imagine|rather|unless|as|suggest\w*|insist\w*|recommend\w*|demand\w*)\b[^.!?]*)`;
const ONES=String.raw`(?:i|you|he|she|it|we|they)`;
const TAIL_NOUN=String.raw`(?![-\s]*(?:esteem|confiden|control|image|worth|respect|study|portrait|defen|care|employ|aware|discipline)|-)`;
const COMPARE='(?:better|worse|older|younger|bigger|smaller|taller|shorter|faster|slower|cheaper|easier|harder|longer|larger|higher|lower|stronger|richer|happier|nicer)';
const THAN_NEXT='(?=(?:i|you|he|she|it|we|they|me|him|her|us|them|the|my|his|your|our|their)\\b)';
const rx=s=>new RegExp(s,'i');
const swap=(a,b)=>m=>m[0].replace(new RegExp('\\b'+a+'\\b','i'),b);

const GRAMMAR_RULES=[
  // Ega va fe'l
  {pattern:rx(String.raw`\b(?:he|she|it)\s+(?:don't|doesn't)\s+${any(SFORMS)}\b`),fix:m=>lastTo(SFORMS)([m[0].replace(/don't/i,"doesn't")]),msg:'doesn\'t dan keyin fe\'l asl shaklda (-s qo\'shilmaydi): "he doesn\'t go"'},
  {pattern:rx(String.raw`(?:${NOT_AND}\b(?:he|she)|${START}it)\s+don't\b`),fix:swap("don't","doesn't"),msg:'He/She/It bilan "doesn\'t" ishlatiladi: "he doesn\'t know"'},
  {pattern:rx(String.raw`(?:${NOT_AND}\b(?:he|she)|${START}it)\s+do\s+not\b`),fix:swap('do\\s+not','does not'),msg:'He/She/It bilan "does not" ishlatiladi'},
  {pattern:rx(String.raw`${SENTENCE}(?:he|she|it)\s+${any(ING)}\b`),fix:m=>m[0].replace(/\s+/,' is '),msg:'Present Continuous\'da "is" kerak: "he is working"'},
  {pattern:/\bi\s+is\b/i,fix:swap('is','am'),msg:'"I" bilan "am" ishlatiladi: "I am"'},
  {pattern:rx(String.raw`(?:${START}you|\b(?:we|they))\s+is\b`),fix:swap('is','are'),msg:'You/We/They bilan "are" ishlatiladi'},
  {pattern:rx(String.raw`(?:\b(?:he|she)|${START}it)\s+am\b`),fix:swap('am','is'),msg:'He/She/It bilan "is" ishlatiladi'},
  {pattern:rx(String.raw`(?:${START}you|\b(?:we|they))\s+was\b`),fix:swap('was','were'),msg:'You/We/They bilan "were" ishlatiladi'},
  {pattern:rx(String.raw`${UNREAL}(?:${NOT_AND}\b(?:he|she)|${START}it)\s+were\b`),fix:swap('were','was'),msg:'He/She/It bilan "was" ishlatiladi (faqat "if he were…" kabi xayoliy holatda "were")'},
  {pattern:/\b(?:i|we|they)\s+has\b/i,fix:swap('has','have'),msg:'I/You/We/They bilan "have" ishlatiladi'},
  {pattern:rx(String.raw`${START}you\s+has\b`),fix:swap('has','have'),msg:'I/You/We/They bilan "have" ishlatiladi'},
  {pattern:rx(String.raw`${UNREAL}(?:${NOT_AND}${AUX}\b(?:he|she)|${START}it)\s+have\s+\w+`),fix:swap('have','has'),msg:'He/She/It bilan "has" ishlatiladi: "he has a car"'},
  {pattern:rx(String.raw`(?:${START}you|\b(?:i|we|they))\s+doesn't\b`),fix:swap("doesn't","don't"),msg:'I/You/We/They bilan "don\'t" ishlatiladi'},
  {pattern:rx(String.raw`${START}(?:someone|somebody|everyone|everybody|no\s+one|nobody)\s+(?:have|are|want|know)\b`),fix:m=>m[0].replace(/\w+$/,sForm),msg:'"Someone", "everybody", "no one" birlikda keladi: "everybody knows"'},
  {pattern:/\bnobody\s+don't\b/i,fix:null,msg:'"Nobody" bilan inkor qo\'shilmaydi: "nobody knows"'},
  {pattern:rx(String.raw`${START}many\s+(?!an?\b)\w+\s+is\b`),fix:swap('is','are'),msg:'"Many" dan keyin ko\'plik keladi: "many people are"'},
  {pattern:/\bfew\s+of\s+(?:the\s+\w+|them|us)\s+is\b/i,fix:swap('is','are'),msg:'"Few of" dan keyin ko\'plik keladi: "few of them are"'},
  {pattern:/\btheir\s+(?:is|are)\b/i,fix:swap('their','there'),msg:'"There is/are" bo\'lishi kerak, "their" egalik olmoshi'},

  // Modal fe'llar
  {pattern:rx(String.raw`${START}${ONES}\s+can\s+to\s+\w+`),fix:swap('can\\s+to','can'),msg:'"can" dan keyin "to" qo\'yilmaydi: "I can go"'},
  ...['must','should','would'].map(v=>({pattern:rx(String.raw`\b${ONES}\s+${v}\s+to\s+\w+`),fix:swap(v+'\\s+to',v),msg:`"${v}" dan keyin "to" qo'yilmaydi: "I ${v} go"`})),
  ...['would','could','should','must'].map(v=>({pattern:rx(String.raw`\b${v}\s+of\b(?!\s+(?:course|necessity))`),fix:swap('of','have'),msg:`"${v} have" bo'lishi kerak, "${v} of" emas`})),
  {pattern:/\bwould\s+liked\b/i,fix:swap('liked','like'),msg:'"Would like": "I would like to go"'},

  // Zamonlar
  {pattern:/\b(?:i\s+am|(?:he|she|it)\s+is|(?:you|we|they)\s+are)\s+go\s+to\b/i,fix:swap('go','going'),msg:'"be going to" bo\'lishi kerak: "I am going to"'},
  {pattern:rx(String.raw`\b(?:yesterday|last\s+(?:night|week|month|year))\s*,?\s+i\s+${any(SFORMS)}\b`),fix:null,msg:'O\'tgan zamon signali bilan fe\'l Past Simple\'da: "yesterday I went"'},
  {pattern:/\b(?:have|has|'ve)\s[^.!?]*\bfor\s+\w+\s+(?:minutes?|hours?|days?|weeks?|months?|years?)\s+ago\b/i,fix:null,msg:'"for" va "ago" birga ishlatilmaydi: "for 2 years" yoki "2 years ago"'},
  {pattern:/\b(?:have|has|'ve|'s)\s+been\s[^.!?]*\bsince\s+(?:\d{1,2}|two|three|four|five|ten|many|several)\s+(?:minutes|hours|days|weeks|months|years)\b(?!\s+ago)/i,fix:swap('since','for'),msg:'"Since" boshlanish nuqtasi bilan: "since 2020". Davomiylik uchun "for 3 years"'},
  {pattern:rx(String.raw`${SENTENCE}if\s+i\s+will\b`),fix:m=>m[0].replace(/\s+will$/i,''),msg:'Shart bo\'lagida (if) "will" ishlatilmaydi: "if I go"'},

  // Fe'ldan keyingi shakl
  {pattern:rx(String.raw`(?<!\b(?:am|is|are|was|were)(?:n't)?\s+)\b${ONES}\s+used\s+to\s+${any(PASTS)}\b`),fix:lastTo(PASTS),msg:'"Used to" dan keyin fe\'l asl shaklda: "I used to play"'},
  {pattern:rx(String.raw`(?<!\b(?:am|is|are|was|were)(?:n't)?\s+)\b${ONES}\s+used\s+to\s+${any(ING)}\b`),fix:lastTo(ING),msg:'O\'tgan odat: "I used to live here"'},
  {pattern:rx(String.raw`\b${ONES}\s+(?:have|has|had)\s+to\s+${any(ING)}\b`),fix:lastTo(ING),msg:'"Have to" dan keyin fe\'l asl shaklda: "I have to go"'},
  {pattern:rx(String.raw`\bdo\s+you\s+like\s+to\s+${any(ING)}\b`),fix:lastTo(ING),msg:'"Do you like playing" yoki "do you like to play"'},
  ...['enjoy','avoid','recommend'].map(v=>({pattern:rx(String.raw`\b${v}\s+to\s+(?:${VERBS.join('|')})\b`),fix:m=>m[0].replace(/\bto\s+(\w+)$/i,(_,x)=>addIng(x.toLowerCase())),msg:`"${v[0].toUpperCase()+v.slice(1)}" dan keyin -ing keladi: "${v} reading"`})),
  {pattern:/\bsuggest\s+(?:me|you|him|her|us|them)\s+to\s+\w+/i,fix:null,msg:'"Suggest" dan keyin -ing yoki to\'liq gap keladi: "I suggest going", "I suggest that you go"'},
  {pattern:/\bi\s+look\s+forward\s+for\b/i,fix:swap('for','to'),msg:'"Look forward to" bo\'lishi kerak'},

  // Ortiqcha yoki noto'g'ri predlog
  {pattern:/\bdespite\s+of\b/i,fix:m=>m[0].replace(/\s+of$/i,''),msg:'"Despite" dan keyin "of" qo\'yilmaydi: "despite the rain"'},
  {pattern:/\balthough\s+of\b/i,fix:null,msg:'"Although" dan keyin "of" qo\'yilmaydi'},
  {pattern:/\bdiscuss\s+about\b(?!\s+\d)/i,fix:m=>m[0].replace(/\s+about$/i,''),msg:'"Discuss" dan keyin "about" kerak emas: "discuss the topic"'},
  {pattern:/\bemphasize\s+on\b/i,fix:m=>m[0].replace(/\s+on$/i,''),msg:'"Emphasize" dan keyin "on" kerak emas: "emphasize the point"'},
  {pattern:rx(String.raw`\b(?:${ONES}|to|didn't|don't)\s+mention\s+about\b`),fix:m=>m[0].replace(/\s+about$/i,''),msg:'"Mention" dan keyin "about" kerak emas: "mention the problem"'},
  {pattern:rx(String.raw`${START}(?:i|we|they)\s+request\s+for\b`),fix:m=>m[0].replace(/\s+for$/i,''),msg:'"Request" fe\'lidan keyin "for" kerak emas: "I request a ticket"'},
  {pattern:/\bthe\s+reason\s+why\s+is\s+because\b/i,fix:null,msg:'"The reason is that…": "why" va "because" birga ishlatilmaydi'},

  // Taqqoslash
  {pattern:rx(String.raw`(?:\b(?:is|are|was|were|am)|'s|'re|'m)\s+(?:much\s+)?(?:more\s+\w+|${COMPARE})\s+then\s+${THAN_NEXT}`),fix:swap('then','than'),msg:'Taqqoslashda "than" ishlatiladi: "better than" (then = keyin)'},
  ...['better','worse','easier'].map(v=>({pattern:rx(`\\bmore\\s+${v}\\b`),fix:()=>v,msg:`"${v}" ning o'zi qiyosiy daraja, "more" qo'shilmaydi`})),
  {pattern:/\bmost\s+best\b(?!-)/i,fix:()=>'best',msg:'"Best" ning o\'zi orttirma daraja'},
  {pattern:/\bthe\s+most\s+(?:biggest|smallest|tallest|oldest|youngest|fastest|cheapest|easiest|hardest|happiest|worst|nicest|hottest|coldest|longest|shortest|richest|strongest|newest|highest|lowest)\b/i,fix:m=>m[0].replace(/most\s+/i,''),msg:'"The …est" yoki "the most …", ikkalasi birga emas'},

  // Artikl. Katta "A" (Plan A is…) va qisqartmalar (an MP3) hisobga olinadi
  {pattern:/(?:\ba|(?<=(?:^|[.!?\n])\s*)A)\s+(?!uni(?!n)|us[eu]|ut[io]|ub|ufo|eu|ew|one\b|once\b|ukr|uk\b|U[A-Z]|EU|U[kn]|Eu|Us[eu]|(?:is|and|or|in|of|on|at|it|as|an|are|if|a|i|u|e|o)\b)[aeiouAEIOU]\w+/,fix:m=>m[0].replace(/^(a)/i,'$1n'),msg:'Unli tovushdan oldin "an" ishlatiladi: "an apple"'},
  {pattern:/\b[Aa]n\s+(?!hour|honest|hono|heir|herb|[a-z]-|(?:mp|sms|ssd|xml|mri|html|nft|fm)\b|(?:bilan|va|yoki)\b)[bcdfghjklmnpqrstvwxyz][a-z]+/,fix:m=>m[0].replace(/^(a)n/i,'$1'),msg:'Undosh tovushdan oldin "a" ishlatiladi: "a book"'},

  // Yozilishi
  {pattern:rx(String.raw`${START}your\s+welcome\b(?=\s*(?:[.!,]|$))`),fix:()=>"You're welcome",msg:'"You\'re welcome" bo\'lishi kerak'},
  {pattern:/\bits\s+a\s+(?:pity|good)\b/i,fix:swap('its',"it's"),msg:'"It\'s" = "it is". "Its" egalik olmoshi'},
  ...[['my','myself'],['your','yourself'],['its','itself']].map(([a,b])=>({pattern:rx(String.raw`\b${a}\s+self\b${TAIL_NOUN}`),fix:()=>b,msg:`"${b}" qo'shib yoziladi`})),

  // Sanalmaydigan otlar
  {pattern:/\ba\s+good\s+news\b(?=\s*(?:[.,!?]|$|for\b))/i,fix:()=>'good news',msg:'"News" sanalmaydi: "good news", "some news"'},
  ...['knowledge','advice','information','furniture','homework','equipment','traffic'].map(v=>({pattern:rx(`\\b${v}s\\b`),fix:()=>v,msg:`"${v}" sanalmaydi, ko'plik -s olmaydi`})),
  ...[['childrens','children'],['womans','women'],['mans','men']].map(([a,b])=>({pattern:rx(`\\b${a}\\b`),fix:()=>b,msg:`Ko'plik shakli: "${b}"`}))
];

function grammarCheck(text) {
  text = text.replace(/[’‘ʼ]/g, "'"); // telefon klaviaturasi qiya apostrof qo'yadi
  const results = [];
  GRAMMAR_RULES.forEach(rule => {
    const match = text.match(rule.pattern);
    if (match) {
      results.push({
        found: match[0].trimEnd(),
        message: rule.msg,
        fix: rule.fix ? rule.fix(match) : null,
        index: match.index
      });
    }
  });
  results.sort((a, b) => a.index - b.index);
  // bir joydagi bitta xato ikki qoidaga tushsa, bir marta ko'rsatiladi
  return results.filter((r, i) => !results.slice(0, i).some(p => p.index === r.index && (p.fix || '').trim() === (r.fix || '').trim()));
}

function showGrammarCheck(){
  const m=openModal({id:'grammarModal',title:'Grammatikani tekshirish',sheet:true,body:`
    <form id="grammarForm" class="stack"><div class="field"><label for="grammarInput">Inglizcha gap yoki matn</label><textarea class="textarea" id="grammarInput" lang="en" placeholder="He go to school every day." aria-describedby="grammarHint"></textarea><p class="field-hint" id="grammarHint">${GRAMMAR_RULES.length} ta keng tarqalgan xato tekshiriladi. Internet kerak emas.</p></div>
      <button type="submit" class="btn btn-block">Tekshirish</button></form><div id="grammarResult" aria-live="polite"></div>`});
  m.body.querySelector('form').addEventListener('submit',e=>{e.preventDefault();_runGrammarCheck()});
  document.getElementById('grammarInput').focus();
}
window._runGrammarCheck=function(){
  const text=document.getElementById('grammarInput').value.trim(),res=document.getElementById('grammarResult');
  if(!text){res.innerHTML='<p class="field-error">Avval matn yozing.</p>';document.getElementById('grammarInput').focus();return}
  xpAward('grammarCheck','Grammatika tekshirildi');
  const errors=grammarCheck(text);
  if(!errors.length){
    res.innerHTML=`<div class="note is-tip">${icon('check')}<div><p><strong>Tanish xatolar topilmadi.</strong></p><p>Bu tekshiruv hamma xatoni ko'rmaydi, muhim matnni yana bir o'qib chiqing.</p></div></div>`;
    return;
  }
  res.innerHTML=`<h3 class="sp-h">${errors.length} ta joyni tekshiring</h3><ol class="rows gr">${errors.map(e=>`<li><p lang="en">${esc(text.slice(0,e.index))}<mark>${esc(e.found)}</mark>${esc(text.slice(e.index+e.found.length))}</p>
    ${e.fix?`<p class="gr-fix" lang="en">${icon('check')}<b>${esc(e.fix.replace(/\s+/g,' ').trim())}</b></p>`:''}<p class="muted">${esc(e.message)}</p></li>`).join('')}</ol>`;
};
