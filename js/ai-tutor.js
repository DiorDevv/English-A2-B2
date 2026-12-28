(function() {
  if (document.getElementById('tutorFab')) return;

  const KEY = 'eng_aiTutorHistory';
  const MODES = [
    { id: 'free', label: 'Erkin suhbat', icon: '💬', desc: 'Ingliz tilida erkin gaplashing' },
    { id: 'practice', label: 'Dars amaliyoti', icon: '📚', desc: 'O\'rganayotgan mavzuni mashq qiling' },
    { id: 'correct', label: 'Xato tahlili', icon: '🔍', desc: 'Xatolaringizni tahlil qilaman' },
  ];

  let isOpen = false;
  let isListening = false;
  let isSpeaking = false;
  let isSending = false;
  let recognition = null;
  let messages = [];
  let selectedMode = gls('aiTutorMode') || 'free';
  let selectedLessonId = parseInt(gls('aiTutorLesson')) || null;

  function getLessons() {
    if (window.ALL_LESSONS_DATA && window.ALL_LESSONS_DATA.length) {
      return window.ALL_LESSONS_DATA.map(l => ({ id: l.id, title: l.title, uzb: l.uzbekTitle || '' }));
    }
    try {
      const fallback = [
        { id: 1, title: 'Sentence Structure', uzb: 'Gap Tuzilishi' },
        { id: 2, title: 'Present Simple', uzb: 'Hozirgi Oddiy Zamon' },
        { id: 3, title: 'Present Continuous', uzb: 'Davomli Hozirgi Zamon' },
        { id: 4, title: 'Articles (a/an/the)', uzb: 'Artikllar' },
        { id: 5, title: 'Past Simple', uzb: 'O\'tgan Oddiy Zamon' },
        { id: 6, title: 'Past Continuous', uzb: 'Davomli O\'tgan Zamon' },
        { id: 7, title: 'Prepositions', uzb: 'Predloglar' },
        { id: 8, title: 'Future (will/going to)', uzb: 'Kelasi Zamon' },
        { id: 9, title: 'Modal Verbs 1', uzb: 'Modal Fe\'llar 1' },
        { id: 10, title: 'Modal Verbs 2', uzb: 'Modal Fe\'llar 2' },
        { id: 11, title: 'Present Perfect', uzb: 'Hozirgi Tugallangan Zamon' },
        { id: 12, title: 'PP vs Past Simple', uzb: 'PP va Past Simple' },
        { id: 13, title: 'Adjectives & Adverbs', uzb: 'Sifat va Ravish' },
        { id: 14, title: 'Countable/Uncountable', uzb: 'Sanaluvchi/Sanalmaydigan' },
        { id: 15, title: 'Passive Voice', uzb: 'Majhul Nisbat' },
        { id: 16, title: 'Conditionals 0,1,2', uzb: 'Shart Gaplar' },
        { id: 17, title: 'Past Perfect', uzb: 'O\'tgan Zamondan Oldingi' },
        { id: 18, title: 'Reported Speech', uzb: 'O\'zlashtirma Gaplar' },
        { id: 19, title: 'Relative Clauses', uzb: 'Nisbiy Gaplar' },
        { id: 20, title: 'Linking Words', uzb: 'Bog\'lovchi So\'zlar' },
        { id: 21, title: 'Type 3 + Mixed', uzb: '3-tur va Aralash shart' },
        { id: 22, title: 'Advanced Modals', uzb: 'Yuqori daraja modal fe\'llar' },
      ];
      return fallback;
    } catch { return [] }
  }

  function loadHistory() {
    try {
      const saved = gll(KEY) || [];
      return saved.filter(m => m.role && m.content);
    } catch { return [] }
  }

  /* Javob kutilayotganda boshqa tabda boshqa user kirgan bo'lsa, localStorage endi uniki */
  function sameOwner() { return typeof ownerOk !== 'function' || ownerOk() }

  function saveHistory() {
    if (!sameOwner()) return;
    try {
      sll(KEY, messages.slice(-100));
    } catch(e) {console.warn('AI tutor save history failed:',e)}
  }

  function getSystemPrompt(mode, lessonId) {
    const lessons = getLessons();
    const lesson = lessons.find(l => l.id === lessonId);
    let prompt = 'You are an expert English teacher helping an Uzbek student improve their English. ';
    prompt += 'IMPORTANT RULES:\n';
    prompt += '1. ALWAYS respond in English (the student must practice)\n';
    prompt += '2. Keep responses at A2-B2 level — simple, clear English\n';
    prompt += '3. When the student makes a grammar mistake, gently correct it and EXPLAIN why briefly\n';
    prompt += '4. Be encouraging and patient\n';
    prompt += '5. Keep responses concise (2-5 sentences usually)\n';
    prompt += '6. Encourage the student to write/speak more\n';

    if (mode === 'free') {
      prompt += '\nMODE: Free conversation. Have a natural English conversation. Ask about their day, interests, opinions, etc. Correct mistakes naturally without breaking the flow.';
    } else if (mode === 'practice' && lesson) {
      prompt += `\nMODE: Lesson practice. The student is studying "${lesson.title}" (${lesson.uzb}). Focus all questions and corrections around this grammar topic. Ask questions that force using this structure. Give mini-exercises.`;
    } else if (mode === 'correct') {
      prompt += '\nMODE: Error analysis. Thoroughly analyze every message. For each error, show: 1) The mistake, 2) Why it is wrong, 3) The correction. Also praise what they did right. Be thorough but kind.';
    }
    return prompt;
  }

  async function sendMessage(text) {
    if (isSending || !text.trim()) return;
    isSending = true;
    updateSendState();

    const userMsg = { role: 'user', content: text.trim(), ts: Date.now() };
    messages.push(userMsg);
    saveHistory();
    renderMessages();
    scrollToBottom();

    showTyping();

    try {
      const system = getSystemPrompt(selectedMode, selectedLessonId);
      const apiMessages = messages.slice(-16).map(m => ({ role: m.role, content: m.content }));

      const res = await fetch(API + '/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + gt() },
        body: JSON.stringify({ messages: apiMessages, system })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI xatolik');
      const reply = data.content?.[0]?.text || data.content || 'Sorry, could you repeat that?';

      const aiMsg = { role: 'assistant', content: reply, ts: Date.now() };
      messages.push(aiMsg);
      saveHistory();

      hideTyping();
      renderMessages();
      scrollToBottom();

      if (typeof xpEngine !== 'undefined' && sameOwner()) {
        xpEngine.award('chat', 1, 'AI Conversation');
      }

      const settings = (() => { try { return JSON.parse(localStorage.getItem('eng_settings') || '{}') } catch { return {} } })();
      if (settings.autoRead && typeof speakText === 'function') {
        setTimeout(() => speakText(reply, null), 300);
      }
    } catch (e) {
      hideTyping();
      const errMsg = { role: 'assistant', content: '⚠️ ' + (e.message || 'Xatolik yuz berdi'), ts: Date.now(), isError: true };
      messages.push(errMsg);
      saveHistory();
      renderMessages();
      scrollToBottom();
    }
    isSending = false;
    updateSendState();
  }

  function showTyping() {
    const area = document.getElementById('tutorChatArea');
    if (!area) return;
    const el = document.createElement('div');
    el.className = 'tutor-typing';
    el.id = 'tutorTyping';
    el.innerHTML = '<span></span><span></span><span></span>';
    area.appendChild(el);
    area.scrollTop = area.scrollHeight;
  }

  function hideTyping() {
    const el = document.getElementById('tutorTyping');
    if (el) el.remove();
  }

  function scrollToBottom() {
    const area = document.getElementById('tutorChatArea');
    if (area) requestAnimationFrame(() => { area.scrollTop = area.scrollHeight });
  }

  function renderMessages() {
    const area = document.getElementById('tutorChatArea');
    if (!area) return;
    if (!messages.length) {
      area.innerHTML = '<div class="tutor-empty"><div class="tutor-empty-text">Salom! Ingliz tilida suhbatlashamiz.<br>Nima haqida gaplashamiz?</div></div>';
      return;
    }
    area.innerHTML = messages.map(m => {
      if (m.role === 'user') {
        return '<div class="tutor-msg tutor-user"><div class="tutor-bubble tutor-bubble-user">' + esc(m.content) + '</div></div>';
      }
      const actions = '<div class="tutor-actions"><button class="tutor-action-btn" onclick="var t=this.parentElement.parentElement.querySelector(\'.tutor-bubble-ai\');if(t){var r=t.innerHTML.replace(/<[^>]+>/g,\'\').trim();if(window.speakText)speakText(r,null);}">🔊</button><button class="tutor-action-btn" onclick="var t=this.parentElement.parentElement.querySelector(\'.tutor-bubble-ai\');if(t){var r=t.innerText.trim();navigator.clipboard.writeText(r);window.toast&&toast(\'Nusxa olindi\',\'success\',1500);}">📋</button></div>';
      const content = renderMarkdown(m.content);
      return '<div class="tutor-msg tutor-ai">' + actions + '<div class="tutor-bubble tutor-bubble-ai">' + content + '</div></div>';
    }).join('');
    scrollToBottom();
  }

  function renderMarkdown(text) {
    if (!text) return '';
    let html = text
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
    return html;
  }

  function updateSendState() {
    const btn = document.getElementById('tutorSendBtn');
    const inp = document.getElementById('tutorInput');
    if (btn) {
      btn.disabled = isSending;
      btn.classList.toggle('is-busy', isSending);
    }
    if (inp) inp.disabled = isSending;
  }

  function getLessonName(id) {
    const lessons = getLessons();
    const l = lessons.find(x => x.id === id);
    return l ? l.title + (l.uzb ? ' (' + l.uzb + ')' : '') : 'Dars tanlanmagan';
  }

  /* ── Voice Input ── */
  function toggleMic() {
    if (isListening) { stopMic(); return }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('SpeechRecognition qo\'llanmaydi', 'error'); return }
    try {
      recognition = new SR();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = false;
      isListening = true;
      const btn = document.getElementById('tutorMicBtn');
      if (btn) { btn.classList.add('tutor-recording'); btn.innerHTML = icon('stop') }
      const inp = document.getElementById('tutorInput');
      if (inp) inp.placeholder = 'Gapiryapsiz...';

      let finalText = '';
      recognition.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ' ';
          else interim += e.results[i][0].transcript;
        }
        if (inp) inp.value = finalText + interim;
      };
      recognition.onend = () => {
        isListening = false;
        const btn2 = document.getElementById('tutorMicBtn');
        if (btn2) { btn2.classList.remove('tutor-recording'); btn2.innerHTML = icon('mic') }
        if (inp) inp.placeholder = 'Inglizcha yozing...';
        if (finalText.trim()) sendMessage(finalText.trim());
        recognition = null;
      };
      recognition.onerror = () => {
        isListening = false;
        const btn2 = document.getElementById('tutorMicBtn');
        if (btn2) { btn2.classList.remove('tutor-recording'); btn2.innerHTML = icon('mic') }
        if (inp) inp.placeholder = 'Inglizcha yozing...';
        if (finalText.trim()) sendMessage(finalText.trim());
        recognition = null;
      };
      recognition.start();
    } catch (e) {
      isListening = false;
      toast('Mikrofon xatolik', 'error');
    }
  }

  function stopMic() {
    if (recognition) { try { recognition.stop() } catch(e) {console.warn('Mic stop error:',e)}; recognition = null }
    isListening = false;
    const btn = document.getElementById('tutorMicBtn');
    if (btn) { btn.classList.remove('tutor-recording'); btn.innerHTML = icon('mic') }
  }

  /* ── Modal ── */
  function openTutor() {
    if (isOpen) return;
    isOpen = true;
    messages = loadHistory();
    if (!messages.length) {
      const greet = { role: 'assistant', content: 'Hello! I\'m your AI English tutor. 👋\n\nWe can practice together in different ways:\n\n• **Free conversation** — talk about anything\n• **Lesson practice** — focus on a specific grammar topic\n• **Error analysis** — I\'ll correct everything you write\n\nChoose a mode above and let\'s start!', ts: Date.now() };
      messages.push(greet);
    }

    const lessons = getLessons();
    const fab = document.getElementById('tutorFab');
    if (fab) fab.style.display = 'none';

    const modal = document.createElement('div');
    modal.id = 'tutorModal';
    modal.className = 'tutor-modal';
    modal.innerHTML = `
      <div class="tutor-overlay"></div>
      <div class="tutor-panel">
        <div class="tutor-header">
          <div class="tutor-header-left">
            <div>
              <div class="tutor-header-title">AI Tutor</div>
              <div class="tutor-header-sub">${getLessonName(selectedLessonId)}</div>
            </div>
          </div>
          <div class="tutor-header-actions">
            <button type="button" class="icon-btn" onclick="clearTutorChat()" aria-label="Suhbatni tozalash">${icon('trash')}</button>
            <button type="button" class="icon-btn" aria-label="Yopish" onclick="closeTutor()">${icon('x')}</button>
          </div>
        </div>

        <div class="tutor-mode-bar">
          ${MODES.map(m => `
            <button class="tutor-mode-btn ${selectedMode === m.id ? 'active' : ''}"
              onclick="switchTutorMode('${m.id}')"
              title="${m.desc}">
              <span>${m.icon}</span>
              <span>${m.label}</span>
            </button>
          `).join('')}
          <select class="tutor-lesson-select" id="tutorLessonSelect" aria-label="Dars" onchange="switchTutorLesson(parseInt(this.value))">
            <option value="">${selectedMode === 'practice' ? 'Dars tanlang...' : '— Dars bog\'lanmagan —'}</option>
            ${lessons.map(l => `<option value="${l.id}" ${l.id === selectedLessonId ? 'selected' : ''}>${l.title}</option>`).join('')}
          </select>
        </div>

        <div class="tutor-chat-area" id="tutorChatArea"></div>

        <div class="tutor-input-bar">
          <button class="tutor-mic-btn" id="tutorMicBtn" onclick="toggleTutorMic()" aria-label="Ovozli kiritish">${icon('mic')}</button>
          <textarea class="tutor-input" id="tutorInput" placeholder="Inglizcha yozing..." aria-label="Xabar" rows="1"
            onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendTutorMessage()}"></textarea>
          <button class="tutor-send-btn" id="tutorSendBtn" onclick="sendTutorMessage()" aria-label="Yuborish">${icon('next')}</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('.tutor-overlay').onclick = closeTutor;

    renderMessages();
    const inp = document.getElementById('tutorInput');
    if (inp) setTimeout(() => inp.focus(), 300);

    document.addEventListener('keydown', tutorKeyHandler);
  }

  function closeTutor() {
    if (!isOpen) return;
    isOpen = false;
    stopMic();
    document.removeEventListener('keydown', tutorKeyHandler);
    const modal = document.getElementById('tutorModal');
    if (modal) modal.remove();
    const fab = document.getElementById('tutorFab');
    if (fab) fab.style.display = 'flex';
  }

  function tutorKeyHandler(e) {
    if (e.key === 'Escape') closeTutor();
  }

  function clearChat() {
    messages = [];
    saveHistory();
    const greet = { role: 'assistant', content: 'Chat tozalandi. Yangi mavzuda gaplashamizmi? 😊', ts: Date.now() };
    messages.push(greet);
    saveHistory();
    renderMessages();
  }

  function switchMode(mode) {
    selectedMode = mode;
    sls('aiTutorMode', mode);
    document.querySelectorAll('.tutor-mode-btn').forEach(b => b.classList.toggle('active', b.getAttribute('onclick')?.includes("'" + mode + "'")));
    const sel = document.getElementById('tutorLessonSelect');
    if (sel) {
      sel.style.display = mode === 'practice' ? '' : 'none';
      if (mode !== 'practice') selectedLessonId = null;
    }
    const sub = document.querySelector('.tutor-header-sub');
    if (sub) sub.textContent = getLessonName(selectedLessonId);
  }

  function switchLesson(id) {
    selectedLessonId = id;
    sls('aiTutorLesson', id);
    const sub = document.querySelector('.tutor-header-sub');
    if (sub) sub.textContent = getLessonName(id);
  }

  /* ── Fab ── */
  function createFab() {
    if (document.getElementById('tutorFab')) return;
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'tutorFab';
    fab.className = 'tutor-fab';
    fab.setAttribute('aria-label', 'AI Tutor bilan suhbat');
    fab.innerHTML = icon('chat');
    fab.onclick = openTutor;
    document.body.appendChild(fab);
  }

  /* ── Init ── */
  function init() {
    if (document.querySelector('.tutor-fab')) return;
    createFab();
  }

  /* ── Expose globals ── */
  window.openTutor = openTutor;
  window.closeTutor = closeTutor;
  window.sendTutorMessage = function() {
    const inp = document.getElementById('tutorInput');
    if (!inp || !inp.value.trim()) return;
    sendMessage(inp.value.trim());
    inp.value = '';
    inp.style.height = 'auto';
  };
  window.toggleTutorMic = toggleMic;
  window.switchTutorMode = function(mode) {
    selectedMode = mode;
    sls('aiTutorMode', mode);
    document.querySelectorAll('.tutor-mode-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('onclick')?.includes("'" + mode + "'"));
    });
    const sel = document.getElementById('tutorLessonSelect');
    if (sel) {
      sel.style.display = mode === 'practice' ? '' : 'none';
      if (mode !== 'practice') { selectedLessonId = null; rls('aiTutorLesson') }
    }
    const sub = document.querySelector('.tutor-header-sub');
    if (sub) sub.textContent = getLessonName(selectedLessonId);
  };
  window.switchTutorLesson = function(id) {
    selectedLessonId = id || null;
    if (id) sls('aiTutorLesson', id);
    else rls('aiTutorLesson');
    const sub = document.querySelector('.tutor-header-sub');
    if (sub) sub.textContent = getLessonName(selectedLessonId);
  };
  window.clearTutorChat = clearChat;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
