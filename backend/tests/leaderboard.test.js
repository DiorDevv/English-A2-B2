import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';

process.env.JWT_ISSUER = 'test-issuer';
process.env.JWT_AUDIENCE = 'test-audience';
process.env.DATABASE_URL = 'postgres://mock:mock@localhost:5432/mock';
process.env.JWT_SECRET = 'test-secret-key-for-leaderboard-tests';

/* Tartib: XP kamayishi, teng bo'lsa id o'sishi. SQL'ning o'zi emas, router va kesh sinaladi */
const { db, cache, pool } = vi.hoisted(() => {
  const db = { users: [], listQueries: 0 };
  const cache = new Map();
  const ranked = () => db.users.filter(u => u.role === 'user').sort((a, b) => b.xp - a.xp || a.id - b.id);
  const query = async (text, params = []) => {
    const sql = text.replace(/\s+/g, ' ').trim();
    const me = db.users.find(u => u.id === params[0]);
    if (sql.includes('FROM token_blacklist')) return { rows: [] };
    if (sql.startsWith('SELECT id FROM users')) return { rows: me ? [{ id: me.id }] : [] };
    if (sql.startsWith('SELECT u.id, u.name')) {
      db.listQueries++;
      return { rows: ranked().slice(0, 50).map(({ role, ...u }) => ({ ...u, lessons_done: 0 })) };
    }
    if (sql.includes('FROM users me WHERE me.id = $1')) {
      return { rows: me ? [{ xp: me.xp, rank: me.role === 'user' ? ranked().indexOf(me) + 1 : null }] : [] };
    }
    throw new Error('Kutilmagan SQL: ' + sql);
  };
  return { db, cache, pool: { query } };
});

vi.mock('../src/db/pool.js', () => ({ default: pool }));
vi.mock('../src/lib/logger.js', () => ({ default: { info() {}, error() {}, warn() {} } }));
vi.mock('../src/lib/cache.js', () => ({
  cacheGet: async k => (cache.has(k) ? JSON.parse(cache.get(k)) : null),
  cacheSet: async (k, v) => { cache.set(k, JSON.stringify(v)); },
}));

let app;
beforeAll(async () => {
  const { default: router } = await import('../src/routes/progress.js');
  app = express().use(express.json()).use('/progress', router);
});
beforeEach(() => {
  cache.clear();
  db.listQueries = 0;
  db.users = [[1, 0], [2, 50], [3, 100], [4, 50], [5, 0]].map(([id, xp]) => ({ id, name: `U${id}`, level: 'A2', xp, role: 'user' }));
  db.users.push({ id: 9, name: 'Admin', level: 'A2', xp: 500, role: 'admin' });
});

const get = async id => {
  const token = jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET, { issuer: 'test-issuer', audience: 'test-audience' });
  const res = await request(app).get('/progress/leaderboard').set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(200);
  return res.body;
};

describe('GET /progress/leaderboard', () => {
  it('ikki user bir keshdan ro\'yxat oladi, lekin myRank va myXp har kimniki o\'zi', async () => {
    const a = await get(3), b = await get(2);
    expect(db.listQueries).toBe(1);
    expect(b.leaderboard).toEqual(a.leaderboard);
    expect([a.myRank, a.myXp]).toEqual([1, 100]);
    expect([b.myRank, b.myXp]).toEqual([2, 50]);
    expect(Object.keys(b).sort()).toEqual(['leaderboard', 'myRank', 'myXp']);
  });

  it('keshga faqat ro\'yxat yoziladi', async () => {
    await get(3);
    expect(Object.keys(JSON.parse(cache.get('leaderboard')).data)).toEqual(['leaderboard']);
  });

  it('eski versiya keshida qolgan myRank ishlatilmaydi', async () => {
    cache.set('leaderboard', JSON.stringify({ data: { leaderboard: [], myRank: 77 }, ts: Date.now() }));
    expect(await get(2)).toEqual({ leaderboard: [], myRank: 2, myXp: 50 });
  });

  it('teng XP va XP=0: myRank ro\'yxatdagi o\'ringa teng va takrorlanmaydi', async () => {
    for (const id of [1, 2, 3, 4, 5]) {
      const r = await get(id);
      expect(r.myRank).toBe(r.leaderboard.findIndex(u => u.id === id) + 1);
    }
    expect((await get(5)).myXp).toBe(0);
  });

  it('ro\'yxat keshda turganda ham o\'zgargan XP o\'rinni darhol yangilaydi', async () => {
    expect((await get(1)).myRank).toBe(4);
    db.users[0].xp = 300;
    const r = await get(1);
    expect([r.myRank, r.myXp, db.listQueries]).toEqual([1, 300, 1]);
  });

  it('admin reytingda yo\'q: myRank null', async () => {
    const r = await get(9);
    expect([r.myRank, r.myXp]).toEqual([null, 500]);
    expect(r.leaderboard.some(u => u.id === 9)).toBe(false);
  });

  it('tokensiz 401', async () => {
    expect((await request(app).get('/progress/leaderboard')).status).toBe(401);
  });
});
