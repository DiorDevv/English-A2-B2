import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret-key-for-ru-progress-tests';
process.env.JWT_ISSUER = 'test-issuer';
process.env.JWT_AUDIENCE = 'test-audience';
process.env.DATABASE_URL = 'postgres://mock:mock@localhost:5432/mock';

/* Xotiradagi baza: marshrut va resetAll yuboradigan SQL'ni Postgres kabi bajaradi */
const { db, pool } = vi.hoisted(() => {
  const db = { users: [], ru: {}, writes: [], fail: false };
  const query = async (text, params = []) => {
    const sql = text.replace(/\s+/g, ' ').trim(), id = params[0], row = db.ru[id];
    if (sql.includes('FROM token_blacklist')) return { rows: [] };
    if (sql.startsWith('SELECT id FROM users WHERE id=$1')) return { rows: db.users.includes(id) ? [{ id }] : [] };
    if (db.fail) throw new Error('db down');
    if (sql.startsWith('SELECT data, rev FROM ru_progress')) return { rows: row ? [structuredClone(row)] : [] };
    db.writes.push(sql);
    if (sql.startsWith('UPDATE ru_progress SET rev=rev+1')) {
      if (!row || row.rev !== params[2] || (row.data.resetAt || 0) > params[3]) return { rows: [] };
      db.ru[id] = { rev: row.rev + 1, data: { ...JSON.parse(params[1]), ...(row.data.resetAt ? { resetAt: row.data.resetAt } : {}) } };
      return { rows: [structuredClone(db.ru[id])] };
    }
    if (sql.startsWith('INSERT INTO ru_progress(user_id,data,rev) VALUES')) {
      if (row) return { rows: [] };
      db.ru[id] = { rev: 1, data: JSON.parse(params[1]) };
      return { rows: [structuredClone(db.ru[id])] };
    }
    if (sql.startsWith('INSERT INTO ru_progress(user_id,data,rev) SELECT')) {
      for (const u of id) db.ru[u] = { rev: (db.ru[u]?.rev || 0) + 1, data: JSON.parse(params[1]) };
    }
    return { rows: [] }; // resetAll ning ingliz kursiga tegishli so'rovlari
  };
  return { db, pool: { query } };
});
vi.mock('../src/db/pool.js', () => ({ default: pool }));
vi.mock('../src/lib/logger.js', () => ({ default: { info() {}, error() {}, warn() {} } }));

const ID = 5, T = 1767000000000;
const DATA = {
  lessons: { 6: { s: ['mashq', 3, T], a: { 'mashq.1': ['2', T, 0, 0, '2026-12-30'], 'mashq.2': ['1', T, 1] }, b: [90, T], f: [80, T], k: [70, T], x: [1, T] }, '0a': { s: ['kirish', 0, T] } },
  days: { '2026-12-29': { abc123: 4 } },
};
let app, resetAll;
beforeAll(async () => {
  app = express().use(express.json({ limit: '5mb' })).use('/ru', (await import('../src/routes/ru-progress.js')).default);
  ({ resetAll } = await import('../src/lib/progress-reset.js'));
});
beforeEach(() => Object.assign(db, { users: [ID, 6], ru: {}, writes: [], fail: false }));

const token = id => 'Bearer ' + jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET, { issuer: 'test-issuer', audience: 'test-audience' });
const post = (body, id = ID) => request(app).post('/ru').set('Authorization', token(id)).send(body);
const get = (id = ID) => request(app).get('/ru').set('Authorization', token(id));

describe('/ru/progress', () => {
  it('yangi user: bo\'sh natija, rev 0; saqlash rev ni oshiradi va faqat rev qaytaradi', async () => {
    expect((await get()).body).toMatchObject({ data: {}, rev: 0 });
    expect((await post({ data: DATA, rev: 0 })).body).toEqual({ rev: 1 });
    expect((await post({ data: DATA, rev: 1 })).body.rev).toBe(2);
    expect((await get()).body).toMatchObject({ data: DATA, rev: 2 });
  });

  it('eski rev: 409, serverdagi nusxa qaytadi va o\'zgarmaydi', async () => {
    await post({ data: DATA, rev: 0 });
    for (const rev of [0, 7]) {
      const res = await post({ data: {}, rev });
      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({ data: DATA, rev: 1 });
    }
    expect(db.ru[ID].data).toEqual(DATA);
  });

  it('boshqa user natijasi ko\'rinmaydi va o\'zgarmaydi', async () => {
    await post({ data: DATA, rev: 0 });
    expect((await get(6)).body).toMatchObject({ data: {}, rev: 0 });
    await post({ data: {}, rev: 0 }, 6);
    expect(db.ru[ID]).toEqual({ data: DATA, rev: 1 });
  });

  it('tokensiz 401; baza xatosida 500', async () => {
    expect((await request(app).get('/ru')).status).toBe(401);
    expect((await request(app).post('/ru').send({ data: DATA, rev: 0 })).status).toBe(401);
    expect(db.writes).toEqual([]);
    db.fail = true;
    expect((await get()).status).toBe(500);
    expect((await post({ data: DATA, rev: 0 })).status).toBe(500);
  });

  const lesson = l => ({ lessons: { 6: l } }), ans = a => lesson({ a: { k: a } });
  it.each([
    ['data yo\'q', undefined], ['null', null], ['massiv', []], ['satr', 'x'], ['noma\'lum maydon', { xp: 5 }],
    ['dars 101', { lessons: { 101: {} } }], ['dars -1', { lessons: { '-1': {} } }], ['dars 01', { lessons: { '01': {} } }], ['dars nomi', { lessons: { x: {} } }], ['dars 1.0', { lessons: { '1.0': {} } }], ['dars 0.1', { lessons: { '0.1': {} } }], ['dars 1.10', { lessons: { '1.10': {} } }], ['dars 1.1a', { lessons: { '1.1a': {} } }],
    ['darsda noma\'lum maydon', lesson({ z: 1 })], ['javob qiymati', ans(['4', T, 1])], ['javob vaqti', ans(['1', 'x', 1])], ['javob uzunligi', ans(['1', T, 1, 0, '2026-12-30', 1])],
    ['takror kuni', ans(['2', T, 0, 0, 'ertaga'])], ['ball 101', lesson({ b: [101, T] })], ['o\'tkazish qiymati', lesson({ x: [2, T] })], ['o\'tkazish vaqti', lesson({ x: [1] })], ['bosqich', lesson({ s: ['<b>', 0, T] })],
    ['kalitda nol belgi', lesson({ a: { 'a\u0000': ['1', T, 1] } })], ['kun', { days: { bugun: { a: 1 } } }], ['kun soni', { days: { '2026-12-29': { a: -1 } } }], ['resetAt', { resetAt: 'x' }],
  ])('%s: 400, hech narsa yozilmaydi', async (_, data) => {
    expect((await post({ data, rev: 0 })).status).toBe(400);
    expect(db.writes).toEqual([]);
  });

  it.each([[undefined], ['0'], [-1], [1.5], [2 ** 31]])('rev = %j: 400', async rev => {
    expect((await post({ data: DATA, rev })).status).toBe(400);
  });

  it('__proto__ va constructor kalitlari rad etiladi, Object.prototype toza qoladi', async () => {
    for (const json of ['{"__proto__":{"bor":1}}', '{"lessons":{"__proto__":{}}}', '{"lessons":{"6":{"a":{"__proto__":["1",5,1]}}}}', '{"lessons":{"6":{"a":{"constructor":["1",5,1]}}}}']) {
      const res = await request(app).post('/ru').set('Authorization', token(ID)).set('Content-Type', 'application/json').send(`{"rev":0,"data":${json}}`);
      expect(res.status).toBe(400);
    }
    expect({}.bor).toBeUndefined();
    expect(db.writes).toEqual([]);
  });

  it('A1, A2 va B1 ning hamma javobi (0a, 0b, 1-80, darsiga 120 ta) sig\'adi', async () => {
    const a = Object.fromEntries(Array.from({ length: 120 }, (_, i) => [`mashq.${i % 8}.${i}`, ['3', T, 1, 2, '2026-12-30']]));
    const lessons = Object.fromEntries(['0a', '0b', ...Array.from({ length: 80 }, (_, i) => i + 1)].map(id => [id, { s: ['natija', 0, T], a, b: [90, T], f: [90, T], k: [90, T] }]));
    expect((await post({ data: { lessons }, rev: 0 })).body).toEqual({ rev: 1 });
  });

  it('yangi kurs darslari ("1.1".."8.5") eski natijalar yonida saqlanadi va qaytadi', async () => {
    const some = n => ({ s: ['natija', 0, T], a: Object.fromEntries(Array.from({ length: n }, (_, i) => [`mashq.${i % 8}.${i}`, ['3', T, 1, 2, '2026-12-30']])), f: [85, T] });
    const fresh = [5, 4, 5, 5, 4, 5, 6, 5].flatMap((n, i) => Array.from({ length: n }, (_, k) => `${i + 1}.${k + 1}`));
    const lessons = Object.fromEntries([...['0a', '0b', ...Array.from({ length: 68 }, (_, i) => i + 1)].map(id => [id, some(95)]), ...fresh.map(id => [id, some(85)])]);
    expect(fresh).toHaveLength(39);
    expect((await post({ data: { lessons }, rev: 0 })).body).toEqual({ rev: 1 });
    expect((await get()).body.data.lessons).toEqual(lessons);
  });

  it('chegaradan katta natija 400', async () => {
    const a = Object.fromEntries(Array.from({ length: 500 }, (_, i) => [String(i).padEnd(60, 'x'), ['1', T, 1]]));
    const lessons = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i, { a }]));
    expect((await post({ data: { lessons }, rev: 0 })).body.error).toBe('Ma\'lumot juda katta');
  });
});

describe('admin to\'liq tozalashi', () => {
  it('natija o\'chadi, eski qurilma uni qaytara olmaydi, belgini bilgan qurilma saqlaydi', async () => {
    await post({ data: DATA, rev: 0 });
    await resetAll(pool, [ID], 5000);
    expect((await get()).body).toMatchObject({ data: { resetAt: 5000 }, rev: 2 });
    expect((await post({ data: DATA, rev: 1 })).status).toBe(409);
    expect((await post({ data: DATA, rev: 2 })).status).toBe(409); // rev to'g'ri, lekin tozalashdan bexabar
    expect((await post({ data: { ...DATA, resetAt: 5000 }, rev: 2 })).body).toEqual({ rev: 3 });
    expect((await get()).body).toMatchObject({ data: { ...DATA, resetAt: 5000 }, rev: 3 });
  });

  it('natijasi hali serverga yetmagan user ham tozalash belgisini oladi', async () => {
    await resetAll(pool, [ID, 6], 5000);
    const res = await post({ data: DATA, rev: 0 });
    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ data: { resetAt: 5000 }, rev: 1 });
    expect(db.ru[6]).toEqual({ data: { resetAt: 5000 }, rev: 1 });
  });

  it('mijoz resetAt ni o\'zi o\'ylab topa olmaydi', async () => {
    await post({ data: { ...DATA, resetAt: 9e12 }, rev: 0 });
    expect((await get()).body.data).toEqual(DATA);
    await resetAll(pool, [ID], 5000);
    expect((await post({ data: { resetAt: 9e12 }, rev: 2 })).status).toBe(200);
    expect((await get()).body.data).toEqual({ resetAt: 5000 });
  });
});
