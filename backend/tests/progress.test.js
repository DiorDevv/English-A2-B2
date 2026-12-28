import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { SAVED, ACCEPTED, REJECTED } from '../../tests/helpers/progress-contract.js';

process.env.JWT_SECRET = 'test-secret-key-for-progress-tests';
process.env.JWT_ISSUER = 'test-issuer';
process.env.JWT_AUDIENCE = 'test-audience';
process.env.DATABASE_URL = 'postgres://mock:mock@localhost:5432/mock';

/* Xotiradagi baza: router yuboradigan SQL'ning natijaga ta'sir qiladigan qismlarini Postgres kabi bajaradi */
const { db, pool } = vi.hoisted(() => {
  const db = { users: {}, writes: [], failOn: null };
  let backup = null;
  const query = async (text, params = []) => {
    const sql = text.replace(/\s+/g, ' ').trim();
    const u = db.users[Array.isArray(params[0]) ? params[0][0] : params[0]];
    if (db.failOn?.test(sql)) throw new Error('db down');
    if (sql === 'BEGIN') { backup = JSON.stringify(db.users); return { rows: [] }; }
    if (sql === 'COMMIT') return { rows: [] };
    if (sql === 'ROLLBACK') { db.users = JSON.parse(backup); return { rows: [] }; }
    if (sql.includes('FROM token_blacklist')) return { rows: [] };
    if (sql.startsWith('SELECT id FROM users')) return { rows: u ? [{ id: params[0] }] : [] };
    if (sql.startsWith('SELECT u.xp')) {
      return { rows: u ? [{ xp: u.xp, start_lesson: u.startLesson, progress_data: u.progress ?? null, done: u.done, achievements: u.achievements }] : [] };
    }
    if (sql.startsWith('SELECT id FROM users WHERE id=ANY')) return { rows: [] }; // qulf
    if (sql.startsWith('SELECT user_id,progress_data')) {
      const me = db.users[params[0][0]];
      return { rows: me && me.progress !== undefined ? [{ user_id: params[0][0], progress_data: me.progress }] : [] };
    }
    db.writes.push(sql);
    if (sql.startsWith('INSERT INTO user_progress')) {
      const patch = JSON.parse(params[1]);
      if (u.progress === undefined) u.progress = patch;                                          // qator yo'q edi
      else if (!/\|\| ?\$2::jsonb/.test(sql)) u.progress = patch;
      else if (u.progress === null) u.progress = /COALESCE\(user_progress\.progress_data/.test(sql) ? patch : null; // NULL || x = NULL
      else u.progress = { ...u.progress, ...patch };
    } else if (sql.startsWith('INSERT INTO lesson_progress')) {
      const ids = params.slice(1);
      if (new Set(ids).size !== ids.length) throw new Error('ON CONFLICT DO UPDATE command cannot affect row a second time');
      u.done = [...new Set([...u.done, ...ids])];
    } else if (sql.startsWith('INSERT INTO user_achievements')) {
      u.achievements = [...new Set([...u.achievements, ...params.slice(1)])];
    } else if (sql.startsWith('UPDATE users SET xp')) {
      db.users[params[1]].xp = params[0];
    } else if (sql.startsWith('UPDATE users SET start_lesson')) {
      db.users[params[1]].startLesson = params[0];
    } else throw new Error('Kutilmagan SQL: ' + sql);
    return { rows: [] };
  };
  return { db, pool: { query, connect: async () => ({ query, release() {} }), end: async () => {} } };
});

vi.mock('../src/db/pool.js', () => ({ default: pool }));
vi.mock('../src/lib/logger.js', () => ({ default: { info() {}, error() {}, warn() {} } }));

let app, userId = 100;
beforeAll(async () => {
  const { default: router } = await import('../src/routes/progress.js');
  app = express().use(express.json()).use('/progress', router);
});
beforeEach(() => {
  userId++; // har test o'z user'i bilan: keshda qolgan javob keyingi testga o'tmaydi
  db.users = { [userId]: { ...structuredClone(SAVED), startLesson: 3 } };
  db.writes = [];
  db.failOn = null;
});

const tokenFor = id => jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET, { issuer: 'test-issuer', audience: 'test-audience' });
const post = body => request(app).post('/progress').set('Authorization', `Bearer ${tokenFor(userId)}`).send(body);
const get = () => request(app).get('/progress').set('Authorization', `Bearer ${tokenFor(userId)}`);

describe('POST /progress: qisman saqlash', () => {
  it.each(ACCEPTED)('$name', async ({ body, after }) => {
    const res = await post(body);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ saved: true });
    expect((await get()).body).toEqual({ ...after, startLesson: 3 });
  });

  it('xp va achievements yuborilganda user_progress jadvaliga yozilmaydi', async () => {
    await post({ xp: 70, achievements: ['first_speak'] });
    expect(db.writes.filter(sql => sql.includes('user_progress'))).toEqual([]);
  });

  it('progress qatori hali yo\'q user uchun yangi qator yaratiladi', async () => {
    delete db.users[userId].progress;
    expect((await post({ stats: { scores: { 1: 40 } } })).status).toBe(200);
    expect((await get()).body.progress).toEqual({ stats: { scores: { 1: 40 } } });
  });

  it('progress_data NULL bo\'lgan qatorga ham yoziladi', async () => {
    db.users[userId].progress = null;
    await post({ stats: { scores: { 1: 40 } } });
    expect((await get()).body.progress).toEqual({ stats: { scores: { 1: 40 } } });
  });
});

describe('POST /progress: rad etish', () => {
  it.each(REJECTED)('%s = %j: 400 va hech narsa yozilmaydi', async (field, value) => {
    const res = await post({ xp: 999, achievements: ['x'], [field]: value });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Noto\'g\'ri qiymat' });
    expect(db.writes).toEqual([]);
  });

  it('tokensiz so\'rov 401 oladi va hech narsa yozilmaydi', async () => {
    const res = await request(app).post('/progress').send({ done: [] });
    expect(res.status).toBe(401);
    expect(db.writes).toEqual([]);
  });

  it('yozish o\'rtasida baza xatosi: 500 va oldingi progress to\'liq qoladi', async () => {
    db.failOn = /UPDATE users SET xp/;
    const res = await post({ stats: {}, xp: 70 });
    expect(res.status).toBe(500);
    db.failOn = null;
    expect((await get()).body).toEqual({ ...SAVED, startLesson: 3 });
  });

  it('boshqa user\'ning progressi o\'zgarmaydi', async () => {
    db.users[7] = structuredClone(SAVED);
    await post({ done: [], xp: 1 });
    expect(db.users[7]).toEqual(SAVED);
  });
});

describe('POST /progress: admin tozalagandan keyin', () => {
  const RESET = { stats: { resetAt: 5000 } };
  beforeEach(() => { db.users[userId] = { ...db.users[userId], progress: structuredClone(RESET), done: [] }; });

  it.each([
    ['v31 (belgi yo\'q)', {}], ['eski belgi', { resetAt: 4999 }], ['belgi satr', { resetAt: '5000' }],
    ['v31 stats ichida ko\'chirgan belgi hisobga olinmaydi', { stats: { scores: { 1: 90 }, resetAt: 5000 } }],
  ])('%s: 409, hech narsa yozilmaydi', async (_, extra) => {
    const res = await post({ done: [1, 2], stats: { scores: { 1: 90 } }, xp: 999, achievements: ['x'], ...extra });
    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ stale: true, resetAt: 5000 });
    expect(db.writes).toEqual([]);
  });

  it('belgini bilgan qurilma yozadi, belgi serverda saqlanib qoladi', async () => {
    expect((await post({ resetAt: 5000, done: [3], stats: { scores: { 3: 60 }, resetAt: 1, resetMap: { 1: 9e15 } } })).status).toBe(200);
    expect(db.users[userId].progress).toEqual({ done: [3], stats: { scores: { 3: 60 }, resetAt: 5000 } });
    expect((await post({ resetAt: 5000, stats: {} })).status).toBe(200);
    expect(db.users[userId].progress.stats).toEqual(RESET.stats);
  });

  it('GET server vaqtini ham beradi', async () => {
    expect((await get()).body.now).toBeTypeOf('number');
  });

  it('tozalash bo\'lmagan bo\'lsa mijoz belgi o\'rnata olmaydi', async () => {
    db.users[userId].progress = {};
    await post({ stats: { scores: { 1: 5 }, resetAt: 9e15 } });
    expect(db.users[userId].progress.stats).toEqual({ scores: { 1: 5 } });
  });
});

describe('PUT /progress/update-start-lesson', () => {
  const put = body => request(app).put('/progress/update-start-lesson').set('Authorization', `Bearer ${tokenFor(userId)}`).send(body);
  const start = () => db.users[userId].startLesson;

  it('tozalash bo\'lmagan bo\'lsa resetAt\'siz (v31) ham yoziladi', async () => {
    const res = await put({ startLesson: 7 });
    expect([res.status, res.body]).toEqual([200, { saved: true, startLesson: 7 }]);
    expect(start()).toBe(7);
  });

  it.each([[{}], [{ resetAt: 4999 }]])('tozalashdan bexabar qurilma %j: 409, dars o\'zgarmaydi', async extra => {
    db.users[userId].progress = { stats: { resetAt: 5000 } };
    const res = await put({ startLesson: 9, ...extra });
    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ stale: true, resetAt: 5000 });
    expect(start()).toBe(3);
    expect((await put({ startLesson: 9, resetAt: 5000 })).status).toBe(200);
    expect(start()).toBe(9);
  });

  it.each([2.5, '5', 0, 23, null, [4]])('%j: 400', async startLesson => {
    expect((await put({ startLesson })).status).toBe(400);
    expect(start()).toBe(3);
  });
});

describe('GET /progress', () => {
  it('saqlangan zahoti yangi qiymatni qaytaradi', async () => {
    await get();
    await post({ xp: 80 });
    expect((await get()).body.xp).toBe(80);
  });

  it('boshqa server nusxasida o\'zgargan qiymat ham darhol ko\'rinadi (kesh yo\'q)', async () => {
    await get();
    db.users[userId].xp = 95;
    expect((await get()).body.xp).toBe(95);
  });

  it('progress hali yo\'q: progress null, ro\'yxatlar bo\'sh, startLesson 1', async () => {
    db.users[userId] = { xp: 0, done: [], achievements: [], startLesson: null };
    expect((await get()).body).toEqual({ progress: null, done: [], xp: 0, achievements: [], startLesson: 1 });
  });
});
