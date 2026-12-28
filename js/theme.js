/* ── Ovoz sozlamalarini qo'llash va rejim tugmasi ── */
window.applyTtsSettings = function () {
  const s = gst();
  /* Ovozlar ro'yxatining tartibi brauzer yangilansa o'zgaradi: tanlov nomi (ttsVoiceURI) bo'yicha topiladi */
  if (s.ttsVoiceURI && window.speechSynthesis) {
    const i = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en')).findIndex(v => v.voiceURI === s.ttsVoiceURI);
    if (i >= 0 && i !== s.ttsVoiceIdx) { s.ttsVoiceIdx = i; sst(s) }
  }
  if (typeof s.ttsVoiceIdx === 'number') ttsVoiceIdx = s.ttsVoiceIdx;
  if (typeof s.ttsRate === 'number') window.__speakRate = s.ttsRate;
  if (typeof s.ttsPitch === 'number') window.__speakPitch = s.ttsPitch;
  if (typeof s.autoRead === 'boolean') { autoRead = s.autoRead; const b = document.getElementById('autoReadBtn'); if (b) b.classList.toggle('active', autoRead) }
};
applyTtsSettings();
if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => applyTtsSettings());

window.toggleTheme = function () {
  setMode(document.documentElement.getAttribute('data-mode') === 'light' ? 'dark' : 'light');
};
