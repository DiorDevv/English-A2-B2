// ── IELTS MOCK TEST — B2 darajasiga mos ──
const IELTS = {
  listening: [
    { title: 'Section 1 — Student Accommodation', audio: '', level: 'A2', script: 'You will hear a conversation between a student and a housing officer about accommodation options.', questions: [
      { q: 'What type of accommodation does the student prefer?', opts: ['Shared flat', 'Studio apartment', 'Dormitory', 'Homestay'], a: 1 },
      { q: 'What is the monthly budget?', opts: ['£400', '£500', '£600', '£700'], a: 2 },
      { q: 'Which facility is most important?', opts: ['Gym', 'Laundry', 'Parking', 'Garden'], a: 1 },
      { q: 'When can the student move in?', opts: ['Immediately', 'Next week', 'Next month', 'In two months'], a: 2 },
      { q: 'What document is required?', opts: ['Passport', 'Student ID', 'Bank statement', 'Reference letter'], a: 3 }
    ]},
    { title: 'Section 2 — Museum Tour', level: 'B1', script: 'You will hear a guide talking about a local museum tour.', questions: [
      { q: 'What time does the museum open?', opts: ['9 AM', '10 AM', '11 AM', '12 PM'], a: 1 },
      { q: 'Which floor has the art gallery?', opts: ['Ground floor', 'First floor', 'Second floor', 'Third floor'], a: 2 },
      { q: 'How much is the student ticket?', opts: ['£5', '£8', '£10', '£12'], a: 0 },
      { q: 'What is the special exhibition about?', opts: ['Ancient Egypt', 'Modern Art', 'Space Exploration', 'Ocean Life'], a: 2 },
      { q: 'Where is the café located?', opts: ['Next to entrance', 'Near the gallery', 'In the basement', 'On the rooftop'], a: 0 },
    ]},
    { title: 'Section 3 — Research Project', level: 'B1+', script: 'You will hear two students discussing their research project on climate change.', questions: [
      { q: 'What is the main focus of their project?', opts: ['Renewable energy', 'Carbon emissions', 'Deforestation', 'Ocean pollution'], a: 1 },
      { q: 'How will they collect data?', opts: ['Surveys', 'Interviews', 'Experiments', 'Case studies'], a: 3 },
      { q: 'What problem do they face?', opts: ['Time constraints', 'Budget limits', 'Lack of resources', 'Ethical issues'], a: 2 },
      { q: 'Who is their supervisor?', opts: ['Dr. Smith', 'Prof. Jones', 'Dr. Brown', 'Prof. Lee'], a: 0 },
      { q: 'When is the deadline?', opts: ['This Friday', 'Next Monday', 'In two weeks', 'Next month'], a: 2 },
    ]},
    { title: 'Section 4 — Renewable Energy Lecture', level: 'B2', script: 'You will hear a lecture on renewable energy sources and their impact.', questions: [
      { q: 'What percentage of global energy comes from renewables?', opts: ['About 10%', 'About 20%', 'About 30%', 'About 40%'], a: 2 },
      { q: 'Which renewable source grew most?', opts: ['Solar', 'Wind', 'Hydroelectric', 'Geothermal'], a: 1 },
      { q: 'What is the main challenge?', opts: ['Cost', 'Storage', 'Infrastructure', 'Policy'], a: 1 },
      { q: 'Which country leads in wind energy?', opts: ['China', 'USA', 'Germany', 'Denmark'], a: 0 },
      { q: 'What does the lecturer recommend?', opts: ['More investment', 'Better technology', 'Government subsidies', 'Public awareness'], a: 2 },
    ]}
  ],
  reading: [
    { title: 'Passage 1 — The History of Coffee', level: 'A2+', text: 'Coffee was first discovered in Ethiopia around 850 AD. A goat herder named Kaldi noticed his goats became energetic after eating red berries from a certain tree. He tried the berries himself and felt more alert. News spread, and monks began using the berries to stay awake during long prayers. By the 15th century, coffee was being grown in Yemen and traded across the Arab world. Coffee houses opened in Cairo, Istanbul, and other cities, becoming centers of conversation and debate. Coffee reached Europe in the 17th century and quickly became popular. Today, coffee is one of the most traded commodities in the world, with over 2 billion cups consumed daily.', questions: [
      { q: 'Where was coffee first discovered?', opts: ['Yemen', 'Ethiopia', 'Egypt', 'Turkey'], a: 1 },
      { q: 'Who discovered coffee?', opts: ['A monk', 'A trader', 'A goat herder', 'A king'], a: 2 },
      { q: 'Why did monks use coffee berries?', opts: ['For medicine', 'To stay awake', 'For flavor', 'As payment'], a: 1 },
      { q: 'When did coffee reach Europe?', opts: ['15th century', '16th century', '17th century', '18th century'], a: 2 },
      { q: 'How many cups of coffee are consumed daily?', opts: ['500 million', '1 billion', '2 billion', '5 billion'], a: 2 },
    ]},
    { title: 'Passage 2 — Sleep and Memory', level: 'B1', text: 'Scientists have long known that sleep plays a crucial role in memory formation. During sleep, the brain processes and consolidates information from the day. Recent research shows that different stages of sleep affect different types of memory. Deep sleep (slow-wave sleep) helps with factual memory, while REM sleep helps with procedural memory — learning how to do things. A study at Harvard University found that students who slept after learning a new skill performed 20% better than those who stayed awake. The researchers recommend at least 7-8 hours of sleep for optimal memory consolidation. They also found that taking short naps of 20-30 minutes can boost alertness and improve recall.', questions: [
      { q: 'What does deep sleep help with?', opts: ['Procedural memory', 'Factual memory', 'Physical recovery', 'Dream recall'], a: 1 },
      { q: 'What does REM sleep help with?', opts: ['Factual memory', 'Procedural memory', 'Muscle growth', 'Emotional regulation'], a: 1 },
      { q: 'How much better did students perform after sleeping?', opts: ['10%', '15%', '20%', '25%'], a: 2 },
      { q: 'How long does the study recommend sleeping?', opts: ['5-6 hours', '6-7 hours', '7-8 hours', '8-9 hours'], a: 2 },
      { q: 'How long should a beneficial nap be?', opts: ['10-20 min', '20-30 min', '30-40 min', '40-50 min'], a: 1 },
    ]},
    { title: 'Passage 3 — Artificial Intelligence in Healthcare', level: 'B2', text: 'Artificial Intelligence is transforming healthcare in unprecedented ways. Machine learning algorithms can now diagnose certain diseases more accurately than human doctors. For example, AI systems trained on thousands of medical images can detect early-stage cancer with up to 95% accuracy. AI is also being used to develop new drugs, predict patient outcomes, and personalize treatment plans. However, there are significant challenges. AI systems require massive amounts of high-quality data, which is not always available. There are also ethical concerns about privacy, bias, and the role of human judgment. Despite these challenges, the global AI healthcare market is expected to reach $188 billion by 2030, and many experts believe AI will become an essential tool for healthcare professionals rather than a replacement.', questions: [
      { q: 'How accurate are AI systems at detecting early cancer?', opts: ['Up to 85%', 'Up to 90%', 'Up to 95%', 'Up to 99%'], a: 2 },
      { q: 'What is NOT mentioned as an AI use in healthcare?', opts: ['Drug development', 'Patient prediction', 'Surgery robots', 'Treatment plans'], a: 2 },
      { q: 'What is a challenge for AI in healthcare?', opts: ['Cost', 'Data quality', 'Speed', 'Regulations'], a: 1 },
      { q: 'What is an ethical concern mentioned?', opts: ['Job loss', 'Privacy', 'Cost', 'Reliability'], a: 1 },
      { q: 'What is the expected market value by 2030?', opts: ['$88 billion', '$128 billion', '$188 billion', '$288 billion'], a: 2 },
    ]},
  ],
  writing: [
    { task: 1, title: 'Task 1 — Bar Chart', level: 'B1', prompt: 'The chart below shows the number of international students studying in the UK, USA, Canada, and Australia from 2010 to 2020. Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.', image: '' },
    { task: 1, title: 'Task 1 — Process Diagram', level: 'B1+', prompt: 'The diagram below shows the process of recycling plastic bottles. Summarize the information by selecting and reporting the main features. Write at least 150 words.', image: '' },
    { task: 2, title: 'Task 2 — Opinion Essay', level: 'B2', prompt: 'Some people believe that universities should focus on academic subjects, while others think they should provide practical skills for employment. Discuss both views and give your own opinion. Write at least 250 words.', image: '' },
    { task: 2, title: 'Task 2 — Advantage/Disadvantage', level: 'B2', prompt: 'More and more people are working remotely from home. What are the advantages and disadvantages of this trend? Give reasons for your answer and include relevant examples. Write at least 250 words.', image: '' },
  ],
  speaking: [
    { part: 1, title: 'Part 1 — Introduction', time: '4-5 min', prompts: ['What do you do — study or work?', 'Where do you live?', 'Do you enjoy reading? Why?', 'What kind of music do you like?', 'How often do you use the internet?'] },
    { part: 2, title: 'Part 2 — Long Turn', time: '3-4 min', prompts: ['Describe a memorable holiday you had. You should say: where you went, who you went with, what you did, and explain why it was memorable.', 'Describe a skill you would like to learn. You should say: what it is, why you want to learn it, how you would learn it, and explain how it would benefit you.'] },
    { part: 3, title: 'Part 3 — Discussion', time: '4-5 min', prompts: ['How has technology changed the way people communicate?', 'Do you think traditional skills are being lost? Why?', 'What role should government play in protecting the environment?'] },
  ]
};

function ieltsBand(score, total) {
  const pct = score / total;
  if (pct >= 0.9) return 9; if (pct >= 0.8) return 8; if (pct >= 0.7) return 7;
  if (pct >= 0.6) return 6; if (pct >= 0.5) return 5; if (pct >= 0.4) return 4;
  if (pct >= 0.3) return 3; return 2;
}

let _ieltsSection = 'listening', _ieltsIdx = 0, _ieltsAnswers = {}, _ieltsSubmitted = false, _ieltsTimer = null, _ieltsSeconds = 0;

function openIELTS() {
  const html = `
    <div style="background:var(--bg2);border:1px solid var(--border2);border-radius:var(--radius-lg);padding:1.2rem;max-height:90vh;overflow-y:auto" id="ieltsContainer">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:8px">
        <span style="font-size:15px;font-weight:700">📋 IELTS Mock Test <span style="font-size:11px;font-weight:400;color:var(--text3)">· B2 darajasiga mos</span></span>
        <button class="toolbar-btn" onclick="document.getElementById('ieltsModal')?.remove()">✕</button>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:1rem;flex-wrap:wrap">
        <button class="toolbar-btn ${_ieltsSection==='listening'?'active':''}" onclick="_ieltsSection='listening';_ieltsIdx=0;_ieltsAnswers={};_ieltsSubmitted=false;_showIELTS()">👂 Listening</button>
        <button class="toolbar-btn ${_ieltsSection==='reading'?'active':''}" onclick="_ieltsSection='reading';_ieltsIdx=0;_ieltsAnswers={};_ieltsSubmitted=false;_showIELTS()">📖 Reading</button>
        <button class="toolbar-btn ${_ieltsSection==='writing'?'active':''}" onclick="_ieltsSection='writing';_ieltsIdx=0;_ieltsAnswers={};_ieltsSubmitted=false;_showIELTS()">✍️ Writing</button>
        <button class="toolbar-btn ${_ieltsSection==='speaking'?'active':''}" onclick="_ieltsSection='speaking';_ieltsIdx=0;_ieltsAnswers={};_ieltsSubmitted=false;_showIELTS()">🎤 Speaking</button>
      </div>
      <div id="ieltsContent" style="min-height:200px"></div>
    </div>`;
  let modal = document.getElementById('ieltsModal');
  if (!modal) { modal = document.createElement('div'); modal.id = 'ieltsModal'; modal.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem'; document.body.appendChild(modal); }
  modal.innerHTML = `<div style="max-width:640px;width:100%">${html}</div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
  _showIELTS();
}

function _showIELTS() {
  const c = document.getElementById('ieltsContent'); if (!c) return;
  const section = IELTS[_ieltsSection];
  if (!section) return;
  if (_ieltsSection === 'listening' || _ieltsSection === 'reading') {
    _showIELTSReadingListening(c, section);
  } else if (_ieltsSection === 'writing') {
    _showIELTSWriting(c, section);
  } else if (_ieltsSection === 'speaking') {
    _showIELTSSpeaking(c, section);
  }
}

function _showIELTSReadingListening(c, section) {
  const item = section[_ieltsIdx];
  if (!item) { _showIELTSResults(c); return; }
  const isListen = _ieltsSection === 'listening';
  const timerHtml = `<div id="ieltsTimer" style="text-align:right;font-size:12px;color:var(--gold);font-family:var(--font-mono)">⏱ ${isListen ? '10:00' : '20:00'}</div>`;
  c.innerHTML = `
    ${timerHtml}
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem">
      <span style="font-size:12px;font-weight:600;color:var(--text)">${item.title}</span>
      <span style="font-size:10px;color:var(--text3)">${_ieltsIdx+1}/${section.length}</span>
    </div>
    ${item.script ? `<div style="font-size:12px;color:var(--text3);background:var(--bg3);border-radius:8px;padding:.6rem .8rem;margin-bottom:.8rem;font-style:italic">${isListen ? '🔊' : '📖'} ${item.script}</div>` : ''}
    <div style="font-size:13px;color:var(--text2);background:var(--bg3);border-radius:10px;padding:.8rem;margin-bottom:.8rem;line-height:1.6">${item.text || item.script || ''}</div>
    <div style="display:flex;flex-direction:column;gap:6px">
      ${item.questions.map((q, qi) => {
        const ans = _ieltsAnswers[_ieltsIdx+'_'+qi];
        return `<div style="background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:.6rem .8rem">
          <div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:4px">${qi+1}. ${q.q}</div>
          <div style="display:flex;flex-direction:column;gap:3px">${q.opts.map((o, oi) =>
            `<label style="display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:6px;border:1px solid ${ans===oi?'var(--gold)':'var(--border2)'};cursor:pointer;font-size:12px;color:var(--text2)" onclick="_ieltsAnswers['${_ieltsIdx+'_'+qi}']=${oi};_showIELTS()">
              <input type="radio" name="ielts_q${_ieltsIdx}_${qi}" ${ans===oi?'checked':''} style="accent-color:var(--gold)">
              <span style="font-size:10px;color:var(--text3);min-width:16px">${'ABCD'[oi]}</span>${o}
            </label>`).join('')}</div>
        </div>`;
      }).join('')}
    </div>
    <div style="display:flex;gap:6px;margin-top:.8rem">
      ${_ieltsIdx > 0 ? `<button class="toolbar-btn" onclick="_ieltsIdx--;_showIELTS()">◀ Oldingi</button>` : ''}
      ${_ieltsIdx < section.length - 1 ? `<button class="check-btn" onclick="_ieltsIdx++;_showIELTS()">Keyingi ▶</button>` : `<button class="check-btn" onclick="_ieltsSubmitted=true;_showIELTS()">✓ Yakunlash</button>`}
    </div>`;
  _startIELTSTimer(isListen ? 600 : 1200);
}

function _showIELTSWriting(c, section) {
  const item = section[_ieltsIdx];
  if (!item) { _showIELTSResults(c); return; }
  c.innerHTML = `
    <div id="ieltsTimer" style="text-align:right;font-size:12px;color:var(--gold);font-family:var(--font-mono)">⏱ ${item.task === 1 ? '20:00' : '40:00'}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem">
      <span style="font-size:12px;font-weight:600;color:var(--text)">${item.title}</span>
      <span style="font-size:10px;color:var(--text3)">${_ieltsIdx+1}/${section.length}</span>
    </div>
    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:.8rem;font-size:13px;color:var(--text2);margin-bottom:.8rem;line-height:1.6">${item.prompt}</div>
    <textarea id="ieltsWritingAnswer" style="width:100%;height:200px;background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:.8rem;color:var(--text);font-size:13px;font-family:var(--font-sans);resize:vertical" placeholder="Javobingizni yozing..."></textarea>
    <div style="display:flex;gap:6px;margin-top:.8rem">
      ${_ieltsIdx > 0 ? `<button class="toolbar-btn" onclick="_ieltsIdx--;_showIELTS()">◀ Oldingi</button>` : ''}
      ${_ieltsIdx < section.length - 1 ? `<button class="check-btn" onclick="_ieltsIdx++;_showIELTS()">Keyingi ▶</button>` : `<button class="check-btn" onclick="_ieltsSubmitted=true;_showIELTS()">✓ Yakunlash</button>`}
    </div>`;
  _startIELTSTimer(item.task === 1 ? 1200 : 2400);
}

function _showIELTSSpeaking(c, section) {
  const item = section[_ieltsIdx];
  if (!item) { _showIELTSResults(c); return; }
  c.innerHTML = `
    <div id="ieltsTimer" style="text-align:right;font-size:12px;color:var(--gold);font-family:var(--font-mono)">⏱ ${item.time || '5:00'}</div>
    <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:.6rem">${item.title} <span style="font-size:10px;color:var(--text3);font-weight:400">· ${item.time}</span></div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:.8rem">
      ${item.prompts.map((p, i) => `<div style="background:var(--bg3);border:1px solid var(--border2);border-radius:8px;padding:.6rem .8rem;font-size:13px;color:var(--text2);line-height:1.5"><strong style="color:var(--gold)">${i+1}.</strong> ${p}</div>`).join('')}
    </div>
    <div style="text-align:center;margin:.8rem 0">
      <button class="check-btn" onclick="toggleSpeaking();document.getElementById('ieltsModal')?.remove();setTimeout(()=>{const s=document.getElementById('speakStatus');if(s)s.textContent='🎤 IELTS Speaking — ${item.title}'},200)">🎤 Gapirish</button>
    </div>
    <div style="display:flex;gap:6px;margin-top:.5rem">
      ${_ieltsIdx > 0 ? `<button class="toolbar-btn" onclick="_ieltsIdx--;_showIELTS()">◀ Oldingi</button>` : ''}
      ${_ieltsIdx < section.length - 1 ? `<button class="check-btn" onclick="_ieltsIdx++;_showIELTS()">Keyingi ▶</button>` : `<button class="check-btn" onclick="_ieltsSubmitted=true;_showIELTS()">✓ Yakunlash</button>`}
    </div>`;
  const seconds = item.part === 1 ? 240 : item.part === 2 ? 180 : 240;
  _startIELTSTimer(seconds);
}

function _startIELTSTimer(seconds) {
  if (_ieltsTimer) { clearInterval(_ieltsTimer); _ieltsTimer = null; }
  _ieltsSeconds = seconds;
  const el = document.getElementById('ieltsTimer'); if (!el) return;
  _ieltsTimer = setInterval(() => {
    _ieltsSeconds--;
    const m = Math.floor(_ieltsSeconds / 60), s = _ieltsSeconds % 60;
    if (el) el.textContent = `⏱ ${m}:${s.toString().padStart(2, '0')}`;
    if (el) el.style.color = _ieltsSeconds < 60 ? 'var(--red)' : _ieltsSeconds < 300 ? 'var(--amber)' : 'var(--gold)';
    if (_ieltsSeconds <= 0) {
      clearInterval(_ieltsTimer); _ieltsTimer = null;
      window.toast('⏰ Vaqt tugadi!', 'warning');
      _ieltsSubmitted = true; _showIELTS();
    }
  }, 1000);
}

function _showIELTSResults(c) {
  if (_ieltsTimer) { clearInterval(_ieltsTimer); _ieltsTimer = null; }
  if (_ieltsSection === 'listening' || _ieltsSection === 'reading') {
    const section = IELTS[_ieltsSection];
    let correct = 0, total = 0;
    section.forEach((item, si) => {
      item.questions.forEach((q, qi) => {
        total++;
        if (_ieltsAnswers[si+'_'+qi] === q.a) correct++;
      });
    });
    const band = ieltsBand(correct, total);
    c.innerHTML = `
      <div style="text-align:center;padding:2rem">
        <div style="font-size:2rem;margin-bottom:.5rem">${band >= 7 ? '🎉' : band >= 5 ? '💪' : '📖'}</div>
        <div style="font-size:28px;font-weight:800;color:var(--gold);font-family:var(--font-serif)">Band ${band}.0</div>
        <div style="font-size:13px;color:var(--text2);margin:.5rem 0">${correct}/${total} to'g'ri (${Math.round(correct/total*100)}%)</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:1rem">
          ${section.map((item, si) => {
            const ic = item.questions.filter((q, qi) => _ieltsAnswers[si+'_'+qi] === q.a).length;
            const it = item.questions.length;
            return `<div style="background:var(--bg3);border:1px solid var(--border2);border-radius:8px;padding:.5rem .8rem;font-size:11px;text-align:center"><div style="font-weight:600;color:var(--text)">${item.title.slice(0,20)}...</div><div style="color:var(--gold)">${ic}/${it}</div></div>`;
          }).join('')}
        </div>
        <button class="check-btn" style="margin-top:1rem" onclick="openIELTS()">🔄 Qayta urinish</button>
      </div>`;
  } else {
    c.innerHTML = `
      <div style="text-align:center;padding:2rem">
        <div style="font-size:2rem;margin-bottom:.5rem">✅</div>
        <div style="font-size:18px;font-weight:600;color:var(--text)">Javobingiz saqlandi!</div>
        <div style="font-size:13px;color:var(--text2);margin:.5rem 0">AI baholash uchun Speaking/Writing bo'limida AI Tutor orqali tahlil qiling.</div>
        <button class="check-btn" style="margin-top:1rem" onclick="openIELTS()">🔄 Qayta urinish</button>
      </div>`;
  }
}

// ── Sidebar button ──
document.addEventListener('DOMContentLoaded', function() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ieltsPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(201,169,110,.3); } 50% { box-shadow: 0 0 0 6px rgba(201,169,110,0); } }
    .ielts-btn { animation: ieltsPulse 2s infinite; }
  `;
  document.head.appendChild(style);
});
