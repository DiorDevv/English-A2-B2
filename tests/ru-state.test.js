// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SCRIPTS = ['js/config.js', 'js/api.js', 'js/storage-migrate.js', 'js/ru/ru-state.js'].map(f => new vm.Script(read(f), { filename: f }));
const START = new Date(2026, 11, 29, 10).getTime(), DAY = 864e5, SEC = 1000;
const settle = async () => { for (let i = 0; i < 6; i++) await new Promise(r => setImmediate(r)); };

/* Serverning rev va resetAt qoidasi (backend/tests/ru-progress.test.js shuni tekshiradi) */
function ruServer() {
  // ahead: qurilma soati serverdan necha ms oldinda
  const s = { data: {}, rev: 0, ahead: 0, status: 0, calls: [] };
  s.reset = at => { s.data = { resetAt: at }; s.rev++; };
  s.handle = ({ method, body, now }) => {
    if (s.status) return { status: s.status, body: { error: 'x' } };
    if (method === 'GET') return { body: { data: s.data, rev: s.rev, now: now - s.ahead } };
    if (body.rev !== s.rev || (body.data.resetAt || 0) < (s.data.resetAt || 0)) return { status: 409, body: { error: 'x', data: s.data, rev: s.rev } };
    const { resetAt, ...rest } = body.data;
    s.data = { ...rest, ...(s.data.resetAt ? { resetAt: s.data.resetAt } : {}) };
    return { body: { rev: ++s.rev } };
  };
  return s;
}

const open = new Set();
afterEach(async () => { await settle(); open.forEach(w => w.close()); open.clear(); });

/* Bitta qurilma: o'z localStorage'i, soati va taymerlari bilan */
async function device(server, { storage = {}, now = START, user = 1, online = true } = {}) {
  const virtualConsole = new VirtualConsole();
  const dom = new JSDOM('<!doctype html><body></body>', { url: 'http://localhost/ru.html', runScripts: 'outside-only', virtualConsole });
  const w = dom.window, timers = new Map(), d = { w, now, online, hidden: false, full: false };
  let seq = 0;
  open.add(w);
  w.setTimeout = (fn, ms) => { timers.set(++seq, { at: d.now + (ms || 0), fn }); return seq; };
  w.clearTimeout = id => timers.delete(id);
  w.setInterval = () => 0;
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  w.__now = () => d.now;
  Object.defineProperty(w.navigator, 'onLine', { get: () => d.online });
  Object.defineProperty(w.document, 'hidden', { get: () => d.hidden });
  w.fetch = async (url, o = {}) => {
    if (!url.includes('/ru/progress')) return { ok: true, status: 200, text: async () => '{}', json: async () => ({}) };
    if (!d.online) throw new TypeError('Failed to fetch');
    const call = { now: d.now, method: o.method || 'GET', keepalive: !!o.keepalive, auth: o.headers.Authorization, body: o.body && JSON.parse(o.body) };
    server.calls.push(call);
    if (d.abort) throw new TypeError('aborted');
    if (d.slow) await d.slow;
    const { status = 200, body } = structuredClone(server.handle(call)), text = JSON.stringify(body);
    return { ok: status < 300, status, text: async () => text, json: async () => JSON.parse(text) };
  };
  const session = user ? { eng_token: 'tok' + user, eng_user: JSON.stringify({ id: user }), eng_owner: String(user) } : {};
  for (const [k, v] of Object.entries({ ...session, ...storage })) w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  const setItem = w.Storage.prototype.setItem;
  w.Storage.prototype.setItem = function (k, v) {
    if (d.full) throw new w.DOMException('full', 'QuotaExceededError');
    return setItem.call(this, k, v);
  };
  const ctx = dom.getInternalVMContext();
  d.run = code => new vm.Script(code).runInContext(ctx);
  d.run('console.warn=()=>{};Date=class extends Date{constructor(...a){if(a.length)super(...a);else super(__now())}static now(){return __now()}}');
  SCRIPTS.forEach(s => s.runInContext(ctx));
  d.ru = w.RuState;
  d.raw = () => JSON.parse(w.localStorage.getItem('eng_ru'));
  d.store = () => Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)]));
  d.json = v => JSON.parse(JSON.stringify(v));
  d.wait = async ms => {
    const end = d.now + ms;
    for (;;) {
      await settle();
      const [id, t] = [...timers].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0] || [];
      if (!id) break;
      timers.delete(id); d.now = Math.max(d.now, t.at); t.fn();
    }
    d.now = end;
  };
  d.fire = async (target, type, init) => { target.dispatchEvent(Object.assign(new w.Event(type), init)); await settle(); };
  await settle();
  await settle();
  return d;
}
const posts = s => s.calls.filter(c => c.method === 'POST');

describe('dars holati', () => {
  it('boshlanmagan dars bo\'sh, yozilgani qayta ochilganda joyida', async () => {
    const s = ruServer(), d = await device(s);
    expect(d.json(d.ru.lesson(6))).toEqual({ step: null, at: 0, ans: {}, score: null, done: false, talk: 0, skip: false });
    d.ru.setStep(6, 'mashq', 4); d.ru.answer(6, 'm1', '1'); d.ru.answer(6, 'm2', '2'); d.ru.talk(6, 60); d.ru.finish(6, 80); d.ru.finish(6, 50);
    const want = { step: 'mashq', at: 4, ans: { m1: '1', m2: '2' }, score: 80, done: true, talk: 60, skip: false };
    expect(d.json(d.ru.lesson(6))).toEqual(want);
    d.ru.answer('0a', 'k', 1);
    const again = await device(ruServer(), { storage: d.store() });
    expect(again.json(again.ru.lesson(6))).toEqual(want);
    expect(again.json(again.ru.summary().done)).toEqual([6]);
    expect(again.json(again.ru.lesson('0a').ans)).toEqual({ k: '1' });
  });

  it('noto\'g\'ri dars, bosqich, kalit va qiymat hech narsani o\'zgartirmaydi', async () => {
    const d = await device(ruServer()), before = d.store();
    d.ru.setStep(6, 'yoq', 1); d.ru.setStep(101, 'mashq', 1); d.ru.answer(6, '__proto__', '1'); d.ru.answer('__proto__', 'a', '1'); d.ru.answer(6, 'a', '9'); d.ru.finish('x', 5);
    d.ru.draft(6, '__proto__', { x: 1 });
    expect(d.store()).toEqual(before);
    expect(d.run('({}).x')).toBeUndefined();
  });

  it('yangi kurs darslari ("1.1"): satr bo\'lib qoladi, eski raqamlilar yonida, boshqa qurilmaga o\'tadi', async () => {
    const s = ruServer(), a = await device(s);
    a.ru.finish(6, 90); a.ru.finish('0a', 90); a.ru.finish('2.1', 85); a.ru.finish('1.2', 90); a.ru.setStep('1.1', 'mashq', 2); a.ru.answer('1.1', 'test.0', '2'); a.ru.answer('1.3', 'test.0', '2');
    expect(a.json(a.ru.summary().done)).toEqual(['0a', '1.2', '2.1', 6]);
    expect(a.json(a.ru.lesson('1.1'))).toMatchObject({ step: 'mashq', at: 2 });
    for (const id of ['1.0', '0.1', '1.10', '1.', '.1', 1.15]) { a.ru.finish(id, 90); expect([id, a.ru.lesson(id)?.done || false]).toEqual([id, false]); }
    await a.wait(60 * SEC);
    expect(Object.keys(s.data.lessons).sort()).toEqual(['0a', '1.1', '1.2', '1.3', '2.1', '6']);
    const b = await device(s, { now: START + 2 * DAY }); await b.ru.pull();
    expect([b.json(b.ru.summary().done), b.json(b.ru.due()).map(x => x.id)]).toEqual([['0a', '1.2', '2.1', 6], ['1.1', '1.3']]);
  });
  it('XP faqat birinchi to\'g\'ri javob va birinchi tugatish uchun, ingliz XP siga tegmaydi', async () => {
    const d = await device(ruServer(), { storage: { eng_xp: '33', eng_done: '[1]' } });
    d.ru.answer(6, 'a', '2'); expect(d.ru.summary().xp).toBe(0);
    d.ru.answer(6, 'a', '3'); d.ru.answer(6, 'a', '1'); d.ru.answer(6, 'a', '2'); expect(d.ru.summary().xp).toBe(1);
    d.ru.finish(6, 70); d.ru.finish(6, 90); expect(d.ru.summary().xp).toBe(21);
    expect([d.w.localStorage.getItem('eng_xp'), d.w.localStorage.getItem('eng_done'), d.w.localStorage.getItem('eng_syncDirty')]).toEqual(['33', '[1]', null]);
  });

  it('kunlar mahalliy sana bilan yoziladi', async () => {
    const d = await device(ruServer(), { now: new Date(2026, 11, 29, 0, 30).getTime() });
    d.ru.answer(6, 'a', '1'); d.ru.answer(6, 'b', '2'); d.now += DAY; d.ru.finish(6, 10);
    expect(d.json(d.ru.summary().days)).toEqual({ '2026-12-29': 2, '2026-12-30': 1 });
  });

  it('qoralama: yoziladi, o\'qiladi, o\'chadi, serverga ketmaydi', async () => {
    const s = ruServer(), d = await device(s);
    d.ru.draft(6, 'own1', 'Я жи'); d.ru.draft(6, 'ord', ['я', 'живу']);
    expect(d.ru.draft(6, 'own1')).toBe('Я жи');
    expect(d.json(d.ru.draft(6, 'ord'))).toEqual(['я', 'живу']);
    d.ru.draft(6, 'own1', '');
    expect(d.ru.draft(6, 'own1')).toBeUndefined();
    await d.wait(60 * SEC);
    expect(posts(s)).toEqual([]);
  });

  it('on: o\'zgarishda chaqiriladi, bekor qilinsa to\'xtaydi, tinglovchi xatosi yozishni buzmaydi', async () => {
    const d = await device(ruServer());
    let n = 0;
    d.w.console.error = () => {};
    d.ru.on(() => { throw new Error('x'); });
    const off = d.ru.on(() => n++);
    d.ru.answer(6, 'a', '1'); off(); d.ru.answer(6, 'b', '1');
    expect(n).toBe(1);
    expect(Object.keys(d.ru.lesson(6).ans)).toEqual(['a', 'b']);
  });
});

describe('drop: savoli yo\'qolgan javob', () => {
  it('navbat, javob va XP dan chiqadi; kun, ball va boshqa javoblar o\'zgarmaydi', async () => {
    const d = await device(ruServer());
    d.ru.answer(6, 'x', '2'); d.ru.answer(6, 'x', '3'); d.ru.answer(6, 'y', '2'); d.ru.answer(6, 'z', '1'); d.ru.finish(6, 80);
    const { days, scores } = d.json(d.ru.summary());
    d.now += DAY;
    d.ru.drop(6, ['x', 'yoq', '__proto__']); d.ru.drop(7, ['x']); d.ru.drop('buzuq', ['x']); d.ru.drop(6, null);
    expect(d.json(d.ru.due())).toEqual([{ id: 6, key: 'y' }]);
    expect(d.json(d.ru.lesson(6))).toMatchObject({ ans: { y: '2', z: '1' }, done: true, score: 80 });
    expect(d.json(d.ru.summary())).toEqual({ done: [6], scores, days, xp: 21 });
    const c = d.raw().c; d.ru.drop(6, ['x']);
    expect(d.raw().c).toBe(c); // takror chaqirish serverga yangi so'rov tug'dirmaydi
  });

  it('eski nusxasi bor qurilma bilan birlashganda qaytmaydi; yangi javob esa odatdagidek yoziladi', async () => {
    const s = ruServer(), a = await device(s), b = await device(s);
    a.ru.answer(6, 'x', '2'); await a.wait(31 * SEC); await b.ru.pull();
    a.now += DAY; b.now += DAY;
    a.ru.drop(6, ['x']); b.ru.answer(6, 'y', '1');
    await b.wait(31 * SEC); await a.wait(31 * SEC); await b.ru.pull(); await b.wait(31 * SEC); await a.ru.pull();
    for (const d of [a, b]) expect(d.json([d.ru.due(), d.ru.lesson(6).ans])).toEqual([[], { y: '1' }]);
    b.ru.answer(6, 'x', '2'); b.now += DAY;
    expect(b.json(b.ru.due())).toEqual([{ id: 6, key: 'x' }]);
  });
});

describe('darsni o\'tkazib yuborish', () => {
  it('XP, kun, javob, bosqich va takrorlashga ta\'sir qilmaydi; qaytarsa bo\'ladi', async () => {
    const d = await device(ruServer());
    d.ru.skip('0a'); d.ru.skip('0a'); d.ru.skip('yoq');
    expect(d.json(d.ru.lesson('0a'))).toEqual({ step: null, at: 0, ans: {}, score: null, done: false, talk: 0, skip: true });
    d.now += 40 * DAY;
    expect(d.json([d.ru.summary(), d.ru.due()])).toEqual([{ done: [], scores: {}, days: {}, xp: 0 }, []]);
    d.ru.skip('0a', false);
    expect(d.ru.lesson('0a').skip).toBe(false);
  });

  it('boshqa qurilmaga o\'tadi, oxirgi amal ustun, admin tozalasa o\'chadi', async () => {
    const s = ruServer(), a = await device(s), b = await device(s);
    a.ru.skip('0a'); a.ru.skip('0b'); await a.wait(31 * SEC); await b.ru.pull();
    expect(b.ru.lesson('0a').skip).toBe(true);
    b.now += 60 * SEC; b.ru.skip('0a', false); await b.wait(31 * SEC); await a.ru.pull();
    expect([a.ru.lesson('0a').skip, a.ru.lesson('0b').skip]).toEqual([false, true]);
    a.ru.answer(6, 'x', '1'); s.reset(b.now + 60 * SEC); await a.ru.pull(); await b.ru.pull();
    expect([a.ru.lesson('0b').skip, b.ru.lesson('0b').skip]).toEqual([false, false]);
  });

  it('eski "skip" javobi hisobga olinmaydi', async () => {
    const d = await device(ruServer(), { storage: { eng_ru: { rev: 0, dev: 'a', c: 0, s: 0, data: { lessons: { '0a': { a: { skip: ['1', START, 1] } } } } } } });
    d.ru.answer('0b', 'skip', '1');
    expect(d.json(d.ru.lesson('0a'))).toMatchObject({ ans: {}, skip: false });
    expect(d.ru.summary().xp).toBe(0);
  });
});

describe('takrorlash navbati', () => {
  it('xato javob 1, 3, 7, 21 kundan keyin qaytadi, keyin navbatdan chiqadi', async () => {
    const d = await device(ruServer());
    d.ru.answer(6, 'ok', '1'); d.ru.answer(6, 'x', '2');
    expect(d.ru.due()).toHaveLength(0);
    for (const gap of [1, 3, 7, 21]) {
      d.now += (gap - 1) * DAY; expect(d.ru.due()).toHaveLength(0);
      d.now += DAY; expect(d.json(d.ru.due())).toEqual([{ id: 6, key: 'x' }]);
      d.ru.review(6, 'x', true); d.ru.review(6, 'x', true); // ikki marta bosish pog'onani sakratmaydi
    }
    d.now += 400 * DAY; expect(d.ru.due()).toHaveLength(0);
    expect(d.ru.lesson(6).ans.x).toBe('3');
  });

  it('takrorda xato qilinsa boshidan; darsda tuzatilsa ham navbatda qoladi', async () => {
    const d = await device(ruServer());
    d.ru.answer(6, 'x', '2'); d.ru.answer(6, 'x', '3');
    d.now += DAY; d.ru.review(6, 'x', true); d.now += 3 * DAY; d.ru.review(6, 'x', false);
    expect(d.ru.due()).toHaveLength(0);
    d.now += DAY; expect(d.ru.due()).toHaveLength(1);
  });
});

describe('birlashtirish', () => {
  const T = START, L = l => ({ lessons: { 6: l } });
  const SAMPLES = [
    {}, L({ a: { x: ['1', T, 1], y: ['2', T + 5, 0, 0, '2026-12-30'] }, s: ['qoida', 1, T], b: [90, T], f: [90, T] }),
    L({ a: { x: ['2', T + 1, 0, 0, '2026-12-30'], z: ['3', T, 1, 1, '2026-12-31'] }, s: ['mashq', 0, T + 2], k: [50, T] }),
    L({ a: { x: ['3', T + 1, 1, 0, '2026-12-30'], y: ['1', T + 5, 1] }, s: ['test', 2, T + 2], b: [40, T + 9], f: [40, T + 9] }),
    L({ a: { x: ['3', T + 1, 0, 0, '2027-01-02'], y: ['1', T + 5, 0, 1, '2026-12-31'] } }),
    { days: { '2026-12-29': { a: 5, b: 1 } } }, { days: { '2026-12-29': { b: 3 }, '2026-12-28': { a: 1 } } },
    L({ x: [1, T] }), L({ x: [0, T + 1] }), L({ x: [1, T + 1] }),
    { resetAt: T + 3, lessons: { 7: { f: [10, T + 4], b: [10, T + 4] } } },
  ];
  it('tartib, guruhlash va takror natijani o\'zgartirmaydi', async () => {
    const { ru, json } = await device(ruServer());
    const m = (a, b) => json(ru.merge(a, b));
    for (const a of SAMPLES) for (const b of SAMPLES) {
      expect(m(a, b)).toEqual(m(b, a));
      expect(m(m(a, b), b)).toEqual(m(a, b));
      for (const c of SAMPLES) expect(m(m(a, b), c)).toEqual(m(a, m(b, c)));
    }
  });
  it('yangi javob ustun, vaqt teng bo\'lsa tuzatilgan > to\'g\'ri > xato, tugatilgani va kattasi yo\'qolmaydi', async () => {
    const { ru, json } = await device(ruServer());
    const a = json(ru.merge(SAMPLES[1], SAMPLES[2])).lessons[6];
    expect(a).toEqual({ a: { x: ['2', T + 1, 1, 0, '2026-12-30'], y: ['2', T + 5, 0, 0, '2026-12-30'], z: ['3', T, 1, 1, '2026-12-31'] }, s: ['mashq', 0, T + 2], b: [90, T], f: [90, T], k: [50, T] });
    expect(json(ru.merge(SAMPLES[2], SAMPLES[3])).lessons[6].a.x[0]).toBe('3');
    expect(json(ru.merge(SAMPLES[1], SAMPLES[3])).lessons[6]).toMatchObject({ b: [90, T], f: [40, T + 9] });
  });
});

describe('server bilan sinxron', () => {
  it('ketma-ket o\'zgarishlar bitta so\'rov bo\'lib ketadi, keyin so\'rov takrorlanmaydi', async () => {
    const s = ruServer(), d = await device(s);
    d.ru.answer(6, 'a', '1'); await d.wait(3 * SEC); d.ru.answer(6, 'b', '1'); await d.wait(26 * SEC);
    expect(posts(s)).toEqual([]);
    await d.wait(2 * SEC);
    expect(posts(s)).toHaveLength(1);
    expect(posts(s)[0].auth).toBe('Bearer tok1');
    expect(Object.keys(s.data.lessons[6].a)).toEqual(['a', 'b']);
    await d.wait(5 * 60 * SEC);
    expect(posts(s)).toHaveLength(1);
    expect(await d.ru.push()).toBe(true);
  });

  it('ikki qurilma: hech birining natijasi va kunlik soni yo\'qolmaydi, ortiqcha POST yo\'q', async () => {
    const s = ruServer(), a = await device(s), b = await device(s);
    a.ru.answer(6, 'a', '1'); a.ru.finish(6, 90); b.ru.answer(6, 'b', '2'); b.ru.setStep(6, 'test', 1);
    await a.wait(40 * SEC); await b.wait(40 * SEC);
    await a.ru.pull();
    expect(a.json(a.ru.lesson(6))).toEqual(b.json(b.ru.lesson(6)));
    expect(a.json(a.ru.lesson(6))).toMatchObject({ ans: { a: '1', b: '2' }, done: true, score: 90, step: 'test' });
    expect(a.json(a.ru.summary().days)).toEqual({ '2026-12-29': 3 });
    const n = posts(s).length;
    await a.wait(120 * SEC); await b.wait(120 * SEC); await b.ru.pull(); await b.wait(40 * SEC);
    expect(posts(s)).toHaveLength(n);
  });

  it('oflaynda yig\'iladi, internet kelganda ketadi', async () => {
    const s = ruServer(), d = await device(s, { online: false });
    d.ru.answer(6, 'a', '1'); await d.wait(120 * SEC);
    expect(s.calls).toEqual([]);
    const later = await device(s, { storage: d.store(), online: false });
    later.online = true; await later.fire(later.w, 'online');
    expect(s.data.lessons[6].a.a[0]).toBe('1');
  });

  it('500 da keyinroq qayta uriniladi, 400 da bir xil so\'rov takrorlanmaydi', async () => {
    const s = ruServer(), d = await device(s);
    s.status = 500; d.ru.answer(6, 'a', '1'); await d.wait(31 * SEC);
    expect(posts(s)).toHaveLength(1);
    s.status = 0; await d.wait(61 * SEC);
    expect(s.rev).toBe(1);
    s.status = 400; d.ru.answer(6, 'b', '1'); await d.wait(600 * SEC);
    expect(posts(s)).toHaveLength(3);
  });

  it('dars tugaganda darrov yuboriladi', async () => {
    const s = ruServer(), d = await device(s);
    d.ru.answer(6, 'a', '1'); d.ru.finish(6, 80); await settle();
    expect(posts(s)).toHaveLength(1);
    expect(s.data.lessons[6]).toMatchObject({ a: { a: ['1', START, 1] }, f: [80, START] });
    await d.wait(120 * SEC);
    expect(posts(s)).toHaveLength(1);
  });

  it('429: natija qoladi, yangi javoblar urinishni tezlashtirmaydi, limit ochilgach hammasi ketadi', async () => {
    const s = ruServer(), d = await device(s);
    s.status = 429; d.ru.answer(6, 'a', '1'); await d.wait(31 * SEC);
    expect(posts(s)).toHaveLength(1);
    d.ru.answer(6, 'b', '1'); await d.wait(58 * SEC);
    expect(posts(s)).toHaveLength(1);
    s.status = 0; await d.wait(33 * SEC);
    expect(posts(s)).toHaveLength(2);
    expect(Object.keys(s.data.lessons[6].a)).toEqual(['a', 'b']);
  });

  it('yopilishdagi so\'rov 429 olsa ham natija keyinroq ketadi', async () => {
    const s = ruServer(), d = await device(s);
    s.status = 429; d.ru.answer(6, 'a', '1'); await d.fire(d.w, 'pagehide');
    s.status = 0; await d.wait(59 * SEC);
    expect(posts(s)).toHaveLength(1);
    await d.wait(32 * SEC);
    expect(s.data.lessons[6].a.a[0]).toBe('1');
  });

  it('401: sessiya yopiladi, natija qoladi va qayta kirganda ketadi', async () => {
    const s = ruServer(), d = await device(s);
    s.status = 401; d.ru.answer(6, 'a', '1'); await d.wait(31 * SEC);
    expect(d.w.localStorage.getItem('eng_token')).toBeNull();
    s.status = 0;
    const back = await device(s, { storage: { ...d.store(), eng_token: 'tok1' } });
    await back.wait(20 * SEC);
    expect(s.data.lessons[6].a.a[0]).toBe('1');
  });

  it('sahifa yopilganda keepalive so\'rov token bilan ketadi va takrorlanmaydi', async () => {
    const s = ruServer(), d = await device(s);
    await d.fire(d.w, 'pagehide');
    expect(posts(s)).toEqual([]);
    d.ru.answer(6, 'a', '1');
    d.hidden = true; await d.fire(d.w.document, 'visibilitychange'); await d.fire(d.w, 'pagehide');
    expect(posts(s)).toMatchObject([{ keepalive: true, auth: 'Bearer tok1' }]);
    await d.wait(60 * SEC);
    expect(posts(s)).toHaveLength(1);
  });

  describe('64 KB dan katta natija', () => {
    const a = Object.fromEntries(Array.from({ length: 400 }, (_, i) => ['savol-' + i, ['1', START, 1]]));
    const big = { eng_ru: { rev: 0, dev: 'a', c: 1, s: 0, data: { lessons: { 1: { a }, 2: { a }, 3: { a }, 4: { a }, 5: { a } } } } };
    const hide = async d => { d.hidden = true; await d.fire(d.w.document, 'visibilitychange'); await settle(); };

    it('sahifa yashirilganda oddiy so\'rov bilan darrov ketadi', async () => {
      const s = ruServer(), d = await device(s, { storage: big });
      d.ru.answer(6, 'a', '1'); await hide(d);
      expect(posts(s).map(c => c.keepalive)).toEqual([false]);
      expect(Object.keys(s.data.lessons)).toHaveLength(6);
      await d.wait(60 * SEC);
      expect(posts(s)).toHaveLength(1);
    });

    it('oldingi so\'rov ketayotganda berilgan javob uning ortidan ketadi', async () => {
      const s = ruServer(), d = await device(s, { storage: big });
      let go; d.slow = new Promise(r => { go = r; });
      d.ru.push(); d.ru.answer(6, 'a', '1'); await hide(d);
      expect(posts(s)).toHaveLength(1);
      d.slow = null; go(); await settle(); await settle();
      expect(posts(s)).toHaveLength(2);
      expect(s.data.lessons[6].a.a[0]).toBe('1');
    });

    it('yopilishda so\'rov uzilsa, natija keyingi ochilishda yuboriladi', async () => {
      const s = ruServer(), d = await device(s, { storage: big });
      d.ru.answer(6, 'a', '1'); d.abort = true; await hide(d); await d.fire(d.w, 'pagehide'); await settle();
      expect(s.data).toEqual({});
      const next = await device(s, { storage: d.store() });
      expect(next.ru.lesson(6).ans.a).toBe('1');
      await next.wait(5 * SEC);
      expect(Object.keys(s.data.lessons)).toHaveLength(6);
      expect(s.data.lessons[6].a.a[0]).toBe('1');
    });
  });
});

describe('admin tozalashi', () => {
  it('eski natija qaytmaydi, tozalashdan keyin qilingani qoladi', async () => {
    const s = ruServer(), d = await device(s);
    d.ru.answer(6, 'old', '1'); d.ru.finish(6, 95); d.ru.draft(6, 'q', 'x'); await d.wait(10 * SEC);
    s.reset(d.now + 1);
    d.now += 60 * SEC; d.ru.answer(6, 'new', '1');
    await d.wait(40 * SEC);
    expect(d.json(d.ru.lesson(6))).toEqual({ step: null, at: 0, ans: { new: '1' }, score: null, done: false, talk: 0, skip: false });
    expect(Object.keys(s.data.lessons[6].a)).toEqual(['new']);
    expect(d.json(d.ru.summary())).toMatchObject({ xp: 1, days: { '2026-12-29': 1 } });
    expect(d.ru.draft(6, 'q')).toBeUndefined();
  });

  it('dars tozalashdan keyin qayta tugatilsa, eski yuqori ball emas, yangisi qoladi', async () => {
    const s = ruServer(), d = await device(s);
    d.ru.finish(6, 95); await d.wait(10 * SEC);
    s.reset(d.now + 1); d.now += 60 * SEC; d.ru.finish(6, 60); await d.wait(40 * SEC);
    expect(d.ru.lesson(6)).toMatchObject({ done: true, score: 60 });
  });

  it('qurilma soati bir kun oldinda bo\'lsa ham eski natija o\'chadi', async () => {
    const s = ruServer(), d = await device(s, { now: START + DAY });
    d.ru.answer(6, 'old', '1'); await d.wait(31 * SEC);
    s.ahead = DAY; s.reset(d.now + 1 - DAY); d.now += 60 * SEC;
    await d.ru.pull();
    expect(d.json(d.ru.lesson(6).ans)).toEqual({});
  });
});

describe('admin tozalashi: yozgan qurilma soati oldinda', () => {
  it.each([['1 soat', DAY / 24], ['1 kun', DAY]])('%s: natijani olib bo\'lgan boshqa qurilma uni qaytarmaydi', async (_, ahead) => {
    const s = ruServer(), a = await device(s, { now: START + ahead }), b = await device(s);
    s.ahead = ahead; a.ru.answer(6, 'old', '1'); a.ru.finish(6, 90); await a.wait(5 * SEC);
    s.ahead = 0; await b.ru.pull();
    expect(b.ru.lesson(6).done).toBe(true);
    b.now += 60 * SEC; s.reset(b.now); await b.ru.pull(); await b.wait(120 * SEC);
    expect(b.json(b.ru.summary())).toEqual({ done: [], scores: {}, days: {}, xp: 0 });
    expect(s.data).toEqual({ resetAt: b.raw().data.resetAt });
    b.ru.answer(6, 'new', '1'); await b.wait(31 * SEC);
    expect(Object.keys(s.data.lessons[6].a)).toEqual(['new']);
  });
});

describe('chidamlilik', () => {
  it.each(['{', 'null', '[]', '"x"', '{"data":{"lessons":{"6":{"a":{"k":"buzuq"},"b":[900,1]},"x":5},"days":7}}'])('buzuq eng_ru (%s): sahifa ishlaydi va yozadi', async raw => {
    const d = await device(ruServer(), { storage: { eng_ru: raw, eng_ruDraft: raw } });
    expect(d.ru.summary().xp).toBe(0);
    d.ru.answer(6, 'a', '1'); d.ru.draft(6, 'q', 'z');
    expect(d.ru.lesson(6).ans.a).toBe('1');
    expect(d.ru.draft(6, 'q')).toBe('z');
  });

  it('serverdagi buzuq yozuv sahifani yiqitmaydi', async () => {
    const s = ruServer(); s.data = { lessons: { 6: null, 7: { f: [50, START], b: [50, START] } }, days: [] }; s.rev = 3;
    const d = await device(s);
    expect(d.json(d.ru.summary().done)).toEqual([7]);
  });

  it('joy to\'lsa natija xotirada turadi va serverga baribir ketadi', async () => {
    const s = ruServer(), d = await device(s);
    d.ru.answer(6, 'a', '1'); d.full = true;
    d.ru.answer(6, 'b', '1'); d.ru.draft(6, 'q', 'z');
    expect(d.json(d.ru.lesson(6).ans)).toEqual({ a: '1', b: '1' });
    expect(d.ru.draft(6, 'q')).toBe('z');
    await d.wait(31 * SEC);
    expect(Object.keys(s.data.lessons[6].a)).toEqual(['a', 'b']);
    d.full = false; d.ru.answer(6, 'c', '1');
    expect(Object.keys(d.raw().data.lessons[6].a)).toEqual(['a', 'b', 'c']);
  });

  it('boshqa user kirsa eski natija unga o\'tmaydi', async () => {
    const s = ruServer(), d = await device(ruServer(), { online: false });
    d.ru.answer(6, 'a', '1'); d.ru.draft(6, 'q', 'z');
    d.run("startSession('tok2',{id:2})");
    expect(d.w.localStorage.getItem('eng_ru')).toBeNull();
    expect(d.w.localStorage.getItem('eng_ruDraft')).toBeNull();
    d.ru.answer(6, 'b', '1'); d.ru.draft(6, 'q', 'y'); // eski sahifa hali ochiq: yozmaydi
    d.online = true; await d.fire(d.w, 'online'); await d.wait(60 * SEC);
    expect(d.w.localStorage.getItem('eng_ru')).toBeNull();
    const next = await device(s, { storage: d.store(), user: 2 });
    expect(next.json(next.ru.summary())).toEqual({ done: [], scores: {}, days: {}, xp: 0 });
    expect(posts(s)).toEqual([]);
  });

  it('ikki tab bir-birining javobini bosmaydi', async () => {
    const d = await device(ruServer(), { online: false });
    d.ru.answer(6, 'a', '1');
    const st = d.raw(); st.data.lessons[6].a.tab2 = ['1', START, 1]; st.c++;
    d.w.localStorage.setItem('eng_ru', JSON.stringify(st));
    d.ru.answer(6, 'b', '1');
    expect(Object.keys(d.ru.lesson(6).ans)).toEqual(['a', 'tab2', 'b']);
  });
});
