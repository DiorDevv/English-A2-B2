// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';

/* Haqiqiy js/router.js. Ekran matni va tugmalari tekshirilmaydi: faqat manzil, tarix uzunligi,
   ko'rinib turgan bo'lim (root/home/lesson) va ochilgan dars. */
const MIN = 60000;
const makeServer = (state = {}) => fakeServer({ 1: { startLesson: 5, achievements: ['first_lesson'], ...state }, 9: { achievements: ['first_lesson'] } });
/* 1-5 darslar ochiq, 6+ qulflangan */
async function open(hash = '', { server = makeServer(), storage = session(1, { eng_startLesson: '5' }) } = {}) {
  const app = await loadApp({ server, hash, storage });
  await app.advance(600);
  return app;
}
const go = async (app, hash, ms = 600) => { app.run(`location.hash=${JSON.stringify(hash)}`); await app.advance(ms); };
const run = async (app, code, ms = 600) => { app.run(code); await app.advance(ms); };
const back = app => run(app, 'history.back()');
const forward = app => run(app, 'history.forward()');
const visible = app => ['root', 'home', 'lesson'].filter(id => app.document.getElementById(id).style.display !== 'none').join();
const lessonId = app => app.run('currentLesson?currentLesson.id:null');
const historyLength = app => app.window.history.length;
/* [manzil, ko'rinayotgan bo'lim] */
const at = app => [app.window.location.hash, visible(app)];
const reported = app => app.calls.filter(c => c.path === '/progress/current-lesson').map(c => c.body.lessonId);

describe('parseRoute va lessonHash', () => {
  let W;
  beforeAll(async () => { W = (await open()).window; });
  afterAll(closeAll);
  const parse = h => JSON.parse(JSON.stringify(W.parseRoute(h)));
  const lesson = (id, step = null, redirect) => ({ view: 'lesson', lessonId: id, step, ...(redirect && { redirect }) });
  const month = (n, redirect) => ({ view: 'month', month: n, ...(redirect && { redirect }) });
  const home = { view: 'dashboard', redirect: '#dashboard' };

  it.each([
    ['', { view: 'dashboard' }], ['#', { view: 'dashboard' }], ['#dashboard', { view: 'dashboard' }], [null, { view: 'dashboard' }], [undefined, { view: 'dashboard' }],
    ['#admin', { view: 'admin' }],
    ['#month-1', month(1)], ['#month-4', month(4)], ['#month-02', month(2, '#month-2')], ['#month-0', month(1, '#month-1')], ['#month-5', month(1, '#month-1')],
    ['#lesson-1', lesson(1)], ['#lesson-22', lesson(22)], ['#lesson-2/mashq', lesson(2, 'mashq')], ['#lesson-2/natija', lesson(2, 'natija')],
    ['#lesson-02/test', lesson(2, 'test', '#lesson-2/test')],
    ['#lesson-2/boshlash', lesson(2, null, '#lesson-2')], ['#lesson-2/xyz', lesson(2, null, '#lesson-2')], ['#lesson-2/', lesson(2, null, '#lesson-2')],
    ['#lesson-2/mashq/3', lesson(2, null, '#lesson-2')], ['#lesson-2/__proto__', lesson(2, null, '#lesson-2')],
    ['#lesson-0', month(1, '#month-1')], ['#lesson-23', month(1, '#month-1')],
    ['#lesson--1', home], ['#lesson-abc', home], ['#month-x', home], ['#foo', home], ['#<img src=x onerror=1>', home],
  ])('%s', (hash, route) => expect(parse(hash)).toEqual(route));

  it('lessonHash va parseRoute bir-biriga mos', () => {
    for (const step of W.LESSON_STEPS) {
      const hash = W.lessonHash(7, step);
      expect(parse(hash)).toEqual(lesson(7, step === 'boshlash' ? null : step));
    }
    expect([W.lessonHash(2), W.lessonHash(2, 'boshlash'), W.lessonHash(2, 'zzz')]).toEqual(['#lesson-2', '#lesson-2', '#lesson-2']);
  });
});

describe('sahifada', () => {
  afterEach(closeAll);

  it.each([
    ['', '', 'root', null], ['#dashboard', '#dashboard', 'root', null], ['#month-2', '#month-2', 'home', null],
    ['#lesson-2', '#lesson-2', 'lesson', 2], ['#lesson-3/mashq', '#lesson-3/mashq', 'lesson', 3],
    // yo'naltiriladigan manzillar
    ['#lesson-2/xyz', '#lesson-2', 'lesson', 2], ['#lesson-2/boshlash', '#lesson-2', 'lesson', 2],
    ['#lesson-99', '#month-1', 'home', null], ['#month-9', '#month-1', 'home', null], ['#foo', '#dashboard', 'root', null],
    // qulflangan dars: o'z oyi sahifasi
    ['#lesson-9', '#month-2', 'home', null], ['#lesson-9/mashq', '#month-2', 'home', null],
  ])('%s bilan ochilsa: %s, tarixda bitta yozuv', async (hash, address, view, id) => {
    const app = await open(hash);
    expect([...at(app), lessonId(app), historyLength(app)]).toEqual([address, view, id, 1]);
    expect(app.errors).toEqual([]);
  });

  it('qulf va noma\'lum manzil tarixga ortiqcha yozuv qo\'shmaydi, orqaga tugmasi tuzoqqa tushmaydi', async () => {
    const app = await open();
    await go(app, 'month-1');
    await go(app, 'lesson-9');
    expect([...at(app), lessonId(app), historyLength(app)]).toEqual(['#month-2', 'home', null, 3]);
    await back(app); expect(at(app)).toEqual(['#month-1', 'home']);
    await back(app); expect(at(app)).toEqual(['', 'root']);
    await forward(app); await forward(app);
    expect([...at(app), historyLength(app)]).toEqual(['#month-2', 'home', 3]);
    await go(app, 'lesson-3/xyz');
    expect([...at(app), lessonId(app), historyLength(app)]).toEqual(['#lesson-3', 'lesson', 3, 4]);
    await back(app); expect(at(app)).toEqual(['#month-2', 'home']);
    expect(app.errors).toEqual([]);
  });

  it('openLesson qulflangan darsda manzilga tegmaydi', async () => {
    const app = await open('#month-1');
    await run(app, 'openLesson(9)');
    expect([...at(app), lessonId(app), historyLength(app)]).toEqual(['#month-1', 'home', null, 1]);
  });

  it('dashboard, oy, dars, bosqich: orqaga va oldinga har birini qaytaradi', async () => {
    const app = await open();
    await go(app, 'month-1');
    await run(app, 'openLesson(2)');
    await run(app, "openLesson(2,'mashq')");
    await run(app, "openLesson(2,'test')");
    const trail = [['', 'root'], ['#month-1', 'home'], ['#lesson-2', 'lesson'], ['#lesson-2/mashq', 'lesson'], ['#lesson-2/test', 'lesson']];
    expect([...at(app), historyLength(app)]).toEqual([...trail[4], 5]);
    expect(reported(app), 'bosqich almashganda dars qayta ochilmaydi').toEqual([2]);
    for (const i of [3, 2, 1, 0]) { await back(app); expect(at(app)).toEqual(trail[i]); }
    for (const i of [1, 2, 3, 4]) { await forward(app); expect(at(app)).toEqual(trail[i]); }
    expect([lessonId(app), historyLength(app)]).toEqual([2, 5]);
    expect(app.errors).toEqual([]);
  });

  it('turgan manzilni qayta ochish tarixni o\'stirmaydi', async () => {
    const app = await open('#lesson-3');
    await run(app, 'openLesson(3)');
    await run(app, "navigateTo('lesson-3')");
    expect([...at(app), lessonId(app), historyLength(app)]).toEqual(['#lesson-3', 'lesson', 3, 1]);
  });

  it('admin darsga ham, oy sahifasiga ham kirmaydi', async () => {
    const app = await open('#lesson-1', { storage: session(9) });
    expect([...at(app), historyLength(app)]).toEqual(['#dashboard', 'root', 1]);
    await go(app, 'month-2');
    expect([...at(app), lessonId(app), historyLength(app)]).toEqual(['#dashboard', 'root', null, 2]);
  });

  describe('kechikkan javob joriy ekranni bosmaydi', () => {
    /* id-dars fayli 500 ms kechikib keladi */
    const slowLesson = (app, id) => app.run(`(()=>{const g=getLesson;getLesson=n=>n===${id}?new Promise(r=>setTimeout(()=>r(g(n)),500)):g(n)})()`);

    it('ikki dars ketma-ket bosilsa oxirgisi ochiladi', async () => {
      const app = await open('#month-1');
      slowLesson(app, 3);
      await run(app, 'openLesson(3)', 50);
      await run(app, 'openLesson(2)', 1500);
      expect([...at(app), lessonId(app), reported(app)]).toEqual(['#lesson-2', 'lesson', 2, [2]]);
    });

    it('dars yuklanguncha dashboard\'ga qaytilsa dars chiqmaydi', async () => {
      const app = await open('#month-1');
      slowLesson(app, 3);
      await run(app, 'openLesson(3)', 50);
      await go(app, 'dashboard', 1500);
      expect([...at(app), lessonId(app), reported(app)]).toEqual(['#dashboard', 'root', null, []]);
    });

    it('dars almashish animatsiyasi tugamasdan orqaga qaytilsa oldingi dars ko\'rinadi', async () => {
      const app = await open('#lesson-1');
      await run(app, 'openLesson(2)', 100);
      await back(app);
      expect([...at(app), lessonId(app)]).toEqual(['#lesson-1', 'lesson', 1]);
    });

    it('bo\'limlar tez almashtirilsa oxirgisi ko\'rinib qoladi', async () => {
      const app = await open('#lesson-2');
      for (const h of ['month-1', 'lesson-2/mashq', 'month-1', 'lesson-2']) await go(app, h, 100);
      await app.advance(1000);
      expect(at(app)).toEqual(['#lesson-2', 'lesson']);
      for (const h of ['dashboard', 'month-1', 'dashboard']) await go(app, h, 50);
      await app.advance(1000);
      expect(at(app)).toEqual(['#dashboard', 'root']);
    });

    it('dashboard ma\'lumoti dars ochilgandan keyin kelsa', async () => {
      const server = makeServer(), app = await open('#lesson-1', { server });
      const release = server.holdGets();
      await go(app, 'dashboard', 100);
      await go(app, 'lesson-1', 300);
      await release();
      await app.advance(600);
      expect([...at(app), lessonId(app)]).toEqual(['#lesson-1', 'lesson', 1]);
    });

    it('qulf tekshiruvi javobi boshqa sahifaga o\'tilgandan keyin kelsa', async () => {
      const server = makeServer(), app = await open('', { server });
      await app.advance(6 * MIN); // lokal nusxa eskirdi: qulfdan oldin server so'raladi
      const release = server.holdGets();
      await go(app, 'lesson-9', 100);
      await go(app, 'month-1', 100);
      await release();
      await app.advance(600);
      expect([...at(app), lessonId(app), historyLength(app)]).toEqual(['#month-1', 'home', null, 3]);
    });
  });

  describe('qulf server bilan tekshiriladi', () => {
    it('yangi brauzer: serverda ochiq dars havolasi yo\'qolmaydi', async () => {
      const app = await open('#lesson-4/mashq', { storage: session(1) });
      expect([...at(app), lessonId(app), historyLength(app)]).toEqual(['#lesson-4/mashq', 'lesson', 4, 1]);
    });

    it('dars boshqa qurilmada ochilgan bo\'lsa ochiladi', async () => {
      const server = makeServer(), app = await open('', { server });
      await app.advance(6 * MIN);
      server.state(1).startLesson = 12;
      await go(app, 'lesson-11/test');
      expect([...at(app), lessonId(app)]).toEqual(['#lesson-11/test', 'lesson', 11]);
    });

    it('tarmoq xatosida oy sahifasi ochiladi, so\'rov cheksiz takrorlanmaydi', async () => {
      const server = makeServer();
      server.intercept = c => (c.path === '/progress' && c.method === 'GET' ? 'network' : null);
      const app = await open('#lesson-4', { server, storage: session(1) });
      await app.advance(2000);
      expect([...at(app), historyLength(app)]).toEqual(['#month-1', 'home', 1]);
      expect(app.gets().length).toBeLessThanOrEqual(4);
    });
  });
});
