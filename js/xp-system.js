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

  function today() { return dayKey() }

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
    el.className = 'xp-pop';
    el.setAttribute('role', 'status');
    el.textContent = text;
    if (detail) el.appendChild(document.createElement('small')).textContent = detail;
    document.body.appendChild(el);
    placeXpPop();
    setTimeout(() => el.remove(), 2000);
  }

  /* Belgi pastdan boshlab birinchi bo'sh joyga qo'yiladi: sarlavha, tugma, havola, maydon va xabarchani yopmaydi.
     Bunday joy bo'lmasa, panellar va xabarchalardan yuqoriga. Xabarcha 12px pastdan suzib chiqadi, shuning uchun 16px zaxira */
  const POP_BARS = '.top-bar,.bottom-nav,.lp-head,.lp-foot,.modal-head,.modal-foot';
  const POP_BUSY = 'h1,h2,h3,h4,h5,h6,button,a,input,select,textarea,summary';
  function placeXpPop() {
    const scope = [...document.querySelectorAll('body > :is([id$="Modal"],.modal,.daily-overlay)')].pop() || document;
    const boxes = (root, sel) => [...root.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(b => b.width && b.height);
    const W = window.innerWidth, H = window.innerHeight, fixed = [...boxes(scope, POP_BARS), ...boxes(document, '.toast').map(b => ({ left: b.left, right: b.right, top: b.top - 16, bottom: b.bottom }))], busy = boxes(scope, POP_BUSY);
    document.querySelectorAll('.xp-pop').forEach(el => {
      const w = el.offsetWidth, h = el.offsetHeight;
      const find = taken => {
        for (let y = H - h - 12; y > 8; y -= 6)
          for (const x of [12, W - w - 12, (W - w) / 2])
            if (!taken.some(b => b.right > x - 4 && b.left < x + w + 4 && b.bottom > y - 4 && b.top < y + h + 4)) return [x, y];
      };
      const at = find([...fixed, ...busy]) || find(fixed);
      if (!at) return;
      el.style.left = at[0] + 'px'; el.style.top = at[1] + 'px'; el.style.bottom = 'auto';
      fixed.push({ left: at[0], right: at[0] + w, top: at[1], bottom: at[1] + h });
    });
  }
  window.placeXpPop = placeXpPop;

  const LEVELS = [
    { min: 0, title: 'A2 Boshlovchi' },
    { min: 100, title: 'A2+ O\'rganuvchi' },
    { min: 300, title: 'B1 Bilimdon' },
    { min: 600, title: 'B1+ Tajribali' },
    { min: 1000, title: 'B2 Mohir' },
    { min: 1500, title: 'B2+ Mutaxassis' },
    { min: 2200, title: 'C1 Usta' },
    { min: 3500, title: 'C1+ Afsona' },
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
    const weekStr = dayKey(weekAgo);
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

  const RULES = {
    theory: { amount: 2, source: 'theory', desc: 'Nazariyani o\'qish' },
    examples: { amount: 2, source: 'examples', desc: 'Misollarni ko\'rish' },
    exercise: { amount: 3, source: 'exercise', desc: 'Mashq natijasi', scalePerf: true, bonus80: 5 },
    quiz: { amount: 3, source: 'quiz', desc: 'Test topshirish', scale: true },
    quizPerfect: { amount: 5, source: 'quiz_perfect', desc: 'Mukammal test' },
    lessonDone: { amount: 5, source: 'lesson_done', desc: 'Darsni tugatish' },
    speaking: { amount: 1, source: 'speaking', desc: 'Gapirish mashqi' },
    speakingScore: { amount: 2, source: 'speaking_score', desc: 'Gapirishni baholash', scalePerf: true },
    speakingHigh: { amount: 5, source: 'speaking_high', desc: 'Gapirishda yuqori ball' },
    drill: { amount: 2, source: 'drill', desc: 'Drill mashq' },
    pronunciation: { amount: 1, source: 'pronunciation', desc: 'Talaffuz urinish' },
    pronCorrect: { amount: 3, source: 'pron_correct', desc: 'To\'g\'ri talaffuz' },
    dialogue: { amount: 2, source: 'dialogue', desc: 'Dialogue o\'qish' },
    listening: { amount: 5, source: 'listening', desc: 'Listening test', scalePerf: true },
    listeningHigh: { amount: 5, source: 'listening_high', desc: 'Yuqori listening natija' },
    srs: { amount: 1, source: 'srs', desc: 'So\'z takrorlash', scalePerf: true },
    flashcard: { amount: 2, source: 'flashcard', desc: 'So\'z kartalari' },
    aiChat: { amount: 1, source: 'chat', desc: 'AI bilan chat' },
    writing: { amount: 2, source: 'writing', desc: 'Yozish mashqi', scalePerf: true },
    writingScore: { amount: 3, source: 'writing_score', desc: 'Yozishni baholash', scalePerf: true },
    grammarCheck: { amount: 3, source: 'grammar', desc: 'Grammatikani tekshirish' },
    streak: { amount: 2, source: 'streak', desc: 'Ketma-ket kunlar bonusi' },
    daily: { amount: 5, source: 'daily', desc: 'Kunlik topshiriq' },
  };

  return {
    getTotal, getLevel, getWeekly, getTodayXP, getStats, getSources, getLog,
    addTotal, award, awardOnce, RULES, LEVELS, getDaily, canEarn,
    canClaim, isClaimed, markClaimed
  }
})();

window.xpEngine = xpEngine;

window.getXP = function() { return xpEngine.getTotal() };
window.setXP = function(v) { xpEngine.addTotal(v - xpEngine.getTotal()) };
window.addXP = function(a) { xpEngine.addTotal(a); return xpEngine.getTotal() };

(function checkStreakBonus() {
  // Kirish sahifalarida storage-migrate.js yo'q: bonus faqat ilovaning o'zida beriladi
  if (typeof streakOf !== 'function') return;
  try {
    const stats = JSON.parse(localStorage.getItem('eng_appStats') || '{}');
    const activity = stats.activity || {};
    const streak = streakOf(activity);
    const bonusKey = 'eng_streakBonus_' + dayKey();
    if (streak >= 3 && !localStorage.getItem(bonusKey)) {
      const bonus = Math.min(streak, 30) * 2;
      xpEngine.award('streak', bonus, `${streak} kun ketma-ket: bonus`);
      localStorage.setItem(bonusKey, '1');
    }
  } catch (e) {console.warn('Streak bonus check failed:',e)}
})();
