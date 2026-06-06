const WRITING_PROMPTS = [
  { level: 'A2', title: 'O\'zingiz haqingizda', prompt: 'Introduce yourself. Tell about your name, age, where you live, what you do, and your hobbies.' },
  { level: 'A2', title: 'Kun tartibi', prompt: 'Describe your daily routine. What do you do every day from morning to evening?' },
  { level: 'A2', title: 'Mening oilam', prompt: 'Write about your family. How many people are there? What do they do?' },
  { level: 'A2', title: 'Sevimli taom', prompt: 'What is your favorite food? Describe how to make it.' },
  { level: 'B1', title: 'Oxirgi ta\'til', prompt: 'Describe your last holiday or vacation. Where did you go? What did you do?' },
  { level: 'B1', title: 'Mening shahrim', prompt: 'Describe your city or town. What places are there? What can people do there?' },
  { level: 'B1', title: 'Kelajak rejalar', prompt: 'What are your plans for the next 5 years? What do you want to achieve?' },
  { level: 'B1', title: 'Sevimli film/kitob', prompt: 'Write about your favorite movie or book. What is it about? Why do you like it?' },
  { level: 'B1+', title: 'Texnologiya ta\'siri', prompt: 'How has technology changed our lives? Write about the positive and negative effects.' },
  { level: 'B1+', title: 'Sayohat', prompt: 'Describe a memorable journey you had. What made it special? What did you learn?' },
  { level: 'B1+', title: 'Ideal ish', prompt: 'What is your dream job? Why are you interested in it? What skills do you need?' },
  { level: 'B2', title: 'Argumentativ insho', prompt: 'Some people think social media is harmful. Others think it is useful. What is your opinion? Give reasons.' },
  { level: 'B2', title: 'Muammo va yechim', prompt: 'Identify an environmental problem in your area and suggest solutions.' },
  { level: 'B2', title: 'Madaniyat farqlari', prompt: 'Compare the culture of Uzbekistan with another country you know about.' },
];

function getWritingKey() { return 'writingJournal' }
function getWritingHistory() { try { return JSON.parse(localStorage.getItem(getWritingKey()) || '[]') } catch { return [] } }
function saveWriting(entry) {
  const h = getWritingHistory();
  h.unshift(entry);
  if (h.length > 30) h.pop();
  localStorage.setItem(getWritingKey(), JSON.stringify(h));
}

let _writingPromptIdx = 0;

function loadWriting() {
  const html = `
    <div style="background:var(--bg2);border:1px solid var(--border2);border-radius:var(--radius-lg);padding:1rem;max-height:85vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;flex-wrap:wrap;gap:8px">
        <span style="font-size:13px;font-weight:600">✍️ Writing Journal</span>
        <button class="toolbar-btn" onclick="document.getElementById('writingModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.8rem">Mavzu bo'yicha inglizcha yozing, so'ng o'zingizni baholang.</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:.8rem">
        ${['A2','B1','B1+','B2'].map(l => `<button class="toolbar-btn" onclick="window._writingFilter='${l}';_renderWritingPrompts()" style="font-size:10px;${(!window._writingFilter||window._writingFilter===l)?'background:rgba(201,169,110,.1);color:var(--gold)':''}">${l}</button>`).join('')}
        <button class="toolbar-btn" onclick="window._writingFilter='';_renderWritingPrompts()" style="font-size:10px">Barchasi</button>
      </div>
      <div id="writingPromptList" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:.8rem"></div>
      <div id="writingEditor" style="display:none"></div>
      <div id="writingHistory" style="margin-top:.5rem"></div>
    </div>`;
  let modal = document.getElementById('writingModal');
  if (!modal) { modal = document.createElement('div'); modal.id = 'writingModal'; modal.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem'; document.body.appendChild(modal) }
  modal.innerHTML = `<div style="max-width:560px;width:100%">${html}</div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
  if (!window._writingFilter) window._writingFilter = '';
  _renderWritingPrompts();
  _renderWritingHistory();
}

function _renderWritingPrompts() {
  const list = document.getElementById('writingPromptList');
  if (!list) return;
  const f = window._writingFilter;
  const filtered = f ? WRITING_PROMPTS.filter(p => p.level === f) : WRITING_PROMPTS;
  list.innerHTML = filtered.map((p, i) => `<button class="toolbar-btn" onclick="_openWritingEditor(${WRITING_PROMPTS.indexOf(p)})" style="font-size:11px;flex:1;min-width:120px;text-align:left"><span style="color:${p.level==='A2'?'var(--amber)':p.level==='B1'?'var(--teal)':p.level==='B1+'?'var(--purple)':'var(--gold)'}">${p.level}</span> ${p.title}</button>`).join('');
}

function _openWritingEditor(idx) {
  _writingPromptIdx = idx;
  const p = WRITING_PROMPTS[idx];
  const editor = document.getElementById('writingEditor');
  if (!editor) return;
  editor.style.display = 'block';
  editor.innerHTML = `
    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:.8rem;margin-bottom:.5rem">
      <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:4px"><span style="color:${p.level==='A2'?'var(--amber)':p.level==='B1'?'var(--teal)':p.level==='B1+'?'var(--purple)':'var(--gold)'}">${p.level}</span> ${p.title}</div>
      <div style="font-size:12px;color:var(--text2)">${p.prompt}</div>
    </div>
    <textarea id="writingText" style="width:100%;min-height:120px;padding:10px;background:var(--bg3);border:1px solid var(--border2);border-radius:10px;color:var(--text);font-size:13px;font-family:var(--font-sans);outline:none;resize:vertical;line-height:1.6" placeholder="Inglizcha yozing..."></textarea>
    <button class="check-btn" style="width:100%;margin-top:6px" onclick="_submitWriting()">✓ Saqlash va baholash</button>
  `;
}

function _submitWriting() {
  const text = document.getElementById('writingText').value.trim();
  if (!text) { toast('Yozing avval', 'warning'); return }
  const p = WRITING_PROMPTS[_writingPromptIdx];
  const words = text.split(/\s+/).filter(w => w).length;
  const chars = text.length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
  const entry = {
    id: Date.now().toString(),
    date: new Date().toLocaleDateString('uz-UZ'),
    prompt: p.title,
    level: p.level,
    text,
    words,
    chars,
    sentences,
    score: null,
    checks: []
  };
  saveWriting(entry);
  if(typeof updateGoal==='function'){const g=getTodayGoals?.()||{writing:0};updateGoal('writing',(g.writing||0)+1)}
  _showWritingSelfEval(entry);
}

function _showWritingSelfEval(entry) {
  const editor = document.getElementById('writingEditor');
  if (editor) editor.style.display = 'none';
  const res = document.getElementById('writingHistory');
  const checks = [
    { key: 'grammar', label: 'Grammatika to\'g\'ri' },
    { key: 'vocab', label: 'Yangi so\'zlar ishlatdim' },
    { key: 'spelling', label: 'Imlo xatosi yo\'q' },
    { key: 'structure', label: 'Gaplar bog\'langan' },
    { key: 'length', label: 'Yetarlicha uzun' },
  ];
  const html = `
    <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:.8rem;margin-bottom:.8rem">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <span style="font-size:12px;font-weight:600;color:var(--teal)">✍️ ${entry.prompt}</span>
        <span style="font-size:11px;color:var(--text3)">${entry.date} · ${entry.words} so'z · ${entry.sentences} gap</span>
      </div>
      <div style="font-size:13px;color:var(--text2);background:var(--bg2);padding:.6rem .8rem;border-radius:6px;line-height:1.6;margin-bottom:.5rem">${esc(entry.text)}</div>
      <div style="margin-bottom:.5rem">
        <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:4px">⭐ Baho: 1-10</div>
          <div style="display:flex;gap:3px;flex-wrap:wrap">${[1,2,3,4,5,6,7,8,9,10].map(s => `<button class="score-btn ws-score" onclick="document.querySelectorAll('.ws-score').forEach(b=>b.classList.remove('selected'));this.classList.add('selected')" data-s="${s}" style="width:30px;height:30px;border-radius:6px;border:1px solid var(--border2);background:var(--bg3);color:var(--text3);font-size:11px;font-weight:600;cursor:pointer;transition:all.15s">${s}</button>`).join('')}</div>
      </div>
      <div style="margin-bottom:.5rem">
        <div style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:4px">✅ Tekshirish</div>
        ${checks.map(c => `<label style="display:flex;align-items:center;gap:6px;padding:4px 0;font-size:12px;color:var(--text2);cursor:pointer"><input type="checkbox" class="wc-check" data-key="${c.key}" style="accent-color:var(--green)">${c.label}</label>`).join('')}
      </div>
      <div style="display:flex;gap:6px">
        <button class="check-btn" style="flex:1;font-size:12px" onclick="_saveWritingEval('${entry.id}')">✓ Saqlash</button>
        <button class="check-btn" style="flex:1;font-size:12px;background:transparent;border:1px solid var(--border2);color:var(--text2)" onclick="document.getElementById('writingModal')?.remove()">Keyinroq</button>
      </div>
    </div>`;
  res.innerHTML = html + '<div style="margin-top:.8rem"><button class="toolbar-btn" onclick="_renderWritingHistory()">📋 Tarixni ko\'rsatish</button></div>';
}

window._saveWritingEval = function(id) {
  const scoreBtn = document.querySelector('.score-btn.selected');
  const score = scoreBtn ? parseInt(scoreBtn.dataset.s) : 0;
  const checks = Array.from(document.querySelectorAll('.wc-check:checked')).map(c => c.dataset.key);
  const h = getWritingHistory().map(e => e.id === id ? { ...e, score, checks, evaluated: true } : e);
  localStorage.setItem(getWritingKey(), JSON.stringify(h));
  toast('Writing baholandi ⭐', 'success');
  if (typeof xpEngine !== 'undefined') {
    const wrtPct = Math.min(100, score * 10);
    xpEngine.award('writing', Math.round(xpEngine.RULES.writing.amount * Math.max(0, wrtPct) / 100), `Writing yozildi — ${score}/10`);
    if (score >= 8) xpEngine.award('writingScore', xpEngine.RULES.writingScore.amount, 'Yuqori writing baho: ' + score + '/10');
  }
  if(typeof checkAchievements==='function'){const n=checkAchievements().length;if(n){window.toast('🏆 '+n+' ta yangi yutuq!','success',4000);if(typeof syncToServer==='function')syncToServer()}}
  _renderWritingHistory();
};

function _renderWritingHistory() {
  const h = getWritingHistory();
  const container = document.getElementById('writingHistory');
  if (!container) return;
  if (!h.length) { container.innerHTML = '<div style="text-align:center;padding:1rem;color:var(--text3);font-size:12px">Hali writing yozilmagan</div>'; return }
  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem;padding-top:.8rem;border-top:1px solid var(--border2)">
      <span style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--text3)">📋 Writing tarixi (${h.length})</span>
    </div>
    ${h.map(e => `
      <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:8px;padding:.5rem .7rem;margin-bottom:4px;cursor:pointer;transition:all.15s" onclick="_showWritingDetail('${e.id}')" onmouseover="this.style.borderColor='var(--border)'" onmouseout="this.style.borderColor='var(--border2)'">
        <div style="display:flex;justify-content:space-between;font-size:12px">
          <span style="color:var(--text2)">✍️ ${e.prompt}</span>
          <span style="font-size:10px;color:var(--text3)">${e.date} · ${e.words}w</span>
        </div>
        <div style="font-size:11px;color:var(--text3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.text.substring(0,80))}${e.text.length>80?'...':''}</div>
        ${e.score ? `<div style="font-size:10px;color:var(--green);margin-top:2px">⭐ ${e.score}/10</div>` : '<div style="font-size:10px;color:var(--amber);margin-top:2px">⏳ Baholanmagan</div>'}
      </div>
    `).join('')}`;
}

function _showWritingDetail(id) {
  const e = getWritingHistory().find(x => x.id === id);
  if (!e) return;
  const html = `
    <div class="speaking-mode" style="text-align:left;padding:1rem;max-height:70vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem">
        <span style="font-size:13px;font-weight:600;color:var(--text)">✍️ ${e.prompt}</span>
        <button class="toolbar-btn" onclick="this.closest('#writingDetailModal')?.remove()">✕</button>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:.5rem">${e.date} · ${e.words} so'z · ${e.sentences} gap</div>
      <div style="background:var(--bg3);border-radius:8px;padding:.8rem;font-size:13px;color:var(--text2);margin-bottom:.5rem;line-height:1.6">${esc(e.text)}</div>
      ${e.score ? `<div style="display:flex;gap:6px;flex-wrap:wrap"><span style="background:rgba(45,212,176,.1);padding:4px 10px;border-radius:6px;font-size:12px;color:var(--teal)">⭐ ${e.score}/10</span>${(e.checks||[]).map(c => `<span style="background:rgba(74,222,128,.08);padding:4px 10px;border-radius:6px;font-size:11px;color:var(--green)">✅ ${c}</span>`).join('')}</div>` : '<div style="color:var(--amber);font-size:12px">⏳ Hali baholanmagan</div>'}
      <button class="toolbar-btn" style="margin-top:.5rem;color:var(--red)" onclick="if(confirm('O\'chirilsinmi?')){const h=getWritingHistory().filter(x=>x.id!=='${e.id}');localStorage.setItem(getWritingKey(),JSON.stringify(h));this.closest('#writingDetailModal')?.remove();_renderWritingHistory();toast('O\'chirildi','warning')}">🗑 O'chirish</button>
    </div>`;
  let modal = document.getElementById('writingDetailModal');
  if (!modal) { modal = document.createElement('div'); modal.id = 'writingDetailModal'; modal.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem'; document.body.appendChild(modal) }
  modal.innerHTML = `<div style="max-width:520px;width:100%">${html}</div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
}
