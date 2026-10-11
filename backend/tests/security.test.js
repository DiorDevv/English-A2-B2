import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret-key-for-security-tests';
process.env.JWT_ISSUER = 'test-issuer';
process.env.JWT_AUDIENCE = 'test-audience';
process.env.DATABASE_URL = 'postgres://mock:mock@localhost:5432/mock';

const query = vi.fn();
vi.mock('../src/db/pool.js', () => ({ default: { query, end: vi.fn() } }));
vi.mock('../src/lib/logger.js', () => ({
  default: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
  requestLogger: (req, res, next) => next(),
}));

let app, verifyTelegramAuth, PgRateLimitStore, isSafeFilename;
beforeAll(async () => {
  app = (await import('../src/app.js')).default;
  ({ verifyTelegramAuth } = await import('../src/routes/auth.js'));
  ({ PgRateLimitStore } = await import('../src/lib/rate-limit.js'));
  ({ isSafeFilename } = await import('../src/lib/audio-storage.js'));
});
beforeEach(() => query.mockReset().mockResolvedValue({ rows: [] }));

function signTelegram(fields, botToken) {
  const dataCheckString = Object.keys(fields).sort().map(k => `${k}=${fields[k]}`).join('\n');
  const secret = crypto.createHash('sha256').update(botToken).digest();
  return crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');
}

describe('POST /api/v1/auth/login', () => {
  it('never returns the password hash', async () => {
    const hash = await bcrypt.hash('Secret123', 4);
    query.mockResolvedValueOnce({
      rows: [{ id: 1, email: 'a@b.uz', name: 'A', role: 'user', level: 'A2', created_at: new Date(), password: hash }],
    });
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'a@b.uz', password: 'Secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).not.toHaveProperty('password');
    expect(JSON.stringify(res.body)).not.toContain(hash);
  });
});

describe('verifyTelegramAuth', () => {
  const bot = '123:test-bot-token';

  it('accepts a payload signed over all fields, including last_name', () => {
    const fields = { id: '42', first_name: 'Ali', last_name: 'Valiyev', auth_date: '1700000000' };
    expect(verifyTelegramAuth({ ...fields, hash: signTelegram(fields, bot) }, bot)).toBe(true);
  });

  it('accepts a payload without username (field omitted, not empty)', () => {
    const fields = { id: '42', first_name: 'Ali', auth_date: '1700000000' };
    expect(verifyTelegramAuth({ ...fields, hash: signTelegram(fields, bot) }, bot)).toBe(true);
  });

  it('rejects tampered data', () => {
    const fields = { id: '42', first_name: 'Ali', auth_date: '1700000000' };
    const hash = signTelegram(fields, bot);
    expect(verifyTelegramAuth({ ...fields, id: '43', hash }, bot)).toBe(false);
  });

  it('rejects a malformed hash', () => {
    expect(verifyTelegramAuth({ id: '42', hash: 'abc' }, bot)).toBe(false);
  });
});

describe('PgRateLimitStore', () => {
  it('prefixes keys and returns the counter from the database', async () => {
    const store = new PgRateLimitStore('login');
    store.init({ windowMs: 60000 });
    const resetAt = new Date(Date.now() + 60000);
    query.mockResolvedValueOnce({ rows: [{ hits: 3, reset_at: resetAt }] });
    const result = await store.increment('1.2.3.4');
    expect(result).toEqual({ totalHits: 3, resetTime: resetAt });
    expect(query.mock.calls[0][1]).toEqual(['login:1.2.3.4', 60000]);
  });
});

describe('audio filenames', () => {
  it('rejects path traversal and SQL wildcards', () => {
    expect(isSafeFilename('u1_l2_1700000000.webm')).toBe(true);
    expect(isSafeFilename('../../etc/passwd')).toBe(false);
    expect(isSafeFilename('%')).toBe(false);
    expect(isSafeFilename('.env')).toBe(false);
  });
});

describe('/api redirect', () => {
  it('keeps the query string', async () => {
    const res = await request(app).get('/api/speaking/audio/x.webm?at=abc');
    expect(res.status).toBe(301);
    expect(res.headers.location).toBe('/api/v1/speaking/audio/x.webm?at=abc');
  });
});

describe('POST /api/v1/auth/login with a username', () => {
  it('looks the user up by username (case-insensitive) and returns a token', async () => {
    const hash = await bcrypt.hash('Secret123', 4);
    query.mockResolvedValueOnce({
      rows: [{ id: 7, email: 'x@admin.local', username: 'axmadjonov', name: 'A', role: 'admin', level: 'A2', created_at: new Date(), password: hash }],
    });
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'AxmadJonov', password: 'Secret123' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
    expect(res.body.user).not.toHaveProperty('password');
    expect(query.mock.calls[0][0]).toMatch(/LOWER\(username\)=LOWER\(\$1\)/);
  });

  it('rejects identifiers that are neither an email nor a valid username', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: "x' OR 1=1 --", password: 'Secret123' });
    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });
});
