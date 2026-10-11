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
  { id: 'first_lesson', title: 'Birinchi dars', desc: '1 ta darsni tugating', icon: '🎓', xp: 10, check: s => s.doneCount >= 1 },
  { id: 'five_lessons', title: 'Bilimdon', desc: '5 ta darsni tugating', icon: '📚', xp: 20, check: s => s.doneCount >= 5 },
  { id: 'ten_lessons', title: 'Dars ustasi', desc: '10 ta darsni tugating', icon: '📖', xp: 30, check: s => s.doneCount >= 10 },
  { id: 'all_lessons', title: 'Barcha darslar', desc: '22 ta darsni tugating', icon: '👑', xp: 50, check: s => s.doneCount >= 22 },
  { id: 'month1', title: 'A2 Asos', desc: '1-oydagi 7 ta darsni tugating', icon: '🏗️', xp: 25, check: s => s.monthsDone[1] >= 7 },
  { id: 'month2', title: 'B1 Rivojlanish', desc: '2-oydagi 6 ta darsni tugating', icon: '🏠', xp: 25, check: s => s.monthsDone[2] >= 6 },
  { id: 'month3', title: 'B1+ Chuqurlashtirish', desc: '3-oydagi 5 ta darsni tugating', icon: '🚀', xp: 25, check: s => s.monthsDone[3] >= 5 },
  { id: 'month4', title: 'B2 Mustahkamlash', desc: '4-oydagi 4 ta darsni tugating', icon: '💎', xp: 25, check: s => s.monthsDone[4] >= 4 },
  { id: 'perfect_quiz', title: 'Mukammal test', desc: 'Testdan 100% oling', icon: '🎯', xp: 15, check: s => s.perfectQuiz },
  { id: 'first_speak', title: 'Birinchi suhbat', desc: '1 marta speaking qiling', icon: '🎤', xp: 10, check: s => s.speakCount >= 1 },
  { id: 'speak_10', title: 'Gapdon', desc: '10 marta speaking qiling', icon: '🗣️', xp: 25, check: s => s.speakCount >= 10 },
  { id: 'streak_3', title: '3 kunlik streak', desc: '3 kun ketma-ket o\'qing', icon: '🔥', xp: 15, check: s => s.streak >= 3 },
  { id: 'streak_7', title: '7 kunlik streak', desc: '7 kun ketma-ket o\'qing', icon: '🔥🔥', xp: 30, check: s => s.streak >= 7 },
  { id: 'streak_30', title: '30 kunlik streak', desc: '30 kun ketma-ket o\'qing', icon: '💪', xp: 100, check: s => s.streak >= 30 },
  { id: 'srs_50', title: 'SRS yulduzi', desc: '50 ta SRS kartani ko\'rib chiqing', icon: '🧠', xp: 20, check: s => s.srsCount >= 50 },
  { id: 'srs_200', title: 'SRS ustasi', desc: '200 ta SRS kartani ko\'rib chiqing', icon: '🧠✨', xp: 40, check: s => s.srsCount >= 200 },
  { id: 'writing_5', title: 'Yozuvchi', desc: '5 ta writing mashq qiling', icon: '✍️', xp: 20, check: s => s.writingCount >= 5 },
  { id: 'quiz_10', title: 'Test yigiti', desc: '10 ta test topshiring', icon: '📝', xp: 20, check: s => s.quizCount >= 10 },
  { id: 'goals_done', title: 'Maqsadli inson', desc: 'Barcha kunlik maqsadlarni bajaring', icon: '⭐', xp: 30, check: s => s.goalsDone },
  { id: 'xp_500', title: '500 XP', desc: '500 ta tajriba balli to\'plang', icon: '🏅', xp: 30, check: s => s.xp >= 500 },
  { id: 'xp_1000', title: '1000 XP', desc: '1000 ta tajriba balli to\'plang', icon: '🏆', xp: 50, check: s => s.xp >= 1000 },
];

let _achCache=null;

function checkAchievements() {
  const earned = getAchievements();
  if(_achCache&&_achCache.earnedCount===earned.length&&_achCache.timer>Date.now()-2000)return[];
  const done = (() => { try { return JSON.parse(localStorage.getItem('eng_done') || '[]') } catch { return [] } })();
  const stats = (() => { try { return JSON.parse(localStorage.getItem('eng_appStats') || '{}') } catch { return {} } })();
  const speakHistory = (() => { try { return JSON.parse(localStorage.getItem('eng_speakHistory') || '[]') } catch { return [] } })();
  const srs = (() => { try { return JSON.parse(localStorage.getItem('srs_data') || '{}') } catch { return {} } })();
  const writing = (() => { try { return JSON.parse(localStorage.getItem('writingJournal') || '[]') } catch { return [] } })();
  const goals = (() => { try { return JSON.parse(localStorage.getItem('dailyGoals') || '{}') } catch { return {} } })();

  const today = new Date().toISOString().split('T')[0];
  const streak = (() => {
    let r = 0;
    for (let i = 0; ; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = d.toISOString().split('T')[0];
      if (stats.activity?.[k]) r++;
      else break;
    }
    return r;
  })();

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
    goalsDone: goals[today]?.done || false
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

function syncToServer() {
  const token = (() => { try { return localStorage.getItem('eng_token') || localStorage.getItem('token') } catch { return null } })();
  if (!token) return;
  const xp = _getXP();
  const achievements = getAchievements();
  fetch(API+'/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify({ xp, achievements })
  }).catch(() => {});
}

function showAchievementsModal() {
  const earned = getAchievements();
  const stats = getAchievementStats();
  const s = _getXP();

  let modal = document.getElementById('achModal');
  if (modal) { modal.remove(); return }

  modal = document.createElement('div');
  modal.id = 'achModal';
  modal.style.cssText = 'position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)';

  const groups = [
    { title: '📚 Darslar', items: ACHIEVEMENTS.filter(a => ['first_lesson','five_lessons','ten_lessons','all_lessons','month1','month2','month3','month4'].includes(a.id)) },
    { title: '🎯 Test & Speaking', items: ACHIEVEMENTS.filter(a => ['perfect_quiz','quiz_10','first_speak','speak_10','srs_50','srs_200','writing_5'].includes(a.id)) },
    { title: '🔥 Streak & XP', items: ACHIEVEMENTS.filter(a => ['streak_3','streak_7','streak_30','xp_500','xp_1000','goals_done'].includes(a.id)) },
  ];

  modal.innerHTML = `
    <div style="max-width:560px;width:100%;max-height:90vh;overflow-y:auto;background:var(--bg2);border:1px solid var(--border2);border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.5);animation:panelIn .3s ease">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:1.2rem 1.4rem .6rem;border-bottom:1px solid var(--border2);position:sticky;top:0;background:var(--bg2);z-index:1;border-radius:20px 20px 0 0">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:15px;font-weight:600;color:var(--text)">🏆 Yutuqlar</span>
          <span style="font-size:11px;background:var(--bg4);padding:3px 10px;border-radius:10px;color:var(--gold);font-weight:600">${stats.earned}/${stats.total}</span>
          <span style="font-size:11px;background:rgba(201,169,110,.1);padding:3px 10px;border-radius:10px;color:var(--gold);font-weight:600">⭐ ${s} XP</span>
        </div>
        <button class="toolbar-btn" onclick="document.getElementById('achModal')?.remove()" style="width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px">✕</button>
      </div>
      <div style="padding:1rem 1.4rem 1.4rem;display:flex;flex-direction:column;gap:1rem">
        ${groups.map(g => `
          <div style="background:var(--bg3);border:1px solid var(--border2);border-radius:16px;padding:1rem 1.2rem">
            <div style="font-size:12px;font-weight:600;color:var(--gold);margin-bottom:.6rem">${g.title}</div>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${g.items.map(a => {
                const isEarned = earned.includes(a.id);
                return `<div style="display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:10px;background:${isEarned ? 'rgba(74,222,128,.06)' : 'var(--bg4)'};border:1px solid ${isEarned ? 'rgba(74,222,128,.12)' : 'transparent'};opacity:${isEarned ? 1 : .45}">
                  <span style="font-size:20px">${isEarned ? a.icon : '🔒'}</span>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:13px;font-weight:600;color:${isEarned ? 'var(--text)' : 'var(--text3)'}">${a.title}</div>
                    <div style="font-size:11px;color:var(--text3)">${a.desc}</div>
                  </div>
                  <span style="font-size:10px;background:${isEarned ? 'rgba(201,169,110,.12)' : 'var(--bg3)'};padding:2px 8px;border-radius:6px;color:var(--gold);font-weight:600;white-space:nowrap">+${a.xp} XP</span>
                  ${isEarned ? '<span style="font-size:14px">✅</span>' : ''}
                </div>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
  document.body.appendChild(modal);
}

function showLeaderboardModal() {
  let modal = document.getElementById('lbModal');
  if (modal) { modal.remove(); return }

  modal = document.createElement('div');
  modal.id = 'lbModal';
  modal.style.cssText = 'position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)';
  modal.innerHTML = `
    <div style="max-width:480px;width:100%;max-height:90vh;overflow-y:auto;background:var(--bg2);border:1px solid var(--border2);border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.5);animation:panelIn .3s ease">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:1.2rem 1.4rem .6rem;border-bottom:1px solid var(--border2);position:sticky;top:0;background:var(--bg2);z-index:1;border-radius:20px 20px 0 0">
        <span style="font-size:15px;font-weight:600;color:var(--text)">🏆 Reyting</span>
        <button class="toolbar-btn" onclick="document.getElementById('lbModal')?.remove()" style="width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px">✕</button>
      </div>
      <div id="lbContent" style="padding:1rem 1.4rem;text-align:center;color:var(--text3);font-size:13px">
        <div class="di-dot" style="margin:0 auto 8px"></div>
        Yuklanmoqda...
      </div>
    </div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
  document.body.appendChild(modal);

  const token = (() => { try { return localStorage.getItem('eng_token') || localStorage.getItem('token') } catch { return null } })();
  if (!token) {
    document.getElementById('lbContent').innerHTML = '<span style="color:var(--text3)">Reytingni ko\'rish uchun tizimga kiring</span>';
    return;
  }

  fetch(API+'/progress/leaderboard', {
    headers: { 'Authorization': 'Bearer ' + token }
  })
    .then(r => r.json())
    .then(d => {
      const el = document.getElementById('lbContent');
      if (!el) return;
      const top3 = ['🥇', '🥈', '🥉'];
      const myXp = d.myXp || 0;
      const myRank = d.myRank || '-';
      el.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;padding:8px 12px;background:var(--bg4);border:1px solid var(--border2);border-radius:12px">
          <span style="font-size:12px;color:var(--text3)">Sizning reytingingiz</span>
          <span style="font-size:14px;font-weight:700;color:var(--gold)}">#${myRank} · ⭐ ${myXp} XP</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px">
          ${(d.leaderboard || []).map((u, i) => {
            const isMe = u.id === (() => { try { return JSON.parse(localStorage.getItem('eng_user') || '{}').id } catch { return null } })();
            return `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:${isMe ? 'rgba(201,169,110,.08)' : 'transparent'};border:1px solid ${isMe ? 'rgba(201,169,110,.15)' : 'transparent'}">
              <span style="font-size:16px;min-width:28px;text-align:center;font-weight:700;color:${i < 3 ? 'var(--gold)' : 'var(--text3)'}">${i < 3 ? top3[i] : '#' + (i + 1)}</span>
              <span style="font-size:14px;font-weight:600;color:var(--text);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.name || 'Student')}</span>
              <span style="font-size:11px;padding:2px 8px;border-radius:6px;background:rgba(45,212,176,.08);color:var(--teal);font-weight:600">${esc(u.level || 'A2')}</span>
              <span style="font-size:12px;color:var(--gold);font-weight:700;font-family:var(--font-mono);min-width:60px;text-align:right">⭐ ${u.xp || 0}</span>
            </div>`;
          }).join('') || '<div style="text-align:center;padding:2rem;color:var(--text3)">Hali reyting yo\'q</div>'}
        </div>`;
    })
    .catch(() => {
      const el = document.getElementById('lbContent');
      if (el) el.innerHTML = '<span style="color:var(--red)">Xatolik yuz berdi</span>';
    });
}

window.getAchievements = getAchievements;
window.checkAchievements = checkAchievements;
window.getAchievementStats = getAchievementStats;
window.syncToServer = syncToServer;
window.showAchievementsModal = showAchievementsModal;
window.showLeaderboardModal = showLeaderboardModal;
