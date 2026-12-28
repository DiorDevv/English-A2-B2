/* ── Grammatikani tekshirish: brauzerning o'zida, AI'siz ── */
const baseForm=v=>/ies$/i.test(v)?v.replace(/ies$/i,'y'):/(ch|sh|ss|x|z|o)es$/i.test(v)?v.slice(0,-2):v.replace(/s$/i,'');
const sForm=v=>({have:'has',do:'does',are:'is',were:'was',go:'goes'}[v.toLowerCase()]||v+'s');
const addIng=v=>/ie$/i.test(v)?v.slice(0,-2)+'ying':/[^eoy]e$/i.test(v)?v.slice(0,-1)+'ing':/^[^aeiou]*[aeiou][^aeiouwxy]$/i.test(v)?v+v.slice(-1)+'ing':v+'ing';
const E_STEMS=new Set('mak tak liv hav giv writ driv com us danc rid smok clos mov lov chang practic prepar leav arriv exercis invit hop bak bik decid shar sav car hid ris los choos believ receiv serv argu continu manag imagin'.split(' '));
const unIng=v=>{const b=v.replace(/ing$/i,'');return E_STEMS.has(b.toLowerCase())?b+'e':/([^aeiouls])\1$/i.test(b)?b.slice(0,-1):b};
const GRAMMAR_RULES = [
  { pattern: /\b(he|she|it)\s+(don't|doesn't)\s+(?!always\b|\w*(?:ss|us)\b)\w+s\b/i, fix: (m) => m[0].replace(/don't|doesn't/i, "doesn't").replace(/\w+$/, baseForm), msg: 'doesn\'t dan keyin fe\'l asl shaklda (-s qo\'shilmaydi): "he doesn\'t go"' },
  { pattern: /\b(he|she|it)\s+(?!is|was|has|had|doesn't|does\snot|wants|needs|likes|knows|thinks|works|plays|goes|does|has)\w+ing\s/i, fix: null, msg: 'He/She/It bilan Present Continuous da "is/am/are" kerak: "he is working"' },
  { pattern: /\b(he|she|it)\s+do\s+not\s/i, fix: (m) => m[0].replace(/\bdo\s+not\b/i, 'does not'), msg: '"He does not" bo\'lishi kerak, "He do not" emas' },
  { pattern: /\b(he|she|it)\s+don't\s/i, fix: (m) => m[0].replace(/\bdon't\b/i, "doesn't"), msg: '"He doesn\'t" bo\'lishi kerak (3-shaxs birlik)' },
  { pattern: /\bi\s+is\s/i, fix: (m) => m[0].replace(/\bi\s+is\b/i, 'I am'), msg: '"I am" bo\'lishi kerak, "I is" emas' },
  { pattern: /\byou\s+is\s/i, fix: (m) => m[0].replace(/\byou\s+is\b/i, 'you are'), msg: '"you are" bo\'lishi kerak' },
  { pattern: /\b(he|she|it)\s+am\s/i, fix: (m) => m[0].replace(/\b(he|she|it)\s+am\b/i, '$1 is'), msg: 'He/She/It bilan "is" ishlatiladi' },
  { pattern: /\b(we|they)\s+is\s/i, fix: (m) => m[0].replace(/\b(we|they)\s+is\b/i, '$1 are'), msg: 'We/They bilan "are" ishlatiladi' },
  { pattern: /\b(you|we|they)\s+was\s/i, fix: (m) => m[0].replace(/\b(you|we|they)\s+was\b/i, '$1 were'), msg: 'You/We/They bilan "were" ishlatiladi (Past)' },
  { pattern: /\b(he|she|it)\s+were\s/i, fix: (m) => m[0].replace(/\b(he|she|it)\s+were\b/i, '$1 was'), msg: 'He/She/It bilan "was" ishlatiladi' },
  { pattern: /\bmany\s+\w+\s+is\b/i, fix: null, msg: '"Many" dan keyin ko\'plik keladi: "many people are"' },
  { pattern: /\bmuch\s+\w+\s+are\b/i, fix: null, msg: '"Much" dan keyin birlik keladi: "much water is"' },
  { pattern: /\b(i|you|we|they)\s+has\s/i, fix: (m) => m[0].replace(/\b(i|you|we|they)\s+has\b/i, '$1 have'), msg: 'I/You/We/They bilan "have" ishlatiladi' },
  { pattern: /(?<!\b(?:do|does|did|will|would|can|could|should|must|may|might|let|make|makes)\s)\b(he|she|it)\s+have\s+\w+/i, fix: (m) => m[0].replace(/\bhave\b/i, 'has'), msg: 'He/She/It bilan "has" ishlatiladi: "he has ___"' },
  { pattern: /\b(he|she|it)\s+don't\s+have\s/i, fix: (m) => m[0].replace(/\bdon't\b/i, "doesn't"), msg: '"He doesn\'t have" bo\'lishi kerak' },
  { pattern: /\b(i|you|we|they)\s+doesn't\s/i, fix: (m) => m[0].replace(/\bdoesn't\b/i, "don't"), msg: 'I/You/We/They bilan "don\'t" ishlatiladi' },
  { pattern: /\bmore\s+\w+\s+then\s/i, fix: (m) => m[0].replace(/\bthen\b/i, 'than'), msg: 'Taqqoslashda "than" ishlatiladi (then = keyin)' },
  { pattern: /\bwould\s+of\s/i, fix: (m) => m[0].replace(/\bof\b/i, 'have'), msg: '"would have" bo\'lishi kerak, "would of" emas' },
  { pattern: /\bcould\s+of\s/i, fix: (m) => m[0].replace(/\bof\b/i, 'have'), msg: '"could have" bo\'lishi kerak' },
  { pattern: /\bshould\s+of\s/i, fix: (m) => m[0].replace(/\bof\b/i, 'have'), msg: '"should have" bo\'lishi kerak' },
  { pattern: /\bmust\s+of\s/i, fix: (m) => m[0].replace(/\bof\b/i, 'have'), msg: '"must have" bo\'lishi kerak' },
  { pattern: /\bcan\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bcan\s+to\b/i, 'can'), msg: '"can" dan keyin "to" qo\'yilmaydi: "I can go"' },
  { pattern: /\bmust\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bmust\s+to\b/i, 'must'), msg: '"must" dan keyin "to" qo\'yilmaydi: "I must go"' },
  { pattern: /\bshould\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bshould\s+to\b/i, 'should'), msg: '"should" dan keyin "to" qo\'yilmaydi: "you should study"' },
  { pattern: /\bwould\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bwould\s+to\b/i, 'would'), msg: '"would" dan keyin "to" qo\'yilmaydi' },
  { pattern: /\bam\s+go\s+to\s/i, fix: (m) => m[0].replace(/\bam\s+go\s+to\b/i, 'am going to'), msg: '"I am going to" bo\'lishi kerak' },
  { pattern: /\bis\s+go\s+to\s/i, fix: (m) => m[0].replace(/\bis\s+go\s+to\b/i, 'is going to'), msg: '"is going to" bo\'lishi kerak' },
  { pattern: /\bare\s+go\s+to\s/i, fix: (m) => m[0].replace(/\bare\s+go\s+to\b/i, 'are going to'), msg: '"are going to" bo\'lishi kerak' },
  { pattern: /\bi\s+have\s+\w+ed\s+since\s/i, fix: null, msg: 'Present Perfect da "since" aniq vaqt uchun: "since Monday"' },
  { pattern: /\bi\s+have\s+\w+ed\s+for\s+\w+ago\b/i, fix: null, msg: '"for" va "ago" birga ishlatilmaydi: "for 2 years" yoki "2 years ago"' },
  { pattern: /\byesterday\s+i\s+(?!was\b)\w+s\b/i, fix: null, msg: 'Past Simple da fe\'l o\'tgan zamonda: "yesterday I went" (goes emas)' },
  { pattern: /\blast\s+\w+\s+i\s+(?!was\b)\w+s\b/i, fix: null, msg: 'O\'tgan zamon signali (last week) bilan Past Simple ishlatiladi' },
  { pattern: /\balways\s+\w+ing\b/i, fix: null, msg: '"Always" Present Simple bilan ishlatiladi: "I always wake up"' },
  { pattern: /\bnow\s+i\s+(?!was\b)\w+s\b/i, fix: null, msg: '"Now" Present Continuous bilan ishlatiladi: "I am studying now"' },
  { pattern: /\bat\s+the\s+moment\s+\w+[s]\b/i, fix: null, msg: '"At the moment" Present Continuous bilan: "I am working"' },
  { pattern: /\b(?:yesterday|last\s+\w+|ago)\s+.*\s+am\s+\w+ing\b/i, fix: null, msg: 'O\'tgan zamon signali bilan Past Continuous ishlatiladi: "was/were + -ing"' },
  { pattern: /\btomorrow\s+.*\s+\w+ed\b/i, fix: null, msg: '"Tomorrow" kelasi zamon (will/going to) bilan ishlatiladi' },
  { pattern: /\bnext\s+\w+\s+.*\s+\w+ed\b/i, fix: null, msg: '"Next week/month" kelasi zamon bilan ishlatiladi' },
  { pattern: /\b(the\s+|\w+'s\s+)?\w+(er|est)\s+then\s/i, fix: (m) => m[0].replace(/\bthen\b/i, 'than'), msg: 'Solishtirishda "than" ishlatiladi: "better than"' },
  { pattern: /\ba\s+(?!uni(?!n)|us[eu]|eu|one\b|once\b|ukr|uk\b)[aeiou]\w+/i, fix: null, msg: 'Unli tovush bilan boshlangan so\'zdan oldin "an" ishlatiladi: "an apple"' },
  { pattern: /\ban\s+(?!hour|honest|hono|heir|[fhlmnrsx]-)[^aeiou\s\W]\w+/i, fix: null, msg: 'Undosh tovush bilan boshlangan so\'zdan oldin "a" ishlatiladi: "a book"' },
  { pattern: /\byour\s+welcome\b/i, fix: (m) => m[0].replace(/\byour\s+welcome\b/i, "you're welcome"), msg: '"You\'re welcome" bo\'lishi kerak, "your welcome" emas' },
  { pattern: /\bits\s+a\s+pity\b/i, fix: null, msg: '"It\'s a pity" — "its" emas, "it\'s" (it is) yoziladi' },
  { pattern: /\bits\s+a\s+good\b/i, fix: null, msg: '"It\'s a good" — "its" egalik shakli, "it\'s" = "it is"' },
  { pattern: /\btheirs?\s+(is|are)\s/i, fix: null, msg: '"There is/are" bo\'lishi kerak, "theirs" egalik olmoshi' },
  { pattern: /\bi\s+look\s+forward\s+for\s/i, fix: (m) => m[0].replace(/\bfor\b/i, 'to'), msg: '"Look forward to" bo\'lishi kerak, "for" emas' },
  { pattern: /\bdespite\s+of\s/i, fix: (m) => m[0].replace(/\bof\b/i, ''), msg: '"Despite" dan keyin "of" qo\'yilmaydi: "despite the rain"' },
  { pattern: /\balthough\s+of\s/i, fix: null, msg: '"Although" dan keyin "of" qo\'yilmaydi' },
  { pattern: /(?<!(?:\b(?:am|is|are|was|were|be|been|get|getting|got)|'m|'s|'re)\s)\bused\s+to\s+\w+ing\b/i, fix: (m) => m[0].replace(/\w+ing/, unIng), msg: '"Used to + infinitive": "I used to live here"' },
  { pattern: /\bi\s+was\s+used\s+to\s+\w+\s+every\b/i, fix: null, msg: '"Used to + infinitive" o\'tgan odat: "I used to play"' },
  { pattern: /\b(someone|somebody|everyone|everybody|no\s+one|nobody)\s+(have|do|are|were|go|like|want|know|need)\b/i, fix: (m) => m[0].replace(/\w+$/, sForm), msg: '"Someone", "everybody", "no one" birlikda keladi: "everybody knows"' },
  { pattern: /\bnobody\s+don't\b/i, fix: null, msg: '"Nobody" bilan inkor qo\'shilmaydi: "nobody knows" (not "nobody don\'t know")' },
  { pattern: /\bhave\s+to\s+\w+ing\b/i, fix: (m) => m[0].replace(/\w+ing/, unIng), msg: '"Have to + infinitive": "I have to go"' },
  { pattern: /\bmust\s+have\s+\w+ing\b/i, fix: null, msg: '"Must have + V3/ed": "It must have been"' },
  { pattern: /\bcan\s+have\s+\w+ing\b/i, fix: null, msg: '"Can have + V3/ed" qilgan bo\'lishi mumkin: "He can have done"' },
  { pattern: /\bi\s+used\s+to\s+\w+ed\b/i, fix: (m) => m[0].replace(/\w+ed/, m => m.replace(/ed$/, '')), msg: '"Used to + V1": o\'tgan odat, "I used to play"' },
  { pattern: /\bhas\s+been\s+\w+ed\s+for\s+\d+\s+years\s+ago\b/i, fix: null, msg: '"for" va "ago" birga ishlatilmaydi: "for 10 years" yoki "10 years ago"' },
  { pattern: /\bi\s+have\s+been\s+\w+ing\s+since\s+\d+\s+years\b/i, fix: null, msg: '"Since" aniq vaqt bilan: "since 2020". "For 3 years" bo\'lishi kerak' },
  { pattern: /\bif\s+i\s+will\s/i, fix: (m) => m[0].replace(/\bwill\b/i, '').replace(/\s+/, ' '), msg: 'Conditional (if) dan keyin "will" ishlatilmaydi: "if I go"' },
  { pattern: /\bif\s+.*\s+would\s+\w+\s*,?\s+i\s+will\b/i, fix: null, msg: 'Second Conditional: "If ... would ..., I would ..."' },
  { pattern: /\bwould\s+liked\s/i, fix: (m) => m[0].replace(/\bliked\b/i, 'like'), msg: '"Would like + V1": "I would like to go"' },
  { pattern: /\bfew\s+of\s+the\s+\w+\s+is\s/i, fix: null, msg: '"Few of" dan keyin ko\'plik keladi: "few of them are"' },
  { pattern: /\ba\s+little\s+\w+\s+are\b/i, fix: null, msg: '"A little" uncountable nouns bilan va birlik: "a little water is"' },
  { pattern: /\ba\s+few\s+\w+\s+is\b/i, fix: null, msg: '"A few" countable plural bilan: "a few people are"' },
  { pattern: /\bdo\s+you\s+like\s+to\s+\w+ing\b/i, fix: (m) => m[0].replace(/\w+ing/, unIng), msg: '"Do you like + -ing" yoki "would you like + to V1"' },
  { pattern: /\bwould\s+you\s+like\s+\w+ing\b/i, fix: null, msg: '"Would you like + to V1": "Would you like to go?"' },
  { pattern: /\benjoy\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, (_, v) => addIng(v)), msg: '"Enjoy + -ing": "I enjoy reading"' },
  { pattern: /\bavoid\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, (_, v) => addIng(v)), msg: '"Avoid + -ing": "avoid making mistakes"' },
  { pattern: /\bsuggest\s+\w+\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, (_, v) => addIng(v)), msg: '"Suggest + -ing": "I suggest going"' },
  { pattern: /\brecommend\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, (_, v) => addIng(v)), msg: '"Recommend + -ing": "I recommend studying"' },
  { pattern: /\bdiscuss\s+about\s/i, fix: (m) => m[0].replace(/\babout\b/i, ''), msg: '"Discuss + sth" (about kerak emas): "discuss the topic"' },
  { pattern: /\bemphasize\s+on\s/i, fix: (m) => m[0].replace(/\bon\b/i, ''), msg: '"Emphasize + sth" (on kerak emas): "emphasize the point"' },
  { pattern: /\bmention\s+about\s/i, fix: (m) => m[0].replace(/\babout\b/i, ''), msg: '"Mention + sth" (about kerak emas): "mention the problem"' },
  { pattern: /\brequest\s+for\s/i, fix: (m) => m[0].replace(/\bfor\b/i, ''), msg: '"Request + sth" (for kerak emas): "request a ticket"' },
  { pattern: /\bthe\s+reason\s+why\s+is\s+because\b/i, fix: null, msg: '"The reason is that" — "why" va "because" birga ishlatilmaydi' },
  { pattern: /\byou\s+and\s+me\s+is\s/i, fix: (m) => m[0].replace(/\bis\b/i, 'are'), msg: '"You and I are" bo\'lishi kerak' },
  { pattern: /\bmy\s+self\b/i, fix: (m) => m[0].replace(/\bmy\s+self\b/i, 'myself'), msg: '"Myself" bitta so\'z: "I did it myself"' },
  { pattern: /\byour\s+self\b/i, fix: (m) => m[0].replace(/\byour\s+self\b/i, 'yourself'), msg: '"Yourself" bitta so\'z' },
  { pattern: /\bits\s+self\b/i, fix: (m) => m[0].replace(/\bits\s+self\b/i, 'itself'), msg: '"Itself" bitta so\'z' },
  { pattern: /\bmore\s+better\b/i, fix: (m) => m[0].replace(/\bmore\s+better\b/i, 'better'), msg: '"Better" allaqachon comparative — "more" qo\'shilmaydi' },
  { pattern: /\bmore\s+worse\b/i, fix: (m) => m[0].replace(/\bmore\s+worse\b/i, 'worse'), msg: '"Worse" allaqachon comparative' },
  { pattern: /\bmost\s+best\b/i, fix: (m) => m[0].replace(/\bmost\s+best\b/i, 'best'), msg: '"Best" allaqachon superlative' },
  { pattern: /\bthe\s+most\s+\w+est\b/i, fix: null, msg: '"The ...est" yoki "the most ...", ikkalasi birga emas' },
  { pattern: /\bmore\s+easier\b/i, fix: (m) => m[0].replace(/\bmore\s+easier\b/i, 'easier'), msg: '"Easier" — "more" qo\'shilmaydi' },
  { pattern: /\bmyself\s+i\s/i, fix: null, msg: '"Myself" o\'zlik olmoshi, egadan keyin: "I did it myself"' },
  { pattern: /\byourself\s+you\s/i, fix: null, msg: '"Yourself" o\'zlik olmoshi' },
  { pattern: /\bi\s+have\s+a\s+good\s+knowledges?\b/i, fix: null, msg: '"Knowledge" uncountable: "much knowledge", "a lot of knowledge"' },
  { pattern: /\bi\s+have\s+a\s+good\s+news\b/i, fix: null, msg: '"News" uncountable: "good news", "some news"' },
  { pattern: /\badvices\b/i, fix: null, msg: '"Advice" uncountable — "advices" deb bo\'lmaydi: "some advice"' },
  { pattern: /\binformations\b/i, fix: null, msg: '"Information" uncountable — "informations" deb bo\'lmaydi' },
  { pattern: /\bfurnitures\b/i, fix: null, msg: '"Furniture" uncountable' },
  { pattern: /\bhomeworks\b/i, fix: null, msg: '"Homework" uncountable: "much homework"' },
  { pattern: /\bstaffs\b/i, fix: null, msg: '"Staff" (xodimlar) ko\'plik: "the staff are"' },
  { pattern: /\bequipments\b/i, fix: null, msg: '"Equipment" uncountable' },
  { pattern: /\btraffics\b/i, fix: null, msg: '"Traffic" uncountable' },
  { pattern: /\bpeoples\s+are\b/i, fix: null, msg: '"People" allaqachon ko\'plik: "people are"' },
  { pattern: /\bchildrens\b/i, fix: null, msg: '"Children" allaqachon ko\'plik: "child" → "children"' },
  { pattern: /\bwomans\b/i, fix: null, msg: '"Women" — "woman" (birlik) → "women" (ko\'plik)' },
  { pattern: /\bmans\b/i, fix: null, msg: '"Men" — "man" (birlik) → "men" (ko\'plik)' },
];

function grammarCheck(text) {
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
