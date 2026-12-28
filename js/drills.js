/* ── Talaffuz, urg'u, dialog va tinglab tushunish mashqlari ──
   Har biri openModal oynasi. Ichidagi tugmalar data-dr="<amal>", ovoz yozish mountRec (speaking-view.js). */
/* Oyna: acts[amal](tugma) bosilganda ishlaydi; yopilganda yozuv va ovoz to'xtaydi */
function drillModal(id,title,acts){
  let rec=null;
  const quiet=()=>{if(rec)rec.destroy();rec=null;if(isSpeaking&&window.speechSynthesis){window.speechSynthesis.cancel();isSpeaking=false}};
  const m=openModal({id,title,sheet:true,onClose:quiet});
  m.body.addEventListener('click',e=>{const b=e.target.closest('[data-dr]');if(b&&acts[b.dataset.dr])acts[b.dataset.dr](b)});
  /* Oynada bitta faol yozuv joyi: yangisi ochilganda oldingisi yopiladi */
  m.record=(host,o)=>{if(rec)rec.destroy();return rec=mountRec(host,o)};
  m.quiet=quiet;
  return m;
}
const hearBtn=(text,label='Tinglash')=>`<button type="button" class="btn-2 btn-s" data-dr="hear" data-text="${esc(text)}">${icon('sound')}<span>${label}</span></button>`;
const drillHear=b=>speakText(b.dataset.text,b);

// ── PHONETIC SCORING ENGINE ──
const PHONEME_MAP = {
  'θ':'th','ð':'dh','ŋ':'ng','ʃ':'sh','ʒ':'zh','tʃ':'ch','dʒ':'j',
  'æ':'a','ɑː':'aa','ɔː':'o','ɜː':'er','iː':'ee','uː':'oo','ʌ':'u',
  'ɛ':'e','ɪ':'i','ɒ':'o','ʊ':'u','ə':'a',
  'w':'w','j':'y','h':'h','r':'r','l':'l',
  'p':'p','b':'b','t':'t','d':'d','k':'k','g':'g',
  'f':'f','v':'v','s':'s','z':'z','m':'m','n':'n'
};
function simplifyIPA(ipa) {
  let s = ipa.replace(/[\/ˈˌ:. ]/g,'');
  const out = [];
  let i = 0;
  while (i < s.length) {
    let found = false;
    for (let len = 3; len > 0; len--) {
      const sub = s.slice(i, i + len);
      if (PHONEME_MAP[sub]) { out.push(PHONEME_MAP[sub]); i += len; found = true; break; }
    }
    if (!found) { out.push(s[i]); i++; }
  }
  return out.join(' ');
}
function phoneticDistance(a, b) {
  if (a === b) return { score: 100, errors: [] };
  const sa = simplifyIPA(a), sb = simplifyIPA(b);
  const wa = sa.split(' '), wb = sb.split(' ');
  const maxLen = Math.max(wa.length, wb.length);
  if (maxLen === 0) return { score: 100, errors: [] };
  const matrix = Array.from({length: wa.length + 1}, (_, i) =>
    Array.from({length: wb.length + 1}, (_, j) => i === 0 ? j : j === 0 ? i : 0)
  );
  for (let i = 1; i <= wa.length; i++)
    for (let j = 1; j <= wb.length; j++)
      matrix[i][j] = wa[i-1] === wb[j-1] ? matrix[i-1][j-1] :
        Math.min(matrix[i-1][j-1] + 1, matrix[i][j-1] + 1, matrix[i-1][j] + 1);
  const dist = matrix[wa.length][wb.length];
  const score = Math.max(0, Math.round((1 - dist / maxLen) * 100));
  const errors = [];
  if (dist > 0) {
    errors.push({ type: 'phonetic', detail: sa + ' ↔ ' + sb, score });
  }
  return { score, errors };
}
function computePronScore(spoken, target) {
  const s = spoken.toLowerCase().trim(), t = target.toLowerCase().trim();
  if (s === t) return { totalScore: 100, match: 'exact', details: 'To\'liq mos', words: [{ word: t, status: 'correct' }] };
  if (s.includes(t) || t.includes(s)) return { totalScore: 80, match: 'partial', details: 'Qisman mos, yana takrorlang', words: [{ word: t, status: 'partial' }] };
  const sw = s.split(/\s+/), tw = t.split(/\s+/);
  let matched = 0;
  const words = tw.map(w => {
    if (sw.includes(w)) { matched++; return { word: w, status: 'correct' }; }
    return { word: w, status: 'missing' };
  });
  const coverage = Math.round((matched / tw.length) * 100);
  return { totalScore: coverage, match: 'fuzzy', details: coverage >= 80 ? 'Yaxshi, lekin aniq emas' : coverage >= 50 ? 'Qisman, yana urining' : 'Takrorlash kerak', words };
}

// ── PRONUNCIATION MINIMAL PAIRS ──
const PRON_PAIRS={
  1:[{a:'work',b:'walk',ipa_a:'/wɜːk/',ipa_b:'/wɔːk/',tip:'"or" va "ar" farqini eshiting'},
     {a:'live',b:'leave',ipa_a:'/lɪv/',ipa_b:'/liːv/',tip:'"i" qisqa (live) va "ee" uzun (leave)'},
     {a:'think',b:'sink',ipa_a:'/θɪŋk/',ipa_b:'/sɪŋk/',tip:'"th" tilni tishlab aytiladi'}],
  2:[{a:'ship',b:'sheep',ipa_a:'/ʃɪp/',ipa_b:'/ʃiːp/',tip:'Kalta "ɪ" va uzun "iː"'},
     {a:'this',b:'these',ipa_a:'/ðɪs/',ipa_b:'/ðiːz/',tip:'"is" vs "eez" — oxirgi "z"ni uzunroq aytishni unutmang'},
     {a:'fill',b:'feel',ipa_a:'/fɪl/',ipa_b:'/fiːl/',tip:'"i" qisqa (fill) va "ee" uzun (feel)'}],
  3:[{a:'bit',b:'beat',ipa_a:'/bɪt/',ipa_b:'/biːt/',tip:'"ɪ" qisqa, "iː" uzun'},
     {a:'cot',b:'caught',ipa_a:'/kɒt/',ipa_b:'/kɔːt/',tip:'"o" qisqa va "au" ochiq'},
     {a:'bet',b:'bat',ipa_a:'/bet/',ipa_b:'/bæt/',tip:'"e" va "æ" — og\'iz kengroq ochiladi'}],
  4:[{a:'think',b:'thing',ipa_a:'/θɪŋk/',ipa_b:'/θɪŋ/',tip:'"k" tovushi farq qiladi'},
     {a:'sink',b:'sync',ipa_a:'/sɪŋk/',ipa_b:'/sɪŋk/',tip:'Faqat yozilishi farq — talaffuzi bir xil'},
     {a:'bad',b:'bed',ipa_a:'/bæd/',ipa_b:'/bed/',tip:'"a" ochiq, "e" yopiq'}],
  5:[{a:'will',b:'wheel',ipa_a:'/wɪl/',ipa_b:'/wiːl/',tip:'Qisqa "i" va uzun "ee"'},
     {a:'fill',b:'feel',ipa_a:'/fɪl/',ipa_b:'/fiːl/',tip:'"i" qisqa, "ee" uzun'},
     {a:'bottle',b:'battle',ipa_a:'/ˈbɒtl/',ipa_b:'/ˈbætl/',tip:'"ɒ" va "æ" — og\'iz kengligi farqi'}],
  6:[{a:'can',b:'can\'t',ipa_a:'/kæn/',ipa_b:'/kɑːnt/',tip:'"t" va unli cho\'ziqligi farq qiladi'},
     {a:'must',b:'mustn\'t',ipa_a:'/mʌst/',ipa_b:'/ˈmʌsnt/',tip:'"n\'t" aniq eshitilishi kerak'},
     {a:'could',b:'would',ipa_a:'/kʊd/',ipa_b:'/wʊd/',tip:'Faqat birinchi harf farq — "k" va "w"'}],
};
const PRON_DEFAULT=[
  {a:'ship',b:'sheep',ipa_a:'/ʃɪp/',ipa_b:'/ʃiːp/',tip:'Kalta "ɪ" va uzun "iː" farqiga e\'tibor bering'},
  {a:'think',b:'sink',ipa_a:'/θɪŋk/',ipa_b:'/sɪŋk/',tip:'"th" tovushi: tilingizni tishlaringiz orasiga qo\'ying'},
  {a:'very',b:'berry',ipa_a:'/ˈveri/',ipa_b:'/ˈberi/',tip:'"v": pastki labni tishga tegizing, "b": lablarni birlashtiring'},
];
function loadPronunciation(){
  const pairs=PRON_PAIRS[currentLesson?.id]||PRON_DEFAULT;
  const m=drillModal('pronModal','Talaffuz',{hear:drillHear,rec(b){start(Number(b.dataset.i),b)}});
  const word=(w,ipa)=>`<button type="button" class="pr-word" data-dr="hear" data-text="${esc(w)}" aria-label="${esc(w)}, tinglash"><b lang="en">${esc(w)}</b><span class="muted">${esc(ipa)}</span></button>`;
  m.body.innerHTML=`<p class="muted">Juftlikdagi so'zlarni tinglang, keyin bittasini ayting. Qaysi so'z eshitilganini ko'rasiz.</p>
    <ol class="rows">${pairs.map((p,i)=>`<li class="pr"><div class="pr-pair">${word(p.a,p.ipa_a)}${word(p.b,p.ipa_b)}</div><p class="muted">${esc(p.tip)}</p>
      <div class="acts">${hearBtn(`${p.a}. ${p.b}. ${p.a}. ${p.b}.`,'Ketma-ket tinglash')}<button type="button" class="btn-2 btn-s" data-dr="rec" data-i="${i}">${icon('mic')}Aytib ko'rish</button></div><div class="host" id="pronRec${i}"></div></li>`).join('')}</ol>`;
  function start(i,b){
    const p=pairs[i];
    m.body.querySelectorAll('.host').forEach(h=>{h.innerHTML=''});
    m.body.querySelectorAll('[data-dr=rec]').forEach(x=>{x.hidden=x===b});
    m.record(document.getElementById('pronRec'+i),{audio:false,silence:1500,idle:'Bosing va bitta so\'z ayting',onDone(res,w){
      const a=computePronScore(res.text,p.a),z=computePronScore(res.text,p.b),first=a.totalScore>=z.totalScore;
      const best=first?a:z,said=first?p.a:p.b,ok=best.totalScore>=90;
      if(currentLesson)xpEngine.awardOnce(currentLesson.id,'pron_'+i,'pronunciation',xpEngine.RULES.pronunciation.amount,'Talaffuz urinish '+(i+1));
      if(ok)xpAward('pronCorrect','To\'g\'ri talaffuz: '+said);
      w.out.innerHTML=`<div class="note ${ok?'is-tip':'is-warn'}">${icon(ok?'check':'info')}<div><p><strong>Eshitildi: <span lang="en">${esc(res.text)}</span></strong></p><p>${ok?'Shu so\'zni aytmoqchi bo\'lgan bo\'lsangiz, talaffuzingiz to\'g\'ri. Endi ikkinchisini ayting.':'Juftlikdagi so\'zlarga aniq mos kelmadi. '+esc(p.tip)}</p></div></div>`;
    }}).start();
  }
}

// ── INTONATION & STRESS TRAINING ──
const STRESS_PATTERNS = [
  { sentence: 'I am learning English.', pattern: '· · ● · ● ·', stressed: ['learn', 'Eng'], tip: 'Asosiy urg\'u "learn" va "Eng" bo\'g\'inlarida' },
  { sentence: 'What do you want to do?', pattern: '● · · ● · ●', stressed: ['What', 'want', 'do'], tip: '"What", "want", "do" urg\'uli' },
  { sentence: 'I don\'t understand the question.', pattern: '● ● · ● · ●', stressed: ['I', 'don\'t', 'stand', 'ques'], tip: '"don\'t" va "stand" alohida urg\'u oladi' },
  { sentence: 'Can you tell me the time?', pattern: '● · ● · · ●', stressed: ['Can', 'tell', 'time'], tip: '"Can", "tell", "time" urg\'uli' },
  { sentence: 'She has been working here for years.', pattern: '· ● · ● · ● · ●', stressed: ['has', 'work', 'here', 'years'], tip: 'Content words urg\'u oladi (has, work, here, years)' },
  { sentence: 'I would like to order a coffee.', pattern: '● · ● · · ● · ●', stressed: ['I', 'like', 'or', 'cof'], tip: '"I", "like", "order", "coffee" urg\'uli' },
  { sentence: 'Could you please speak more slowly?', pattern: '● · ● ● · · ●', stressed: ['Could', 'please', 'speak', 'slow'], tip: '"Could", "please", "speak", "slowly" urg\'uli' },
  { sentence: 'It is not as difficult as it seems.', pattern: '· · ● · ● · · ●', stressed: ['not', 'dif', 'seems'], tip: '"not", "difficult" (dif), "seems" urg\'uli' },
  { sentence: 'I really enjoyed the movie last night.', pattern: '● ● ● · ● ● ●', stressed: ['I', 'real', 'joyed', 'mov', 'last', 'night'], tip: 'Ko\'p urg\'uli — hamma muhim so\'zlar' },
  { sentence: 'The more you practice, the better you get.', pattern: '· ● · ● · ● · ● ·', stressed: ['more', 'prac', 'bet', 'get'], tip: 'Comparative urg\'u: more, practice, better, get' },
];
function stressMark(sentence, stressed) {
  return sentence.split(' ').map(w => {
    const clean = w.replace(/[^a-zA-Z']/g, '').toLowerCase();
    // qisqa bo'laklar faqat so'z boshidan solishtiriladi: "or" urg'usi "for" ga, "I" esa "is" ga tushib qolmasin
    const on = stressed.some(s => { s = s.toLowerCase(); return s.length < 3 ? clean === s || (s.length > 1 && clean.startsWith(s) && clean.length > 3) : clean.includes(s); });
    return on ? `<strong>${esc(w)}</strong>` : esc(w);
  }).join(' ');
}
let _stressIdx=0;
function loadIntonation(){
  const go=i=>{_stressIdx=i;m.quiet();draw()};
  const m=drillModal('intonationModal',"Urg'u va ohang",{hear:drillHear,move(b){go(_stressIdx+Number(b.dataset.v))}});
  function draw(){
    const s=STRESS_PATTERNS[_stressIdx],n=STRESS_PATTERNS.length;
    m.body.innerHTML=`<p class="muted num">${_stressIdx+1} / ${n}. Ajratilgan so'zlar kuchliroq aytiladi.</p>
      <p class="sp-q stress" lang="en">${stressMark(s.sentence,s.stressed)}</p>
      <p class="dots" role="img" aria-label="Urg'u chizmasi">${s.pattern.split(' ').map(p=>`<i${p==='●'?' class="is-on"':''}></i>`).join('')}</p>
      <p class="muted">${esc(s.tip)}</p>${hearBtn(s.sentence)}<div class="host"></div>
      <div class="sp-nav"><button type="button" class="btn-2 btn-s" data-dr="move" data-v="-1"${_stressIdx?'':' disabled'}>Oldingi</button><button type="button" class="btn-2 btn-s" data-dr="move" data-v="1"${_stressIdx<n-1?'':' disabled'}>Keyingi</button></div>`;
    m.record(m.body.querySelector('.host'),{silence:3000,idle:'Bosing va shu ohangda ayting',onDone(res,w){
      saveRecording(res,{topic:s.sentence});
      w.out.innerHTML=compareHtml(res,s.sentence);
    }});
  }
  draw();
}

// ── INTERACTIVE DIALOGUE SCENARIOS ──
const DIALOGUES=[
  {title:'Kafeda buyurtma',level:'A2',lines:[
    {role:'You',en:'Good morning! I\'d like a coffee, please.',uz:'Xayrli tong! Bir kofe olsam, iltimos.'},
    {role:'Barista',en:'Sure! What kind of coffee would you like?',uz:'Albatta! Qanday kofe istaysiz?'},
    {role:'You',en:'A cappuccino, please. And a croissant.',uz:'Kapuchino, iltimos. Va bir kruassan.'},
    {role:'Barista',en:'That\'ll be $6.50. Anything else?',uz:'6 dollar 50 sent bo\'ladi. Yana nima?'},
    {role:'You',en:'No, that\'s all. Here you go.',uz:'Yo\'q, hammasi shu. Mana.'},
    {role:'Barista',en:'Thank you! Have a great day!',uz:'Rahmat! Yaxshi kun bo\'lsin!'},
  ]},
  {title:'Mehmonxonada ro\'yxatdan o\'tish',level:'A2',lines:[
    {role:'You',en:'Hi, I have a reservation under the name John.',uz:'Salom, men John nomiga bron qilgan edim.'},
    {role:'Receptionist',en:'Let me check... Yes, a single room for three nights.',uz:'Tekshirib ko\'ray... Ha, 3 kechalik bir kishilik xona.'},
    {role:'You',en:'What time is check-out?',uz:'Xonani qachon bo\'shatish kerak?'},
    {role:'Receptionist',en:'Check-out is at 11 AM. Breakfast is from 7 to 10.',uz:'Soat 11:00 gacha. Nonushta 7 dan 10 gacha.'},
    {role:'You',en:'Perfect. Is there Wi-Fi in the room?',uz:'Zo\'r. Xonada Wi-Fi bormi?'},
    {role:'Receptionist',en:'Yes, free Wi-Fi. Your room is 305. Enjoy your stay!',uz:'Ha, bepul Wi-Fi. Xonangiz 305. Yaxshi dam oling!'},
  ]},
  {title:'Shifokor qabulida',level:'B1',lines:[
    {role:'Doctor',en:'Hello, what seems to be the problem?',uz:'Salom, qanday muammo bor?'},
    {role:'You',en:'I\'ve had a headache and a sore throat for two days.',uz:'Ikki kundan beri boshim va tomog\'im og\'riyapti.'},
    {role:'Doctor',en:'Do you have a fever? Let me check your temperature.',uz:'Isitmangiz bormi? Haroratni o\'lchab ko\'ray.'},
    {role:'You',en:'I think so. I feel very weak.',uz:'Shekilli. Juda zaif his qilyapman.'},
    {role:'Doctor',en:'You have a mild flu. I\'ll prescribe some medicine. Rest for 3 days.',uz:'Yengil gripp. Dori yozib beraman. 3 kun dam oling.'},
    {role:'You',en:'Thank you, doctor. How many times a day should I take it?',uz:'Rahmat, doktor. Kuniga necha marta ichishim kerak?'},
  ]},
  {title:'Ish intervyusi',level:'B1+',lines:[
    {role:'Interviewer',en:'Tell me about yourself and your experience.',uz:'O\'zingiz va tajribangiz haqida gapirib bering.'},
    {role:'You',en:'I graduated in marketing and have worked for 3 years in digital marketing.',uz:'Marketing yo\'nalishini tugatganman va 3 yil raqamli marketingda ishlaganman.'},
    {role:'Interviewer',en:'Why do you want to work for our company?',uz:'Nima uchun bizning kompaniyada ishlashni xohlaysiz?'},
    {role:'You',en:'I admire your innovative approach and I believe I can contribute to your team.',uz:'Sizning innovatsion yondashuvingizni qadrlayman va jamoangizga hissa qo\'sha olaman deb o\'ylayman.'},
    {role:'Interviewer',en:'What are your strengths?',uz:'Kuchli tomonlaringiz qanday?'},
    {role:'You',en:'I\'m a fast learner, very organized, and work well in a team.',uz:'Men tez o\'rganaman, juda tartibli va jamoada yaxshi ishlayman.'},
  ]},
  {title:'Aeroportda',level:'B2',lines:[
    {role:'You',en:'Excuse me, where is the check-in desk for flight BA249?',uz:'Kechirasiz, BA249 reysi uchun ro\'yxatdan o\'tish qayerda?'},
    {role:'Staff',en:'It\'s at counter 12, but you need to go through security first.',uz:'12-stolka, lekin avval xavfsizlikdan o\'tishingiz kerak.'},
    {role:'You',en:'My flight is delayed by two hours. Is there a lounge I can use?',uz:'Mening reysim 2 soatga kechikdi. Kutish zalidan foydalana olamanmi?'},
    {role:'Staff',en:'Yes, there\'s a VIP lounge near gate 15. Your ticket includes access.',uz:'Ha, 15-darvozada VIP kutish zali bor. Chiptangizga kiritilgan.'},
    {role:'You',en:'Great, thank you very much for your help!',uz:'Zo\'r, yordamingiz uchun katta rahmat!'},
  ]},
  {title:'Universitetda suhbat',level:'B2',lines:[
    {role:'Professor',en:'Why have you chosen this course?',uz:'Nima uchun bu kursni tanladingiz?'},
    {role:'You',en:'I\'m interested in artificial intelligence and its applications in healthcare.',uz:'Men sun\'iy intellekt va uning tibbiyotdagi qo\'llanilishiga qiziqaman.'},
    {role:'Professor',en:'That\'s a fascinating field. Have you worked on any related projects?',uz:'Bu qiziqarli soha. Shu bilan bog\'liq loyihalarda ishlaganmisiz?'},
    {role:'You',en:'Yes, I developed a small ML model for disease prediction as my final project.',uz:'Ha, yakuniy loyiha sifatida kasalliklarni bashorat qilish uchun ML model yaratganman.'},
    {role:'Professor',en:'Excellent! We would be happy to have you in our program.',uz:'Ajoyib! Sizni dasturimizda ko\'rishdan xursand bo\'lamiz.'},
  ]},
];
let _dialogueIdx=0;
function loadDialogue(){
  let said='';
  const m=drillModal('dialogueModal','Dialog',{hear:drillHear,
    copy(b){copyMsg(b,b.dataset.text)},
    all(b){const d=DIALOGUES[_dialogueIdx];speakText(d.lines.map(l=>l.en).join(' '),b);xpAward('dialogue',d.title+': dialog tinglandi')},
    rate(b){rate(b)}});
  m.body.innerHTML=`<div class="field"><label for="dlgPick">Vaziyat</label><select class="select" id="dlgPick">${DIALOGUES.map((d,i)=>`<option value="${i}"${i===_dialogueIdx?' selected':''}>${esc(d.title)} (${d.level})</option>`).join('')}</select></div><div id="dialogueContent"></div>`;
  m.body.querySelector('select').addEventListener('change',e=>{_dialogueIdx=Number(e.target.value);m.quiet();draw()});
  function draw(){
    const d=DIALOGUES[_dialogueIdx];said='';
    document.getElementById('dialogueContent').innerHTML=`<p class="muted">Avval dialogni tinglang, keyin <b>You</b> qatorlarini ovoz chiqarib ayting.</p>
      <button type="button" class="btn-2 btn-s" data-dr="all">${icon('sound')}<span>Hammasini tinglash</span></button>
      <ol class="rows dlg">${d.lines.map(l=>`<li${l.role==='You'?' class="is-you"':''}><p class="who" lang="en">${esc(l.role)}</p><p lang="en">${esc(l.en)}</p><p class="muted">${esc(l.uz)}</p>
        <div class="dlg-acts"><button type="button" class="btn-text" data-dr="hear" data-text="${esc(l.en)}">${icon('sound')}<span>Tinglash</span></button><button type="button" class="btn-text" data-dr="copy" data-text="${esc(l.en)}">Nusxa olish</button></div></li>`).join('')}</ol>
      <div class="host"></div><div id="dlgEval" aria-live="polite"></div>`;
    m.record(m.body.querySelector('.host'),{idle:"Bosing va o'z rolingizni ayting",onDone(res,w){
      saveRecording(res,{topic:'Dialog: '+d.title});
      said=res.text;
      document.getElementById('dlgEval').innerHTML='';
      const you=d.lines.filter(l=>l.role==='You').map(l=>l.en).join(' ');
      w.out.innerHTML=compareHtml(res,you)+(said?'<div class="acts"><button type="button" class="btn-2 btn-s" data-dr="rate" data-requires-ai>AI bahosi</button></div>':'');
    }});
  }
  async function rate(b){
    const d=DIALOGUES[_dialogueIdx],text=said,box=document.getElementById('dlgEval');
    if(!text)return;
    b.disabled=true;box.innerHTML='<div class="skeleton" style="height:72px"></div><p class="vh">AI baholamoqda</p>';
    const reply=await evalDialogueTranscript(text,d);
    if(!box.isConnected||said!==text)return;
    b.disabled=false;
    box.innerHTML=reply?`<h3 class="sp-h">AI bahosi</h3><div class="ai-msg-content">${renderMarkdown(reply)}</div>`
      :`<div class="note is-bad" role="alert">${icon('warn')}<div><p>AI bahosi olinmadi. Birozdan keyin qayta bosing.</p></div></div>`;
  }
  draw();
}
async function evalDialogueTranscript(transcript, d) {
  const youLines = d.lines.filter(l => l.role === 'You').map(l => l.en).join(' | ');
  const prompt = `The student practiced a dialogue titled "${d.title}". The target "You" lines were: "${youLines}". The student said: "${transcript}". Evaluate accuracy, completeness and fluency. Start with "**Score:** X/10", then 2-3 sentences of feedback in simple English.`;
  try {
    const data = await af('/ai/chat', { method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], system: 'You are an English speaking evaluator. Be encouraging but honest. Respond in English at A2-B2 level.' }) }, { silent: true });
    return data?.content?.[0]?.text || null;
  } catch (e) { console.warn('Dialog bahosi olinmadi:', e); return null; }
}

// ── LISTENING COMPREHENSION ──
const LISTENINGS=[
  {title:'Morning Routine',level:'A2',text:'Every morning, Sarah wakes up at 6 AM. She brushes her teeth, takes a shower, and eats breakfast. She usually has toast with eggs and a glass of orange juice. Then she walks to work because her office is near her house. She starts work at 8 AM and checks her emails first. Sarah loves her morning routine because it is simple and calm.',questions:[
    {q:'What time does Sarah wake up?',opts:['5 AM','6 AM','7 AM','8 AM'],a:1},
    {q:'How does Sarah go to work?',opts:['By car','By bus','She walks','By train'],a:2},
    {q:'What does Sarah have for breakfast?',opts:['Toast with eggs','Cereal','Fruit','Pancakes'],a:0},
    {q:'What does Sarah do first at work?',opts:['Go to a meeting','Call clients','Check her emails','Make coffee'],a:2},
  ]},
  {title:'Weekend Plans',level:'A2',text:'Tom and his friends are planning their weekend. On Saturday, they want to go hiking in the mountains. The weather will be sunny but a bit cold. They will take sandwiches, water, and warm clothes. On Sunday, Tom will visit his grandmother. She lives in a small village near the lake. They will have lunch together and go fishing in the afternoon. Tom is very excited about the weekend because he loves nature.',questions:[
    {q:'What do Tom and his friends want to do on Saturday?',opts:['Go swimming','Go hiking','Stay home','Go shopping'],a:1},
    {q:'What will the weather be like?',opts:['Rainy','Snowy','Sunny but cold','Very hot'],a:2},
    {q:'Where does Tom\'s grandmother live?',opts:['In a big city','Near a lake','In another country','In the mountains'],a:1},
    {q:'What will Tom and his grandmother do after lunch?',opts:['Watch TV','Go fishing','Take a walk','Read books'],a:1},
  ]},
  {title:'A Day at the Office',level:'B1',text:'Mark works as a software developer in a large company. He has been working there for almost five years. Every morning, he attends a stand-up meeting with his team where they discuss what they did yesterday and what they will do today. After the meeting, he usually spends two hours writing code. He takes a short break at 11 AM to have coffee with his colleagues. In the afternoon, he often has meetings with clients or works on bug fixes. Mark enjoys his job because he can solve interesting problems and work with smart people.',questions:[
    {q:'How long has Mark worked at his company?',opts:['Two years','Three years','Almost five years','Seven years'],a:2},
    {q:'What happens during the stand-up meeting?',opts:['They play games','They discuss past and future work','They eat breakfast','They write code'],a:1},
    {q:'What does Mark do at 11 AM?',opts:['Go home','Have a coffee break','Check emails','Go to lunch'],a:1},
    {q:'Why does Mark enjoy his job?',opts:['He earns a lot','He solves problems with smart people','He works alone','He travels a lot'],a:1},
  ]},
  {title:'Travel Experience',level:'B1+',text:'Last summer, Emma traveled to Japan for the first time. She had always wanted to visit Tokyo and see the famous cherry blossoms. She stayed there for ten days and visited many places: the historic temples in Kyoto, the busy streets of Shibuya, and the peaceful gardens of Osaka. The food was amazing — she tried sushi, ramen, and traditional green tea. Although she didn\'t speak Japanese, she used a translation app to communicate with locals. Emma says it was the best trip of her life and she plans to go back next year.',questions:[
    {q:'When did Emma travel to Japan?',opts:['This spring','Last summer','Last winter','This fall'],a:1},
    {q:'How long did Emma stay in Japan?',opts:['One week','Ten days','Two weeks','A month'],a:1},
    {q:'How did Emma communicate with locals?',opts:['She spoke Japanese','She used a translation app','Her friend translated','She wrote notes'],a:1},
    {q:'What does Emma think about her trip?',opts:['It was okay','It was boring','It was the best trip','She didn\'t like it'],a:2},
  ]},
  {title:'Technology and Health',level:'B2',text:'Dr. Patel has been studying the effects of technology on sleep for over a decade. According to her research, people who use their phones for more than two hours before bedtime experience significantly worse sleep quality. This happens because the blue light from screens suppresses melatonin production, the hormone that regulates our sleep cycle. She recommends putting away all electronic devices at least one hour before going to bed. Instead, people should read a book, listen to calm music, or practice meditation. Her studies show that following these simple steps can improve sleep quality by up to forty percent.',questions:[
    {q:'What has Dr. Patel been studying?',opts:['Technology and productivity','Effects of technology on sleep','Social media trends','Phone addiction'],a:1},
    {q:'What does blue light do to the body?',opts:['Increases energy','Suppresses melatonin production','Improves vision','Helps concentration'],a:1},
    {q:'How long before bed should devices be put away?',opts:['30 minutes','1 hour','2 hours','3 hours'],a:1},
    {q:'How much can sleep quality improve?',opts:['Up to 20%','Up to 30%','Up to 40%','Up to 50%'],a:2},
  ]},
];
let _listenIdx=0;
function loadListening(){
  let picks=[],done=false;
  const m=drillModal('listeningModal','Tinglab tushunish',{hear:drillHear,
    pick(b){if(done)return;const qi=Number(b.dataset.q);picks[qi]=Number(b.dataset.i);
      m.body.querySelectorAll(`[data-q="${qi}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b));foot()},
    check,again(){draw();m.body.scrollTop=0}});
  m.body.innerHTML=`<div class="field"><label for="lisPick">Matn</label><select class="select" id="lisPick">${LISTENINGS.map((l,i)=>`<option value="${i}"${i===_listenIdx?' selected':''}>${esc(l.title)} (${l.level})</option>`).join('')}</select></div><div id="listeningContent"></div>`;
  m.body.querySelector('select').addEventListener('change',e=>{_listenIdx=Number(e.target.value);m.quiet();draw()});
  const cur=()=>LISTENINGS[_listenIdx];
  const answered=()=>cur().questions.filter((q,i)=>picks[i]!==undefined).length;
  function question(q,qi){
    return`<fieldset class="lq"><legend lang="en">${qi+1}. ${esc(q.q)}</legend>${q.opts.map((o,oi)=>{
      const mark=done?(oi===q.a?'is-ok':oi===picks[qi]?'is-bad':''):'';
      return`<button type="button" class="option ${mark}" data-dr="pick" data-q="${qi}" data-i="${oi}" aria-pressed="${picks[qi]===oi}"${done?' disabled':''}><span lang="en">${esc(optionLabel(o))}</span>${mark?icon(mark==='is-ok'?'check':'x')+`<span class="vh">${mark==='is-ok'?"to'g'ri javob":'siz tanlagan, xato'}</span>`:''}</button>`}).join('')}</fieldset>`;
  }
  function foot(){
    const n=cur().questions.length,k=answered(),box=document.getElementById('lisFoot');
    if(!done){box.innerHTML=`<button type="button" class="btn btn-block" data-dr="check"${k<n?' disabled':''}>${k<n?`Javob berildi: ${k} / ${n}`:'Tekshirish'}</button>`;return}
    const ok=cur().questions.filter((q,i)=>picks[i]===q.a).length;
    box.innerHTML=`<div class="note ${ok/n>=.6?'is-tip':'is-warn'}" id="lisResult" tabindex="-1">${icon(ok/n>=.6?'check':'info')}<div><p><strong>${n} tadan ${ok} tasi to'g'ri</strong></p><p>${ok===n?'Matnni to\'liq tushundingiz.':'Matnni ochib, xato javoblaringizni solishtiring.'}</p></div></div><button type="button" class="btn-2 btn-block" data-dr="again">Qayta ishlash</button>`;
  }
  function draw(){
    const l=cur();picks=[];done=false;
    document.getElementById('listeningContent').innerHTML=`<p class="muted">Avval tinglang, keyin savollarga javob bering. Xohlagancha qayta tinglashingiz mumkin.</p>${hearBtn(l.text)}
      <details class="fold" id="listenText"><summary>Matnni ko'rish</summary><p lang="en">${esc(l.text)}</p></details><div id="lisQ">${l.questions.map(question).join('')}</div><div class="lis-foot" id="lisFoot"></div>`;
    foot();
  }
  function check(){
    const l=cur(),n=l.questions.length;
    if(done||answered()<n)return;
    done=true;
    const pct=Math.round(l.questions.filter((q,i)=>picks[i]===q.a).length/n*100);
    document.getElementById('lisQ').innerHTML=l.questions.map(question).join('');
    foot();document.getElementById('lisResult').focus();
    xpAward('listening',l.title+': listening testi',pct);
    if(pct>=80)xpAward('listeningHigh',l.title+': yuqori natija '+pct+'%');
  }
  draw();
}
