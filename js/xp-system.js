const xpEngine = (() => {
  const X = {
    KEY: 'eng_xp',
    LOG_KEY: 'eng_xpLog',
    DAILY_KEY: 'eng_xpDaily',
    CLAIM_KEY: 'eng_xpClaims',
    CAP: 150
  };

  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } }

  function getTotal() { try { return parseInt(localStorage.getItem(X.KEY)) || 0 } catch { return 0 } }
  function setTotal(v) {
    localStorage.setItem(X.KEY, String(v));
    // Har qanday XP o'zgarishi serverga yuboriladi; sync.js yo'q sahifada faqat belgi qo'yiladi
    if (typeof markDirty === 'function') markDirty(); else if (typeof touchDirty === 'function') touchDirty();
  }
  function addTotal(a) { const n = getTotal() + a; setTotal(n); return n }

  function getLog() { return ls(X.LOG_KEY) || [] }
  function addLog(entry) {
    const log = getLog();
    log.push(entry);
    if (log.length > 500) log.splice(0, log.length - 500);
    localStorage.setItem(X.LOG_KEY, JSON.stringify(log));
  }

  function today() { return new Date().toISOString().split('T')[0] }

  function getDaily() {
    const d = ls(X.DAILY_KEY);
    if (d && d.date === today()) return d;
    return { date: today(), total: 0, sources: {} }
  }
  function saveDaily(d) { localStorage.setItem(X.DAILY_KEY, JSON.stringify(d)) }

  function canEarn(source) {
    const d = getDaily();
    if (d.total >= X.CAP) return false;
    const limits = { chat: 10, flashcard: 30 };
    if (limits[source] && (d.sources[source] || 0) >= limits[source]) return false;
    return true;
  }

  function trackDaily(source, amount) {
    const d = getDaily();
    d.total += amount;
    d.sources[source] = (d.sources[source] || 0) + 1;
    saveDaily(d);
  }

  function award(source, amount, detail) {
    if (amount <= 0) return 0;
    if (!canEarn(source)) return 0;
    const capped = Math.min(amount, X.CAP - getDaily().total);
    if (capped <= 0) return 0;
    const total = addTotal(capped);
    trackDaily(source, capped);
    addLog({ date: today(), source, amount: capped, detail, ts: Date.now() });
    showXpPopup(`+${capped} XP`, detail || source);
    return capped;
  }

  function showXpPopup(text, detail) {
    const el = document.createElement('div');
    el.style.cssText = `
      position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);
      z-index:9999;background:linear-gradient(135deg,#C9A96E,#E8C98A);
      color:#08090C;padding:14px 28px;border-radius:16px;
      font-family:'DM Sans',sans-serif;font-weight:700;font-size:18px;
      box-shadow:0 8px 32px rgba(201,169,110,.4);
      pointer-events:none;text-align:center;transition:all .5s cubic-bezier(.34,1.56,.64,1);
    `;
    el.textContent = text;
    if (detail) {
      const sub = document.createElement('div');
      sub.style.cssText = 'font-size:11px;font-weight:400;opacity:.7;margin-top:2px';
      sub.textContent = detail;
      el.appendChild(sub);
    }
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.transform = 'translate(-50%,-50%) scale(1)'; el.style.opacity = '1' });
    setTimeout(() => {
      el.style.transform = 'translate(-50%,-70%) scale(.8)';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 500);
    }, 1500);
  }

  const LEVELS = [
    { min: 0, title: 'A2 Boshlovchi', icon: '🌱' },
    { min: 100, title: 'A2+ O\'rganuvchi', icon: '🌿' },
    { min: 300, title: 'B1 Bilimdon', icon: '🌳' },
    { min: 600, title: 'B1+ Tajribali', icon: '🔥' },
    { min: 1000, title: 'B2 Mohir', icon: '💪' },
    { min: 1500, title: 'B2+ Mutaxassis', icon: '⚡' },
    { min: 2200, title: 'C1 Usta', icon: '👑' },
    { min: 3500, title: 'C1+ Afsona', icon: '💎' },
  ];

  function getLevel(xp) {
    const v = xp != null ? xp : getTotal();
    let l = LEVELS[0];
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (v >= LEVELS[i].min) { l = LEVELS[i]; break }
    }
    const nextIdx = LEVELS.indexOf(l) + 1;
    const next = LEVELS[nextIdx];
    return {
      ...l, index: LEVELS.indexOf(l),
      progress: next ? Math.min((v - l.min) / (next.min - l.min) * 100, 99.9) : 100,
      nextTitle: next ? next.title : null, nextMin: next ? next.min : null,
      xpToNext: next ? next.min - v : 0
    }
  }

  function getWeekly() {
    const log = getLog();
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const weekStr = weekAgo.toISOString().split('T')[0];
    return log.filter(e => e.date >= weekStr).reduce((s, e) => s + e.amount, 0);
  }

  function getTodayXP() { return getDaily().total }

  function getStats() {
    return {
      total: getTotal(), today: getTodayXP(), weekly: getWeekly(),
      level: getLevel(), dailyCap: X.CAP, dailyLeft: X.CAP - getTodayXP(),
      log: getLog().slice(-50).reverse()
    }
  }

  function getSources() {
    const log = getLog(); const map = {};
    log.forEach(e => { map[e.source] = (map[e.source] || 0) + e.amount });
    return map;
  }

  /* ── Per-Lesson Claim System ── */
  function getClaims() { return ls(X.CLAIM_KEY) || {} }
  function saveClaims(c) { localStorage.setItem(X.CLAIM_KEY, JSON.stringify(c)) }

  function canClaim(lessonId, activityId) {
    if (!lessonId) return true;
    const claims = getClaims();
    const key = lessonId + '_' + activityId;
    return !claims[key];
  }

  function isClaimed(lessonId, activityId) {
    return !canClaim(lessonId, activityId);
  }

  function markClaimed(lessonId, activityId) {
    const claims = getClaims();
    claims[lessonId + '_' + activityId] = 1;
    saveClaims(claims);
  }

  function awardOnce(lessonId, activityId, source, amount, detail) {
    if (!canClaim(lessonId, activityId)) return 0;
    if (amount <= 0) return 0;
    const result = award(source, amount, detail);
    if (result > 0) markClaimed(lessonId, activityId);
    return result;
  }

  /* ── Lesson-Scroll Detection for Theory ── */
  let theoryScrollFired = {};
  function observeTheoryScroll(lessonId) {
    if (theoryScrollFired[lessonId]) return;
    const panel = document.getElementById('panel-theory');
    if (!panel) return;
    let fired = false;
    const handler = function() {
      if (fired) return;
      const scrollBottom = panel.scrollHeight - panel.scrollTop - panel.clientHeight;
      if (scrollBottom < 60) {
        fired = true;
        theoryScrollFired[lessonId] = true;
        awardOnce(lessonId, 'theory_scroll', 'theory', 2, 'Nazariya o\'qildi (scroll)');
        panel.removeEventListener('scroll', handler);
      }
    };
    panel.addEventListener('scroll', handler, { passive: true });
    setTimeout(() => { if (!fired) { panel.removeEventListener('scroll', handler) } }, 60000);
  }

  /* ── Audio Click Tracking for Examples ── */
  let examplesAudioFired = {};
  function trackExampleAudio(lessonId) {
    if (examplesAudioFired[lessonId]) return;
    const handler = function(e) {
      const btn = e.target.closest('[onclick*="speakText"]');
      if (btn) {
        examplesAudioFired[lessonId] = true;
        awardOnce(lessonId, 'examples_audio', 'examples', 2, 'Misollar tinglandi');
        document.removeEventListener('click', handler);
      }
    };
    document.addEventListener('click', handler);
    setTimeout(() => { document.removeEventListener('click', handler) }, 60000);
  }

  const RULES = {
    theory: { amount: 2, source: 'theory', desc: 'Nazariyani o\'qish' },
    examples: { amount: 2, source: 'examples', desc: 'Misollarni ko\'rish' },
    exercise: { amount: 3, source: 'exercise', desc: 'Mashq natijasi', scalePerf: true, bonus80: 5 },
    quiz: { amount: 3, source: 'quiz', desc: 'Test topshirish', scale: true },
    quizPerfect: { amount: 5, source: 'quiz_perfect', desc: 'Mukammal test' },
    lessonDone: { amount: 5, source: 'lesson_done', desc: 'Darsni tugatish' },
    speaking: { amount: 1, source: 'speaking', desc: 'Speaking yozish' },
    speakingScore: { amount: 2, source: 'speaking_score', desc: 'Speaking baholash', scalePerf: true },
    speakingHigh: { amount: 5, source: 'speaking_high', desc: 'Yuqori speaking ball' },
    drill: { amount: 2, source: 'drill', desc: 'Drill mashq' },
    pronunciation: { amount: 1, source: 'pronunciation', desc: 'Talaffuz urinish' },
    pronCorrect: { amount: 3, source: 'pron_correct', desc: 'To\'g\'ri talaffuz' },
    dialogue: { amount: 2, source: 'dialogue', desc: 'Dialogue o\'qish' },
    listening: { amount: 5, source: 'listening', desc: 'Listening test', scalePerf: true },
    listeningHigh: { amount: 5, source: 'listening_high', desc: 'Yuqori listening natija' },
    srs: { amount: 1, source: 'srs', desc: 'SRS takrorlash', scalePerf: true },
    flashcard: { amount: 2, source: 'flashcard', desc: 'Flashcard o\'rganish' },
    aiChat: { amount: 1, source: 'chat', desc: 'AI bilan chat' },
    writing: { amount: 2, source: 'writing', desc: 'Writing yozish', scalePerf: true },
    writingScore: { amount: 3, source: 'writing_score', desc: 'Writing baholash', scalePerf: true },
    grammarCheck: { amount: 3, source: 'grammar', desc: 'Grammatikani tekshirish' },
    streak: { amount: 2, source: 'streak', desc: 'Streak bonusi' },
    daily: { amount: 5, source: 'daily', desc: 'Kunlik topshiriq' },
  };

  return {
    getTotal, getLevel, getWeekly, getTodayXP, getStats, getSources, getLog,
    addTotal, award, awardOnce, RULES, LEVELS, getDaily, canEarn,
    canClaim, isClaimed, markClaimed,
    observeTheoryScroll, trackExampleAudio
  }
})();

window.xpEngine = xpEngine;

window.getXP = function() { return xpEngine.getTotal() };
window.setXP = function(v) { xpEngine.addTotal(v - xpEngine.getTotal()) };
window.addXP = function(a) { xpEngine.addTotal(a); return xpEngine.getTotal() };

(function checkStreakBonus() {
  try {
    const stats = JSON.parse(localStorage.getItem('eng_appStats') || '{}');
    const activity = stats.activity || {};
    const today = new Date().toISOString().split('T')[0];
    let streak = 0;
    for (let i = 0; ; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = d.toISOString().split('T')[0];
      if (activity[k]) streak++;
      else break;
    }
    const bonusKey = 'eng_streakBonus_' + today;
    if (streak >= 3 && !localStorage.getItem(bonusKey)) {
      const bonus = Math.min(streak, 30) * 2;
      xpEngine.award('streak', bonus, `${streak} kunlik streak bonusi`);
      localStorage.setItem(bonusKey, '1');
    }
  } catch (e) {console.warn('Streak bonus check failed:',e)}
})();
