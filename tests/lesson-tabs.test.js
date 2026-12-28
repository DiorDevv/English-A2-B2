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
async function openStep(app, step) {
  app.run(`openLesson(currentLesson.id,'${step}')`);
  await app.advance(20);
  return app.document.getElementById('lpStage');
}
/* Bosqichda bitta ekranda bitta qism (karta, sahifa, savol) turadi: joyni surib, hammasidan selector matnini yig'adi */
async function walk(app, id, step, count, selector) {
  const out = [];
  if (step === 'mashq') for (let i = 0; i < count; i++) app.run(`LessonState.markEx(${id},${i},true,${count})`); // javobsiz savolda navbatdagi ochig'i chiqadi
  for (let i = 0; i < count; i++) {
    app.run(`LessonState.setAt(${id},'${step}',${i})`);
    out.push(...texts(await openStep(app, step), selector));
  }
  return out;
}
const plain = (app, html) => { const el = app.document.createElement('div'); el.innerHTML = html; return el.textContent.trim(); };
const texts = (panel, selector) => [...panel.querySelectorAll(selector)].map(el => el.textContent.trim());
/* Emoji ikonkaga almashadi, bo'sh joy ahamiyatsiz: qolgan matn to'liq chiqishi kerak */
const bare = s => s.replace(/[\p{Extended_Pictographic}\uFE0F\s]/gu, '');
const pressed = stage => [...stage.querySelectorAll('.option[aria-pressed="true"]')].map(el => el.dataset.i);

describe('1 -> 2 -> 1: har dars o\'z mazmunini ko\'rsatadi', () => {
  it('nazariya', async () => {
    const app = await start();
    for (const id of [1, 2, 1]) {
      await openLesson(app, id);
      const shown = bare((await walk(app, id, 'qoida', app.run('buildRuleCards(currentLesson).length'), 'h1, .theory')).join(''));
      const source = app.document.createElement('div');
      source.innerHTML = lesson(id).theory;
      const walker = app.document.createTreeWalker(source, 4);
      while (walker.nextNode()) expect(shown, `${id}-dars nazariyasi`).toContain(bare(walker.currentNode.data));
    }
  });

  it.each([
    ['misollar', '.examples:not(.talk) .ex-en', l => l.examples.map(e => e.en)],
    ['mashq', '.q-task', l => l.exercises.flatMap(e => e.questions.map(() => e.title))],
    ['test', '.q-text', l => l.quiz.map(q => q.q)],
  ])('%s', async (step, selector, expected) => {
    const app = await start();
    for (const id of [1, 2, 1]) {
      await openLesson(app, id);
      const count = { misollar: Math.ceil(lesson(id).examples.length / 4), mashq: expected(lesson(id)).length, test: lesson(id).quiz.length }[step];
      expect(await walk(app, id, step, count, selector), `${id}-dars`).toEqual(expected(lesson(id)).map(html => plain(app, html)));
    }
  });

  it('testga qaytganda har darsda faqat o\'z tanlovi turadi va natija 1-darsga yoziladi', async () => {
    const app = await start();
    await openLesson(app, 1);
    await openStep(app, 'test');
    app.run('selectQuiz(0,0)');
    await openLesson(app, 2);
    expect(pressed(await openStep(app, 'test'))).toEqual([]);
    await openLesson(app, 1);
    expect(pressed(await openStep(app, 'test'))).toEqual(['0']);
    lesson(1).quiz.forEach((q, i) => app.run(`selectQuiz(${i},${q.a})`));
    app.run('submitQuiz()');
    await app.advance(0);
    expect(app.getJson('eng_appStats').scores).toEqual({ 1: 100 });
  });
});

it('bir dars ichida bosqich almashganda kiritilgan javob va test tanlovi saqlanadi', async () => {
  const app = await start();
  await openLesson(app, 1);
  const field = (await openStep(app, 'mashq')).querySelector('input');
  field.value = 'mening javobim';
  field.dispatchEvent(new app.window.Event('input', { bubbles: true }));
  await openStep(app, 'test');
  app.run('selectQuiz(0,1)');
  await openStep(app, 'qoida');
  expect((await openStep(app, 'mashq')).querySelector('input').value).toBe('mening javobim');
  expect(pressed(await openStep(app, 'test'))).toEqual(['1']);
});
