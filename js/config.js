const CFG = {
  API_PREFIX: '/api/v1',
  LS_PREFIX: 'eng_',
  APP_NAME: 'LinguaLevel',
  POLL_INTERVAL: 60000,
  MAX_AUDIO_BYTES: 2 * 1024 * 1024,
  SPEAKING_MAX_DURATION: 600,
  DAILY_GOALS_DEFAULTS: {
    lessons: 1, speaking: 2, srs: 10, quiz: 1, writing: 1,
  },
  THEMES: [
    { id: 'gold', label: 'Oltin', clr: '#C9A96E', icon: '✨' },
    { id: 'emerald', label: 'Zumrad', clr: '#34D399', icon: '💚' },
    { id: 'royal', label: 'Binafsha', clr: '#A78BFA', icon: '💜' },
    { id: 'ruby', label: 'Yoqut', clr: '#FB7185', icon: '❤️' },
    { id: 'sapphire', label: 'Safir', clr: '#60A5FA', icon: '💙' },
  ],
  // Single source of truth for the 4-month course structure.
  MONTHS: {
    1: { name: 'Asos', icon: '📘', levels: 'A1 → A2', color: 'amber', lessons: 7 },
    2: { name: 'Rivojlanish', icon: '📗', levels: 'A2 → B1', color: 'coral', lessons: 6 },
    3: { name: 'Chuqurlashtirish', icon: '📕', levels: 'B1 → B1+', color: 'teal', lessons: 5 },
    4: { name: 'Mustahkamlash', icon: '📙', levels: 'B1+ → B2', color: 'purple', lessons: 4 },
  },
  monthTitle(n) {
    const m = this.MONTHS[n];
    return m ? `${n}-oy: ${m.name}` : '';
  },
  get API_BASE() {
    return window.location.origin + this.API_PREFIX;
  },
};

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}

/* Mahalliy sana kaliti, 'YYYY-MM-DD'. toISOString() UTC beradi: Toshkentda 00:00–05:00 kechagi kun chiqadi. */
function dayKey(d = new Date()) {
  const t = new Date(d);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}
