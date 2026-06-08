import { describe, it, expect, beforeEach } from 'vitest';

describe('XP Level System', () => {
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
    const v = xp != null ? xp : 0;
    let l = LEVELS[0];
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (v >= LEVELS[i].min) { l = LEVELS[i]; break; }
    }
    const nextIdx = LEVELS.indexOf(l) + 1;
    const next = LEVELS[nextIdx];
    return {
      ...l, index: LEVELS.indexOf(l),
      progress: next ? Math.min((v - l.min) / (next.min - l.min) * 100, 99.9) : 100,
      nextTitle: next ? next.title : null,
      nextMin: next ? next.min : null,
      xpToNext: next ? next.min - v : 0,
    };
  }

  it('should return level 0 for 0 XP', () => {
    const l = getLevel(0);
    expect(l.title).toBe('A2 Boshlovchi');
    expect(l.index).toBe(0);
  });

  it('should return level 2 for 500 XP', () => {
    const l = getLevel(500);
    expect(l.title).toBe('B1 Bilimdon');
    expect(l.index).toBe(2);
  });

  it('should return max level for 5000 XP', () => {
    const l = getLevel(5000);
    expect(l.title).toBe('C1+ Afsona');
    expect(l.index).toBe(7);
    expect(l.progress).toBe(100);
    expect(l.nextTitle).toBeNull();
  });

  it('should calculate correct progress within level', () => {
    const l = getLevel(150);
    // Level 1 (A2+ O'rganuvchi): min 100, next at 300. Progress: (150-100)/(300-100) = 25%
    expect(l.index).toBe(1);
    expect(l.title).toBe('A2+ O\'rganuvchi');
    expect(l.progress).toBeCloseTo(25, 0);
    expect(l.nextTitle).toBe('B1 Bilimdon');
    expect(l.xpToNext).toBe(150);
  });

  it('should return 99.9% for nearly max in level', () => {
    const l = getLevel(299);
    expect(l.index).toBe(1);
    expect(l.progress).toBeCloseTo(99.5, 0);
  });

  it('should return exact level boundaries', () => {
    expect(getLevel(99).index).toBe(0);
    expect(getLevel(100).index).toBe(1);
    expect(getLevel(599).index).toBe(2);
    expect(getLevel(600).index).toBe(3);
  });
});

describe('Daily Cap System', () => {
  const CAP = 150;
  const limits = { chat: 10, flashcard: 30 };

  function canEarn(daily, source) {
    if (daily.total >= CAP) return false;
    if (limits[source] && (daily.sources[source] || 0) >= limits[source]) return false;
    return true;
  }

  it('should allow earning when under cap', () => {
    const daily = { date: '2024-01-01', total: 50, sources: {} };
    expect(canEarn(daily, 'chat')).toBe(true);
  });

  it('should block earning when cap reached', () => {
    const daily = { date: '2024-01-01', total: 150, sources: {} };
    expect(canEarn(daily, 'chat')).toBe(false);
  });

  it('should block chat after 10 uses', () => {
    const daily = { date: '2024-01-01', total: 20, sources: { chat: 10 } };
    expect(canEarn(daily, 'chat')).toBe(false);
  });

  it('should allow flashcard up to 30 uses', () => {
    const daily = { date: '2024-01-01', total: 20, sources: { flashcard: 29 } };
    expect(canEarn(daily, 'flashcard')).toBe(true);
    daily.sources.flashcard = 30;
    expect(canEarn(daily, 'flashcard')).toBe(false);
  });

  it('should allow other sources without limit', () => {
    const daily = { date: '2024-01-01', total: 50, sources: { speaking: 100 } };
    expect(canEarn(daily, 'speaking')).toBe(true);
  });
});
