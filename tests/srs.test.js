import { describe, it, expect, beforeEach } from 'vitest';

const LS = 'eng_';

// Minimal re-implementation of SRS functions for testing
const SRS_KEY = LS + 'srs_data';

function srsLoad() {
  try { return JSON.parse(localStorage.getItem(SRS_KEY) || '{}'); } catch { return {}; }
}
function srsSave(d) { localStorage.setItem(SRS_KEY, JSON.stringify(d)); }

function srsGet(lessonId, word) {
  const d = srsLoad(), key = lessonId + '_' + word;
  if (!d[key]) d[key] = { lessonId, word, ef: 2.5, interval: 0, rep: 0, nextDate: new Date().toISOString().split('T')[0], lastRating: null };
  return d[key];
}

function srsReview(lessonId, word, rating) {
  const d = srsLoad(), key = lessonId + '_' + word, c = d[key] || srsGet(lessonId, word);
  if (rating >= 3) {
    if (c.rep === 0) c.interval = 1;
    else if (c.rep === 1) c.interval = 6;
    else c.interval = Math.round(c.interval * c.ef);
    c.rep++;
  } else { c.rep = 0; c.interval = 1; }
  c.ef = c.ef + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02));
  if (c.ef < 1.3) c.ef = 1.3;
  const n = new Date(); n.setDate(n.getDate() + c.interval);
  c.nextDate = n.toISOString().split('T')[0];
  c.lastRating = rating;
  c.lastReview = new Date().toISOString();
  d[key] = c; srsSave(d);
}

function srsDueCount() {
  const t = new Date().toISOString().split('T')[0];
  return Object.values(srsLoad()).filter(c => c.nextDate <= t).length;
}

function srsDueCards() {
  const t = new Date().toISOString().split('T')[0];
  return Object.values(srsLoad()).filter(c => c.nextDate <= t);
}

describe('SRS SM-2 Algorithm', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('srsGet should create a new card with default values', () => {
    const card = srsGet(1, 'hello');
    expect(card.lessonId).toBe(1);
    expect(card.word).toBe('hello');
    expect(card.ef).toBe(2.5);
    expect(card.interval).toBe(0);
    expect(card.rep).toBe(0);
    expect(card.lastRating).toBeNull();
  });

  it('srsReview with rating 5 should increase interval and EF', () => {
    srsReview(1, 'hello', 5);
    const card = srsGet(1, 'hello');
    expect(card.rep).toBe(1);
    expect(card.interval).toBe(1);
    expect(card.ef).toBeGreaterThan(2.5);
  });

  it('srsReview with rating 4 on second review should increase interval', () => {
    srsReview(1, 'hello', 4);
    srsReview(1, 'hello', 4);
    const card = srsGet(1, 'hello');
    expect(card.rep).toBe(2);
    expect(card.interval).toBe(6);
  });

  it('srsReview with rating 0 should reset reps and interval', () => {
    srsReview(1, 'hello', 5);
    srsReview(1, 'hello', 0);
    const card = srsGet(1, 'hello');
    expect(card.rep).toBe(0);
    expect(card.interval).toBe(1);
    expect(card.ef).toBeLessThan(2.5);
  });

  it('EF should never go below 1.3', () => {
    for (let i = 0; i < 20; i++) {
      srsReview(1, 'hello', 0);
    }
    const card = srsGet(1, 'hello');
    expect(card.ef).toBeGreaterThanOrEqual(1.3);
  });

  it('srsDueCount should return 0 when no cards exist', () => {
    expect(srsDueCount()).toBe(0);
  });

  it('srsDueCount should count cards due for review', () => {
    srsReview(1, 'hello', 5);
    // Just reviewed, nextDate is today+1, so due count should be 0
    expect(srsDueCount()).toBe(0);

    // Create an overdue card manually
    const d = srsLoad();
    d['2_world'] = { lessonId: 2, word: 'world', ef: 2.5, interval: 1, rep: 1, nextDate: '2020-01-01', lastRating: 3 };
    srsSave(d);
    expect(srsDueCount()).toBe(1);
  });

  it('srsDueCards should return overdue cards', () => {
    const d = srsLoad();
    d['2_world'] = { lessonId: 2, word: 'world', ef: 2.5, interval: 1, rep: 1, nextDate: '2020-01-01', lastRating: 3 };
    srsSave(d);
    const due = srsDueCards();
    expect(due).toHaveLength(1);
    expect(due[0].word).toBe('world');
  });
});

describe('Quiz SRS (SM-2 for errors)', () => {
  const QZ_KEY = LS + 'quizSRS';
  function qzLoad() { try { return JSON.parse(localStorage.getItem(QZ_KEY) || '{}'); } catch { return {}; } }
  function qzSave(d) { localStorage.setItem(QZ_KEY, JSON.stringify(d)); }

  function qzTrack(lessonId, qi, correct) {
    const d = qzLoad(), key = lessonId + '_q' + qi;
    if (!d[key]) d[key] = { lessonId, qi, ef: 2.5, interval: 0, rep: 0, nextDate: new Date().toISOString().split('T')[0], wrongCount: 0 };
    const c = d[key];
    if (correct) { c.rep++; c.interval = Math.max(1, Math.round(c.interval * 1.5)); }
    else { c.wrongCount++; c.rep = 0; c.interval = 1; c.ef = Math.max(1.3, c.ef - 0.2); }
    const n = new Date(); n.setDate(n.getDate() + c.interval);
    c.nextDate = n.toISOString().split('T')[0];
    d[key] = c; qzSave(d);
  }

  function qzGetDue() {
    const t = new Date().toISOString().split('T')[0];
    return Object.values(qzLoad()).filter(c => c.nextDate <= t);
  }

  function qzGetWrongCount() {
    return Object.values(qzLoad()).filter(c => c.wrongCount > 0).length;
  }

  beforeEach(() => {
    localStorage.clear();
  });

  it('qzTrack should create a new entry for wrong answer', () => {
    qzTrack(1, 0, false);
    const d = qzLoad();
    expect(d['1_q0']).toBeDefined();
    expect(d['1_q0'].wrongCount).toBe(1);
    expect(d['1_q0'].rep).toBe(0);
    expect(d['1_q0'].ef).toBe(2.3);
  });

  it('qzTrack should increase rep for correct answer', () => {
    qzTrack(1, 0, true);
    const d = qzLoad();
    expect(d['1_q0'].rep).toBe(1);
    expect(d['1_q0'].wrongCount).toBe(0);
  });

  it('qzGetWrongCount should count items with wrongCount > 0', () => {
    qzTrack(1, 0, false);
    qzTrack(1, 1, true);
    qzTrack(1, 2, false);
    expect(qzGetWrongCount()).toBe(2);
  });

  it('qzGetDue should return overdue quiz items', () => {
    const d = qzLoad();
    d['1_q0'] = { lessonId: 1, qi: 0, ef: 2.5, interval: 1, rep: 0, nextDate: '2020-01-01', wrongCount: 1 };
    qzSave(d);
    const due = qzGetDue();
    expect(due).toHaveLength(1);
    expect(due[0].lessonId).toBe(1);
  });
});

describe('Speaking Progression', () => {
  const SP_KEY = LS + 'speakHistory';
  function getSpeakHistory() {
    try { return JSON.parse(localStorage.getItem(SP_KEY) || '[]'); } catch { return []; }
  }

  function getSpeakProgression() {
    const s = getSpeakHistory();
    const total = s.filter(h => h.status === 'done').length;
    const totalWords = s.reduce((a, h) => a + (h.words || 0), 0);
    if (total === 0) return { level: 1, title: '🔤 Beginner' };
    if (total < 5 || totalWords < 50) return { level: 2, title: '🔤 Sentence' };
    if (total < 15 || totalWords < 200) return { level: 3, title: '📝 Paragraph' };
    if (total < 30 || totalWords < 500) return { level: 4, title: '🎤 Monologue' };
    return { level: 5, title: '💬 Dialogue Master' };
  }

  beforeEach(() => {
    localStorage.clear();
  });

  it('should return level 1 for no history', () => {
    const p = getSpeakProgression();
    expect(p.level).toBe(1);
    expect(p.title).toBe('🔤 Beginner');
  });

  it('should return level 2 for 3 sessions with words', () => {
    const h = [
      { status: 'done', words: 20 },
      { status: 'done', words: 15 },
      { status: 'done', words: 10 },
    ];
    localStorage.setItem(SP_KEY, JSON.stringify(h));
    const p = getSpeakProgression();
    expect(p.level).toBe(2);
  });

  it('should return level 5 for 30+ sessions with 500+ words', () => {
    const h = Array.from({ length: 30 }, () => ({ status: 'done', words: 20 }));
    localStorage.setItem(SP_KEY, JSON.stringify(h));
    const p = getSpeakProgression();
    expect(p.level).toBe(5);
    expect(p.title).toBe('💬 Dialogue Master');
  });

  it('should ignore non-done sessions', () => {
    const h = [
      { status: 'pending', words: 100 },
      { status: 'cancelled', words: 100 },
    ];
    localStorage.setItem(SP_KEY, JSON.stringify(h));
    const p = getSpeakProgression();
    expect(p.level).toBe(1);
  });
});
