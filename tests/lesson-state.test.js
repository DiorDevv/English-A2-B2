// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { loadApp, fakeServer, session, settle, closeAll, user } from './helpers/load-app.js';

const SEC = 1000, MIN = 60 * SEC;
const ACHIEVEMENTS = ['first_lesson']; // ochilishda yangi yutuq POST yubormasin
const plain = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

describe('sof funksiyalar', () => {
  let W;
  beforeAll(async () => { W = (await loadApp({ server: fakeServer(), storage: session(1) })).window; });
  afterAll(closeAll);
  const clean = v => plain(W.cleanLessonPos(v));
  const merge = (a, b) => plain(W.mergeLessonPos(a, b));
  const ok = { r: 1, t: 1, step: 'qoida' };

  describe('tozalash', () => {
    it('ortiqcha va noto\'g\'ri maydonlar olinadi, tartib bir xil bo\'ladi', () => {
      expect(clean({ r: 1, t: 1000, step: 'mashq', at: { mashq: 3, zzz: 1, qoida: -1 }, seen: ['qoida', 'boshlash', 'x', 'qoida'], ex: '1120', qz: '02-1', qs: 1, foo: 1 }))
        .toEqual({ r: 1, t: 1000, step: 'mashq', at: { mashq: 3 }, seen: ['boshlash', 'qoida'], qs: 1, ex: '1120', qz: '02-1' });
    });
    it.each([
      [], 'abc', null, 5, { ...ok, r: 0 }, { ...ok, r: 1.5 }, { ...ok, r: '1' }, { ...ok, r: undefined }, { ...ok, t: '5' }, { ...ok, t: -1 }, { ...ok, t: 1e300 },
      { ...ok, t: NaN }, { ...ok, step: 'xyz' }, { ...ok, step: undefined }, { ...ok, ex: 'abc' }, { ...ok, ex: '0124' }, { ...ok, ex: 12 },
      { ...ok, ex: '0'.repeat(201) }, { ...ok, qz: '01x' }, { ...ok, qz: ['0'] },
    ].map(v => [v]))('yaroqsiz yozuv tashlanadi: %j', v => expect(clean(v)).toBeNull());
    it('test tanlovi yo\'q bo\'lsa "topshirildi" belgisi ham yo\'q', () => expect(clean({ ...ok, qs: 1 }).qs).toBe(0));
    it('cleanLessons faqat 1-22 darsning yaroqli yozuvini qoldiradi', () => {
      expect(Object.keys(W.cleanLessons({ 2: ok, 22: ok, 23: ok, 0: ok, '02': ok, abc: ok, 3: 'x' }))).toEqual(['2', '22']);
      for (const v of [[], 'abc', null, undefined, 5, [ok]]) expect(plain(W.cleanLessons(v))).toEqual({});
    });
    it('canonLessons kalitlar tartibiga bog\'liq emas', () => {
      expect(W.canonLessons({ 2: { step: 'qoida', t: 5, r: 1 }, 1: ok })).toBe(W.canonLessons({ 1: { ...ok, seen: [] }, 2: { r: 1, t: 5, step: 'qoida', at: {} } }));
    });
  });

  describe('birlashtirish', () => {
    it('r teng: joy yangi t dan, seen va javoblar ikkala tomondan', () => {
      const a = { r: 1, t: 1000, step: 'mashq', at: { mashq: 3 }, seen: ['boshlash', 'qoida'], ex: '1120000000' };
      const b = { r: 1, t: 500, step: 'qoida', at: { qoida: 1, mashq: 1 }, seen: ['boshlash', 'misollar'], ex: '0001000002', qz: '01------', qs: 0 };
      expect(merge(a, b)).toEqual({ r: 1, t: 1000, step: 'mashq', at: { qoida: 1, mashq: 3 }, seen: ['boshlash', 'qoida', 'misollar'], qs: 0, ex: '1121000002', qz: '01------' });
    });
    it('katta r eski urinishni to\'liq bosadi, t si kichik bo\'lsa ham', () => {
      const old = { r: 1, t: 9999, step: 'natija', seen: ['qoida', 'mashq'], ex: '111', qz: '0123', qs: 1 };
      expect(merge(old, { r: 2, t: 10, step: 'boshlash' })).toEqual({ r: 2, t: 10, step: 'boshlash', at: {}, seen: [], qs: 0 });
    });
    it('t teng: har maydonda kattasi', () => {
      const x = { r: 1, t: 700, step: 'qoida', at: { qoida: 2 }, seen: ['boshlash'], ex: '1020', qz: '0---', qs: 0 };
      const y = { r: 1, t: 700, step: 'mashq', at: { qoida: 1, mashq: 4 }, seen: ['qoida'], ex: '0210', qz: '-1--', qs: 1 };
      expect(merge(x, y)).toEqual({ r: 1, t: 700, step: 'mashq', at: { qoida: 2, mashq: 4 }, seen: ['boshlash', 'qoida'], qs: 1, ex: '1220', qz: '-1--' });
    });
    it('test qayta boshlansa eski tanlovlar boshqa qurilmadan qaytmaydi', () => {
      const done = { r: 1, t: 800, step: 'natija', qz: '01230123', qs: 1 };
      expect(merge({ r: 1, t: 900, step: 'test', qz: '--------', qs: 0 }, done)).toMatchObject({ qz: '--------', qs: 0 });
      expect(merge({ r: 1, t: 900, step: 'mashq' }, done)).toMatchObject({ qz: '01230123', qs: 1 });
    });
    it('darsga savol qo\'shilgan: qisqa ex to\'ldiriladi, javoblar ikkala tomondan qoladi', () => {
      const at = (t, ex, seen = []) => ({ r: 1, t, step: 'mashq', at: {}, seen, qs: 0, ex });
      expect(merge(at(900, '1200'), at(500, '0010020'))).toEqual(at(900, '1210020'));
      expect(merge(at(500, '1200'), at(900, '0010020'))).toEqual(at(900, '1210020'));
      expect(merge(at(900, '0000002'), at(500, '1231'))).toEqual(at(900, '1231002', ['mashq']));
    });

    it('biri eski (v32), biri yangi qurilma: bir holatga keladi, POST to\'xtaydi, yangi javoblar yo\'qolmaydi', () => {
      /* v32 qoidasi: uzunlik har xil bo'lsa ex butunlay yangi t dan, t teng bo'lsa uzunrog'i */
      const oldMerge = (a, b) => {
        const m = merge(a, b);
        if (a.ex.length === b.ex.length) return m;
        const ex = (a.t === b.t ? a.ex.length > b.ex.length : a.t > b.t) ? a.ex : b.ex;
        return { ...m, ex, seen: [...W.LESSON_STEPS].filter(s => a.seen.includes(s) || b.seen.includes(s)) };
      };
      const at = (t, ex) => ({ r: 1, t, step: 'mashq', at: {}, seen: [], qs: 0, ex });
      for (const [oldT, newT] of [[900, 500], [500, 900], [700, 700]]) {
        const device = { old: at(oldT, '1200000000'), new: at(newT, '0030000000' + '1'.repeat(15)) };
        let server = null, posts = 0, last = 0;
        const rule = { old: oldMerge, new: merge };
        for (let round = 1; round <= 8; round++) for (const name of round % 2 ? ['old', 'new'] : ['new', 'old']) {
          if (server) device[name] = clean(rule[name](device[name], server));
          if (JSON.stringify(device[name]) !== JSON.stringify(server)) { server = device[name]; posts++; last = round; }
        }
        expect(server.ex, `${oldT}/${newT}`).toBe('1230000000' + '1'.repeat(15));
        expect([device.old, device.new]).toEqual([server, server]);
        expect(last).toBeLessThanOrEqual(4);
      }
    });

    it('bir tomoni buzuq bo\'lsa ikkinchisi qoladi', () => {
      expect(merge('x', ok)).toEqual(clean(ok));
      expect(merge(ok, { ...ok, ex: 'abc' })).toEqual(clean(ok));
      expect(merge('x', null)).toBeNull();
    });

    /* Takrorlanadigan tasodif: xato chiqsa keyingi yurgizishda ham o'sha juft chiqadi */
    let seed = 12345;
    const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n; };
    const pick = a => a[rnd(a.length)];
    function randomRecord() {
      const steps = [...W.LESSON_STEPS], r = { r: 1 + rnd(2), t: 1 + rnd(4), step: pick(steps) };
      if (rnd(2)) r.at = Object.fromEntries(steps.filter(() => !rnd(3)).map(s => [s, rnd(5)]));
      if (rnd(2)) r.seen = steps.filter(() => !rnd(2));
      if (rnd(3)) r.ex = Array.from({ length: rnd(4) ? 4 : 3 }, () => rnd(4)).join('');
      if (rnd(3)) { r.qz = Array.from({ length: rnd(5) ? 4 : 5 }, () => pick(['-', '0', '1', '2', '3'])).join(''); r.qs = rnd(2); }
      return r;
    }
    it('3000 tasodifiy juft: tartibga bog\'liq emas, qayta birlashtirilsa o\'zgarmaydi', () => {
      const str = (a, b) => JSON.stringify(W.mergeLessonPos(a, b));
      for (let i = 0; i < 3000; i++) {
        const p = randomRecord(), q = randomRecord(), pq = str(p, q), m = JSON.parse(pq), why = JSON.stringify([p, q]);
        if (str(q, p) !== pq) expect.fail('kommutativ emas: ' + why);
        if ([str(m, p), str(p, m), str(m, q), str(q, m), str(m, m)].some(s => s !== pq)) expect.fail('idempotent emas: ' + why);
      }
    });
    it('3-5 qurilma tasodifiy tartibda sinxronlansa bir holatga keladi va POST to\'xtaydi', () => {
      const same = (a, b) => W.canonLessons(a) === W.canonLessons(b);
      for (let i = 0; i < 500; i++) {
        const devices = Array.from({ length: 3 + rnd(3) }, () => ({ 2: randomRecord() }));
        let server = {}, posts = 0;
        const sync = d => { devices[d] = W.mergeLessons(devices[d], server); if (!same(devices[d], server)) { server = plain(devices[d]); posts++; } };
        for (let k = 0; k < 30; k++) sync(rnd(devices.length));
        for (let k = 0; k < 2; k++) devices.forEach((_, d) => sync(d));
        posts = 0;
        devices.forEach((_, d) => sync(d));
        expect(posts, `${i}-holat`).toBe(0);
        expect(devices.every(d => same(d, server)), `${i}-holat`).toBe(true);
      }
    });
  });
});

describe('sahifada', () => {
  afterEach(closeAll);
  const makeServer = (state = {}) => fakeServer({ 1: { startLesson: 5, achievements: ACHIEVEMENTS, ...state }, 2: { achievements: ACHIEVEMENTS } });
  /* 5 s: ochilishdagi birinchi GET va yutuq tekshiruvi tugaydi */
  async function open(server = makeServer(), storage = {}) {
    const app = await loadApp({ server, storage: session(1, storage) });
    await app.advance(5 * SEC);
    return app;
  }
  const lessons = app => app.getJson('eng_appStats')?.lessons;
  const onServer = server => server.state(1).progress?.stats?.lessons;
  const state = (app, call) => JSON.parse(app.run(`JSON.stringify(LessonState.${call}??null)`));
  /* Server nusxasi eskiradi (5 daqiqa), qurilma uni qayta oladi, farq bo'lsa yuboradi */
  const pull = async app => { await app.advance(6 * MIN); app.run('fetchProgress()'); await settle(); await app.advance(31 * SEC); };
  const postCount = (...apps) => apps.reduce((n, a) => n + a.posts().length, 0);

  describe('LessonState', () => {
    it('o\'qish va noto\'g\'ri argument hech narsa yozmaydi', async () => {
      const app = await open(makeServer({ done: [1] }), { eng_done: [1] });
      for (const c of ['get(2)', 'resume(2)', "setStep(2,'boshlash')", "setStep(2,'xyz')", "setStep(99,'qoida')", "setAt(2,'qoida',-1)", 'markEx(2,5,true,5)', 'markEx(2,0,true,0)']) {
        expect(state(app, c), c).toBeNull();
      }
      expect(state(app, 'view(2,{ex:3,qz:2})')).toMatchObject({ exists: false, legacyDone: false, ex: '000', qz: '--', qs: 0 });
      expect(state(app, 'view(1)').legacyDone).toBe(true);
      expect(lessons(app)).toBeUndefined();
      expect(app.get('eng_syncDirty')).toBeNull();
    });

    it('takror yozuv t ni ham, yuborish belgisini ham o\'zgartirmaydi; yangi harakat t ni oshiradi', async () => {
      const app = await open();
      const first = state(app, "setStep(2,'qoida')"), dirty = app.get('eng_syncDirty');
      expect(state(app, "setStep(2,'qoida')")).toEqual(first);
      expect(app.get('eng_syncDirty')).toBe(dirty);
      expect(state(app, "setAt(2,'qoida',2)").t).toBeGreaterThan(first.t); // soat siljimagan bo'lsa ham
      expect(state(app, 'resume(2)')).toEqual({ step: 'qoida', at: 2 });
    });

    it('markEx: birinchi urinish natijasi saqlanadi, xato keyin to\'g\'rilansa 3', async () => {
      const app = await open();
      const mark = (i, right) => state(app, `markEx(2,${i},${right},3)`);
      expect([mark(0, true), mark(0, false)]).toEqual(['1', '1']);
      expect([mark(1, false), mark(1, false), mark(1, true), mark(1, false)]).toEqual(['2', '2', '3', '3']);
      expect(state(app, 'get(2)').ex).toBe('130');
      expect(state(app, 'view(2,{ex:9})').ex, 'yangi savollar qo\'shilgan').toBe('130000000');
      expect(state(app, 'view(2,{ex:2})').ex, 'boshqa qurilmada dars yangiroq').toBe('13');
      expect(state(app, 'markEx(2,2,true,2)')).toBeNull();
      expect([state(app, 'markEx(2,2,false,5)'), state(app, 'get(2)').ex]).toEqual(['2', '13200']);
      expect([state(app, 'markEx(2,1,true,3)'), state(app, 'get(2)').ex], 'uzun yozuv qisqarmaydi').toEqual(['3', '13200']);
    });

    it('mashq yangi savollar qo\'shilishidan oldin tugagan bo\'lsa bosqich tugaganicha qoladi', async () => {
      const lesson = ex => ({ r: 1, t: 1000, step: 'gapirish', at: { mashq: 3 }, seen: ['qoida'], ex });
      const app = await open(makeServer(), { eng_appStats: { lessons: { 2: lesson('123'), 3: lesson('120') } } });
      expect([state(app, 'view(2,{ex:5})').seen, state(app, 'view(2,{ex:3})').seen, state(app, 'view(3,{ex:5})').seen])
        .toEqual([['qoida', 'mashq'], ['qoida'], ['qoida']]);
      expect(state(app, 'markEx(2,3,true,5)')).toBe('1');
      expect(state(app, 'get(2)')).toMatchObject({ ex: '12310', seen: ['qoida', 'mashq'] });
    });

    it('test: tanlash, olib tashlash, topshirish, qayta topshirish', async () => {
      const app = await open();
      expect(state(app, 'pickQuiz(2,0,3,4)').qz).toBe('3---');
      expect(state(app, 'pickQuiz(2,2,0,4)').qz).toBe('3-0-');
      expect(state(app, 'pickQuiz(2,0,null,4)').qz).toBe('--0-');
      expect(state(app, 'pickQuiz(2,1,7,4)').qz).toBe('--0-');
      expect(state(app, 'submitQuiz(2,4)')).toMatchObject({ qz: '--0-', qs: 1 });
      expect(state(app, 'resetQuiz(2,4)')).toMatchObject({ qz: '----', qs: 0, r: 1 });
    });

    it('exTotal va exIndex savollarni tekis tartibga soladi', async () => {
      const app = await open();
      const l = '{exercises:[{questions:[1,2,3]},{questions:[1,2]},{}]}';
      expect([state(app, `exTotal(${l})`), state(app, `exIndex(${l},1,1)`), state(app, `exIndex(${l},0,3)`), state(app, 'exTotal(null)')]).toEqual([5, 4, -1, 0]);
    });

    it('restart: urinish raqami oshadi, holat va qoralama tozalanadi', async () => {
      const app = await open();
      app.run("LessonState.setAt(2,'mashq',3);LessonState.markEx(2,0,true,4);LessonState.submitQuiz(2,4);LessonState.saveDraft(2,{ans:{a:['x']},left:9})");
      const rec = state(app, 'restart(2)');
      expect(rec).toEqual({ r: 2, t: rec.t, step: 'boshlash', at: {}, seen: [], qs: 0 });
      expect(app.get('eng_lessonDraft_2')).toBeNull();
      // boshqa tab eski urinish qoralamasini yozib qo'ysa ham u yangi urinishda chiqmaydi
      await app.otherTabWrites({ eng_lessonDraft_2: { r: 1, ans: { a: ['x'] }, left: 5 } });
      expect(state(app, 'draft(2)')).toEqual({ r: 2, ans: {}, left: null });
    });
  });

  describe('qoralama', () => {
    it('kalitlar alohida yangilanadi va serverga ketmaydi', async () => {
      const server = makeServer(), app = await open(server);
      app.run("LessonState.saveDraft(2,{ans:{'0_3':['maxfiy'],'1_0':['b']},left:812});LessonState.saveDraft(2,{ans:{'0_4':['x'],'1_0':null}})");
      expect(state(app, 'draft(2)')).toEqual({ r: 1, ans: { '0_3': ['maxfiy'], '0_4': ['x'] }, left: 812 });
      expect(app.get('eng_syncDirty')).toBeNull();
      app.run("LessonState.complete(2,'qoida')");
      await app.advance(40 * SEC);
      expect(onServer(server)[2].seen).toEqual(['qoida']);
      expect(JSON.stringify(app.calls)).not.toContain('maxfiy');
    });

    it('user almashganda dars holati ham, qoralama ham o\'chadi', async () => {
      const app = await open();
      app.run("LessonState.setAt(1,'qoida',2);LessonState.saveDraft(1,{ans:{a:['maxfiy']},left:100})");
      expect(app.get('eng_lessonDraft_1')).toContain('maxfiy');
      app.run(`startSession('tok2',${JSON.stringify(user(2))})`);
      expect(app.keys().filter(k => k.startsWith('eng_lessonDraft'))).toEqual([]);
      expect(app.get('eng_appStats')).toBeNull();
    });
  });

  describe('sinxron', () => {
    it('server bilan bir xil holat: necha marta olinsa ham POST yo\'q', async () => {
      const rec = { r: 1, t: 1000, step: 'mashq', at: { mashq: 3 }, seen: ['boshlash', 'qoida'], ex: '1120' };
      const app = await open(makeServer({ progress: { stats: { lessons: { 2: rec } } } }),
        { eng_appStats: { lessons: { 2: { seen: ['qoida', 'boshlash'], ex: '1120', at: { mashq: 3 }, step: 'mashq', t: 1000, r: 1 } } } });
      for (let i = 0; i < 4; i++) await pull(app);
      expect(app.gets().length).toBeGreaterThanOrEqual(4);
      expect(app.posts()).toEqual([]);
    });

    it('javoblar paytida POST yo\'q, bosqich tugaganda darhol bitta', async () => {
      const server = makeServer(), app = await open(server);
      for (let i = 0; i < 10; i++) {
        app.run(`LessonState.markEx(2,${i},${i % 3 !== 0},10);LessonState.setAt(2,'mashq',${i + 1})`);
        await app.advance(20 * SEC);
      }
      expect(app.posts()).toEqual([]);
      app.run("LessonState.complete(2,'mashq','gapirish')");
      await settle();
      expect(app.posts()).toHaveLength(1);
      expect(onServer(server)[2]).toMatchObject({ ex: '2112112112', seen: ['mashq'], step: 'gapirish', at: { mashq: 10 } });
      expect(app.get('eng_syncDirty')).toBeNull();
      app.run("LessonState.complete(2,'mashq','gapirish')");
      await app.advance(40 * SEC);
      expect(app.posts()).toHaveLength(1);
    });

    it('GET davomida yozilgan javob yo\'qolmaydi', async () => {
      const server = makeServer({ progress: { stats: { lessons: { 2: { r: 1, t: 500, step: 'qoida', at: { qoida: 1 }, seen: ['boshlash'], ex: '0200' } } } } });
      const app = await open(server);
      await app.advance(6 * MIN);
      const release = server.holdGets();
      app.run("fetchProgress();LessonState.markEx(2,0,true,4);LessonState.setAt(2,'mashq',1)");
      await release();
      expect(lessons(app)[2]).toMatchObject({ ex: '1200', step: 'mashq', at: { qoida: 1, mashq: 1 }, seen: ['boshlash'] });
      await app.advance(31 * SEC);
      expect(onServer(server)[2].ex).toBe('1200');
    });

    it('ikki tab navbatma-navbat javob bersa hech biri yo\'qolmaydi', async () => {
      const server = makeServer(), A = await open(server), B = await open(server);
      const act = async (from, to, code) => {
        from.run(code);
        await to.otherTabWrites({ eng_appStats: from.get('eng_appStats'), eng_syncDirty: from.get('eng_syncDirty') || '' });
      };
      await act(A, B, 'LessonState.markEx(2,0,true,10)');
      await act(B, A, 'LessonState.markEx(2,1,false,10)');
      await act(A, B, 'LessonState.markEx(2,2,true,10);LessonState.pickQuiz(2,3,1,8)');
      await act(B, A, "LessonState.pickQuiz(2,0,2,8);LessonState.complete(2,'qoida')");
      await A.advance(40 * SEC); await B.advance(40 * SEC);
      const want = { ex: '1210000000', qz: '2--1----', seen: ['qoida'] };
      for (const l of [lessons(A), lessons(B), onServer(server)]) expect(l[2]).toMatchObject(want);
    });

    it('ikki qurilma, bir xil t: hammasi bir holatga keladi, keyin POST yo\'q', async () => {
      const server = makeServer(), phone = await open(server), laptop = await open(server);
      const put = (app, rec) => app.run(`(()=>{const s=getStats();s.lessons={2:${JSON.stringify(rec)}};saveStats(s)})()`);
      put(phone, { r: 1, t: 7000, step: 'qoida', at: { qoida: 2 }, seen: ['boshlash'], ex: '1020', qz: '0---', qs: 0 });
      await phone.advance(31 * SEC);
      put(laptop, { r: 1, t: 7000, step: 'mashq', at: { qoida: 1, mashq: 4 }, seen: ['qoida'], ex: '0210', qz: '-1--', qs: 1 });
      await laptop.advance(31 * SEC);
      for (let i = 0; i < 2; i++) { await pull(phone); await pull(laptop); }
      const want = { 2: { r: 1, t: 7000, step: 'mashq', at: { qoida: 2, mashq: 4 }, seen: ['boshlash', 'qoida'], qs: 1, ex: '1220', qz: '-1--' } };
      expect([lessons(phone), lessons(laptop), onServer(server)]).toEqual([want, want, want]);
      const before = postCount(phone, laptop);
      for (let i = 0; i < 4; i++) { await pull(phone); await pull(laptop); }
      expect(postCount(phone, laptop)).toBe(before);
    });

    it('qaytadan boshlash eski urinishdagi qurilmani ham yengadi', async () => {
      const server = makeServer(), phone = await open(server), laptop = await open(server);
      phone.run("LessonState.setAt(2,'mashq',5);LessonState.markEx(2,0,true,4);LessonState.complete(2,'qoida')");
      await settle();
      await pull(laptop);
      expect(lessons(laptop)[2].at).toEqual({ mashq: 5 });
      laptop.run('LessonState.restart(2)');
      await laptop.advance(31 * SEC);
      phone.run('LessonState.markEx(2,1,true,4)'); // telefon restart'dan bexabar, eski urinishda davom etadi
      await phone.advance(31 * SEC);
      for (let i = 0; i < 2; i++) { await pull(laptop); await pull(phone); }
      for (const l of [lessons(phone), lessons(laptop), onServer(server)]) {
        expect(l[2]).toMatchObject({ r: 2, step: 'boshlash', seen: [], at: {} });
        expect(l[2].ex).toBeUndefined();
      }
      const before = postCount(phone, laptop);
      for (let i = 0; i < 3; i++) { await pull(phone); await pull(laptop); }
      expect(postCount(phone, laptop)).toBe(before);
    });

    it('boshqa qurilma soati oldinda bo\'lsa ham yangi harakat yutadi', async () => {
      const server = makeServer(), app = await open(server), future = app.run('Date.now()') + 9e7;
      server.state(1).progress = { stats: { lessons: { 3: { r: 1, t: future, step: 'test' } } } };
      await pull(app);
      app.run("LessonState.setAt(3,'mashq',2)");
      await pull(app);
      expect(onServer(server)[3]).toMatchObject({ step: 'mashq', t: future + 1 });
    });

    const good = { r: 1, t: 1000, step: 'mashq', at: { mashq: 3 }, seen: ['qoida'], ex: '1120' };
    it.each([
      ['massiv', [good], []], ['satr', 'abc', []], ['son', 5, []], ['null', null, []],
      ['dars raqami 99', { 99: good, 2: good }, ['2']], ['ex buzuq', { 2: { ...good, ex: 'abc' }, 3: good }, ['3']],
      ['yozuv turi buzuq', { 2: 'x', 3: [1], 4: null, 5: good }, ['5']],
      ['r, t, step, qz buzuq', { 2: { ...good, r: '1' }, 3: { ...good, t: 'x' }, 4: { ...good, step: 'hack' }, 5: { ...good, qz: '<b>' } }, []],
    ])('serverdagi buzuq yozuv (%s): qolgan progress keladi, POST ketmaydi, yozish ishlaydi', async (_, bad, kept) => {
      const app = await open(makeServer({ done: [1], xp: 50, progress: { done: [1], stats: { scores: { 1: 80 }, lessons: bad } } }));
      expect(Object.keys(lessons(app) || {})).toEqual(kept);
      expect([app.getJson('eng_appStats').scores, app.getJson('eng_done'), app.get('eng_xp')]).toEqual([{ 1: 80 }, [1], '50']);
      await app.advance(2 * MIN);
      expect(app.posts()).toEqual([]);
      app.run("LessonState.setAt(7,'qoida',1)");
      expect(lessons(app)[7].at).toEqual({ qoida: 1 });
      expect(app.errors).toEqual([]);
    });

    it('lokal buzuq saqlagich: o\'qish va yozish yiqilmaydi', async () => {
      const app = await open(makeServer(), { eng_appStats: { scores: { 1: 50 }, lessons: 'garbage' } });
      expect(app.getJson('eng_appStats')).toEqual({ scores: { 1: 50 } });
      app.run('localStorage.setItem("eng_appStats","[1,2")');
      expect(state(app, 'get(2)')).toBeNull();
      expect(state(app, 'markEx(2,0,true,3)')).toBe('1');
      expect(app.errors).toEqual([]);
    });
  });
});
