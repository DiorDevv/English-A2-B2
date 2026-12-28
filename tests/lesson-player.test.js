// @vitest-environment node
/* Dars pleyeri: joy, fokus, test vaqti va natija haqiqiy sahifada (index.html + hamma skript) sinaladi */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { closeAll, fakeServer, loadApp, session } from './helpers/load-app.js';

const LESSONS = JSON.parse(readFileSync(new URL('../data/lessons-month-1.json', import.meta.url)));
const lesson = LESSONS[0], questions = lesson.exercises.flatMap((e, ei) => e.questions.map((q, qi) => ({ q, ei, qi })));
const right = lesson.quiz.map(q => q.a), wrong = lesson.quiz.map(q => (q.a + 1) % q.opts.length);

afterEach(closeAll);

const open = (hash, { account = {}, storage = {}, server = fakeServer({ 1: { startLesson: 5, achievements: ['first_lesson'], ...account } }) } = {}) =>
  loadApp({ server, hash, storage: session(1, storage) }).then(async app => { await app.advance(500); return Object.assign(app, { server }); });
const $ = (app, sel) => app.document.querySelector('#lpStage ' + sel);
const main = app => $(app, '.lp-main').click();
const record = app => app.getJson('eng_appStats').lessons[1];
const timer = app => app.document.getElementById('quizTimer').textContent;
const heading = app => $(app, 'h1').textContent;
const modalButton = (app, id, text) => [...app.document.querySelectorAll(`#${id} button`)].find(b => b.textContent.trim() === text);

/* Savollar ekranda chiqadigan tartibda: darsga yangi mashq turlari qo'shilsa ham testlar o'zgarmaydi */
const inOrder = app => JSON.parse(app.run('JSON.stringify(exerciseOrder(currentLesson))')).map(i => ({ ...questions[i], i }));
/* Ochiq mashq savoliga javob beradi */
function answer(app, { q }, ok = true) {
  const bank = () => [...app.document.querySelectorAll('#lpStage .ord-bank button:not(:disabled)')];
  if (bank().length) {
    for (const w of ok ? q.a.replace(/[.!?]$/, '').split(' ') : [bank()[0].textContent]) bank().find(b => b.textContent === w).click();
    main(app);
    return;
  }
  const inputs = [...app.document.querySelectorAll('#lpStage :is(input,textarea)[data-n]')], parts = q.a.split('/').map(s => s.trim());
  if (!inputs.length) {
    const good = o => app.run(`(q=>checkAnswer(q,[${JSON.stringify(o)}]).ok)(currentLesson.exercises.flatMap(e=>e.questions).find(q=>q.q===${JSON.stringify(q.q)}))`);
    [...app.document.querySelectorAll('#lpStage .option')].find(o => good(o.querySelector('[lang=en]').textContent) === ok).click();
    return;
  }
  inputs.forEach((x, k) => { x.value = ok ? parts[inputs.length > 1 ? k : 0] : 'zzz'; });
  main(app);
}

describe('mashq', () => {
  it('xato savollar oxirida bir marta qaytadi, yana xato bo\'lsa Takrorlash navbatiga tushadi', async () => {
    let app = await open('#lesson-1/mashq');
    const seq = inOrder(app);
    seq.forEach((x, i) => { answer(app, x, i !== 1 && i !== 3); main(app); });
    expect($(app, '.q-meta').textContent).toContain('2-savol');
    answer(app, seq[1]); main(app);
    answer(app, seq[3], false);
    const { ei, qi } = seq[3];
    expect(app.run('JSON.stringify(qzGetDue().map(c=>[c.lessonId,c.ei,c.qi]))')).toBe(JSON.stringify([[1, ei, qi]]));
    expect($(app, '.pan').textContent).toContain('Takrorlash navbatiga qo\'shildi');
    app = await app.reopen({ hash: '#lesson-1/mashq' });
    await app.advance(500);
    expect($(app, '.verdict').textContent).toContain('Xato');
    main(app);
    expect(heading(app)).toContain(`${questions.length - 2} tasi birinchi urinishda`);
    expect(record(app).ex).toBe([...questions.keys()].map(i => i === seq[1].i ? '3' : i === seq[3].i ? '2' : '1').join(''));
  });

  it('kunlik XP chegarasi to\'lgan kuni ishlangan mashq mukofoti keyin xulosa ochilganda bir marta beriladi', async () => {
    let app = await open('#lesson-1/mashq', { storage: { eng_xpDaily: { date: '2026-01-15', total: 150, sources: {} } } });
    inOrder(app).forEach(x => { answer(app, x); main(app); });
    const before = Number(app.get('eng_xp'));
    expect(app.getJson('eng_xpClaims')?.['1_exercise']).toBeUndefined();
    app.window.localStorage.removeItem('eng_xpDaily');
    app = await app.reopen({ hash: '#lesson-1/mashq' });
    await app.advance(500);
    const paid = Number(app.get('eng_xp'));
    expect(paid).toBeGreaterThan(before);
    expect(app.getJson('eng_xpClaims')['1_exercise']).toBe(1);
    app.run('LessonPlayer.refresh(true)');
    expect(Number(app.get('eng_xp'))).toBe(paid);
  });

  it('boshqa qurilmada ishlangan mashq uchun bu qurilmada XP qayta berilmaydi', async () => {
    const lessons = { 1: { r: 1, t: 1, step: 'mashq', at: { mashq: questions.length }, seen: [], ex: '1'.repeat(questions.length), qs: 0 } };
    const app = await open('#lesson-1/mashq', { storage: { eng_appStats: { lessons } } });
    expect(heading(app)).toContain('birinchi urinishda');
    expect(app.getJson('eng_xpClaims')?.['1_exercise']).toBeUndefined();
  });
});

describe('joyida qayta chizish', () => {
  it('kechikkan server javobi javob maydonidan fokusni olmaydi', async () => {
    const server = fakeServer({ 1: { startLesson: 5, achievements: ['first_lesson'] } }), release = server.holdGets();
    const app = await open('#lesson-1/mashq', { server });
    expect(app.document.activeElement.dataset.n).toBe('0');
    await release();
    expect(app.document.activeElement).toBe($(app, 'input[data-n="0"]'));
  });

  it('yozilayotgan matn va kursor joyi saqlanadi', async () => {
    const app = await open('#lesson-1/mashq'), input = $(app, 'input[data-n]');
    input.value = 'salom'; input.setSelectionRange(2, 3);
    app.run('LessonPlayer.refresh(true)');
    const now = $(app, 'input[data-n]');
    expect(now).not.toBe(input);
    expect(app.document.activeElement).toBe(now);
    expect([now.value, now.selectionStart, now.selectionEnd]).toEqual(['salom', 2, 3]);
  });

  it('matn boshqa savolga o\'tib qolmaydi', async () => {
    const app = await open('#lesson-1/mashq');
    $(app, 'input[data-n]').value = 'salom';
    app.run("LessonState.markEx(1,0,true,10);LessonState.setAt(1,'mashq',1);LessonPlayer.refresh(true)");
    expect($(app, 'input[data-n]').value).toBe('');
  });

  it('so\'z belgisi almashganda fokus shu so\'zda qoladi', async () => {
    const app = await open('#lesson-1/sozlar');
    $(app, '[data-act=view]').click();
    $(app, '[data-act=toggle][data-i="2"]').focus();
    $(app, '[data-act=toggle][data-i="2"]').click();
    expect(app.document.activeElement).toBe($(app, '[data-act=toggle][data-i="2"]'));
  });
});

describe('so\'zlar', () => {
  it('ikki marta bosish ma\'noni ochadi, so\'zni «Bilaman» qilib yubormaydi', async () => {
    const app = await open('#lesson-1/sozlar'), word = heading(app);
    main(app); main(app);
    expect(heading(app)).toBe(word);
    expect($(app, '.word-def')).not.toBeNull();
    await app.advance(400);
    main(app);
    expect(heading(app)).not.toBe(word);
  });
});

describe('test', () => {
  it('sahifa yangilansa vaqt davom etadi', async () => {
    let app = await open('#lesson-1/test');
    await app.advance(5 * 60 * 1000);
    await app.closeTab();
    app = await app.reopen({ hash: '#lesson-1/test' });
    await app.advance(500);
    expect(timer(app)).toMatch(/^(11:00|10:5\d)$/);
  });

  it('dars boshidan boshlansa vaqt ham boshidan ketadi', async () => {
    const app = await open('#lesson-1/test');
    await app.advance(15 * 60 * 1000);
    app.run('LessonPlayer.restart()');
    modalButton(app, 'lessonRestartModal', 'Boshidan boshlash').click();
    await app.advance(500);
    app.run("openLesson(1,'test')");
    await app.advance(100);
    expect(record(app).r).toBe(2);
    expect(timer(app)).toMatch(/^1(6:00|5:59)$/);
  });

  it('boshqa user kirgach eski tab test vaqtini yozmaydi', async () => {
    const app = await open('#lesson-1/test');
    await app.advance(60 * 1000);
    app.run("switchOwner('2')");
    await app.otherTabWrites({ eng_owner: '2' });
    await app.closeTab();
    expect(app.keys().filter(k => k.includes('lessonDraft'))).toEqual([]);
  });

  it('test paytida boshqa qurilmadan boshqa tanlovlar kelsa ham ball va Natija bir xil', async () => {
    const app = await open('#lesson-1/test');
    right.slice(0, -1).forEach((a, i) => app.run(`selectQuiz(${i},${a})`));
    await app.advance(40000);
    const { lessons } = app.server.state(1).progress.stats;
    lessons[1] = { ...lessons[1], qz: wrong.join(''), qs: 1, t: lessons[1].t + 20000, step: 'natija' };
    app.run('fetchProgress()');
    await app.advance(100);
    expect(record(app).qz).toBe(wrong.join(''));
    app.run(`selectQuiz(${right.length - 1},${right.at(-1)});submitQuiz()`);
    await app.advance(500);
    expect(app.getJson('eng_appStats').scores[1]).toBe(100);
    expect(record(app)).toMatchObject({ qz: right.join(''), qs: 1 });
    expect(heading(app)).toBe(`${right.length} savoldan ${right.length} tasi to'g'ri`);
  });

  it('boshqa darsga o\'tilayotganda vaqt tugasa eski dars Natijasiga qaytmaydi', async () => {
    const app = await open('#lesson-1/test');
    app.run(`selectQuiz(0,${right[0]})`);
    await app.advance(15 * 60 * 1000);
    while (timer(app) !== '0:01') await app.advance(50);
    await app.advance(850); // vaqt tugashiga 0,1–0,15 s: yangi dars hali chizilmagan, eskisi ekranda
    app.run("location.hash='lesson-2'");
    await app.advance(2000);
    expect(app.window.location.hash).toBe('#lesson-2');
    expect(app.run('currentLesson.id')).toBe(2);
    expect(app.getJson('eng_appStats').scores?.[1]).toBeUndefined();
  });
});

describe('tugatilgan dars', () => {
  it('v31 da tugatilgan darsda birinchi yozuvdan keyin ham hamma bosqich tugagan', async () => {
    const app = await open('#lesson-1', { account: { done: [1] }, storage: { eng_done: [1] } });
    const done = () => app.run('LessonPlayer.trackItems().filter(s=>s.done).length');
    expect(done()).toBe(8);
    main(app);
    await app.advance(100);
    expect(record(app).seen).toHaveLength(8);
    expect(done()).toBe(8);
  });

  it('«Tugatildi» holati ko\'rinadi, uni olib tashlaydigan tugma yo\'q', async () => {
    const app = await open('#lesson-1/natija', { account: { done: [1] }, storage: { eng_done: [1] } });
    expect($(app, '.pan').textContent).toContain('Dars tugatilgan');
    expect($(app, '[data-act=done]')).toBeNull();
    app.run('LessonPlayer.openTrack()');
    const track = app.document.getElementById('lessonTrackModal');
    expect(track.textContent).toContain('Dars tugatilgan');
    expect(track.querySelector('[data-act=done]')).toBeNull();
    app.run('toggleDone()');
    expect(app.getJson('eng_done')).toEqual([1]);
  });
});

it('showLessonRule dars ochilmasdan qoidani oynada ko\'rsatadi', async () => {
  const app = await open('#dashboard');
  await app.run('getLesson(1).then(l=>showLessonRule(l,1))');
  await app.advance(10);
  expect(app.document.querySelector('#lessonRuleModal .rule-body').textContent.length).toBeGreaterThan(30);
});
