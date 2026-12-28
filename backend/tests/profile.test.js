import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';

process.env.JWT_ISSUER = 'test-issuer';
process.env.JWT_AUDIENCE = 'test-audience';
process.env.DATABASE_URL = 'postgres://mock:mock@localhost:5432/mock';
process.env.JWT_SECRET = 'test-secret-key-for-profile-tests';

const { db, pool } = vi.hoisted(() => {
  const db = { users: {}, updates: [], fail: false };
  const query = async (text, params = []) => {
    const sql = text.replace(/\s+/g, ' ').trim();
    if (sql.includes('FROM token_blacklist')) return { rows: [] };
    if (sql.startsWith('SELECT id FROM users')) return { rows: db.users[params[0]] ? [{ id: params[0] }] : [] };
    if (sql.startsWith('UPDATE users SET name=$1,updated_at=NOW() WHERE id=$2 RETURNING ')) {
      if (db.fail) throw new Error('db down');
      db.updates.push(params);
      const u = db.users[params[1]];
      u.name = params[0];
      const columns = sql.split('RETURNING ')[1].split(',');
      return { rows: [Object.fromEntries(columns.map(c => [c, u[c]]))] };
    }
    throw new Error('Kutilmagan SQL: ' + sql);
  };
  return { db, pool: { query } };
});

vi.mock('../src/db/pool.js', () => ({ default: pool }));
vi.mock('../src/lib/logger.js', () => ({ default: { info() {}, error() {}, warn() {} } }));

const user = id => ({ id, email: `u${id}@test.uz`, username: null, name: 'Eski', role: 'user', level: 'A2', created_at: '2026-01-01', password: 'hash', google_id: 'g' });
let app;
beforeAll(async () => {
  const { default: router } = await import('../src/routes/auth.js');
  app = express().use(express.json()).use('/auth', router);
});
beforeEach(() => {
  db.users = { 1: user(1), 2: user(2) };
  db.updates = [];
  db.fail = false;
});

const token = jwt.sign({ id: 1, role: 'user' }, process.env.JWT_SECRET, { issuer: 'test-issuer', audience: 'test-audience' });
const put = body => request(app).put('/auth/profile').set('Authorization', `Bearer ${token}`).send(body);

describe('PUT /auth/profile', () => {
  it('ism trim qilinib saqlanadi, faqat ochiq ustunlar qaytadi, boshqa user o\'zgarmaydi', async () => {
    const res = await put({ name: '  Yangi ism  ', role: 'admin', id: 2 });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user: { id: 1, email: 'u1@test.uz', username: null, name: 'Yangi ism', role: 'user', level: 'A2', created_at: '2026-01-01' } });
    expect(db.updates).toEqual([['Yangi ism', 1]]);
    expect(db.users[2]).toEqual(user(2));
  });

  it.each([['1 belgi', 'A'], ['60 belgi', 'a'.repeat(60)], ['chetidagi bo\'shliq hisobga kirmaydi', ` ${'a'.repeat(60)} `]])('%s: 200', async (_, name) => {
    const res = await put({ name });
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe(name.trim());
  });

  it.each([
    ['bo\'sh', { name: '' }], ['faqat bo\'shliq', { name: '   ' }], ['61 belgi', { name: 'a'.repeat(61) }],
    ['maydon yo\'q', {}], ['null', { name: null }], ['son', { name: 123 }], ['massiv', { name: ['Ali'] }], ['obyekt', { name: { a: 1 } }],
  ])('%s: 400 va yozilmaydi', async (_, body) => {
    const res = await put(body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Ism 1–60 belgidan iborat bo\'lsin' });
    expect(db.updates).toEqual([]);
  });

  it('tokensiz 401 va yozilmaydi', async () => {
    const res = await request(app).put('/auth/profile').send({ name: 'Ali' });
    expect(res.status).toBe(401);
    expect(db.updates).toEqual([]);
  });

  it('baza xatosi: 500', async () => {
    db.fail = true;
    const res = await put({ name: 'Ali' });
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Server xatoligi' });
  });
});
