/* ── IELTS sinov testi ──
   To'liq ekranli oyna (#ieltsModal). Hamma holat eng_ielts kalitida: javoblar, qolgan vaqt, natijalar.
   Taymer faqat bo'lim ekranda turganda yuradi: oyna yopilsa (X, Esc, sahifa almashishi) to'xtaydi,
   qayta ochilganda qolgan joyidan davom etadi.
   Savoldagi ev — javob kelib chiqadigan jumla, matnda so'zma-so'z bor. lines: [kim, gap]. */
const IELTS = {
  listening: [
    { title: 'Section 1 — Student Accommodation', level: 'A2', script: 'You will hear a conversation between a student and a housing officer about accommodation options.', lines: [
      ['A', 'Good morning, Student Housing Office. How can I help you?'],
      ['B', 'Hello. My name is Daniel. I am starting my course here soon and I need a place to live.'],
      ['A', 'Welcome, Daniel. We have rooms in a dormitory, shared flats and studio apartments. Some students also stay with a local family.'],
      ['B', 'I lived in a dormitory last year and it was too noisy. A shared flat is cheaper, but I study at night, so I would really prefer a studio apartment.'],
      ['A', 'I see. And how much can you pay each month? Our studios start at five hundred pounds.'],
      ['B', 'My parents are helping me, so my budget is six hundred pounds a month. I cannot pay seven hundred.'],
      ['A', 'That is fine. We have a few studios at that price. One building has a gym, and another has a garden. Is there anything you really need?'],
      ['B', 'I do not use a gym, and I have no car, so parking is not important. The most important thing for me is a laundry in the building.'],
      ['A', 'Then I recommend Green Court. It has a laundry on the ground floor. When would you like to move in?'],
      ['B', 'Is it free now? I could come next week.'],
      ['A', 'I am afraid not. Another student is living there at the moment. You can move in next month, on the first.'],
      ['B', 'Next month is fine. What documents do you need from me? I have my passport and my student card here.'],
      ['A', 'We already have copies of those, and we do not ask for a bank statement. The only document we still need is a reference letter from your last landlord.'],
      ['B', 'No problem. I will ask him to send it today. Thank you very much.']
    ], questions: [
      { q: 'What type of accommodation does the student prefer?', opts: ['Shared flat', 'Studio apartment', 'Dormitory', 'Homestay'], a: 1, ev: 'I would really prefer a studio apartment' },
      { q: 'What is the monthly budget?', opts: ['£400', '£500', '£600', '£700'], a: 2, ev: 'my budget is six hundred pounds a month' },
      { q: 'Which facility is most important?', opts: ['Gym', 'Laundry', 'Parking', 'Garden'], a: 1, ev: 'The most important thing for me is a laundry in the building.' },
      { q: 'When can the student move in?', opts: ['Immediately', 'Next week', 'Next month', 'In two months'], a: 2, ev: 'You can move in next month, on the first.' },
      { q: 'What document is required?', opts: ['Passport', 'Student ID', 'Bank statement', 'Reference letter'], a: 3, ev: 'The only document we still need is a reference letter from your last landlord.' }
    ]},
    { title: 'Section 2 — Museum Tour', level: 'B1', script: 'You will hear a guide talking about a local museum tour.', lines: [
      ['A', 'Good morning, everyone, and welcome to the City Museum. My name is Helen and I will be your guide today.'],
      ['A', 'Let me start with some practical information. The museum opens at ten in the morning every day except Monday. The ticket office opens an hour earlier, at nine, so you can buy your tickets before the crowds arrive.'],
      ['A', 'An adult ticket costs ten pounds. Children pay eight pounds, and students pay only five pounds if they show a student card.'],
      ['A', 'Now, let me explain where everything is. On the ground floor you will find the history of our city. The first floor is about nature and animals. The art gallery is on the second floor, and I recommend that you leave plenty of time for it. The third floor is closed this year for repairs.'],
      ['A', 'We also have a special exhibition this month. Last year it was about ancient Egypt, and many of you may remember it. This time the special exhibition is about space exploration, and you can see a real piece of rock from the Moon.'],
      ['A', 'If you get hungry, the café is right next to the entrance, where we are standing now. Please do not take food into the gallery. There used to be a small restaurant on the rooftop, but it is no longer open.'],
      ['A', 'Our tour will take about one hour. Are there any questions before we begin?']
    ], questions: [
      { q: 'What time does the museum open?', opts: ['9 AM', '10 AM', '11 AM', '12 PM'], a: 1, ev: 'The museum opens at ten in the morning every day except Monday.' },
      { q: 'Which floor has the art gallery?', opts: ['Ground floor', 'First floor', 'Second floor', 'Third floor'], a: 2, ev: 'The art gallery is on the second floor' },
      { q: 'How much is the student ticket?', opts: ['£5', '£8', '£10', '£12'], a: 0, ev: 'students pay only five pounds if they show a student card' },
      { q: 'What is the special exhibition about?', opts: ['Ancient Egypt', 'Modern Art', 'Space Exploration', 'Ocean Life'], a: 2, ev: 'This time the special exhibition is about space exploration' },
      { q: 'Where is the café located?', opts: ['Next to entrance', 'Near the gallery', 'In the basement', 'On the rooftop'], a: 0, ev: 'the café is right next to the entrance' }
    ]},
    { title: 'Section 3 — Research Project', level: 'B1+', script: 'You will hear two students discussing their research project on climate change.', lines: [
      ['A', 'Hi, Mark. Have you got a minute? We need to talk about our climate change project.'],
      ['B', 'Sure, Sara. I have been thinking about the topic. At first I wanted to write about renewable energy, but half of the class has already chosen that.'],
      ['A', 'I agree. And ocean pollution is too big for one project. So let us decide now: the main focus will be carbon emissions, especially from city transport.'],
      ['B', 'Good. Now, how do we collect the data? We could send out a survey or do some interviews.'],
      ['A', 'People often do not answer surveys, and interviews take weeks. I think we should use case studies. We can choose three cities and compare what each of them has done.'],
      ['B', 'Yes, case studies are the best choice. My only worry is what we have to work with. We have enough time, and the project does not cost anything. Our real problem is a lack of resources: the library has only two books on this subject, and most of the online articles are locked.'],
      ['A', 'That is true. Maybe our supervisor can help us. Have you written to him?'],
      ['B', 'To Professor Jones?'],
      ['A', 'No, Professor Jones only teaches the lectures. Our supervisor is Dr Smith. His office is next to the library.'],
      ['B', 'Oh, right. I will email Dr Smith this evening. When do we have to hand in the project? Is it next Monday?'],
      ['A', 'Next Monday we only have to show him our plan. The deadline for the whole project is in two weeks.'],
      ['B', 'Two weeks is enough if we start today. Let us go and find a quiet table.']
    ], questions: [
      { q: 'What is the main focus of their project?', opts: ['Renewable energy', 'Carbon emissions', 'Deforestation', 'Ocean pollution'], a: 1, ev: 'the main focus will be carbon emissions' },
      { q: 'How will they collect data?', opts: ['Surveys', 'Interviews', 'Experiments', 'Case studies'], a: 3, ev: 'Yes, case studies are the best choice.' },
      { q: 'What problem do they face?', opts: ['Time constraints', 'Budget limits', 'Lack of resources', 'Ethical issues'], a: 2, ev: 'Our real problem is a lack of resources' },
      { q: 'Who is their supervisor?', opts: ['Dr. Smith', 'Prof. Jones', 'Dr. Brown', 'Prof. Lee'], a: 0, ev: 'Our supervisor is Dr Smith.' },
      { q: 'When is the deadline?', opts: ['This Friday', 'Next Monday', 'In two weeks', 'Next month'], a: 2, ev: 'The deadline for the whole project is in two weeks.' }
    ]},
    { title: 'Section 4 — Renewable Energy Lecture', level: 'B2', script: 'You will hear a lecture on renewable energy sources and their impact.', lines: [
      ['A', 'Good afternoon. In today\'s lecture we will look at renewable energy: how much of it we use, what holds it back, and what could be done about it.'],
      ['A', 'Let us begin with the global picture. Twenty years ago, renewable sources produced less than twenty per cent of the world\'s electricity. Today the figure is about thirty per cent, and it is still rising.'],
      ['A', 'However, the picture is different in every region. In the coastal region that my team studied, solar power grew steadily, and hydroelectric power hardly changed at all. The source that grew most in our region was wind, mainly because of new wind farms at sea.'],
      ['A', 'This brings me to individual countries. Denmark is famous for its wind turbines, and wind covers a very large share of its needs. But if we look at the total amount of wind power, China leads the world, well ahead of the United States and Germany.'],
      ['A', 'So why do we not simply build more? Many people assume that the problem is cost. In fact, prices have fallen sharply. The main challenge today is storage. The sun does not shine at night and the wind does not always blow, so we have to keep the energy until people need it, and large batteries are still limited.'],
      ['A', 'What should be done? Private companies are already investing, and the technology is improving every year. Public campaigns are useful, but they are slow. My own recommendation is clear: governments should offer subsidies, so that storage projects can be built sooner.'],
      ['A', 'Next week we will look at one such project in detail. Please read chapter four before then.']
    ], questions: [
      { q: 'What percentage of the world\'s electricity comes from renewables today?', opts: ['About 10%', 'About 20%', 'About 30%', 'About 40%'], a: 2, ev: 'Today the figure is about thirty per cent' },
      { q: 'Which renewable source grew most in the region the team studied?', opts: ['Solar', 'Wind', 'Hydroelectric', 'Geothermal'], a: 1, ev: 'The source that grew most in our region was wind' },
      { q: 'What is the main challenge?', opts: ['Cost', 'Storage', 'Infrastructure', 'Policy'], a: 1, ev: 'The main challenge today is storage.' },
      { q: 'Which country leads in the total amount of wind power?', opts: ['China', 'USA', 'Germany', 'Denmark'], a: 0, ev: 'if we look at the total amount of wind power, China leads the world' },
      { q: 'What does the lecturer recommend?', opts: ['More investment', 'Better technology', 'Government subsidies', 'Public awareness'], a: 2, ev: 'governments should offer subsidies' }
    ]}
  ],
  reading: [
    { title: 'Passage 1 — The History of Coffee', level: 'A2+', text: 'Coffee was first discovered in Ethiopia around 850 AD. A goat herder named Kaldi noticed his goats became energetic after eating red berries from a certain tree. He tried the berries himself and felt more alert. News spread, and monks began using the berries to stay awake during long prayers. By the 15th century, coffee was being grown in Yemen and traded across the Arab world. Coffee houses opened in Cairo, Istanbul, and other cities, becoming centres of conversation and debate. Coffee reached Europe in the 17th century and quickly became popular. Today, coffee is one of the most traded commodities in the world, with over 2 billion cups consumed daily.', questions: [
      { q: 'Where was coffee first discovered?', opts: ['Yemen', 'Ethiopia', 'Egypt', 'Turkey'], a: 1, ev: 'Coffee was first discovered in Ethiopia around 850 AD.' },
      { q: 'Who discovered coffee?', opts: ['A monk', 'A trader', 'A goat herder', 'A king'], a: 2, ev: 'A goat herder named Kaldi noticed his goats became energetic after eating red berries' },
      { q: 'Why did monks use coffee berries?', opts: ['For medicine', 'To stay awake', 'For flavour', 'As payment'], a: 1, ev: 'monks began using the berries to stay awake during long prayers' },
      { q: 'When did coffee reach Europe?', opts: ['15th century', '16th century', '17th century', '18th century'], a: 2, ev: 'Coffee reached Europe in the 17th century' },
      { q: 'How many cups of coffee are consumed daily?', opts: ['500 million', '1 billion', '2 billion', '5 billion'], a: 2, ev: 'over 2 billion cups consumed daily' }
    ]},
    { title: 'Passage 2 — Sleep and Memory', level: 'B1', text: 'Scientists have long known that sleep plays a crucial role in memory formation. During sleep, the brain processes and consolidates information from the day. Recent research shows that different stages of sleep affect different types of memory. Deep sleep (slow-wave sleep) helps with factual memory, while REM sleep helps with procedural memory — learning how to do things. A study at Harvard University found that students who slept after learning a new skill performed 20% better than those who stayed awake. The researchers recommend at least 7-8 hours of sleep for optimal memory consolidation. They also found that taking short naps of 20-30 minutes can boost alertness and improve recall.', questions: [
      { q: 'What does deep sleep help with?', opts: ['Procedural memory', 'Factual memory', 'Physical recovery', 'Dream recall'], a: 1, ev: 'Deep sleep (slow-wave sleep) helps with factual memory' },
      { q: 'What does REM sleep help with?', opts: ['Factual memory', 'Procedural memory', 'Muscle growth', 'Emotional regulation'], a: 1, ev: 'REM sleep helps with procedural memory' },
      { q: 'How much better did students perform after sleeping?', opts: ['10%', '15%', '20%', '25%'], a: 2, ev: 'students who slept after learning a new skill performed 20% better' },
      { q: 'How long does the study recommend sleeping?', opts: ['5-6 hours', '6-7 hours', '7-8 hours', '8-9 hours'], a: 2, ev: 'The researchers recommend at least 7-8 hours of sleep' },
      { q: 'How long should a beneficial nap be?', opts: ['10-20 min', '20-30 min', '30-40 min', '40-50 min'], a: 1, ev: 'short naps of 20-30 minutes can boost alertness' }
    ]},
    { title: 'Passage 3 — Artificial Intelligence in Healthcare', level: 'B2', text: 'Artificial Intelligence is transforming healthcare in unprecedented ways. Machine learning algorithms can now diagnose certain diseases more accurately than human doctors. For example, AI systems trained on thousands of medical images can detect early-stage cancer with up to 95% accuracy. AI is also being used to develop new drugs, predict patient outcomes, and personalise treatment plans. However, there are significant challenges. AI systems require massive amounts of high-quality data, which is not always available. There are also ethical concerns about privacy, bias, and the role of human judgment. Despite these challenges, the global AI healthcare market is expected to reach $188 billion by 2030, and many experts believe AI will become an essential tool for healthcare professionals rather than a replacement.', questions: [
      { q: 'How accurate are AI systems at detecting early cancer?', opts: ['Up to 85%', 'Up to 90%', 'Up to 95%', 'Up to 99%'], a: 2, ev: 'can detect early-stage cancer with up to 95% accuracy' },
      { q: 'What is NOT mentioned as an AI use in healthcare?', opts: ['Drug development', 'Patient prediction', 'Surgery robots', 'Treatment plans'], a: 2, ev: 'AI is also being used to develop new drugs, predict patient outcomes, and personalise treatment plans.' },
      { q: 'What is a challenge for AI in healthcare?', opts: ['Cost', 'Data quality', 'Speed', 'Regulations'], a: 1, ev: 'AI systems require massive amounts of high-quality data, which is not always available.' },
      { q: 'What is an ethical concern mentioned?', opts: ['Job loss', 'Privacy', 'Cost', 'Reliability'], a: 1, ev: 'There are also ethical concerns about privacy, bias, and the role of human judgment.' },
      { q: 'What is the expected market value by 2030?', opts: ['$88 billion', '$128 billion', '$188 billion', '$288 billion'], a: 2, ev: 'the global AI healthcare market is expected to reach $188 billion by 2030' }
    ]}
  ],
  writing: [
    { task: 1, title: 'Task 1 — Table', level: 'B1', min: 150, minutes: 20, prompt: 'The table below shows the number of international students studying in the UK, USA, Canada, and Australia from 2010 to 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
      table: { head: ['Country', '2010', '2015', '2020'], rows: [['USA', '690', '970', '1,080'], ['UK', '400', '440', '550'], ['Australia', '270', '290', '460'], ['Canada', '220', '350', '530']], note: 'Ming talaba hisobida. Raqamlar mashq uchun tuzilgan.' } },
    { task: 1, title: 'Task 1 — Process Diagram', level: 'B1+', min: 150, minutes: 20, prompt: 'The steps below show the process of recycling plastic bottles. Summarise the information by selecting and reporting the main features. Write at least 150 words.',
      steps: ['Used bottles are put in a recycling bin', 'A truck takes them to a recycling centre', 'Workers sort the bottles by colour and type', 'Machines press the bottles into large blocks', 'The blocks are cut into small pieces and washed', 'The clean pieces are heated and made into pellets', 'The pellets are used to make new bottles or clothes'] },
    { task: 2, title: 'Task 2 — Opinion Essay', level: 'B2', min: 250, minutes: 40, prompt: 'Some people believe that universities should focus on academic subjects, while others think they should provide practical skills for employment. Discuss both views and give your own opinion. Write at least 250 words.' },
    { task: 2, title: 'Task 2 — Advantage/Disadvantage', level: 'B2', min: 250, minutes: 40, prompt: 'More and more people are working remotely from home. What are the advantages and disadvantages of this trend? Give reasons for your answer and include relevant examples. Write at least 250 words.' }
  ],
  speaking: [
    { part: 1, title: 'Part 1 — Introduction', time: '4-5 min', minutes: 5, tip: 'Har savolga 2–3 gap bilan javob bering va sababini ayting.', prompts: ['What do you do — study or work?', 'Where do you live?', 'Do you enjoy reading? Why?', 'What kind of music do you like?', 'How often do you use the internet?'] },
    { part: 2, title: 'Part 2 — Long Turn', time: '3-4 min', minutes: 4, tip: 'Bitta mavzuni tanlang. 1 daqiqa tayyorlaning, keyin 1–2 daqiqa to\'xtamay gapiring.', prompts: ['Describe a memorable holiday you had. You should say: where you went, who you went with, what you did, and explain why it was memorable.', 'Describe a skill you would like to learn. You should say: what it is, why you want to learn it, how you would learn it, and explain how it would benefit you.'] },
    { part: 3, title: 'Part 3 — Discussion', time: '4-5 min', minutes: 5, tip: 'Fikringizni ayting, sabab va misol keltiring.', prompts: ['How has technology changed the way people communicate?', 'Do you think traditional skills are being lost? Why?', 'What role should government play in protecting the environment?'] }
  ]
};
const IELTS_SECTIONS = {
  listening: { name: 'Listening', icon: 'sound', minutes: 20, unit: 'bo\'lim', hint: 'Suhbatni tinglang va savollarga javob bering' },
  reading: { name: 'Reading', icon: 'book', minutes: 20, unit: 'matn', hint: 'Matnni o\'qing va savollarga javob bering' },
  writing: { name: 'Writing', icon: 'pen', unit: 'topshiriq', hint: 'Taymer bilan insho yozing' },
  speaking: { name: 'Speaking', icon: 'mic', unit: 'qism', hint: 'Savollarga ovoz chiqarib javob bering' }
};
const IELTS_HISTORY_MAX = 20;

/* Uch tomonlama birlashtirish: shu oyna o'zgartirgan maydon (mine ≠ base) ustun, qolgani diskdagidek.
   Shu sabab ikki tab bir-birining inshosi va javobini o'chirmaydi. undefined = yozuv yo'q */
function ieltsMerge(base, mine, disk) {
  const plain = v => v && typeof v === 'object' && !Array.isArray(v);
  if (JSON.stringify(mine) === JSON.stringify(base)) return disk;
  if (!plain(mine) || !plain(disk)) return mine;
  const out = {}, b = plain(base) ? base : {};
  new Set([...Object.keys(disk), ...Object.keys(mine), ...Object.keys(b)]).forEach(k => { const v = ieltsMerge(b[k], mine[k], disk[k]); if (v !== undefined) out[k] = v });
  return out;
}

/* 40 savollik testga keltirilgan taxminiy jadval: [kamida shuncha to'g'ri, band] */
const IELTS_BANDS = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]],
  reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]]
};
function ieltsBand(score, total, section = 'listening') {
  if (!score || !total) return 1;
  const raw = score / total * 40, row = IELTS_BANDS[section].find(([min]) => raw >= min);
  return row ? row[1] : 2;
}

/* ── Holat ── cur: {listening:{ans,left,part}}, essays: {i:{text,left}}, talk: {i:{left,done}}, history: [...] */
function ieltsState() {
  const s = gll('ielts') || {}, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  return { cur: obj(s.cur), essays: obj(s.essays), talk: obj(s.talk), history: Array.isArray(s.history) ? s.history : [] };
}
function ieltsScore(sec, ans) {
  const parts = IELTS[sec].map((item, p) => item.questions.filter((q, i) => ans[p + '_' + i] === q.a).length);
  const total = IELTS[sec].reduce((n, item) => n + item.questions.length, 0), score = parts.reduce((a, b) => a + b, 0);
  return { parts, score, total, band: ieltsBand(score, total, sec) };
}

const ieltsApp = (() => {
  let modal = null, foot = null, timerEl = null, st = null, base = null; // base — diskdagi holatning oxirgi ko'rilgan nusxasi
  let view = { name: 'home' }, clock = null, saveTimer = null, saveWarned = false;

  const isTest = sec => sec === 'listening' || sec === 'reading';
  const mmss = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
  const words = t => (t.trim().match(/\S+/g) || []).length;
  const answered = ans => Object.keys(ans).length;
  const qCount = sec => IELTS[sec].reduce((n, x) => n + x.questions.length, 0);

  /* next qiymatlari st ichiga ko'chadi; obyektlar almashmaydi, chunki taymer va muharrir ularga bog'langan */
  function adopt(to, from) {
    Object.keys(to).forEach(k => { if (!(k in from)) delete to[k] });
    Object.entries(from).forEach(([k, v]) => {
      if (v && to[k] && typeof v === 'object' && typeof to[k] === 'object' && !Array.isArray(v)) adopt(to[k], v); else to[k] = v;
    });
  }
  function save() {
    clearTimeout(saveTimer); saveTimer = null;
    if (!ownerOk()) return false; // boshqa tabda boshqa odam kirgan: uning xotirasiga yozilmaydi
    const disk = ieltsState(), next = {};
    ['cur', 'essays', 'talk'].forEach(g => { next[g] = ieltsMerge(base[g], st[g], disk[g]) });
    /* Ekranda ochiq turgan yozuvni boshqa tab o'chirgan bo'lsa ham u shu yerda davom etadi */
    const [g, k] = { test: ['cur', view.sec], essay: ['essays', view.i], talk: ['talk', view.i] }[view.name] || [];
    if (g && st[g][k] && !next[g][k]) next[g][k] = st[g][k];
    const old = new Set(base.history.concat(disk.history).map(h => h.id));
    next.history = [...st.history.filter(h => !old.has(h.id)), ...disk.history].slice(0, IELTS_HISTORY_MAX);
    try {
      if (JSON.stringify(next) !== JSON.stringify(disk)) sll('ielts', next);
      adopt(st, next); base = JSON.parse(JSON.stringify(next));
      return true;
    } catch (e) {
      if (!saveWarned) { saveWarned = true; window.toast('Brauzer xotirasi to\'lgan, javoblar saqlanmayapti', 'error', 6000) }
      return false;
    }
  }

  /* ── Taymer: bittagina, tugash vaqti bo'yicha. rec.left — qolgan ms ── */
  function showTime() {
    const left = clock.rec.left;
    timerEl.lastChild.textContent = mmss(left);
    timerEl.classList.toggle('is-warn', left < clock.warn && left >= 60000);
    timerEl.classList.toggle('is-bad', left < 60000);
  }
  function startClock(rec, onEnd, warn = 300000) {
    stopClock();
    clock = { rec, warn, end: Date.now() + rec.left, ticks: 0 };
    timerEl.hidden = false;
    showTime();
    if (rec.left <= 0) return;
    clock.id = setInterval(() => {
      if (!modal || !modal.el.isConnected) { closed(); return }
      rec.left = Math.max(0, clock.end - Date.now());
      showTime();
      if (rec.left <= 0) { stopClock(true); save(); onEnd(); return }
      if (++clock.ticks % 5 === 0) save();
    }, 1000);
  }
  function stopClock(keepShown) {
    if (clock) {
      clearInterval(clock.id);
      if (clock.id && clock.rec.left > 0) clock.rec.left = Math.max(0, clock.end - Date.now());
      clock = null;
    }
    if (timerEl && !keepShown) timerEl.hidden = true;
  }

  /* ── Ovoz: brauzer nutqi, gapma-gap ── */
  const audio = { key: '', list: [], i: 0, on: false, tok: 0, failed: false, utt: null };
  const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const enVoices = () => canSpeak() ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : [];
  function waitVoices(tries = 10) {
    const v = enVoices();
    return v.length || !tries ? Promise.resolve(v) : new Promise(r => setTimeout(r, 200)).then(() => waitVoices(tries - 1));
  }
  function loadAudio(key, lines) {
    if (audio.key === key) return;
    audio.key = key; audio.i = 0;
    audio.list = lines.flatMap(([who, text]) => (text.match(/[^.!?]+[.!?]*/g) || [text]).map(s => [who, s.trim()]));
  }
  function stopAudio() {
    audio.tok++; audio.utt = null;
    if (audio.on && canSpeak()) speechSynthesis.cancel();
    audio.on = false;
  }
  function audioFail() { stopAudio(); audio.failed = true; if (view.name === 'test') renderAudio(); else window.toast('Bu brauzerda inglizcha ovoz topilmadi', 'warning') }
  function playAudio() {
    if (!canSpeak()) { audioFail(); return }
    stopAudio();
    const tok = audio.tok;
    if (audio.i >= audio.list.length) audio.i = 0;
    audio.on = true; audio.failed = false;
    renderAudio();
    waitVoices().then(voices => {
      if (tok !== audio.tok) return;
      if (!voices.length) { audioFail(); return }
      const first = voices[(gst().ttsVoiceIdx || 0) % voices.length];
      const second = voices.find(v => v !== first && v.lang === first.lang) || voices.find(v => v !== first);
      const next = () => {
        if (tok !== audio.tok) return;
        if (audio.i >= audio.list.length) { audio.on = false; renderAudio(); return }
        const [who, text] = audio.list[audio.i], u = audio.utt = new SpeechSynthesisUtterance(text);
        u.voice = who === 'B' && second ? second : first;
        u.lang = u.voice.lang;
        u.rate = gst().ttsRate || 0.9;
        u.pitch = second || who === 'A' ? 1 : 1.35;
        /* Ba'zi brauzerlar xato bermay jim turadi: 6 soniyada boshlanmasa, ovoz yo'q deb olinadi */
        const silent = setTimeout(() => { if (tok === audio.tok) audioFail() }, 6000);
        u.onstart = () => clearTimeout(silent);
        u.onend = () => { clearTimeout(silent); if (tok === audio.tok) { audio.i++; renderAudio(); next() } };
        u.onerror = () => { clearTimeout(silent); if (tok === audio.tok) audioFail() };
        speechSynthesis.speak(u);
      };
      next();
    });
  }
  const transcript = lines => `<div class="ex-script" lang="en">${lines.map(([who, t]) => `<p>${lines.some(l => l[0] === 'B') ? `<b>${who}:</b> ` : ''}${esc(t)}</p>`).join('')}</div>`;
  function renderAudio() {
    const box = modal && modal.body.querySelector('#exAudio');
    if (!box) return;
    const n = audio.list.length, had = box.contains(document.activeElement), item = IELTS.listening[view.part];
    if (audio.failed) {
      box.innerHTML = `<div class="note is-warn">${icon('warn')}<div><p><strong>Ovoz ishlamadi.</strong> Brauzeringizda inglizcha ovoz topilmadi. Matnni o'qib javob bering yoki Chrome yoki Edge brauzerida urinib ko'ring.</p></div></div>
        <button type="button" class="btn-2 btn-s" data-ex="play">${icon('repeat')}Ovozni qayta sinash</button>${transcript(item.lines)}`;
    } else {
      const state = audio.on ? 'O\'qilmoqda' : audio.i >= n ? 'Oxirigacha eshitdingiz' : audio.i ? 'To\'xtatildi' : 'Tinglashga tayyor';
      box.innerHTML = `<div class="ex-play">
          <button type="button" class="btn-2" data-ex="${audio.on ? 'pause' : 'play'}">${icon(audio.on ? 'stop' : 'sound')}${audio.on ? 'To\'xtatish' : audio.i >= n ? 'Qayta tinglash' : audio.i ? 'Davom ettirish' : 'Tinglash'}</button>
          ${audio.i && audio.i < n ? `<button type="button" class="btn-text" data-ex="replay">Boshidan</button>` : ''}
        </div>
        <div class="progress" role="progressbar" aria-label="Tinglash" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${audio.i}"><i style="--v:${Math.round(audio.i / n * 100)}%"></i></div>
        <p class="muted">${state}. Matn test topshirilgandan keyin ochiladi.</p>`;
    }
    if (had) box.querySelector('button').focus();
  }

  /* ── Mikrofon (Speaking): yozuv faqat xotirada, serverga ketmaydi ── */
  let rec = null, recUrl = '', recTok = 0;
  function dropRecorder() {
    recTok++;
    if (rec) { const r = rec; rec = null; if (r.state !== 'inactive') r.stop(); r.stream.getTracks().forEach(t => t.stop()) }
    if (recUrl) { URL.revokeObjectURL(recUrl); recUrl = '' }
  }
  function renderRecorder() {
    const box = modal && modal.body.querySelector('#exRec');
    if (!box) return;
    box.innerHTML = `<button type="button" class="btn-2${rec ? ' is-rec' : ''}" data-ex="record">${icon(rec ? 'stop' : 'mic')}${rec ? 'Yozishni tugatish' : recUrl ? 'Qayta yozish' : 'Javobni yozib olish'}</button>
      ${recUrl ? `<audio controls src="${recUrl}"></audio>` : ''}
      <p class="muted">${rec ? 'Yozilmoqda, gapiring.' : 'Yozuv faqat shu yerda eshitish uchun: qismdan chiqsangiz o\'chadi.'}</p>`;
  }
  async function toggleRecord() {
    if (rec) { rec.stop(); return }
    if (!navigator.mediaDevices || !window.MediaRecorder) { window.toast('Bu brauzer ovoz yozishni qo\'llamaydi', 'warning'); return }
    dropRecorder(); stopAudio();
    const tok = recTok;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (tok !== recTok || rec) { stream.getTracks().forEach(t => t.stop()); return }
      const r = new MediaRecorder(stream), chunks = [];
      r.ondataavailable = e => { if (e.data.size) chunks.push(e.data) };
      r.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (rec !== r) return;
        rec = null; recUrl = URL.createObjectURL(new Blob(chunks, { type: r.mimeType })); renderRecorder();
      };
      rec = r; r.start(); renderRecorder();
    } catch (e) {
      window.toast('Mikrofonga ruxsat berilmadi yoki mikrofon topilmadi', 'warning');
    }
  }

  /* ── Ekranlar ── */
  function leave() { stopClock(); stopAudio(); dropRecorder(); if (saveTimer) save() }
  function draw(title, html, buttons = []) {
    modal.el.querySelector('.modal-head h2').textContent = title;
    modal.body.innerHTML = `<div class="ex">${html}</div>`;
    modal.body.scrollTop = 0;
    foot.innerHTML = buttons.map(([act, label, main]) => `<button type="button" class="${main ? 'btn' : 'btn-2'} btn-s" data-ex="${act}">${label}</button>`).join('');
    foot.hidden = !buttons.length;
    const h = modal.body.querySelector('h3');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
  }

  function home() {
    leave(); view = { name: 'home' }; save();
    const row = sec => {
      const m = IELTS_SECTIONS[sec], c = st.cur[sec], last = st.history.find(h => h.sec === sec), n = IELTS[sec].length;
      let badge = '';
      if (c) badge = `<span class="badge is-accent">${answered(c.ans)}/${qCount(sec)}, ${mmss(c.left)} qoldi</span>`;
      else if (last) badge = `<span class="badge is-ok">Band ${last.band.toFixed(1)}</span>`;
      else if (sec === 'writing' && Object.values(st.essays).some(e => e.text)) badge = '<span class="badge is-accent">Qoralama bor</span>';
      return `<button type="button" class="row ex-sec" data-ex="open" data-sec="${sec}">${icon(m.icon)}<span class="grow"><b>${m.name}</b><span class="muted">${m.hint}. ${n} ta ${m.unit}${isTest(sec) ? `, ${qCount(sec)} savol, ${m.minutes} daqiqa` : ''}</span></span>${badge}${icon('next')}</button>`;
    };
    draw('IELTS sinov testi', `<h3 class="ex-title">Bo'limni tanlang</h3>
      <p class="muted">Har bo'lim alohida topshiriladi. Chiqib ketsangiz javoblar saqlanadi va taymer to'xtaydi.</p>
      <div class="rows ex-list">${Object.keys(IELTS_SECTIONS).map(row).join('')}</div>
      ${st.history.length ? `<h4 class="ex-sub">Natijalar</h4><div class="rows">${st.history.map(h => `<button type="button" class="row" data-ex="review" data-id="${esc(h.id)}"><span class="grow">${IELTS_SECTIONS[h.sec].name}<span class="muted"> ${esc(h.date)}</span></span><span class="num">${h.score}/${h.total}</span><span class="badge is-accent">Band ${h.band.toFixed(1)}</span></button>`).join('')}</div>` : ''}`);
  }

  function openSection(sec) {
    if (!isTest(sec)) { tasks(sec); return }
    save(); // boshqa tabdagi o'zgarish olinadi
    if (!st.cur[sec]) st.cur[sec] = { ans: {}, left: IELTS_SECTIONS[sec].minutes * 60000, part: 0 };
    const c = st.cur[sec];
    view = { name: 'test', sec, part: IELTS[sec][c.part] ? c.part : 0 };
    const timeUp = () => { window.toast('Vaqt tugadi, javoblaringiz topshirildi', 'warning'); finish(true) };
    if (!(c.left > 0)) { c.left = 0; timeUp(); return }
    test();
    save();
    startClock(c, timeUp);
  }
  const partLabel = (sec, p) => `${p + 1}-${IELTS_SECTIONS[sec].unit}`;
  function partDone(sec, p) { const a = st.cur[sec].ans; return IELTS[sec][p].questions.filter((q, i) => a[p + '_' + i] !== undefined).length }
  function test() {
    const { sec, part } = view, item = IELTS[sec][part], ans = st.cur[sec].ans, last = part === IELTS[sec].length - 1;
    const source = sec === 'listening'
      ? `<p class="muted" lang="en">${esc(item.script)}</p><div id="exAudio"></div>`
      : `<p class="ex-text" lang="en">${esc(item.text)}</p>`;
    stopAudio();
    draw('IELTS ' + IELTS_SECTIONS[sec].name, `
      <nav class="ex-parts" aria-label="Bo'limlar">${IELTS[sec].map((x, p) => `<button type="button" class="chip" data-ex="part" data-p="${p}" aria-pressed="${p === part}">${partLabel(sec, p)}<span class="num" data-count="${p}">${partDone(sec, p)}/${x.questions.length}</span></button>`).join('')}</nav>
      <div class="ex-cols">
        <section class="card ex-src"><h3 lang="en">${esc(item.title)}</h3><span class="badge">${item.level}</span>${source}</section>
        <ol class="ex-qs">${item.questions.map((q, i) => `<li><p class="ex-q" id="exq${i}" lang="en"><span class="num">${i + 1}.</span> ${esc(q.q)}</p><div class="ex-opts" role="group" aria-labelledby="exq${i}">${q.opts.map((o, k) => `<button type="button" class="option" data-ex="answer" data-k="${part}_${i}" data-v="${k}" aria-pressed="${ans[part + '_' + i] === k}"><kbd>${'ABCD'[k]}</kbd><span lang="en">${esc(o)}</span></button>`).join('')}</div></li>`).join('')}</ol>
      </div>`, [part ? ['prev', 'Oldingi'] : ['home', 'Chiqish'], last ? ['finish', 'Yakunlash', true] : ['next', 'Keyingi', true]]);
    if (sec === 'listening') { loadAudio('listening' + part, item.lines); renderAudio() }
  }
  function goPart(p) { view.part = p; st.cur[view.sec].part = p; save(); test() }
  function answer(btn) {
    const { k, v } = btn.dataset;
    st.cur[view.sec].ans[k] = Number(v); save();
    btn.parentElement.querySelectorAll('.option').forEach(b => b.setAttribute('aria-pressed', b === btn));
    modal.body.querySelector(`[data-count="${view.part}"]`).textContent = `${partDone(view.sec, view.part)}/${IELTS[view.sec][view.part].questions.length}`;
  }
  function askFinish() {
    const left = qCount(view.sec) - answered(st.cur[view.sec].ans);
    if (!left) { finish(); return }
    askDialog({ title: 'Testni yakunlaysizmi?', text: `${left} ta savolga javob bermadingiz. Ular xato deb hisoblanadi.`, yes: 'Yakunlash', no: 'Testga qaytish', onYes: () => finish() });
  }
  function finish(timeout = false) {
    if (view.name !== 'test') return;
    const sec = view.sec, c = st.cur[sec];
    document.getElementById('askModal')?.remove();
    leave();
    const { parts, score, total, band } = ieltsScore(sec, c.ans);
    const h = { id: Date.now().toString(36), date: dayKey(), sec, ans: c.ans, parts, score, total, band, used: IELTS_SECTIONS[sec].minutes * 60000 - c.left, timeout };
    st.history = [h, ...st.history].slice(0, IELTS_HISTORY_MAX);
    delete st.cur[sec]; save();
    result(h);
  }

  function result(h) {
    view = { name: 'result', sec: h.sec };
    const review = IELTS[h.sec].map((item, p) => `<details class="ex-rev"${p ? '' : ' open'}><summary><span class="grow" lang="en">${esc(item.title)}</span><span class="num">${h.parts[p]}/${item.questions.length}</span>${icon('down')}</summary>
      <ol>${item.questions.map((q, i) => {
        const a = h.ans[p + '_' + i], ok = a === q.a;
        return `<li class="${ok ? 'is-ok' : 'is-bad'}">${icon(ok ? 'check' : 'x')}<div><p class="ex-q" lang="en">${i + 1}. ${esc(q.q)}</p>
          ${ok ? '' : `<p class="is-bad">Sizning javobingiz: <b lang="en">${a === undefined ? 'yo\'q' : esc(q.opts[a])}</b></p>`}<p class="is-ok">To'g'ri javob: <b lang="en">${esc(q.opts[q.a])}</b></p><p class="muted">Matndan: <q lang="en">${esc(q.ev)}</q></p></div></li>`;
      }).join('')}</ol>
      ${item.lines ? `<h4 class="ex-sub">Tinglangan matn</h4>${transcript(item.lines)}` : ''}</details>`).join('');
    draw('IELTS ' + IELTS_SECTIONS[h.sec].name + ' natijasi', `
      <div class="ex-band"><h3>Taxminiy band</h3><p class="wide num">${h.band.toFixed(1)}</p><p>${h.score}/${h.total} to'g'ri javob, ${mmss(h.used)} sarflandi${h.timeout ? ' (vaqt tugadi)' : ''}.</p></div>
      <div class="note">${icon('info')}<div><p>Bu rasmiy natija emas. Haqiqiy testda 40 ta savol bor va matnlar qiyinroq, shuning uchun band faqat yo'nalish beradi.</p></div></div>
      <h4 class="ex-sub">Javoblar tahlili</h4>${review}`, [['home', 'Bo\'limlar'], ['again', 'Qayta topshirish', true]]);
  }

  /* Writing va Speaking: topshiriqlar ro'yxati */
  function tasks(sec) {
    leave(); view = { name: 'tasks', sec }; save();
    draw('IELTS ' + IELTS_SECTIONS[sec].name, `<h3 class="ex-title">${sec === 'writing' ? 'Topshiriqni tanlang' : 'Qismni tanlang'}</h3>
      <p class="muted">${sec === 'writing' ? 'Haqiqiy testda bitta Task 1 va bitta Task 2 yoziladi, jami 60 daqiqa.' : 'Haqiqiy testda uch qism ketma-ket o\'tadi, jami 11–14 daqiqa.'}</p>
      <div class="rows ex-list">${IELTS[sec].map((x, i) => {
        const e = (sec === 'writing' ? st.essays : st.talk)[i];
        const badge = e && e.text ? `<span class="badge is-accent">${words(e.text)} so'z</span>` : e && e.done ? '<span class="badge is-ok">Bajarildi</span>' : '';
        return `<button type="button" class="row ex-sec" data-ex="task" data-i="${i}"><span class="grow"><b lang="en">${esc(x.title)}</b><span class="muted">${x.minutes} daqiqa${x.min ? `, kamida ${x.min} so'z` : ''}</span></span>${badge}${icon('next')}</button>`;
      }).join('')}</div>`, [['home', 'Bo\'limlar']]);
  }
  function openTask(i) { save(); view.i = i; if (view.sec === 'writing') essay(i); else talk(i) }

  function essay(i) {
    const x = IELTS.writing[i], e = st.essays[i] = { text: '', left: x.minutes * 60000, ...st.essays[i] };
    view = { name: 'essay', sec: 'writing', i };
    const data = x.table ? `<div class="table-wrap" tabindex="0" role="region" aria-label="Jadval"><table class="table" lang="en"><thead><tr>${x.table.head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${x.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted">${x.table.note}</p>`
      : x.steps ? `<ol class="ex-steps" lang="en">${x.steps.map(s => `<li>${s}</li>`).join('')}</ol>` : '';
    draw('IELTS Writing', `<div class="ex-cols">
        <section class="card ex-src"><h3 lang="en">${esc(x.title)}</h3><span class="badge">${x.level}</span><p lang="en">${esc(x.prompt)}</p>${data}</section>
        <div class="ex-write"><label class="label" for="ieltsWritingAnswer">Javobingiz</label>
          <textarea class="textarea" id="ieltsWritingAnswer" lang="en" spellcheck="false" autocapitalize="sentences" placeholder="Inglizcha yozing"></textarea>
          <p class="ex-count"><span id="exWords" class="num"></span><span id="exSaved" class="muted" role="status"></span></p>
          <p class="note is-warn" id="exLate"${e.left > 0 ? ' hidden' : ''}>${icon('warn')}<span>Vaqt tugadi. Matn saqlangan, xohlasangiz yozib tugatishingiz mumkin.</span></p></div>
      </div>`, [['tasks', 'Topshiriqlar'], ['submit', 'Yakunlash', true]]);
    const area = modal.body.querySelector('textarea');
    area.value = e.text;
    const count = () => { const n = words(area.value), el = modal.body.querySelector('#exWords'); el.textContent = `${n}/${x.min} so'z`; el.classList.toggle('is-ok', n >= x.min) };
    count();
    area.addEventListener('input', () => {
      e.text = area.value; count();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { const ok = save(), s = modal.body.querySelector('#exSaved'); if (s) s.textContent = ok ? 'Saqlandi' : 'Saqlanmadi' }, 500);
    });
    startClock(e, () => { window.toast('Vaqt tugadi, matningiz saqlandi', 'warning'); const n = modal.body.querySelector('#exLate'); if (n) n.hidden = false });
  }
  function submitEssay() {
    const i = view.i, x = IELTS.writing[i], e = st.essays[i], text = e.text.trim();
    if (!text) { window.toast('Avval javobingizni yozing', 'warning'); modal.body.querySelector('textarea').focus(); return }
    leave();
    const used = x.minutes * 60000 - e.left, entry = addWritingEntry({ prompt: 'IELTS ' + x.title, level: x.level, text, task: x.prompt });
    if (!entry) { essay(i); return }
    delete st.essays[i]; save();
    view = { name: 'essayDone', sec: 'writing', id: entry.id };
    draw('IELTS Writing', `<div class="ex-band"><h3>Matningiz saqlandi</h3><p class="wide num">${entry.words} so'z</p><p>${mmss(used)} sarflandi. ${entry.words >= x.min ? 'So\'z soni yetarli.' : `Kamida ${x.min} so'z kerak edi, yana ${x.min - entry.words} ta yetmadi: haqiqiy testda bu ballni pasaytiradi.`}</p></div>
      <h4 class="ex-sub">O'zingizni tekshiring</h4>
      <ul class="ex-check">${(x.task === 1 ? ['Kirish: topshiriqni o\'z so\'zlarim bilan aytdim', 'Umumiy xulosa (overview) bor', 'Eng muhim ma\'lumotlarni taqqosladim'] : ['Kirishda fikrim aniq aytilgan', 'Har xatboshida bitta asosiy fikr va misol bor', 'Xulosa savolga javob beradi']).concat('Gaplarni bog\'lovchi so\'zlar bilan uladim').map(t => `<li>${icon('check')}${t}</li>`).join('')}</ul>
      <p class="muted">Insho uchun band avtomatik qo'yilmaydi. Matn Yozish bo'limi tarixida turadi, u yerda baholashingiz mumkin.</p>`, [['tasks', 'Topshiriqlar'], ['journal', 'Baholash', true]]);
  }

  function talk(i) {
    const x = IELTS.speaking[i], t = st.talk[i] = { left: x.minutes * 60000, ...st.talk[i] };
    if (t.left <= 0) t.left = x.minutes * 60000;
    view = { name: 'talk', sec: 'speaking', i };
    draw('IELTS Speaking', `<h3 class="ex-title" lang="en">${esc(x.title)}</h3><p class="muted">${x.tip}</p>
      <ol class="rows ex-talk">${x.prompts.map((p, k) => `<li><span class="grow" lang="en">${esc(p)}</span><button type="button" class="icon-btn" data-ex="say" data-k="${k}" aria-label="${k + 1}-savolni tinglash">${icon('sound')}</button></li>`).join('')}</ol>
      <div id="exRec" class="ex-rec"></div>`, [['tasks', 'Qismlar'], ['talkDone', i < IELTS.speaking.length - 1 ? 'Keyingi qism' : 'Yakunlash', true]]);
    renderRecorder();
    startClock(t, () => window.toast('Vaqt tugadi', 'warning'), 120000);
  }
  function say(k) {
    loadAudio('talk' + view.i + '_' + k, [['A', IELTS.speaking[view.i].prompts[k]]]);
    audio.i = 0; playAudio();
  }
  function talkDone() {
    const i = view.i;
    leave();
    st.talk[i] = { left: IELTS.speaking[i].minutes * 60000, done: true }; save();
    if (IELTS.speaking[i + 1]) talk(i + 1);
    else { tasks('speaking'); window.toast('Speaking qismlari tugadi', 'success') }
  }

  const ACT = {
    home, open: b => openSection(b.dataset.sec), part: b => goPart(Number(b.dataset.p)), prev: () => goPart(view.part - 1), next: () => goPart(view.part + 1),
    answer, finish: askFinish, again: () => openSection(view.sec), review: b => { const h = st.history.find(x => x.id === b.dataset.id); if (h) result(h) },
    play: playAudio, pause() { stopAudio(); renderAudio() }, replay() { audio.i = 0; playAudio() },
    tasks: () => tasks(view.sec), task: b => openTask(Number(b.dataset.i)), submit: submitEssay, say: b => say(Number(b.dataset.k)), record: toggleRecord, talkDone,
    journal() { const id = view.id; modal.close(); loadWriting(id) }
  };

  /* Oyna qanday yopilmasin, shu yerdan o'tadi */
  function closed() {
    if (!modal) return;
    const busy = view.name === 'test' || (view.name === 'essay' && st.essays[view.i].text);
    document.getElementById('askModal')?.remove();
    leave(); save();
    modal = foot = timerEl = null; audio.key = '';
    if (busy) window.toast('Javoblaringiz saqlandi, taymer to\'xtatildi', 'info');
  }

  function open() {
    if (modal) modal.close();
    st = ieltsState(); base = ieltsState(); view = { name: 'home' }; audio.failed = false;
    modal = openModal({ id: 'ieltsModal', title: 'IELTS sinov testi', onClose: closed });
    timerEl = document.createElement('span');
    timerEl.id = 'ieltsTimer'; timerEl.className = 'ex-timer num'; timerEl.hidden = true;
    timerEl.setAttribute('role', 'timer'); timerEl.setAttribute('aria-label', 'Qolgan vaqt');
    timerEl.append(document.createElement('span'));
    modal.el.querySelector('.modal-head h2').after(timerEl);
    foot = modal.el.firstChild.appendChild(document.createElement('div'));
    foot.className = 'modal-foot';
    modal.el.addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) ACT[b.dataset.ex](b) });
    home();
  }
  /* Sahifa yopilsa yoki yangilansa ham qolgan vaqt va matn yo'qolmaydi */
  window.addEventListener('pagehide', () => { if (modal) { if (clock && clock.id) clock.rec.left = Math.max(0, clock.end - Date.now()); save() } });
  return { open };
})();

function openIELTS() { ieltsApp.open() }
