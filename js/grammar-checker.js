const GRAMMAR_RULES = [
  { pattern: /\b(he|she|it)\s+(don't|doesn't)\s+\w+[s]/i, fix: (m) => m[0].replace(/don't|doesn't/i, "doesn't").replace(/(\w+)s$/, '$1'), msg: 'doesn\'t dan keyin fe\'l asl shaklda (-s qo\'shilmaydi): "he doesn\'t go"' },
  { pattern: /\b(he|she|it)\s+(?!is|was|has|had|doesn't|does\snot|wants|needs|likes|knows|thinks|works|plays|goes|does|has)\w+ing\s/i, fix: null, msg: 'He/She/It bilan Present Continuous da "is/am/are" kerak: "he is working"' },
  { pattern: /\b(he|she|it)\s+do\s+not\s/i, fix: (m) => m[0].replace(/\bdo\s+not\b/i, 'does not'), msg: '"He does not" bo\'lishi kerak, "He do not" emas' },
  { pattern: /\b(he|she|it)\s+don't\s/i, fix: (m) => m[0].replace(/\bdon't\b/i, "doesn't"), msg: '"He doesn\'t" bo\'lishi kerak (3-shaxs birlik)' },
  { pattern: /\bi\s+is\s/i, fix: (m) => m[0].replace(/\bi\s+is\b/i, 'I am'), msg: '"I am" bo\'lishi kerak, "I is" emas' },
  { pattern: /\byou\s+is\s/i, fix: (m) => m[0].replace(/\byou\s+is\b/i, 'you are'), msg: '"you are" bo\'lishi kerak' },
  { pattern: /\b(he|she|it)\s+am\s/i, fix: (m) => m[0].replace(/\b(he|she|it)\s+am\b/i, '$1 is'), msg: 'He/She/It bilan "is" ishlatiladi' },
  { pattern: /\b(we|they)\s+is\s/i, fix: (m) => m[0].replace(/\b(we|they)\s+is\b/i, '$1 are'), msg: 'We/They bilan "are" ishlatiladi' },
  { pattern: /\b(i|you|we|they)\s+was\s/i, fix: (m) => m[0].replace(/\b(i|you|we|they)\s+was\b/i, '$1 were'), msg: 'I/You/We/They bilan "were" ishlatiladi (Past)' },
  { pattern: /\b(he|she|it)\s+were\s/i, fix: (m) => m[0].replace(/\b(he|she|it)\s+were\b/i, '$1 was'), msg: 'He/She/It bilan "was" ishlatiladi' },
  { pattern: /\bmany\s+\w+\s+is\b/i, fix: null, msg: '"Many" dan keyin ko\'plik keladi: "many people are"' },
  { pattern: /\bmuch\s+\w+\s+are\b/i, fix: null, msg: '"Much" dan keyin birlik keladi: "much water is"' },
  { pattern: /\b(i|you|we|they)\s+has\s/i, fix: (m) => m[0].replace(/\b(i|you|we|they)\s+has\b/i, '$1 have'), msg: 'I/You/We/They bilan "have" ishlatiladi' },
  { pattern: /\b(he|she|it)\s+have\s+\w+/i, fix: (m) => m[0].replace(/\bhave\b/i, 'has'), msg: 'He/She/It bilan "has" ishlatiladi: "he has ___"' },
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
  { pattern: /\byesterday\s+i\s+\w+[s]\b/i, fix: null, msg: 'Past Simple da fe\'l o\'tgan zamonda: "yesterday I went" (goes emas)' },
  { pattern: /\blast\s+\w+\s+i\s+\w+[s]\b/i, fix: null, msg: 'O\'tgan zamon signali (last week) bilan Past Simple ishlatiladi' },
  { pattern: /\balways\s+\w+ing\b/i, fix: null, msg: '"Always" Present Simple bilan ishlatiladi: "I always wake up"' },
  { pattern: /\bnow\s+i\s+\w+[s]\b/i, fix: null, msg: '"Now" Present Continuous bilan ishlatiladi: "I am studying now"' },
  { pattern: /\bat\s+the\s+moment\s+\w+[s]\b/i, fix: null, msg: '"At the moment" Present Continuous bilan: "I am working"' },
  { pattern: /\b(?:yesterday|last\s+\w+|ago)\s+.*\s+am\s+\w+ing\b/i, fix: null, msg: 'O\'tgan zamon signali bilan Past Continuous ishlatiladi: "was/were + -ing"' },
  { pattern: /\btomorrow\s+.*\s+\w+ed\b/i, fix: null, msg: '"Tomorrow" kelasi zamon (will/going to) bilan ishlatiladi' },
  { pattern: /\bnext\s+\w+\s+.*\s+\w+ed\b/i, fix: null, msg: '"Next week/month" kelasi zamon bilan ishlatiladi' },
  { pattern: /\b(the\s+|\w+'s\s+)?\w+(er|est)\s+then\s/i, fix: (m) => m[0].replace(/\bthen\b/i, 'than'), msg: 'Solishtirishda "than" ishlatiladi: "better than"' },
  { pattern: /\ba\s+[aeiou]\w+/i, fix: null, msg: 'Unli tovush bilan boshlangan so\'zdan oldin "an" ishlatiladi: "an apple"' },
  { pattern: /\ban\s+[^aeiou\s]\w+/i, fix: null, msg: 'Undosh tovush bilan boshlangan so\'zdan oldin "a" ishlatiladi: "a book"' },
  { pattern: /\byour\s+welcome\b/i, fix: (m) => m[0].replace(/\byour\s+welcome\b/i, "you're welcome"), msg: '"You\'re welcome" bo\'lishi kerak, "your welcome" emas' },
  { pattern: /\bits\s+a\s+pity\b/i, fix: null, msg: '"It\'s a pity" — "its" emas, "it\'s" (it is) yoziladi' },
  { pattern: /\bits\s+a\s+good\b/i, fix: null, msg: '"It\'s a good" — "its" egalik shakli, "it\'s" = "it is"' },
  { pattern: /\btheirs?\s+(is|are)\s/i, fix: null, msg: '"There is/are" bo\'lishi kerak, "theirs" egalik olmoshi' },
  { pattern: /\bi\s+look\s+forward\s+to\s+\w+ing\b/i, fix: null, msg: '"Look forward to -ing": "I look forward to hearing"' },
  { pattern: /\bi\s+look\s+forward\s+for\s/i, fix: (m) => m[0].replace(/\bfor\b/i, 'to'), msg: '"Look forward to" bo\'lishi kerak, "for" emas' },
  { pattern: /\bdespite\s+of\s/i, fix: (m) => m[0].replace(/\bof\b/i, ''), msg: '"Despite" dan keyin "of" qo\'yilmaydi: "despite the rain"' },
  { pattern: /\balthough\s+of\s/i, fix: null, msg: '"Although" dan keyin "of" qo\'yilmaydi' },
  { pattern: /\bbecause\s+of\s+\w+ing\b/i, fix: null, msg: '"Because of" dan keyin noun/gerund keladi: "because of the rain"' },
  { pattern: /\bby\s+the\s+way\s+\w+ing\b/i, fix: null, msg: '"By the way" aynan shu shaklda ishlatiladi' },
  { pattern: /\bi\s+am\s+used\s+to\s+\w+[s]\b/i, fix: null, msg: '"Be used to + -ing/ noun": "I am used to living here"' },
  { pattern: /\bused\s+to\s+\w+ing\b/i, fix: (m) => m[0].replace(/\w+ing/, m => m.replace(/ing$/, '')), msg: '"Used to + infinitive": "I used to live here"' },
  { pattern: /\bi\s+was\s+used\s+to\s+\w+\s+every\b/i, fix: null, msg: '"Used to + infinitive" o\'tgan odat: "I used to play"' },
  { pattern: /\bsomeone\s+\w+[s]\s+\w+ing\b/i, fix: null, msg: '"Someone" 3-shaxs birlik (he/she kabi): "someone works"' },
  { pattern: /\beverybody\s+\w+[s]\s+\w+ing\b/i, fix: null, msg: '"Everybody" 3-shaxs birlik: "everybody knows"' },
  { pattern: /\bno\s+one\s+\w+[s]\s+\w+ing\b/i, fix: null, msg: '"No one" 3-shaxs birlik: "no one likes"' },
  { pattern: /\bnobody\s+don't\b/i, fix: null, msg: '"Nobody" bilan inkor qo\'shilmaydi: "nobody knows" (not "nobody don\'t know")' },
  { pattern: /\bhave\s+to\s+\w+ing\b/i, fix: (m) => m[0].replace(/\w+ing/, m => m.replace(/ing$/, '')), msg: '"Have to + infinitive": "I have to go"' },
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
  { pattern: /\bdo\s+you\s+like\s+to\s+\w+ing\b/i, fix: (m) => m[0].replace(/\w+ing/, m => m.replace(/ing$/, '')), msg: '"Do you like + -ing" yoki "would you like + to V1"' },
  { pattern: /\bwould\s+you\s+like\s+\w+ing\b/i, fix: null, msg: '"Would you like + to V1": "Would you like to go?"' },
  { pattern: /\benjoy\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, '$1ing'), msg: '"Enjoy + -ing": "I enjoy reading"' },
  { pattern: /\bavoid\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, '$1ing'), msg: '"Avoid + -ing": "avoid making mistakes"' },
  { pattern: /\bsuggest\s+\w+\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, '$1ing'), msg: '"Suggest + -ing": "I suggest going"' },
  { pattern: /\brecommend\s+to\s+\w+/i, fix: (m) => m[0].replace(/\bto\s+(\w+)/, '$1ing'), msg: '"Recommend + -ing": "I recommend studying"' },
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
  { pattern: /\bsomebody\s+\w+\s+themselves\b/i, fix: null, msg: '"Somebody" 3-shaxs birlik: "somebody hurt themselves"' },
  { pattern: /\bi\s+have\s+a\s+good\s+knowledges?\b/i, fix: null, msg: '"Knowledge" uncountable: "much knowledge", "a lot of knowledge"' },
  { pattern: /\bi\s+have\s+a\s+good\s+news\b/i, fix: null, msg: '"News" uncountable: "good news", "some news"' },
  { pattern: /\badvices?\b/i, fix: null, msg: '"Advice" uncountable — "advices" deb bo\'lmaydi: "some advice"' },
  { pattern: /\binformations?\b/i, fix: null, msg: '"Information" uncountable — "informations" deb bo\'lmaydi' },
  { pattern: /\bfurnitures?\b/i, fix: null, msg: '"Furniture" uncountable' },
  { pattern: /\bhomeworks?\b/i, fix: null, msg: '"Homework" uncountable: "much homework"' },
  { pattern: /\bstaffs?\b/i, fix: null, msg: '"Staff" (xodimlar) ko\'plik: "the staff are"' },
  { pattern: /\bequipments?\b/i, fix: null, msg: '"Equipment" uncountable' },
  { pattern: /\btraffics?\b/i, fix: null, msg: '"Traffic" uncountable' },
  { pattern: /\bpeoples?\s+are\b/i, fix: null, msg: '"People" allaqachon ko\'plik: "people are"' },
  { pattern: /\bchildrens?\b/i, fix: null, msg: '"Children" allaqachon ko\'plik: "child" → "children"' },
  { pattern: /\bwomans?\b/i, fix: null, msg: '"Women" — "woman" (birlik) → "women" (ko\'plik)' },
  { pattern: /\bmans?\b/i, fix: null, msg: '"Men" — "man" (birlik) → "men" (ko\'plik)' },
];

function grammarCheck(text) {
  const results = [];
  GRAMMAR_RULES.forEach(rule => {
    const match = text.match(rule.pattern);
    if (match) {
      results.push({
        found: match[0],
        message: rule.msg,
        fix: rule.fix ? rule.fix(match) : null,
        index: match.index
      });
    }
  });
  results.sort((a, b) => a.index - b.index);
  return results;
}

function showGrammarCheck(){
  const html=`
    <div style="background:var(--bg2);border-radius:var(--radius-lg);padding:1rem;max-height:85vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h2>Grammar Checker</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('grammarModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.8rem">Inglizcha gap yoki matn yozing — xatolarni topib beraman (offline, AI'siz).</div>
      <textarea id="grammarInput" style="width:100%;min-height:100px;padding:10px 12px;background:var(--bg3);border:1px solid var(--c-line-strong);border-radius:10px;color:var(--text);font-size:var(--fs-s);resize:vertical;line-height:1.6" placeholder="Inglizcha gap yozing...&#10;Masalan: He go to school every day."></textarea>
      <button class="check-btn" style="width:100%;margin-top:8px" onclick="_runGrammarCheck()">🔍 Tekshirish</button>
      <div id="grammarResult" style="margin-top:.8rem"></div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-top:.5rem;text-align:center">${GRAMMAR_RULES.length} ta qoida asosida tekshiradi</div>
    </div>`;
  let modal=document.getElementById('grammarModal');
  if(!modal){modal=document.createElement('div');modal.id='grammarModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:520px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  document.getElementById('grammarInput').focus();
}

window._runGrammarCheck=function(){
  const text=document.getElementById('grammarInput').value.trim();
  const res=document.getElementById('grammarResult');
  if(!text){res.innerHTML='<div style="color:var(--text3);font-size:var(--fs-s)">Gap yozing...</div>';return}
  if (typeof xpAward === 'function') xpAward('grammarCheck', 'Grammatika tekshirildi');
  const errors=grammarCheck(text);
  if(!errors.length){
    res.innerHTML='<div style="background:color-mix(in srgb,var(--c-ok) 12%,transparent);border:1px solid color-mix(in srgb,var(--c-ok) 15%,transparent);border-radius:10px;padding:.8rem;color:var(--green);font-size:var(--fs-s)">✅ Xato topilmadi! Grammatikangiz yaxshi.</div>';
    return;
  }
  let html='<div style="font-size:var(--fs-s);font-weight:600;color:var(--text);margin-bottom:6px">🔍 Topilgan xatolar ('+errors.length+'):</div>';
  errors.forEach((e,i)=>{
    const highlight=esc(text.substring(0,e.index))+'<span style="background:color-mix(in srgb,var(--c-bad) 20%,transparent);color:var(--red);padding:0 2px;border-radius:3px">'+esc(e.found)+'</span>'+esc(text.substring(e.index+e.found.length));
    html+=`<div style="background:var(--bg3);border:1px solid color-mix(in srgb,var(--c-bad) 15%,transparent);border-radius:8px;padding:.6rem .8rem;margin-bottom:4px">
      <div style="font-size:var(--fs-xs);color:var(--red);margin-bottom:3px">${i+1}. ${e.message}</div>
      <div style="font-size:var(--fs-s);color:var(--text2);background:var(--bg2);padding:4px 8px;border-radius:4px;margin-bottom:3px">${highlight}</div>
      ${e.fix?`<div style="font-size:var(--fs-xs);color:var(--green)">✅ Tuzatish: <strong>${e.fix}</strong></div>`:''}
    </div>`;
  });
  html+=`<div style="font-size:var(--fs-xs);color:var(--text3);margin-top:4px;text-align:center">⚠️ Bu offline grammar checker, ba'zi xatolarni topmasligi mumkin</div>`;
  res.innerHTML=html;
};
