import { describe, it, expect, vi, beforeAll } from 'vitest';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret-key-for-integration-tests';
process.env.JWT_ISSUER = 'test-issuer';
process.env.JWT_AUDIENCE = 'test-audience';
process.env.DATABASE_URL = 'postgres://mock:mock@localhost:5432/mock';

vi.mock('../src/db/pool.js', () => ({
  default: {
    query: vi.fn().mockResolvedValue({ rows: [] }),
    end: vi.fn().mockResolvedValue(),
  },
}));

vi.mock('../src/lib/logger.js', () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    child: vi.fn(() => ({ info: vi.fn(), error: vi.fn(), warn: vi.fn() })),
  },
  requestLogger: (req, res, next) => next(),
}));

let app;
beforeAll(async () => {
  const m = await import('../src/app.js');
  app = m.default;
});

describe('API /api/v1/health', () => {
  it('returns 200 with db status when pool.query succeeds', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('version');
  });

  it('returns 404 for unknown API routes', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('API endpoint topilmadi');
  });
});

describe('API /api redirect', () => {
  it('redirects GET /api/health to /api/v1/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(301);
    expect(res.headers.location).toBe('/api/v1/health');
  });
});

describe('API /api/v1/progress', () => {
  it('returns 401 without auth token', async () => {
    const res = await request(app).get('/api/v1/progress');
    expect(res.status).toBe(401);
  });
});

describe('API /api/v1/auth', () => {
  it('GET /api/v1/auth/me returns 401 without token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/auth/send-otp returns 400 with invalid email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/send-otp')
      .send({ email: 'invalid' });
    expect(res.status).toBe(400);
  });

  it('POST /api/v1/auth/verify-otp returns 401 with wrong code', async () => {
    const res = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({ email: 'test@test.com', code: '000000' });
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Kod xato');
  });

  it('GET /api/v1/auth/config returns googleClientId', async () => {
    const res = await request(app).get('/api/v1/auth/config');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('googleClientId');
  });
});

describe('API /api/v1/lessons', () => {
  it('GET /api/v1/lessons returns lesson index', async () => {
    const res = await request(app).get('/api/v1/lessons');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.lessons)).toBe(true);
    expect(res.body.lessons.length).toBe(22);
    expect(res.body.lessons[0]).toHaveProperty('id');
    expect(res.body.lessons[0]).toHaveProperty('title');
  });

  it('GET /api/v1/lessons/1 returns lesson metadata', async () => {
    const res = await request(app).get('/api/v1/lessons/1');
    expect(res.status).toBe(200);
    expect(res.body.lesson.id).toBe(1);
    expect(res.body.lesson).toHaveProperty('title');
    expect(res.body.lesson).toHaveProperty('m');
  });

  it('GET /api/v1/lessons/999 returns 404', async () => {
    const res = await request(app).get('/api/v1/lessons/999');
    expect(res.status).toBe(404);
  });

  it('GET /api/v1/lessons?month=1 filters by month', async () => {
    const res = await request(app).get('/api/v1/lessons?month=1');
    expect(res.status).toBe(200);
    expect(res.body.lessons.length).toBe(7);
  });

  it('GET /api/v1/lessons?month=5 returns 400', async () => {
    const res = await request(app).get('/api/v1/lessons?month=5');
    expect(res.status).toBe(400);
  });
});

describe('API /api/v1/admin', () => {
  it('returns 401 without auth token', async () => {
    const res = await request(app).get('/api/v1/admin/stats');
    expect(res.status).toBe(401);
  });
});

describe('API CORS', () => {
  it('rejects requests from unknown origin', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://evil-site.com');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
