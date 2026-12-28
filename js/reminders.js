/* ── Kunlik eslatma ── kuniga bir marta, sozlamadagi vaqtdan keyin. Server push yo'q: ilova ochiq bo'lishi kerak.
   Sozlama: eng_settings.reminders (standart: yoqilgan), eng_settings.reminderTime ('HH:MM', standart 18:00). */
const studyReminder = (() => {
  const KEY = 'eng_lastReminder';
  const supported = () => 'Notification' in window;
  const enabled = () => gst().reminders !== false;
  const time = () => /^\d\d:\d\d$/.test(gst().reminderTime || '') ? gst().reminderTime : '18:00';
  const permission = () => supported() ? Notification.permission : 'unsupported';

  /* Safari'ning eski ko'rinishi promise qaytarmaydi, shuning uchun natija holatdan o'qiladi */
  async function request() {
    if (permission() === 'default') { try { await Notification.requestPermission() } catch (e) { /* ruxsat berilmadi */ } }
    return permission();
  }
  function text() {
    const done = getDone().length, total = (window.ALL_LESSONS_DATA || []).length, list = [
      'Har kuni 15 daqiqa kifoya. Bugun boshlang!',
      'Bugungi takrorlash sizni kutmoqda.'
    ];
    if (total && done < total) list.push(`${done}/${total} dars tugallangan. Davom eting!`, `Yana ${total - done} ta dars qoldi. 15 daqiqa vaqt ajrating!`);
    return list[Math.floor(Math.random() * list.length)];
  }
  /* true = yuborildi */
  async function send() {
    if (permission() !== 'granted') return false;
    const title = 'LinguaLevel: eslatma', opts = { body: text(), icon: '/icon-192.png', badge: '/icon-192.png', tag: 'study-reminder', data: { url: '/#dashboard' } };
    // Android Chrome `new Notification()` ga ruxsat bermaydi: imkon bo'lsa service worker orqali
    try {
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      if (reg && reg.active) { await reg.showNotification(title, opts); return true }
    } catch (e) { /* pastdagi yo'l sinaladi */ }
    try {
      const n = new Notification(title, opts);
      n.onclick = () => { window.focus(); n.close() };
      return true;
    } catch (e) { return false }
  }
  let busy = false;
  async function check() {
    if (busy || !enabled() || permission() !== 'granted') return;
    const now = new Date(), today = dayKey(now), hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if (hm < time() || localStorage.getItem(KEY) === today) return;
    busy = true;
    try { if (await send()) localStorage.setItem(KEY, today) } finally { busy = false }
  }
  function start() {
    /* Ruxsat birinchi bosishda so'raladi: brauzerlar foydalanuvchi harakatisiz so'rovni rad etadi */
    if (enabled() && permission() === 'default' && getDone().length) {
      document.addEventListener('click', () => { if (enabled()) request() }, { once: true });
    }
    setTimeout(check, 5000);
    setInterval(check, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  return { enabled, time, permission, request, send };
})();
