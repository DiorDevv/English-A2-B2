import { describe, it, expect, beforeEach } from 'vitest';

describe('Router: getLessonMonth', () => {
  const ALL_LESSONS_DATA = [
    { id: 1, month: 1 }, { id: 2, month: 1 }, { id: 3, month: 1 },
    { id: 8, month: 2 }, { id: 9, month: 2 },
    { id: 14, month: 3 }, { id: 15, month: 3 },
    { id: 19, month: 4 }, { id: 22, month: 4 },
  ];

  function getLessonMonth(id) {
    const l = (ALL_LESSONS_DATA || []).find(x => x.id === id);
    return l ? (l.month || l.m || 1) : 1;
  }

  it('should return correct month for known lessons', () => {
    expect(getLessonMonth(1)).toBe(1);
    expect(getLessonMonth(8)).toBe(2);
    expect(getLessonMonth(14)).toBe(3);
    expect(getLessonMonth(22)).toBe(4);
  });

  it('should default to month 1 for unknown lesson', () => {
    expect(getLessonMonth(99)).toBe(1);
  });

  it('should handle m field (legacy)', () => {
    const data = [{ id: 5, m: 3 }];
    const l = data.find(x => x.id === 5);
    expect(l ? (l.month || l.m || 1) : 1).toBe(3);
  });
});

describe('Router: month navigation', () => {
  const monthMeta = {
    1: { title: '1-oy: Asos', heading: 'A1 dan A2 ga', desc: 'Poydevor.' },
    2: { title: '2-oy: Rivojlanish', heading: 'A2+ dan B1 ga', desc: 'Qadam.' },
    3: { title: '3-oy: Chuqurlashtirish', heading: 'B1 darajasida', desc: 'Puxtalash.' },
    4: { title: '4-oy: Mustahkamlash', heading: 'B2 darajasiga', desc: 'Yakun.' },
  };
  const navLinks = { 1: ['', '#month-2'], 2: ['#month-1', '#month-3'], 3: ['#month-2', '#month-4'], 4: ['#month-3', ''] };

  function safeMonthMeta(n) { return monthMeta[n] || { title: '' }; }

  function getNavLinks(month) {
    const links = navLinks[month];
    return {
      prev: links[0] ? { href: links[0], title: safeMonthMeta(month - 1).title } : null,
      next: links[1] ? { href: links[1], title: safeMonthMeta(month + 1).title } : null,
    };
  }

  it('month 1 should have no prev link', () => {
    const nav = getNavLinks(1);
    expect(nav.prev).toBeNull();
    expect(nav.next).toBeTruthy();
    expect(nav.next.href).toBe('#month-2');
  });

  it('month 4 should have no next link', () => {
    const nav = getNavLinks(4);
    expect(nav.next).toBeNull();
    expect(nav.prev).toBeTruthy();
    expect(nav.prev.href).toBe('#month-3');
  });

  it('middle months should have both links', () => {
    const nav2 = getNavLinks(2);
    expect(nav2.prev.href).toBe('#month-1');
    expect(nav2.next.href).toBe('#month-3');
  });

  it('safeMonthMeta should return empty for invalid month', () => {
    expect(safeMonthMeta(0).title).toBe('');
    expect(safeMonthMeta(5).title).toBe('');
  });
});

describe('Router: route parsing', () => {
  function parseHash(hash) {
    const h = hash.replace('#', '') || '';
    if (!h || h === 'dashboard' || h === 'admin') {
      return { type: 'dashboard', hash: h };
    }
    if (h.startsWith('month-')) {
      const month = parseInt(h.replace('month-', ''));
      return { type: 'month', month: month >= 1 && month <= 4 ? month : 1 };
    }
    if (h.startsWith('lesson-')) {
      const lessonId = parseInt(h.replace('lesson-', ''));
      return { type: 'lesson', lessonId: lessonId > 0 ? lessonId : null };
    }
    return { type: 'unknown', hash: h };
  }

  it('empty hash should route to dashboard', () => {
    expect(parseHash('').type).toBe('dashboard');
  });

  it('hash dashboard should route to dashboard', () => {
    expect(parseHash('#dashboard').type).toBe('dashboard');
  });

  it('month-2 should parse to month 2', () => {
    const r = parseHash('#month-2');
    expect(r.type).toBe('month');
    expect(r.month).toBe(2);
  });

  it('lesson-5 should parse to lesson 5', () => {
    const r = parseHash('#lesson-5');
    expect(r.type).toBe('lesson');
    expect(r.lessonId).toBe(5);
  });

  it('month-0 should fallback to month 1', () => {
    const r = parseHash('#month-0');
    expect(r.month).toBe(1);
  });

  it('month-99 should fallback to month 1', () => {
    const r = parseHash('#month-99');
    expect(r.month).toBe(1);
  });

  it('lesson--1 should return null lessonId', () => {
    const r = parseHash('#lesson--1');
    expect(r.lessonId).toBeNull();
  });
});
