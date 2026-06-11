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
