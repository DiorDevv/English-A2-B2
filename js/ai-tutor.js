(function() {
  if (document.getElementById('tutorFab')) return;

  const KEY = 'aiTutorHistory';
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
  let selectedMode = localStorage.getItem('aiTutorMode') || 'free';
  let selectedLessonId = parseInt(localStorage.getItem('aiTutorLesson')) || null;

  function getLessons() {
    if (window.ALL_LESSONS_DATA && window.ALL_LESSONS_DATA.length) {
      return window.ALL_LESSONS_DATA.map(l => ({ id: l.id, title: l.title, uzb: l.uzbekTitle || '' }));
    }
    try {
      const fallback = [
        { id: 1, title: 'Present Simple', uzb: 'Oddiy Hozirgi Zamon' },
        { id: 2, title: 'Present Continuous', uzb: 'Davom Etayotgan Hozirgi Zamon' },
        { id: 3, title: 'Past Simple', uzb: 'Oddiy O\'tgan Zamon' },
        { id: 4, title: 'Past Continuous', uzb: 'Davom Etayotgan O\'tgan Zamon' },
        { id: 5, title: 'Future (will/going to)', uzb: 'Kelasi Zamon' },
        { id: 6, title: 'Modal Verbs', uzb: 'Modal Fe\'llar' },
        { id: 7, title: 'Present Perfect', uzb: 'Hozirgi Tugallangan Zamon' },
        { id: 8, title: 'PP vs Past Simple', uzb: 'Present Perfect va Past Simple' },
        { id: 9, title: 'Passive Voice', uzb: 'Majhul Nisbat' },
        { id: 10, title: "Conditionals 0,1,2", uzb: 'Shart Gaplar' },
        { id: 11, title: 'Linking — Contrast', uzb: 'Zidlov Bog\'lovchilari' },
        { id: 12, title: 'Linking — Cause', uzb: 'Sabab Bog\'lovchilari' },
        { id: 13, title: 'Reported Speech', uzb: 'O\'zlashtirma Gaplar' },
        { id: 14, title: 'Relative Clauses', uzb: 'Nisbiy Gaplar' },
        { id: 15, title: 'Type 3 + Mixed', uzb: '3-tur va Aralash shart gaplar' },
        { id: 16, title: 'Senior Modals', uzb: 'Yuqori daraja modal fe\'llar' },
      ];
      return fallback;
    } catch { return [] }
  }

  function loadHistory() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      return saved.filter(m => m.role && m.content);
    } catch { return [] }
  }

  function saveHistory() {
    try {
      localStorage.setItem(KEY, JSON.stringify(messages.slice(-100)));
    } catch {}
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

      if (typeof xpEngine !== 'undefined') {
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
      area.innerHTML = '<div class="tutor-empty"><div class="tutor-empty-icon">🤖</div><div class="tutor-empty-text">Salom! Ingliz tilida suhbatlashamiz.<br>Nima haqida gaplashamiz?</div></div>';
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
      btn.textContent = isSending ? '⏳' : '➡️';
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
      if (btn) { btn.classList.add('tutor-recording'); btn.textContent = '⏹' }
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
        if (btn2) { btn2.classList.remove('tutor-recording'); btn2.textContent = '🎤' }
        if (inp) inp.placeholder = 'Inglizcha yozing...';
        if (finalText.trim()) sendMessage(finalText.trim());
        recognition = null;
      };
      recognition.onerror = () => {
        isListening = false;
        const btn2 = document.getElementById('tutorMicBtn');
        if (btn2) { btn2.classList.remove('tutor-recording'); btn2.textContent = '🎤' }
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
    if (recognition) { try { recognition.stop() } catch {}; recognition = null }
    isListening = false;
    const btn = document.getElementById('tutorMicBtn');
    if (btn) { btn.classList.remove('tutor-recording'); btn.textContent = '🎤' }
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
            <span class="tutor-header-icon">🤖</span>
            <div>
              <div class="tutor-header-title">AI Tutor</div>
              <div class="tutor-header-sub">${getLessonName(selectedLessonId)}</div>
            </div>
          </div>
          <div class="tutor-header-actions">
            <button class="tutor-header-btn" onclick="clearTutorChat()" title="Tozalash">🗑</button>
            <button class="tutor-header-btn" onclick="closeTutor()" title="Yopish">✕</button>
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
          <select class="tutor-lesson-select" id="tutorLessonSelect" onchange="switchTutorLesson(parseInt(this.value))">
            <option value="">${selectedMode === 'practice' ? 'Dars tanlang...' : '— Dars bog\'lanmagan —'}</option>
            ${lessons.map(l => `<option value="${l.id}" ${l.id === selectedLessonId ? 'selected' : ''}>${l.title}</option>`).join('')}
          </select>
        </div>

        <div class="tutor-chat-area" id="tutorChatArea"></div>

        <div class="tutor-input-bar">
          <button class="tutor-mic-btn" id="tutorMicBtn" onclick="toggleTutorMic()" title="Ovozli kiritish">🎤</button>
          <textarea class="tutor-input" id="tutorInput" placeholder="Inglizcha yozing..." rows="1"
            onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendTutorMessage()}"></textarea>
          <button class="tutor-send-btn" id="tutorSendBtn" onclick="sendTutorMessage()">➡️</button>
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
    localStorage.setItem('aiTutorMode', mode);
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
    localStorage.setItem('aiTutorLesson', id);
    const sub = document.querySelector('.tutor-header-sub');
    if (sub) sub.textContent = getLessonName(id);
  }

  /* ── Fab ── */
  function createFab() {
    if (document.getElementById('tutorFab')) return;
    const fab = document.createElement('div');
    fab.id = 'tutorFab';
    fab.className = 'tutor-fab';
    fab.innerHTML = '<span class="tutor-fab-icon">🤖</span>';
    fab.onclick = openTutor;
    document.body.appendChild(fab);
  }

  /* ── Init ── */
  function init() {
    if (document.querySelector('.tutor-fab')) return;
    const style = document.createElement('style');
    style.textContent = `
      .tutor-fab {
        position: fixed; bottom: 24px; right: 24px; z-index: 9999;
        width: 56px; height: 56px; border-radius: 50%;
        background: linear-gradient(135deg, var(--gold), var(--gold-l));
        color: #08090C; display: flex; align-items: center; justify-content: center;
        cursor: pointer; box-shadow: 0 4px 20px rgba(201,169,110,.35);
        transition: all .25s cubic-bezier(.4,0,.2,1);
        font-size: 24px; border: none; user-select: none;
      }
      .tutor-fab:hover { transform: scale(1.1) translateY(-2px); box-shadow: 0 8px 30px rgba(201,169,110,.45); }
      .tutor-fab:active { transform: scale(.95); }
      .tutor-fab-icon { transition: transform .3s ease; }
      .tutor-fab:hover .tutor-fab-icon { transform: rotate(-10deg) scale(1.1); }

      .tutor-modal { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: flex-end; justify-content: flex-end; padding: 0; }
      .tutor-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.5); }
      .tutor-panel {
        position: relative; width: 420px; max-width: 100vw; height: 600px; max-height: 100vh;
        background: var(--bg2); border-left: 1px solid var(--border2);
        display: flex; flex-direction: column;
        box-shadow: -8px 0 40px rgba(0,0,0,.4);
        animation: tutorSlideIn .3s cubic-bezier(.34,1.56,.64,1);
      }
      @keyframes tutorSlideIn { from { transform: translateX(100%); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
      @media (max-width: 480px) {
        .tutor-panel { width: 100vw; height: 100vh; border-left: none; }
        .tutor-fab { bottom: 16px; right: 16px; width: 48px; height: 48px; font-size: 20px; }
      }

      .tutor-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 14px 16px; border-bottom: 1px solid var(--border2);
        flex-shrink: 0;
      }
      .tutor-header-left { display: flex; align-items: center; gap: 10px; }
      .tutor-header-icon { font-size: 22px; }
      .tutor-header-title { font-size: 14px; font-weight: 700; color: var(--text); }
      .tutor-header-sub { font-size: 11px; color: var(--text3); margin-top: 1px; }
      .tutor-header-actions { display: flex; gap: 6px; }
      .tutor-header-btn {
        background: var(--bg4); border: 1px solid var(--border2); border-radius: 8px;
        padding: 5px 10px; font-size: 12px; cursor: pointer; color: var(--text2);
        transition: all .15s; font-family: var(--font-sans);
      }
      .tutor-header-btn:hover { border-color: var(--border3); color: var(--text); }

      .tutor-mode-bar {
        display: flex; align-items: center; gap: 4px; padding: 8px 12px;
        border-bottom: 1px solid var(--border2); background: var(--bg3);
        flex-shrink: 0; flex-wrap: wrap;
      }
      .tutor-mode-btn {
        display: flex; align-items: center; gap: 4px; padding: 5px 10px;
        border-radius: 8px; border: 1px solid var(--border2); background: var(--bg4);
        color: var(--text2); font-size: 11px; cursor: pointer; transition: all .15s;
        font-family: var(--font-sans); white-space: nowrap;
      }
      .tutor-mode-btn:hover { border-color: var(--border3); color: var(--text); }
      .tutor-mode-btn.active { background: rgba(201,169,110,.12); border-color: rgba(201,169,110,.25); color: var(--gold); }
      .tutor-lesson-select {
        margin-left: auto; background: var(--bg4); border: 1px solid var(--border2);
        border-radius: 8px; padding: 4px 8px; color: var(--text2); font-size: 11px;
        font-family: var(--font-sans); cursor: pointer; outline: none; max-width: 160px;
      }
      .tutor-lesson-select:focus { border-color: var(--gold); }

      .tutor-chat-area {
        flex: 1; overflow-y: auto; padding: 12px;
        display: flex; flex-direction: column; gap: 10px;
      }
      .tutor-chat-area::-webkit-scrollbar { width: 4px; }
      .tutor-chat-area::-webkit-scrollbar-thumb { background: var(--bg4); border-radius: 2px; }

      .tutor-empty { text-align: center; padding: 48px 20px; color: var(--text3); }
      .tutor-empty-icon { font-size: 48px; margin-bottom: 12px; }
      .tutor-empty-text { font-size: 13px; line-height: 1.6; }

      .tutor-msg { display: flex; gap: 6px; animation: tutorFadeIn .25s ease; }
      @keyframes tutorFadeIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: translateY(0) } }
      .tutor-user { flex-direction: row-reverse; }
      .tutor-ai { flex-direction: column; }

      .tutor-bubble {
        max-width: 85%; padding: 10px 14px; border-radius: 16px;
        font-size: 13px; line-height: 1.6; word-break: break-word;
      }
      .tutor-bubble-user {
        background: linear-gradient(135deg, var(--gold), var(--gold-d));
        color: #08090C; border-bottom-right-radius: 4px;
      }
      .tutor-bubble-ai {
        background: var(--bg3); border: 1px solid var(--border2);
        color: var(--text); border-bottom-left-radius: 4px;
      }
      .tutor-bubble-ai strong { color: var(--gold); }
      .tutor-bubble-ai em { color: var(--text2); }
      .tutor-bubble-ai code {
        background: var(--bg4); padding: 1px 5px; border-radius: 4px;
        font-family: var(--font-mono); font-size: 12px; color: var(--teal);
      }
      .tutor-bubble-ai pre { background: var(--bg4); border-radius: 8px; padding: 10px; margin: 6px 0; overflow-x: auto; }
      .tutor-bubble-ai pre code { background: none; padding: 0; }

      .tutor-actions {
        display: flex; gap: 4px; padding-left: 4px;
      }
      .tutor-action-btn {
        background: none; border: none; font-size: 12px; cursor: pointer;
        padding: 2px 4px; border-radius: 4px; color: var(--text3); transition: all .15s;
      }
      .tutor-action-btn:hover { color: var(--gold); background: rgba(201,169,110,.08); }

      .tutor-typing {
        display: flex; align-items: center; gap: 4px; padding: 10px 14px;
        background: var(--bg3); border: 1px solid var(--border2);
        border-radius: 16px; border-bottom-left-radius: 4px;
        align-self: flex-start; max-width: 80px;
      }
      .tutor-typing span {
        width: 7px; height: 7px; border-radius: 50%; background: var(--text3);
        animation: tutorTyping 1.2s infinite ease-in-out;
      }
      .tutor-typing span:nth-child(2) { animation-delay: .2s; }
      .tutor-typing span:nth-child(3) { animation-delay: .4s; }
      @keyframes tutorTyping {
        0%, 60%, 100% { transform: scale(1); opacity: .3; }
        30% { transform: scale(1.3); opacity: .8; }
      }

      .tutor-input-bar {
        display: flex; align-items: flex-end; gap: 8px; padding: 10px 12px;
        border-top: 1px solid var(--border2); background: var(--bg3);
        flex-shrink: 0;
      }
      .tutor-mic-btn {
        width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--border2);
        background: var(--bg4); font-size: 16px; cursor: pointer; flex-shrink: 0;
        transition: all .15s; display: flex; align-items: center; justify-content: center;
      }
      .tutor-mic-btn:hover { border-color: var(--border3); }
      .tutor-mic-btn.tutor-recording {
        background: rgba(248,113,113,.15); border-color: var(--red);
        animation: tutorPulse 1s infinite;
      }
      @keyframes tutorPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(248,113,113,.3); } 50% { box-shadow: 0 0 0 8px rgba(248,113,113,0); } }
      .tutor-input {
        flex: 1; background: var(--bg4); border: 1px solid var(--border2);
        border-radius: 10px; padding: 9px 12px; color: var(--text); font-size: 13px;
        font-family: var(--font-sans); outline: none; resize: none; line-height: 1.5;
        max-height: 120px; min-height: 38px;
      }
      .tutor-input:focus { border-color: var(--gold); }
      .tutor-input::placeholder { color: var(--text3); }
      .tutor-send-btn {
        width: 38px; height: 38px; border-radius: 50%; border: none;
        background: linear-gradient(135deg, var(--gold), var(--gold-d));
        color: #08090C; font-size: 16px; cursor: pointer; flex-shrink: 0;
        transition: all .15s; display: flex; align-items: center; justify-content: center;
      }
      .tutor-send-btn:hover { transform: scale(1.05); }
      .tutor-send-btn:disabled { opacity: .4; cursor: not-allowed; transform: none; }
    `;
    document.head.appendChild(style);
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
    localStorage.setItem('aiTutorMode', mode);
    document.querySelectorAll('.tutor-mode-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('onclick')?.includes("'" + mode + "'"));
    });
    const sel = document.getElementById('tutorLessonSelect');
    if (sel) {
      sel.style.display = mode === 'practice' ? '' : 'none';
      if (mode !== 'practice') { selectedLessonId = null; localStorage.removeItem('aiTutorLesson') }
    }
    const sub = document.querySelector('.tutor-header-sub');
    if (sub) sub.textContent = getLessonName(selectedLessonId);
  };
  window.switchTutorLesson = function(id) {
    selectedLessonId = id || null;
    if (id) localStorage.setItem('aiTutorLesson', id);
    else localStorage.removeItem('aiTutorLesson');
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
