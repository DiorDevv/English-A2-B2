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
function loadPronunciation(){
  const l=currentLesson;
  const pairs=PRON_PAIRS[l?.id]||[
    {a:'ship',b:'sheep',ipa_a:'/ʃɪp/',ipa_b:'/ʃiːp/',tip:'Kalta "ɪ" va uzun "iː" farqiga e\'tibor bering'},
    {a:'think',b:'sink',ipa_a:'/θɪŋk/',ipa_b:'/sɪŋk/',tip:'"th" tovushi — tilingizni tishlaringiz orasiga qo\'ying'},
    {a:'very',b:'berry',ipa_a:'/ˈveri/',ipa_b:'/ˈberi/',tip:'"v" — labni pastki tishga tegizing, "b" — lablarni birlashtiring'},
  ];
  const html=`
    <div style="background:var(--bg2);border-radius:var(--radius-lg);padding:1.2rem;margin-bottom:1rem" class="pron-section">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h2>Talaffuz mashqi</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('pronModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.8rem">Minimal juftliklar — bir-biriga o\'xshash so\'zlarni farqlang. Yozib oling va qaysi so\'zni aytganingizni tekshiring.</div>
      ${pairs.map((p,i)=>`
        <div style="background:var(--bg3);border-radius:10px;padding:.8rem;margin-bottom:8px">
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:6px">
            <span style="font-size:var(--fs-s);font-weight:600;color:var(--text)">${i+1}.</span>
            <div style="flex:1;display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="word-btn" onclick="speakText('${jsStr(p.a)}',null)">${p.a} <span style="font-size:var(--fs-xs);color:var(--text3);font-weight:400;cursor:pointer">${p.ipa_a} 🔊</span></button>
              <span style="color:var(--text3)">↔</span>
              <button type="button" class="word-btn" onclick="speakText('${jsStr(p.b)}',null)">${p.b} <span style="font-size:var(--fs-xs);color:var(--text3);font-weight:400;cursor:pointer">${p.ipa_b} 🔊</span></button>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="toolbar-btn" style="font-size:var(--fs-xs)" onclick="speakText('${jsStr(p.a)}... ${jsStr(p.b)}... ${jsStr(p.a)}... ${jsStr(p.b)}',null)">🔊 Tinglash</button>
            <button class="toolbar-btn" style="font-size:var(--fs-xs);background:color-mix(in srgb,var(--c-ok) 12%,transparent);color:var(--green)" onclick="pronStartRecord(${i})" id="pronRecBtn${i}">🎤 Yozish</button>
            <span id="pronResult${i}" style="font-size:var(--fs-xs);color:var(--text3);align-self:center"></span>
          </div>
          <div style="font-size:var(--fs-xs);color:var(--text3);margin-top:4px;font-style:italic">${p.tip}</div>
        </div>`).join('')}
    </div>`;
  let modal=document.getElementById('pronModal');
  if(!modal){modal=document.createElement('div');modal.id='pronModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:500px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
}
function pronStartRecord(i){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){window.toast('SpeechRecognition qo\'llanmaydi','error');return}
  const btn=document.getElementById('pronRecBtn'+i);
  if(btn?.classList.contains('recording')){if(window._pronRec){window._pronRec.stop();window._pronRec=null}btn.classList.remove('recording');btn.textContent='🎤 Yozish';return}
  const rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.continuous=false;
  window._pronRec=rec;
  btn.textContent='⏹ To\'xtatish';btn.classList.add('recording');
  rec.pronAttempted = false;
  rec.onresult=e=>{
    const t=e.results[0][0].transcript.toLowerCase().trim();
    if (!rec.pronAttempted && t) {
      rec.pronAttempted = true;
      const pronActivityId = 'pron_' + i;
      if (currentLesson) xpEngine.awardOnce(currentLesson.id, pronActivityId, 'pronunciation', xpEngine.RULES.pronunciation.amount, 'Talaffuz urinish ' + (i + 1));
    }
    const pair=PRON_PAIRS?.[currentLesson?.id]?.[i]||{a:'ship',b:'sheep'};
    const res=document.getElementById('pronResult'+i);
    const st=window.esc(t);
    const scoreA = computePronScore(t, pair.a), scoreB = computePronScore(t, pair.b);
    const best = scoreA.totalScore >= scoreB.totalScore ? { ...scoreA, word: pair.a, ipa: pair.ipa_a } : { ...scoreB, word: pair.b, ipa: pair.ipa_b };
    const pct = best.totalScore;
    if (pct >= 90) {
      res.innerHTML = `✅ "${st}" — ${pct}% to\'g\'ri! (maqsad: ${best.word}) <span style="color:var(--text3);font-size:var(--fs-xs)">IPA: ${best.ipa}</span>`;
      res.style.color = 'var(--green)';
      xpAward('pronCorrect', 'To\'g\'ri talaffuz: ' + best.word);
    } else if (pct >= 60) {
      res.innerHTML = `⚠️ "${st}" — ${pct}%.<span style="color:var(--text3);font-size:var(--fs-xs);display:block;margin-top:2px">🔍 ${best.details} | Maqsad: ${best.word} ${best.ipa}</span>`;
      res.style.color = 'var(--amber)';
    } else {
      res.innerHTML = `❌ "${st||'...'}" — ${pct}%.<span style="color:var(--text3);font-size:var(--fs-xs);display:block;margin-top:2px">🎯 Maqsad: ${best.word} ${best.ipa} | ${pair.tip}</span>`;
      res.style.color = 'var(--red)';
    }
    btn.classList.remove('recording');btn.textContent='🎤 Yozish';
  };
  rec.onerror=()=>{btn.classList.remove('recording');btn.textContent='🎤 Yozish';document.getElementById('pronResult'+i).textContent='⚠️ Xato, qayta urining'};
  rec.start();
}

// ── INTONATION & STRESS TRAINING ──
const STRESS_PATTERNS = [
  { sentence: 'I am learning English.', pattern: '· ● · ● ●', stressed: ['am', 'learn', 'Eng'], tip: 'Asosiy urg\'u "learn" va "Eng" bo\'g\'inlarida' },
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
  const words = sentence.split(' ');
  return words.map(w => {
    const clean = w.replace(/[^a-zA-Z]/g,'').toLowerCase();
    const isStress = stressed.some(s => clean.startsWith(s.toLowerCase()) || clean.includes(s.toLowerCase()));
    return isStress ? `<strong style="color:var(--gold);font-size:1.1em">${w}</strong>` : `<span style="color:var(--text3)">${w}</span>`;
  }).join(' ');
}
function loadIntonation() {
  const html = `
    <div style="background:var(--bg2);border-radius:var(--radius-lg);padding:1.2rem" class="intonation-section">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h2>Intonatsiya va Stress mashqi</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('intonationModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.8rem">Har bir gapda qaysi so'zlar urg'u olishini o'rganing. ● = urg'u, · = urg'usiz.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:1rem">
        ${STRESS_PATTERNS.map((s,i)=>`<button class="toolbar-btn ${window._stressIdx===i?'active':''}" onclick="window._stressIdx=${i};_showStressCard()" style="font-size:var(--fs-xs)">${i+1}</button>`).join('')}
      </div>
      <div id="stressContent"></div>
    </div>`;
  let modal = document.getElementById('intonationModal');
  if (!modal) { modal = document.createElement('div'); modal.id = 'intonationModal'; modal.style.cssText = 'position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem'; document.body.appendChild(modal); }
  modal.innerHTML = `<div style="max-width:520px;width:100%">${html}</div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
  if (window._stressIdx === undefined) window._stressIdx = 0;
  _showStressCard();
}
function _showStressCard() {
  const s = STRESS_PATTERNS[window._stressIdx]; if (!s) return;
  const c = document.getElementById('stressContent'); if (!c) return;
  const dotPattern = s.pattern.split(' ').map(p => p === '●' ? '<span style="color:var(--gold);font-size:var(--fs-xl);line-height:1">●</span>' : '<span style="color:var(--text3);font-size:var(--fs-m);line-height:1">·</span>').join(' ');
  c.innerHTML = `
    <div style="background:var(--bg3);border-radius:10px;padding:1.2rem;text-align:center">
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.6rem">Stress pattern (● urg'u · urg'usiz)</div>
      <div style="display:flex;gap:4px;justify-content:center;margin-bottom:.8rem;">${dotPattern}</div>
      <div style="font-size:20px;line-height:1.6;margin-bottom:.8rem;font-weight:500;color:var(--text)">${stressMark(s.sentence, s.stressed)}</div>
      <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">
        <button class="check-btn" style="font-size:var(--fs-s);padding:6px 20px" onclick="speakText('${jsStr(s.sentence)}',null)">🔊 Tinglash</button>
        <button class="check-btn" style="font-size:var(--fs-s);padding:6px 20px;" onclick="toggleSpeaking();document.getElementById('intonationModal')?.remove();setTimeout(()=>{const s=document.getElementById('speakStatus');if(s)s.textContent='🎵 Stressga e\'tibor bering: ${jsStr(s.sentence)}'},200)">🎤 Takrorlash</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);background:var(--c-surface-2);border-radius:8px;padding:.6rem;margin-top:.8rem">${s.tip}</div>
    </div>
    <div style="display:flex;gap:6px;margin-top:.5rem">
      <button class="toolbar-btn" style="flex:1" onclick="window._stressIdx=Math.max(0,window._stressIdx-1);_showStressCard()" ${window._stressIdx===0?'disabled':''}>◀ Oldingi</button>
      <button class="toolbar-btn" style="flex:1" onclick="window._stressIdx=Math.min(STRESS_PATTERNS.length-1,window._stressIdx+1);_showStressCard()" ${window._stressIdx>=STRESS_PATTERNS.length-1?'disabled':''}>Keyingi ▶</button>
    </div>`;
}

// ── INTERACTIVE DIALOGUE SCENARIOS ──
const DIALOGUES=[
  {title:'☕ Kafeda buyurtma',level:'A2',lines:[
    {role:'You',en:'Good morning! I\'d like a coffee, please.',uz:'Xayrli tong! Bir kofe olsam, iltimos.'},
    {role:'Barista',en:'Sure! What kind of coffee would you like?',uz:'Albatta! Qanday kofe istaysiz?'},
    {role:'You',en:'A cappuccino, please. And a croissant.',uz:'Kapuchino, iltimos. Va bir kruassan.'},
    {role:'Barista',en:'That\'ll be $6.50. Anything else?',uz:'6 dollar 50 sent bo\'ladi. Yana nima?'},
    {role:'You',en:'No, that\'s all. Here you go.',uz:'Yo\'q, hammasi shu. Mana.'},
    {role:'Barista',en:'Thank you! Have a great day!',uz:'Rahmat! Yaxshi kun bo\'lsin!'},
  ]},
  {title:'🏨 Mehmonxonada ro\'yxatdan o\'tish',level:'A2',lines:[
    {role:'You',en:'Hi, I have a reservation under the name John.',uz:'Salom, men John nomiga bron qilgan edim.'},
    {role:'Receptionist',en:'Let me check... Yes, a single room for three nights.',uz:'Tekshirib ko\'ray... Ha, 3 kechalik bir kishilik xona.'},
    {role:'You',en:'What time is check-out?',uz:'Xonani qachon bo\'shatish kerak?'},
    {role:'Receptionist',en:'Check-out is at 11 AM. Breakfast is from 7 to 10.',uz:'Soat 11:00 gacha. Nonushta 7 dan 10 gacha.'},
    {role:'You',en:'Perfect. Is there Wi-Fi in the room?',uz:'Zo\'r. Xonada Wi-Fi bormi?'},
    {role:'Receptionist',en:'Yes, free Wi-Fi. Your room is 305. Enjoy your stay!',uz:'Ha, bepul Wi-Fi. Xonangiz 305. Yaxshi dam oling!'},
  ]},
  {title:'🏥 Shifokor qabulida',level:'B1',lines:[
    {role:'Doctor',en:'Hello, what seems to be the problem?',uz:'Salom, qanday muammo bor?'},
    {role:'You',en:'I\'ve had a headache and a sore throat for two days.',uz:'Ikki kundan beri boshim va tomog\'im og\'riyapti.'},
    {role:'Doctor',en:'Do you have a fever? Let me check your temperature.',uz:'Isitmangiz bormi? Haroratni o\'lchab ko\'ray.'},
    {role:'You',en:'I think so. I feel very weak.',uz:'Shekilli. Juda zaif his qilyapman.'},
    {role:'Doctor',en:'You have a mild flu. I\'ll prescribe some medicine. Rest for 3 days.',uz:'Yengil gripp. Dori yozib beraman. 3 kun dam oling.'},
    {role:'You',en:'Thank you, doctor. How many times a day should I take it?',uz:'Rahmat, doktor. Kuniga necha marta ichishim kerak?'},
  ]},
  {title:'💼 Ish intervyusi',level:'B1+',lines:[
    {role:'Interviewer',en:'Tell me about yourself and your experience.',uz:'O\'zingiz va tajribangiz haqida gapirib bering.'},
    {role:'You',en:'I graduated in marketing and have worked for 3 years in digital marketing.',uz:'Marketing yo\'nalishini tugatganman va 3 yil raqamli marketingda ishlaganman.'},
    {role:'Interviewer',en:'Why do you want to work for our company?',uz:'Nima uchun bizning kompaniyada ishlashni xohlaysiz?'},
    {role:'You',en:'I admire your innovative approach and I believe I can contribute to your team.',uz:'Sizning innovatsion yondashuvingizni qadrlayman va jamoangizga hissa qo\'sha olaman deb o\'ylayman.'},
    {role:'Interviewer',en:'What are your strengths?',uz:'Kuchli tomonlaringiz qanday?'},
    {role:'You',en:'I\'m a fast learner, very organized, and work well in a team.',uz:'Men tez o\'rganaman, juda tartibli va jamoada yaxshi ishlayman.'},
  ]},
  {title:'✈️ Aeroportda',level:'B2',lines:[
    {role:'You',en:'Excuse me, where is the check-in desk for flight BA249?',uz:'Kechirasiz, BA249 reysi uchun ro\'yxatdan o\'tish qayerda?'},
    {role:'Staff',en:'It\'s at counter 12, but you need to go through security first.',uz:'12-stolka, lekin avval xavfsizlikdan o\'tishingiz kerak.'},
    {role:'You',en:'My flight is delayed by two hours. Is there a lounge I can use?',uz:'Mening reysim 2 soatga kechikdi. Kutish zalidan foydalana olamanmi?'},
    {role:'Staff',en:'Yes, there\'s a VIP lounge near gate 15. Your ticket includes access.',uz:'Ha, 15-darvozada VIP kutish zali bor. Chiptangizga kiritilgan.'},
    {role:'You',en:'Great, thank you very much for your help!',uz:'Zo\'r, yordamingiz uchun katta rahmat!'},
  ]},
  {title:'🎓 Universitetda suhbat',level:'B2',lines:[
    {role:'Professor',en:'Why have you chosen this course?',uz:'Nima uchun bu kursni tanladingiz?'},
    {role:'You',en:'I\'m interested in artificial intelligence and its applications in healthcare.',uz:'Men sun\'iy intellekt va uning tibbiyotdagi qo\'llanilishiga qiziqaman.'},
    {role:'Professor',en:'That\'s a fascinating field. Have you worked on any related projects?',uz:'Bu qiziqarli soha. Shu bilan bog\'liq loyihalarda ishlaganmisiz?'},
    {role:'You',en:'Yes, I developed a small ML model for disease prediction as my final project.',uz:'Ha, yakuniy loyiha sifatida kasalliklarni bashorat qilish uchun ML model yaratganman.'},
    {role:'Professor',en:'Excellent! We would be happy to have you in our program.',uz:'Ajoyib! Sizni dasturimizda ko\'rishdan xursand bo\'lamiz.'},
  ]},
];
function loadDialogue(){
  const html=`
    <div style="background:var(--bg2);border-radius:var(--radius-lg);padding:1rem;max-height:85vh;overflow-y:auto" id="dialogueContainer">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;flex-wrap:wrap;gap:8px">
        <h2>Interactive Dialogue</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('dialogueModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.8rem">Ssenariyni tanlang, o\'z rolingizni gapiring va model javob bilan solishtiring.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:1rem">
        ${DIALOGUES.map((d,i)=>`<button class="toolbar-btn ${window._dialogueIdx===i?'active':''}" onclick="window._dialogueIdx=${i};_showDialogue()" style="font-size:var(--fs-xs)">${d.title}</button>`).join('')}
      </div>
      <div id="dialogueContent"></div>
    </div>`;
  let modal=document.getElementById('dialogueModal');
  if(!modal){modal=document.createElement('div');modal.id='dialogueModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:560px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  if(window._dialogueIdx===undefined)window._dialogueIdx=0;
  _showDialogue();
}
function _showDialogue(){
  const d=DIALOGUES[window._dialogueIdx];if(!d)return;
  const content=document.getElementById('dialogueContent');if(!content)return;
  content.innerHTML=`
    <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin-bottom:.6rem">
      <span style="font-size:var(--fs-s);color:var(--text2)">${d.title} · ${d.level}</span>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button class="toolbar-btn" style="font-size:var(--fs-xs)" onclick="speakDialogue()">🔊 Tinglash</button>
        <button class="toolbar-btn" style="font-size:var(--fs-xs)" onclick="recordDialogue()">🎤 Gapirish</button>
        <button class="toolbar-btn" data-requires-ai style="font-size:var(--fs-xs);color:var(--teal)" onclick="window.__dialogueEval()">🤖 Baholash</button>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:.5rem">
      ${d.lines.map((l,i)=>`
        <div style="display:flex;flex-direction:column;padding:6px 10px;border-radius:8px;background:${l.role==='You'?'color-mix(in srgb,var(--c-ok) 12%,transparent)':'var(--bg3)'};border:1px solid ${l.role==='You'?'color-mix(in srgb,var(--c-ok) 12%,transparent)':'var(--border2)'};animation:_da ${i*0.1}s both">
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:2px">
            <span style="font-size:var(--fs-xs);font-weight:600;color:${l.role==='You'?'var(--teal)':'var(--gold)'};">${l.role}</span>
            <button class="toolbar-btn" style="font-size:var(--fs-xs);padding:2px 6px" onclick="speakText('${jsStr(l.en)}',null)">🔊</button>
            <button class="toolbar-btn" style="font-size:var(--fs-xs);padding:2px 6px;color:var(--teal)" onclick="copyMsg(this,'${jsStr(l.en)}')">📋</button>
          </div>
          <div style="font-size:var(--fs-s);color:var(--text);line-height:1.4">${l.en}</div>
          <div style="font-size:var(--fs-xs);color:var(--text3)">${l.uz}</div>
        </div>`).join('')}
    </div>
    <div style="font-size:var(--fs-xs);color:var(--text3);padding:.5rem;background:var(--bg3);border-radius:8px;line-height:1.5;border-left:2px solid var(--gold)">
      💡 ${d.title} — o\'z rolingizni yod oling va ovoz chiqarib gapiring. Keyin model bilan solishtiring.
    </div>`;
}
function speakDialogue(){
  const d=DIALOGUES[window._dialogueIdx];if(!d)return;
  const full=d.lines.map(l=>l.en).join('. ');
  speakText(full,null);
  xpAward('dialogue', d.title + ' — dialogue tinglandi');
}
async function evalDialogueTranscript(transcript, dialogueTitle) {
  const d = DIALOGUES[window._dialogueIdx];
  if (!d) return null;
  const youLines = d.lines.filter(l => l.role === 'You').map(l => l.en).join(' | ');
  const prompt = `You are an English speaking evaluator. The student practiced a dialogue titled "${dialogueTitle}". The target "You" lines were: "${youLines}". The student said: "${transcript}". Evaluate on: 1) Accuracy (did they say the right things?), 2) Completeness (how many lines covered?), 3) Fluency. Give a score 1-10 and 2-3 sentence feedback in simple English. Format: SCORE: X/10 FEEDBACK: ...`;
  try {
    const res = await fetch(API + '/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + (typeof gt === 'function' ? gt() : '') },
      body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], system: 'You are an English speaking evaluator. Be encouraging but honest. Respond in English at A2-B2 level.' })
    });
    const data = await res.json();
    return data.content?.[0]?.text || data.content || null;
  } catch { return null; }
}
function recordDialogue(){
  const btn=document.getElementById('speakBtn');
  if(btn&&!btn.textContent.includes('To\'xtatish')){btn.click()}
  else if(!btn) toggleSpeaking();
}
window.__dialogueEval = async function() {
  const d = DIALOGUES[window._dialogueIdx];
  if (!d) return;
  const history = typeof getSpeakHistory === 'function' ? getSpeakHistory() : [];
  const recent = history.filter(h => h.lessonTitle?.includes('dialogue') || h.topic?.includes(d.title)).slice(-1)[0];
  const transcript = recent?.transcript || '';
  if (!transcript) { window.toast('Avval dialogda gapiring', 'warning'); return; }
  const el = document.getElementById('dialogueContent');
  if (el) el.innerHTML += '<div style="text-align:center;padding:.5rem;color:var(--text3);font-size:var(--fs-s)">🤖 AI baholayapti...</div>';
  const evalResult = await evalDialogueTranscript(transcript, d.title);
  if (evalResult && el) {
    const evalDiv = document.createElement('div');
    evalDiv.style.cssText = 'margin-top:.8rem;padding:.8rem;background:color-mix(in srgb,var(--c-ok) 12%,transparent);border:1px solid color-mix(in srgb,var(--c-ok) 12%,transparent);border-radius:10px;font-size:var(--fs-s);color:var(--text2);line-height:1.5';
    evalDiv.innerHTML = '🤖 <strong>AI Baholash</strong><br>' + evalResult.replace(/\n/g, '<br>');
    el.appendChild(evalDiv);
  }
};
if(!document.getElementById('_daStyle')){const s=document.createElement('style');s.id='_daStyle';s.textContent='@keyframes _da{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:translateX(0)}}';document.head.appendChild(s)}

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
function loadListening(){
  const html=`
    <div style="background:var(--bg2);border-radius:var(--radius-lg);padding:1rem;max-height:85vh;overflow-y:auto" id="listeningContainer">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;flex-wrap:wrap;gap:8px">
        <h2>Listening Comprehension</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="document.getElementById('listeningModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="font-size:var(--fs-xs);color:var(--text3);margin-bottom:.8rem">Matnni tinglang va test savollariga javob bering.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:1rem">
        ${LISTENINGS.map((l,i)=>`<button class="toolbar-btn ${window._listenIdx===i?'active':''}" onclick="window._listenIdx=${i};window._listenAnswered=false;window._listenCorrect=0;window._listenDone=[];_showListening()" style="font-size:var(--fs-xs)">${l.title} · ${l.level}</button>`).join('')}
      </div>
      <div id="listeningContent"><div style="text-align:center;padding:2rem;color:var(--text3);font-size:var(--fs-s)">👆 Matnni tanlang</div></div>
    </div>`;
  let modal=document.getElementById('listeningModal');
  if(!modal){modal=document.createElement('div');modal.id='listeningModal';modal.style.cssText='position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem';document.body.appendChild(modal)}
  modal.innerHTML=`<div style="max-width:580px;width:100%">${html}</div>`;
  modal.onclick=e=>{if(e.target===modal)modal.remove()};
  if(window._listenIdx===undefined)window._listenIdx=0;
  window._listenAnswered=false;window._listenCorrect=0;window._listenDone=[];
  _showListening();
}
function _showListening(){
  const l=LISTENINGS[window._listenIdx];if(!l)return;
  const content=document.getElementById('listeningContent');if(!content)return;
  const listening=document.getElementById('listeningContainer');
  content.innerHTML=`
    <div style="background:var(--bg3);border-radius:10px;padding:1rem;margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:var(--fs-s);font-weight:600;color:var(--text)">👂 ${l.title} <span style="font-size:var(--fs-xs);color:var(--text3);font-weight:400">· ${l.level}</span></span>
        <div style="display:flex;gap:4px">
          <button class="check-btn" style="font-size:var(--fs-xs);padding:6px 14px" onclick="speakText('${jsStr(l.text)}',null)">🔊 Tinglash</button>
          <button class="check-btn" style="font-size:var(--fs-xs);padding:6px 14px;background:transparent;border:1px solid var(--c-line-strong);color:var(--text3)" onclick="document.getElementById('listenText').classList.toggle('show')">📖 Matn</button>
        </div>
      </div>
      <div id="listenText" style="font-size:var(--fs-s);color:var(--text2);line-height:1.6;display:none;background:var(--bg2);padding:.8rem;border-radius:8px;margin-bottom:.8rem">${l.text}</div>
      <div style="font-size:var(--fs-xs);color:var(--teal);text-align:center">🔊 Tinglang va savollarga javob bering</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${l.questions.map((q,qi)=>{
        const ans=window._listenDone?.[qi];
        return `<div style="background:var(--bg3);border:1px solid ${ans!==undefined?(ans===q.a?'color-mix(in srgb,var(--c-ok) 20%,transparent)':'color-mix(in srgb,var(--c-bad) 20%,transparent)'):'var(--border2)'};border-radius:10px;padding:.8rem;animation:_da ${qi*0.08}s both">
          <div style="font-size:var(--fs-s);font-weight:600;color:var(--text);margin-bottom:6px">${qi+1}. ${q.q}</div>
          <div style="display:flex;flex-direction:column;gap:4px">${q.opts.map((o,oi)=>`<label style="display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:6px;border:1px solid var(--border2);cursor:pointer;font-size:var(--fs-s);color:var(--text2);${ans!==undefined?(oi===q.a?'background:color-mix(in srgb,var(--c-ok) 12%,transparent);border-color:color-mix(in srgb,var(--c-ok) 20%,transparent);color:var(--green)':oi===ans?'background:color-mix(in srgb,var(--c-bad) 12%,transparent);border-color:color-mix(in srgb,var(--c-bad) 20%,transparent);color:var(--red)':''):''}" ${ans===undefined?`onclick="window._listenSelect(${qi},${oi})"`:''}>
            <input type="radio" name="lq${qi}" ${ans===oi?'checked':''} style="accent-color:var(--gold)" ${ans!==undefined?'disabled':''}>
            ${o}
          </label>`).join('')}</div>
        </div>`;
      }).join('')}
    </div>
    ${!window._listenDone||window._listenDone.length<l.questions.length?`<button class="check-btn" style="width:100%;margin-top:1rem" onclick="_listenSubmit()">✓ Tekshirish</button>`:
    `<div style="text-align:center;padding:1rem;margin-top:.8rem;background:color-mix(in srgb,var(--c-ok) 12%,transparent);border:1px solid color-mix(in srgb,var(--c-ok) 15%,transparent);border-radius:10px">
      <span style="font-size:var(--fs-m);font-weight:700;color:var(--green)">${window._listenCorrect}/${l.questions.length} to'g'ri</span>
      <span style="font-size:var(--fs-xs);color:var(--text3);display:block;margin-top:4px">${Math.round(window._listenCorrect/l.questions.length*100)}%</span>
    </div>`}
    <div style="font-size:var(--fs-xs);color:var(--text3);margin-top:1rem;padding:.5rem;background:var(--bg3);border-radius:8px;text-align:center">
      💡 Avval tinglang, so'ng savollarga javob bering. Qayta tinglash uchun 🔊 tugmasini bosing.
    </div>`;
  if(!window._listenDone)window._listenDone=[];
}
window._listenSelect=function(qi,oi){
  if(window._listenDone[qi]!==undefined)return;
  window._listenDone[qi]=oi;
  _showListening();
};
window._listenSubmit=function(){
  const l=LISTENINGS[window._listenIdx];if(!l)return;
  let correct=0;
  l.questions.forEach((q,qi)=>{if(window._listenDone[qi]===q.a)correct++});
  window._listenCorrect=correct;
  window._listenDone=l.questions.map((q,qi)=>window._listenDone[qi]!==undefined?window._listenDone[qi]:-1);
  _showListening();
  const pct=Math.round(correct/l.questions.length*100);
  xpAward('listening', l.title + ' — listening test', pct);
  if(pct>=80)xpAward('listeningHigh', l.title + ' — yuqori natija '+pct+'%');
  if(pct>=80)window.toast(`🎉 Ajoyib! ${correct}/${l.questions.length} to'g'ri`,'success');
  else if(pct>=60)window.toast(`👍 Yaxshi! ${correct}/${l.questions.length} to'g'ri`,'info');
  else window.toast(`📖 Yana tinglab ko'ring. ${correct}/${l.questions.length} to'g'ri`,'warning');
};
