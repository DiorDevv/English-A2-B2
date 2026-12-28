import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Legacy lesson index from backend config
import { ALL_LESSONS } from '../src/config/lessons.js';

describe('ALL_LESSONS (backend config)', () => {
  it('should have 22 lessons', () => {
    expect(ALL_LESSONS).toHaveLength(22);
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

  it('month 1 should have 7 lessons, month 2 should have 6, month 3 should have 5, month 4 should have 4', () => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    ALL_LESSONS.forEach(l => { counts[l.m]++ });
    expect(counts[1]).toBe(7);
    expect(counts[2]).toBe(6);
    expect(counts[3]).toBe(5);
    expect(counts[4]).toBe(4);
  });
});

describe('ALL_LESSONS va js/lessons-data.js INDEX', () => {
  it('dars nomlari va oylari bir xil', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../../js/lessons-data.js'), 'utf-8');
    const index = new Function(`return ${src.match(/var INDEX=(\[[\s\S]*?\n\]);/)[1]}`)();
    expect(ALL_LESSONS).toEqual(index.map(l => ({ id: l.id, title: l.title, m: l.month })));
    expect(ALL_LESSONS[11].title).toBe('Present Perfect vs Past Simple');
  });
});

describe('data/lessons.json', () => {
  const jsonPath = path.resolve(__dirname, '../../data/lessons.json');
  let lessons;

  beforeAll(() => {
    lessons = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  });

  it('should exist and be valid JSON', () => {
    expect(fs.existsSync(jsonPath)).toBe(true);
  });

  it('should have 22 lessons', () => {
    expect(lessons).toHaveLength(22);
  });

  it('each lesson should have all required fields', () => {
    const required = ['id', 'month', 'week', 'level', 'duration', 'icon', 'title', 'uzbekTitle', 'color', 'objectives', 'theory', 'commonMistakes', 'tips', 'formulas', 'dialogues', 'writingPrompts', 'examples', 'exercises', 'quiz', 'vocabulary', 'speaking', 'modelAnswer', 'aiPrompt'];
    lessons.forEach(l => {
      required.forEach(field => {
        expect(l).toHaveProperty(field);
      });
    });
  });

  it('each lesson should have unique id', () => {
    const ids = lessons.map(l => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('theory should be a non-empty string for each lesson', () => {
    lessons.forEach(l => {
      expect(typeof l.theory).toBe('string');
      expect(l.theory.length).toBeGreaterThan(50);
    });
  });

  it('each lesson should have at least 1 exercise with questions', () => {
    lessons.forEach(l => {
      expect(l.exercises.length).toBeGreaterThan(0);
      l.exercises.forEach(ex => {
        expect(ex.questions.length).toBeGreaterThan(0);
      });
    });
  });

  it('each lesson should have at least 1 quiz question', () => {
    lessons.forEach(l => {
      expect(l.quiz.length).toBeGreaterThan(0);
      l.quiz.forEach(q => {
        expect(q).toHaveProperty('q');
        expect(q).toHaveProperty('opts');
        expect(q).toHaveProperty('a');
        expect(q.opts.length).toBe(4);
      });
    });
  });

  it('each lesson should have at least 1 vocabulary entry', () => {
    lessons.forEach(l => {
      expect(l.vocabulary.length).toBeGreaterThan(0);
    });
  });

  it('months should be 1-4 with correct lesson distribution', () => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    lessons.forEach(l => { counts[l.month]++ });
    expect(counts[1]).toBe(7);
    expect(counts[2]).toBe(6);
    expect(counts[3]).toBe(5);
    expect(counts[4]).toBe(4);
  });
});
