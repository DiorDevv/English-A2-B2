const ACH_KEY = 'eng_achievements';

function _getXP() {
  try {
    if (typeof xpEngine !== 'undefined' && xpEngine) return xpEngine.getTotal();
    return parseInt(localStorage.getItem('eng_xp')) || 0;
  } catch { return 0 }
}
function _addXP(amount) {
  try {
    if (typeof xpEngine !== 'undefined' && xpEngine) return xpEngine.addTotal(amount);
    const cur = parseInt(localStorage.getItem('eng_xp')) || 0;
    localStorage.setItem('eng_xp', String(cur + amount));
    return cur + amount;
  } catch { return 0 }
}

function getAchievements() { try { return JSON.parse(localStorage.getItem(ACH_KEY) || '[]') } catch { return [] } }
function setAchievements(a) { localStorage.setItem(ACH_KEY, JSON.stringify(a)) }
function addAchievement(id) {
  const a = getAchievements();
  if (!a.includes(id)) { a.push(id); setAchievements(a) }
  return a;
}

const ACHIEVEMENTS = [
  { id: 'first_lesson', title: 'Birinchi dars', desc: '1 ta darsni tugating', icon: 'book', xp: 10, check: s => s.doneCount >= 1 },
  { id: 'five_lessons', title: 'Bilimdon', desc: '5 ta darsni tugating', icon: 'book', xp: 20, check: s => s.doneCount >= 5 },
  { id: 'ten_lessons', title: 'Dars ustasi', desc: '10 ta darsni tugating', icon: 'book', xp: 30, check: s => s.doneCount >= 10 },
  { id: 'all_lessons', title: 'Barcha darslar', desc: '22 ta darsni tugating', icon: 'trophy', xp: 50, check: s => s.doneCount >= 22 },
  { id: 'month1', title: 'A2 Asos', desc: '1-oydagi 7 ta darsni tugating', icon: 'medal', xp: 25, check: s => s.monthsDone[1] >= 7 },
  { id: 'month2', title: 'B1 Rivojlanish', desc: '2-oydagi 6 ta darsni tugating', icon: 'medal', xp: 25, check: s => s.monthsDone[2] >= 6 },
  { id: 'month3', title: 'B1+ Chuqurlashtirish', desc: '3-oydagi 5 ta darsni tugating', icon: 'medal', xp: 25, check: s => s.monthsDone[3] >= 5 },
  { id: 'month4', title: 'B2 Mustahkamlash', desc: '4-oydagi 4 ta darsni tugating', icon: 'medal', xp: 25, check: s => s.monthsDone[4] >= 4 },
  { id: 'perfect_quiz', title: 'Mukammal test', desc: 'Testdan 100% oling', icon: 'exam', xp: 15, check: s => s.perfectQuiz },
  { id: 'first_speak', title: 'Birinchi suhbat', desc: '1 marta gapirish mashqini bajaring', icon: 'mic', xp: 10, check: s => s.speakCount >= 1 },
  { id: 'speak_10', title: 'Gapdon', desc: '10 marta gapirish mashqini bajaring', icon: 'mic', xp: 25, check: s => s.speakCount >= 10 },
  { id: 'streak_3', title: '3 kun ketma-ket', desc: '3 kun uzilishsiz o\'qing', icon: 'repeat', xp: 15, check: s => s.streak >= 3 },
  { id: 'streak_7', title: '7 kun ketma-ket', desc: '7 kun uzilishsiz o\'qing', icon: 'repeat', xp: 30, check: s => s.streak >= 7 },
  { id: 'streak_30', title: '30 kun ketma-ket', desc: '30 kun uzilishsiz o\'qing', icon: 'repeat', xp: 100, check: s => s.streak >= 30 },
  { id: 'srs_50', title: 'Takrorlash yulduzi', desc: '50 ta so\'zni takrorlang', icon: 'cards', xp: 20, check: s => s.srsCount >= 50 },
  { id: 'srs_200', title: 'Takrorlash ustasi', desc: '200 ta so\'zni takrorlang', icon: 'cards', xp: 40, check: s => s.srsCount >= 200 },
  { id: 'writing_5', title: 'Yozuvchi', desc: '5 ta yozish mashqini bajaring', icon: 'pen', xp: 20, check: s => s.writingCount >= 5 },
  { id: 'quiz_10', title: 'Test yigiti', desc: '10 ta test topshiring', icon: 'exam', xp: 20, check: s => s.quizCount >= 10 },
  { id: 'goals_done', title: 'Maqsadli inson', desc: 'Barcha kunlik maqsadlarni bajaring', icon: 'star', xp: 30, check: s => s.goalsDone },
  { id: 'xp_500', title: '500 XP', desc: '500 ta tajriba balli to\'plang', icon: 'chart', xp: 30, check: s => s.xp >= 500 },
  { id: 'xp_1000', title: '1000 XP', desc: '1000 ta tajriba balli to\'plang', icon: 'chart', xp: 50, check: s => s.xp >= 1000 },
];

let _achCache=null;

function checkAchievements() {
  const earned = getAchievements();
  if(_achCache&&_achCache.earnedCount===earned.length&&_achCache.timer>Date.now()-2000)return[];
  const done = (() => { try { return JSON.parse(localStorage.getItem('eng_done') || '[]') } catch { return [] } })();
  const stats = (() => { try { return JSON.parse(localStorage.getItem('eng_appStats') || '{}') } catch { return {} } })();
  const speakHistory = (() => { try { return JSON.parse(localStorage.getItem('eng_speakHistory') || '[]') } catch { return [] } })();
  const srs = loadStore('srs_data') || {};
  const writing = getWritingHistory();
  const goals = loadStore('dailyGoals') || {};

  const streak = streakOf(stats.activity);

  const monthsDone = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const monthMap = { 1: [1, 2, 3, 4, 5, 6, 7], 2: [8, 9, 10, 11, 12, 13], 3: [14, 15, 16, 17, 18], 4: [19, 20, 21, 22] };
  done.forEach(id => {
    for (const [m, ids] of Object.entries(monthMap)) {
      if (ids.includes(id)) monthsDone[m]++;
    }
  });

  const state = {
    xp: _getXP(),
    doneCount: done.length,
    monthsDone,
    streak,
    speakCount: speakHistory.length,
    srsCount: Object.keys(srs).length,
    writingCount: writing.length,
    perfectQuiz: stats.scores && Object.values(stats.scores).some(s => s >= 100),
    quizCount: stats.scores ? Object.keys(stats.scores).length : 0,
    goalsDone: goals[dayKey()]?.done || false
  };

  const newAchievements = [];
  ACHIEVEMENTS.forEach(a => {
    if (!earned.includes(a.id) && a.check(state)) {
      newAchievements.push(a);
      addAchievement(a.id);
      _addXP(a.xp);
    }
  });

  _achCache={earnedCount:getAchievements().length,timer:Date.now()};
  return newAchievements;
}

function getAchievementStats() {
  const earned = getAchievements();
  return {
    total: ACHIEVEMENTS.length,
    earned: earned.length,
    earnedIds: earned,
    xp: _getXP()
  };
}

/* Yutuq va XP alohida emas, to'liq progress bilan birga yuboriladi (sync.js) */
function syncToServer() {
  if (typeof markDirty !== 'function') return;
  markDirty();
  syncImmediate();
}

/* Yangi yutuqlarni tekshirib, xabar beradi */
function announceAchievements() {
  const n = checkAchievements().length;
  if (!n) return 0;
  window.toast(n + ' ta yangi yutuq ochildi', 'success', 4000);
  syncToServer();
  return n;
}

const ACH_GROUPS = [
  ['Darslar', ['first_lesson', 'five_lessons', 'ten_lessons', 'all_lessons', 'month1', 'month2', 'month3', 'month4']],
  ['Mashq va takrorlash', ['perfect_quiz', 'quiz_10', 'first_speak', 'speak_10', 'srs_50', 'srs_200', 'writing_5']],
  ['Davomiylik va XP', ['streak_3', 'streak_7', 'streak_30', 'goals_done', 'xp_500', 'xp_1000']],
];

function showAchievementsModal() {
  const open = document.getElementById('achModal');
  if (open) { dismissDialog(open); return }
  const earned = getAchievements(), known = ACHIEVEMENTS.filter(a => earned.includes(a.id)).length;
  const row = a => {
    const on = earned.includes(a.id);
    return `<li class="row ach${on ? ' is-on' : ''}">${icon(on ? a.icon : 'lock')}<span class="grow"><b>${a.title}</b><span>${a.desc}</span><span class="vh">${on ? 'Ochilgan' : 'Hali ochilmagan'}</span></span><span class="ach-xp num">+${a.xp} XP</span></li>`;
  };
  openModal({
    id: 'achModal', title: 'Yutuqlar', sheet: true,
    body: `<div class="ach-sum"><span><b class="num">${known}/${ACHIEVEMENTS.length}</b> ochilgan</span><span><b class="num">${_getXP()}</b> XP</span></div>
      <div class="progress" style="--v:${known / ACHIEVEMENTS.length * 100}%"><i></i></div>
      ${ACH_GROUPS.map(([title, ids]) => `<h3 class="ach-h">${title}</h3><ul class="rows">${ids.map(id => row(ACHIEVEMENTS.find(a => a.id === id))).join('')}</ul>`).join('')}`,
  });
}

function showLeaderboardModal() {
  const open = document.getElementById('lbModal');
  if (open) { dismissDialog(open); return }
  const m = openModal({ id: 'lbModal', title: 'Reyting', sheet: true });
  const me = gu() || {};
  const row = (rank, u, mine) => `<li class="row lb${mine ? ' is-now' : ''}"><span class="lb-n num">${rank <= 3 ? icon('medal') : ''}${rank}</span><span class="grow">${esc(u.name || 'Student')}${mine ? ' <span class="muted">(siz)</span>' : ''}</span><span class="badge">${esc(u.level || 'A2')}</span><b class="num">${Number(u.xp) || 0} XP</b></li>`;
  const fail = text => {
    m.body.innerHTML = `<div class="empty" role="alert">${icon('warn')}<h3>Reyting ochilmadi</h3><p>${text}</p><button type="button" class="btn">Qayta urinish</button></div>`;
    m.body.querySelector('.btn').addEventListener('click', load);
  };
  async function load() {
    m.body.innerHTML = '<div role="status"><span class="vh">Yuklanmoqda</span></div>' + '<div class="skeleton lb-sk"></div>'.repeat(5);
    if (!gt()) { m.body.innerHTML = '<div class="empty"><h3>Avval tizimga kiring</h3><p>Reyting faqat kirgan foydalanuvchilarga ko\'rinadi.</p></div>'; return }
    let d;
    try { d = await af('/progress/leaderboard', {}, { silent: true }) }
    catch (e) { console.warn('Reyting olinmadi:', e); fail(navigator.onLine ? 'Birozdan keyin qayta urinib ko\'ring.' : 'Internet aloqasini tekshiring.'); return }
    if (!d) return; // sessiya tugagan: af kirish sahifasiga o'tkazadi
    const list = Array.isArray(d.leaderboard) ? d.leaderboard : [], inList = list.some(u => u.id === me.id);
    if (!list.length) { m.body.innerHTML = `<div class="empty">${icon('trophy')}<h3>Reyting hali bo'sh</h3><p>Birinchi bo'lib XP to'plang.</p></div>`; return }
    m.body.innerHTML = `<ol class="rows">${list.map((u, i) => row(i + 1, u, u.id === me.id)).join('')}${!inList && d.myRank ? row(d.myRank, { name: me.name, level: me.level, xp: d.myXp }, true) : ''}</ol>`;
  }
  load();
}

window.getAchievements = getAchievements;
window.checkAchievements = checkAchievements;
window.getAchievementStats = getAchievementStats;
window.syncToServer = syncToServer;
window.showAchievementsModal = showAchievementsModal;
window.showLeaderboardModal = showLeaderboardModal;
window.announceAchievements = announceAchievements;
