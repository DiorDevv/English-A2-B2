(function() {
  const REMINDER_KEY = 'eng_lastReminder';
  function requestReminderPermission() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }
  function sendStudyReminder() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const today = new Date().toISOString().split('T')[0];
    if (localStorage.getItem(REMINDER_KEY) === today) return;
    const done = (typeof getDone === 'function' ? getDone() : []).length;
    const total = (window.ALL_LESSONS_DATA || []).length;
    const remaining = total - done;
    const phrases = [
      `Bugun ${remaining} ta dars qoldi. 15 daqiqa vaqt ajrating! 📚`,
      `Kunlik ingliz tili mashqi — ${done}/${total} dars tugallangan. Davom eting! 💪`,
      `Ertangi kunga tayyormisiz? Ingliz tilingizni rivojlantiring! 🚀`,
      `Har kuni 15 daqiqa — natija 30 kunda seziladi. Bugun boshlang! ⏰`,
    ];
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];
    try {
      const n = new Notification('📚 LinguaLevel — Eslatma', {
        body: phrase,
        icon: '/icon-192.png',
        tag: 'study-reminder',
      });
      n.onclick = () => { window.focus(); if (n.close) n.close(); };
    } catch(e) { /* ignore */ }
    localStorage.setItem(REMINDER_KEY, today);
  }
  function checkReminder() {
    const settings = (() => { try { return JSON.parse(localStorage.getItem('eng_settings') || '{}') } catch { return {} } })();
    if (settings.reminders === false) return;
    requestReminderPermission();
    if ('Notification' in window && Notification.permission === 'granted') {
      const lastCheck = localStorage.getItem(REMINDER_KEY);
      const today = new Date().toISOString().split('T')[0];
      if (lastCheck !== today) {
        setTimeout(sendStudyReminder, 5000);
      }
      setInterval(() => {
        const now = new Date();
        if (now.getHours() === 10 && now.getMinutes() === 0) sendStudyReminder();
        if (now.getHours() === 18 && now.getMinutes() === 0) sendStudyReminder();
      }, 60000);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkReminder);
  } else {
    checkReminder();
  }
})();
