// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';

const lessons = JSON.parse(readFileSync(new URL('../data/lessons-month-1.json', import.meta.url)));
const lesson = id => lessons.find(l => l.id === id);
const ACHIEVEMENTS = ['first_lesson'];

afterEach(closeAll);

const start = () => loadApp({ server: fakeServer({ 1: { startLesson: 5, achievements: ACHIEVEMENTS } }), storage: session(1) });
/* Dars almashish animatsiyasi 220 ms */
async function openLesson(app, id) { app.run(`openLesson(${id})`); await app.advance(300); }
async function openTab(app, tab) {
  await app.click(app.document.querySelector(`#lessonTabs .tab[onclick*="'${tab}'"]`));
  await app.advance(20);
  return app.document.getElementById('panel-' + tab);
}
const plain = (app, html) => { const el = app.document.createElement('div'); el.innerHTML = html; return el.textContent.trim(); };
const texts = (panel, selector) => [...panel.querySelectorAll(selector)].map(el => el.textContent.trim());

describe('1 -> 2 -> 1: har dars o\'z mazmunini ko\'rsatadi', () => {
  it('nazariya', async () => {
    const app = await start();
    for (const id of [1, 2, 1]) {
      await openLesson(app, id);
      const shown = app.document.getElementById('panel-theory').textContent.trim();
      expect(shown.startsWith(plain(app, lesson(id).theory)), `${id}-dars nazariyasi`).toBe(true);
    }
  });

  it.each([
    ['examples', '.ex-en', l => l.examples.map(e => e.en)],
    ['exercises', '.ex-block-title', l => l.exercises.map(e => e.title)],
    ['quiz', '.qq-text', l => l.quiz.map(q => q.q)],
  ])('%s', async (tab, selector, expected) => {
    const app = await start();
    for (const id of [1, 2, 1]) {
      await openLesson(app, id);
      expect(texts(await openTab(app, tab), selector), `${id}-dars`).toEqual(expected(lesson(id)).map(html => plain(app, html)));
    }
  });

  it('testga qaytganda oldingi javoblar belgilanmagan va natija 1-darsga yoziladi', async () => {
    const app = await start();
    await openLesson(app, 1);
    await openTab(app, 'quiz');
    app.run('selectQuiz(0,0)');
    await openLesson(app, 2);
    await openTab(app, 'quiz');
    await openLesson(app, 1);
    const panel = await openTab(app, 'quiz');
    expect(panel.querySelectorAll('.qq-option.selected')).toHaveLength(0);
    lesson(1).quiz.forEach((q, i) => app.run(`selectQuiz(${i},${q.a})`));
    app.run('submitQuiz()');
    expect(app.getJson('eng_appStats').scores).toEqual({ 1: 100 });
  });
});

it('bir dars ichida tab almashganda kiritilgan javob va test tanlovi saqlanadi', async () => {
  const app = await start();
  await openLesson(app, 1);
  (await openTab(app, 'exercises')).querySelector('.ex-input').value = 'mening javobim';
  await openTab(app, 'quiz');
  app.run('selectQuiz(0,1)');
  await openTab(app, 'theory');
  expect((await openTab(app, 'exercises')).querySelector('.ex-input').value).toBe('mening javobim');
  expect((await openTab(app, 'quiz')).querySelector('#opt-0-1').classList.contains('selected')).toBe(true);
});
