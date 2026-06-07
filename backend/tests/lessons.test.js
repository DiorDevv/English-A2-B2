import { describe, it, expect } from 'vitest';
import { ALL_LESSONS } from '../src/config/lessons.js';

describe('ALL_LESSONS', () => {
  it('should have 16 lessons', () => {
    expect(ALL_LESSONS).toHaveLength(16);
  });

  it('each lesson should have id, title, and m (month) fields', () => {
    ALL_LESSONS.forEach(l => {
      expect(l).toHaveProperty('id');
      expect(l).toHaveProperty('title');
      expect(l).toHaveProperty('m');
    });
  });

  it('should have unique ids', () => {
    const ids = ALL_LESSONS.map(l => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('month 1 should have 6 lessons, months 2-3 should have 4 each, month 4 should have 2', () => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    ALL_LESSONS.forEach(l => { counts[l.m]++ });
    expect(counts[1]).toBe(6);
    expect(counts[2]).toBe(4);
    expect(counts[3]).toBe(4);
    expect(counts[4]).toBe(2);
  });
});
