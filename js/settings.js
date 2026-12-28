/* ── Sozlamalar ── bo'limlar: Profil, Ko'rinish, Ovoz, Eslatma, Ma'lumotlar.
   Ismdan boshqa hamma o'zgarish darhol eng_settings ga yoziladi; ism serverda saqlanadi. */

/* Tasdiq oynasi (writing.js va ielts.js ham ishlatadi) */
function askDialog({ title, text, yes, no = 'Bekor qilish', danger, onYes }) {
  const back = document.activeElement;
  const m = openModal({
    id: 'askModal', title, body: `<p>${esc(text)}</p>`,
    actions: [{ label: no }, { label: yes, primary: true, onClick(close) { close(); onYes() } }],
    onClose() { if (back && back.isConnected) back.focus({ preventScroll: true }) }
  });
  if (danger) m.el.querySelector('.modal-foot .btn').className = 'btn-danger btn-s';
}

const settingsPanel = (() => {
  const SECTIONS = { profile: 'Profil', look: 'Ko\'rinish', voice: 'Ovoz', remind: 'Eslatma', data: 'Ma\'lumotlar' };
  const TARGETS = [['dailyLessonsTarget', 'lessonsTarget', 'Darslar', 10], ['dailySpeakingTarget', 'speakingTarget', 'Speaking', 10], ['dailySrsTarget', 'srsTarget', 'So\'z takrorlash', 30], ['dailyQuizTarget', 'quizTarget', 'Test', 10], ['dailyWritingTarget', 'writingTarget', 'Writing', 10]];
  const NAME_MAX = 60;
  /* Tozalashda qoladi: XP serverdan qaytadi, shuning uchun uni yig'ish cheklovlari o'chsa qayta yig'ib bo'lar edi.
     resetAck va since — admin tozalashi belgilari (js/sync.js): usiz eski tozalash yangi natijaga qayta qo'llanadi */
  const KEEP = ['xpClaims', 'xpDaily', 'dailyLog', 'resetAck', 'since', 'dayKeySince'].map(k => LS_PREFIX + k);
  let modal = null, section = 'profile';

  const read = () => ({ ...getDefaultSettings(), ...gst() });
  function put(change) {
    if (!ownerOk()) return false;
    try { sst({ ...gst(), ...change }); return true } catch (e) { toast('Sozlama saqlanmadi: brauzer xotirasi to\'lgan', 'error'); return false }
  }
  const voices = () => window.speechSynthesis ? speechSynthesis.getVoices().filter(v => v.lang.startsWith('en')) : [];
  const range = (id, label, min, max, step, val, unit = '') => `<div class="set-range"><label for="${id}">${label}</label><output for="${id}" class="num">${val}${unit}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}"></div>`;
  const toggle = (id, label, on, hint = '') => `<div class="set-line"><span class="grow" id="${id}L">${label}${hint ? `<span class="muted">${hint}</span>` : ''}</span><button type="button" class="switch" id="${id}" role="switch" aria-labelledby="${id}L" aria-checked="${on}"><i></i></button></div>`;
  const radio = (name, value, on, inner) => `<label class="set-opt"><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}>${inner}</label>`;

  const VIEW = {
    profile() {
      const s = read(), u = gu() || {};
      return `<form id="setName" novalidate><div class="field"><label for="sName">Ism</label><input class="input" id="sName" autocomplete="name" maxlength="${NAME_MAX}" value="${esc(u.name || '')}" aria-describedby="sNameE"><p class="field-error" id="sNameE" role="alert" hidden></p></div><button class="btn btn-s">Ismni saqlash</button></form>
        ${u.level || u.email ? `<dl class="set-dl">${u.email ? `<div><dt>Email</dt><dd>${esc(u.email)}</dd></div>` : ''}${u.level ? `<div><dt>Daraja</dt><dd>${esc(u.level)}</dd></div>` : ''}</dl>` : ''}
        <h4>Kundalik maqsad</h4>${TARGETS.map(([k, , label, max]) => range('s_' + k, label, 0, max, 1, Number(s[k]))).join('')}`;
    },
    look() {
      const mode = getMode(), theme = localStorage.getItem('eng_theme') || 'gold';
      return `<fieldset class="set-opts"><legend>Rejim</legend>${[['dark', 'moon', 'Qorong\'i'], ['light', 'sun', 'Yorug\''], ['auto', 'contrast', 'Avto']].map(([id, ic, l]) => radio('sMode', id, mode === id, icon(ic) + l)).join('')}</fieldset>
        <fieldset class="set-opts"><legend>Urg'u rangi</legend>${CFG.THEMES.map(t => radio('sTheme', t.id, theme === t.id, `<span class="set-dot" style="background:${t.clr}"></span>${t.label}`)).join('')}</fieldset>`;
    },
    voice() {
      const s = read(), list = voices(), idx = list.length ? (s.ttsVoiceIdx || 0) % list.length : 0;
      return `${list.length ? `<div class="field"><label for="sTtsVoice">Inglizcha ovoz</label><select class="select" id="sTtsVoice">${list.map((v, i) => `<option value="${i}"${i === idx ? ' selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></div>`
        : `<div class="note is-warn">${icon('warn')}<div><p><strong>Inglizcha ovoz topilmadi.</strong> Tinglash mashqlari uchun Chrome yoki Edge brauzerini oching yoki qurilma sozlamalaridan inglizcha ovoz o'rnating.</p></div></div>`}
        ${range('sTtsRate', 'Tezlik', 0.3, 2, 0.1, Number(s.ttsRate || 0.9).toFixed(1), 'x')}${range('sTtsPitch', 'Ovoz balandligi', 0.5, 2, 0.1, Number(s.ttsPitch || 1).toFixed(1))}
        ${list.length ? `<button type="button" class="btn-2 btn-s" id="sTry">${icon('sound')}Ovozni sinash</button>` : ''}
        ${toggle('sAutoRead', 'AI javobini ovozda o\'qish', !!s.autoRead)}`;
    },
    remind() {
      const on = studyReminder.enabled(), p = studyReminder.permission();
      const note = { denied: 'Brauzer bildirishnomalarni bloklagan. Manzil qatoridagi sayt sozlamalaridan ruxsat bering.', unsupported: 'Bu brauzer bildirishnomalarni qo\'llamaydi.', default: 'Eslatma kelishi uchun brauzerdan ruxsat kerak.' }[p];
      return `${toggle('sReminders', 'Kunlik eslatma', on, 'Kuniga bir marta')}
        ${on ? `<div class="field set-time"><label for="sRemTime">Eslatma vaqti</label><input class="input" type="time" id="sRemTime" value="${studyReminder.time()}" aria-describedby="sRemH"><p class="field-hint" id="sRemH">Eslatma LinguaLevel ochiq turganda keladi. Shu vaqtdan keyin ochsangiz, darhol chiqadi.</p></div>
          ${note ? `<div class="note is-warn">${icon('warn')}<div><p>${note}</p></div></div>` : ''}
          ${p === 'default' ? '<button type="button" class="btn-2 btn-s" id="sPerm">Ruxsat berish</button>' : p === 'granted' ? '<button type="button" class="btn-2 btn-s" id="sRemTry">Sinab ko\'rish</button>' : ''}` : ''}`;
    },
    data() {
      return `<h4>Nusxa olish</h4><p class="muted">Sozlamalar, natijalar, yozgan matnlaringiz va takrorlash ma'lumotlari bitta JSON faylga yuklanadi.</p><button type="button" class="btn-2 btn-s" id="sExport">Eksport qilish</button>
        <h4>Tozalash</h4><p class="muted">Shu brauzerdagi ma'lumotlar o'chadi. Serverga saqlangan darslar va XP qoladi.</p><button type="button" class="btn-danger btn-s" id="sClear">${icon('trash')}Ma'lumotlarni tozalash</button>
        <h4>Ilova haqida</h4><p class="muted">LinguaLevel, ${esc(window.APP_VER || '')}-versiya. ${voices().length} ta inglizcha ovoz mavjud.</p>`;
    }
  };

  async function saveName(form) {
    const input = form.querySelector('#sName'), err = form.querySelector('#sNameE'), btn = form.querySelector('.btn'), old = (gu() || {}).name || '', name = input.value.trim();
    const fail = msg => { err.textContent = msg; err.hidden = !msg; input.closest('.field').classList.toggle('is-bad', !!msg); input.setAttribute('aria-invalid', !!msg) };
    if (!name || name.length > NAME_MAX) { fail(`Ism 1–${NAME_MAX} belgidan iborat bo'lsin`); input.focus(); return }
    fail('');
    if (name === old) { toast('Ism o\'zgarmadi'); return }
    btn.disabled = true; btn.classList.add('is-busy');
    try {
      const d = await af('/auth/profile', { method: 'PUT', body: JSON.stringify({ name }) }, { silent: true });
      if (!d || !ownerOk()) return; // 401: kirish sahifasiga o'tadi
      const saved = d.user && d.user.name || name;
      su({ ...gu(), name: saved }); put({ name: saved });
      input.value = saved;
      const side = document.querySelector('.sidebar-user-name'); if (side) side.textContent = saved;
      toast('Ism saqlandi', 'success');
    } catch (e) {
      input.value = old;
      toast(e.status ? e.message : 'Ism saqlanmadi: internetni tekshiring', 'error', 5000);
    } finally { btn.disabled = false; btn.classList.remove('is-busy') }
  }

  function saveTarget(input) {
    const [key, goal] = TARGETS.find(t => 's_' + t[0] === input.id), n = Number(input.value);
    if (!put({ [key]: n })) return;
    const day = getTodayGoals().date, all = gl();
    all[day][goal] = n; gs(all);
    if (typeof renderGoalBadge === 'function') renderGoalBadge();
  }
  function tryVoice() {
    const s = read(), list = voices(), u = new SpeechSynthesisUtterance('Hello! This is how your English voice sounds.');
    u.voice = list[(s.ttsVoiceIdx || 0) % list.length]; u.lang = u.voice.lang; u.rate = s.ttsRate; u.pitch = s.ttsPitch;
    u.onerror = e => { if (e.error !== 'canceled' && e.error !== 'interrupted') toast('Bu ovoz ishlamadi, boshqasini tanlang', 'warning') };
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function exportData() {
    const all = {};
    Object.keys(localStorage).filter(k => k.startsWith(LS_PREFIX) && isUserKey(k) && k !== DIRTY_KEY).sort().forEach(k => { const v = localStorage.getItem(k); try { all[k] = JSON.parse(v) } catch { all[k] = v } });
    const d = { exportedAt: new Date().toISOString(), settings: gst(), goals: gl(), done: getDone(), stats: getStats(), data: all };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }));
    a.download = 'english-progress-' + dayKey() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Fayl yuklab olindi', 'success');
  }
  function clearData() {
    askDialog({
      title: 'Ma\'lumotlar tozalansinmi?', danger: true, yes: 'Tozalash',
      text: 'Shu brauzerdagi sozlamalar, yozgan matnlaringiz, IELTS natijalari, takrorlash va maqsadlar o\'chadi. Qaytarib bo\'lmaydi. Avval eksport qilib olishingiz mumkin.',
      onYes() { modal.close(); Object.keys(localStorage).filter(k => isUserKey(k) && !KEEP.includes(k)).forEach(k => localStorage.removeItem(k)); clearDirty(); location.reload() }
    });
  }

  function render(focus) {
    modal.body.innerHTML = `<div class="set"><nav class="set-nav" aria-label="Sozlama bo'limlari">${Object.entries(SECTIONS).map(([id, l]) => `<button type="button" data-set="${id}"${id === section ? ' aria-current="true"' : ''}>${l}</button>`).join('')}</nav><section class="set-body" aria-label="${SECTIONS[section]}">${VIEW[section]()}</section></div>`;
    const cur = modal.body.querySelector('[aria-current]');
    if (typeof cur.scrollIntoView === 'function') cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (focus) modal.body.querySelector(focus)?.focus();
  }

  const CLICK = {
    sTry: tryVoice, sExport: exportData, sClear: clearData,
    sAutoRead(b) { const on = b.getAttribute('aria-checked') !== 'true'; if (put({ autoRead: on })) { b.setAttribute('aria-checked', on); applyTtsSettings() } },
    async sReminders(b) {
      const on = b.getAttribute('aria-checked') !== 'true';
      if (!put({ reminders: on })) return;
      render('#sReminders');
      if (on && await studyReminder.request() && modal && section === 'remind') render('#sReminders');
    },
    async sPerm() { await studyReminder.request(); if (modal && section === 'remind') render('#sReminders') },
    async sRemTry() { if (!await studyReminder.send()) toast('Eslatma yuborilmadi', 'warning') }
  };
  function onClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.set) { section = b.dataset.set; render(`[data-set=${section}]`); modal.body.scrollTop = 0 } else if (CLICK[b.id]) CLICK[b.id](b);
  }
  function onChange(e) {
    const t = e.target;
    if (t.name === 'sMode') setMode(t.value);
    else if (t.name === 'sTheme') setTheme(t.value);
    else if (t.id.startsWith('s_')) saveTarget(t);
    else if (t.id === 'sTtsVoice') { const v = voices()[t.value]; if (put({ ttsVoiceIdx: Number(t.value), ttsVoiceURI: v ? v.voiceURI : '' })) applyTtsSettings() }
    else if (t.id === 'sTtsRate') { if (put({ ttsRate: Number(t.value) })) applyTtsSettings() }
    else if (t.id === 'sTtsPitch') { if (put({ ttsPitch: Number(t.value) })) applyTtsSettings() }
    else if (t.id === 'sRemTime' && t.value) put({ reminderTime: t.value });
  }
  const onVoices = () => { if (modal && section === 'voice' && !modal.body.contains(document.activeElement)) render() };

  function open() {
    if (modal) { modal.close(); return }
    const synth = window.speechSynthesis && speechSynthesis.addEventListener ? speechSynthesis : null;
    modal = openModal({ id: 'settingsModal', title: 'Sozlamalar', sheet: true, onClose() { modal = null; if (synth) synth.removeEventListener('voiceschanged', onVoices) } });
    modal.el.addEventListener('click', onClick);
    modal.el.addEventListener('change', onChange);
    modal.el.addEventListener('input', e => { const t = e.target; if (t.type === 'range') t.parentElement.querySelector('output').textContent = (Number(t.step) < 1 ? Number(t.value).toFixed(1) : t.value) + t.dataset.unit });
    modal.el.addEventListener('submit', e => { e.preventDefault(); saveName(e.target) });
    if (synth) synth.addEventListener('voiceschanged', onVoices);
    render();
  }
  return { open };
})();

function showSettingsPanel() { settingsPanel.open() }
