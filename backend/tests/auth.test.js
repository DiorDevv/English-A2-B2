import { describe, it, expect, vi } from 'vitest';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret-key-not-used-in-prod';
process.env.JWT_ISSUER = 'test-issuer';
process.env.JWT_AUDIENCE = 'test-audience';
process.env.DATABASE_URL = 'postgres://mock:mock@localhost:5432/mock';

vi.mock('../src/db/pool.js', () => ({
  default: {
    query: vi.fn().mockResolvedValue({ rows: [] }),
  },
}));

const { hashToken, SECRET, JWT_ISSUER, JWT_AUDIENCE } = await import('../src/middleware/auth.js');

describe('auth utility', () => {
  it('hashToken should produce a consistent 64-char hex string', () => {
    const hash = hashToken('some-token-value');
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('hashToken should be deterministic', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'));
  });

  it('different tokens should produce different hashes', () => {
    expect(hashToken('token-a')).not.toBe(hashToken('token-b'));
  });
});

describe('JWT integration', () => {
  it('should sign and verify a token with correct secret', () => {
    const payload = { id: 1, email: 'test@test.com', role: 'user' };
    const token = jwt.sign(payload, SECRET, {
      algorithm: 'HS256', issuer: JWT_ISSUER, audience: JWT_AUDIENCE, expiresIn: '1h',
    });
    const decoded = jwt.verify(token, SECRET, {
      algorithms: ['HS256'], issuer: JWT_ISSUER, audience: JWT_AUDIENCE,
    });
    expect(decoded.id).toBe(1);
    expect(decoded.email).toBe('test@test.com');
    expect(decoded.role).toBe('user');
  });

  it('should reject token signed with wrong secret', () => {
    const token = jwt.sign({ id: 1 }, 'wrong-secret', {
      algorithm: 'HS256', issuer: JWT_ISSUER, audience: JWT_AUDIENCE, expiresIn: '1h',
    });
    expect(() => jwt.verify(token, SECRET, {
      algorithms: ['HS256'], issuer: JWT_ISSUER, audience: JWT_AUDIENCE,
    })).toThrow();
  });
});
