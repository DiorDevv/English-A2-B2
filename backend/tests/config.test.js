import { describe, it, expect } from 'vitest';
import { API_PREFIX, RATE_LIMITS, JWT, AUTH, SPEAKING, CORS } from '../src/config/index.js';

describe('config/index.js', () => {
  it('API_PREFIX should be /api/v1', () => {
    expect(API_PREFIX).toBe('/api/v1');
  });

  it('JWT should have required fields', () => {
    expect(JWT).toHaveProperty('secret');
    expect(JWT).toHaveProperty('expiry');
    expect(JWT).toHaveProperty('issuer');
    expect(JWT).toHaveProperty('audience');
    expect(JWT.algorithm).toBe('HS256');
  });

  it('RATE_LIMITS should have all rate limit entries', () => {
    const keys = ['global', 'login', 'register', 'sendOtp', 'verifyOtp', 'speakingUpload', 'admin', 'progress'];
    keys.forEach(k => {
      expect(RATE_LIMITS[k]).toHaveProperty('windowMs');
      expect(RATE_LIMITS[k]).toHaveProperty('max');
    });
  });

  it('AUTH should have password rules', () => {
    expect(AUTH.passwordMinLength).toBe(8);
    expect(AUTH.passwordRegex).toBeInstanceOf(RegExp);
    expect(AUTH.passwordRegex.test('Abc12345')).toBe(true);
    expect(AUTH.passwordRegex.test('abcdefgh')).toBe(false);
  });

  it('SPEAKING should have upload limits', () => {
    expect(SPEAKING.maxAudioBytes).toBe(2 * 1024 * 1024);
    expect(SPEAKING.maxDuration).toBe(600);
    expect(SPEAKING.validFormats).toContain('.webm');
  });

  it('CORS.allowedOrigins should be an array', () => {
    expect(Array.isArray(CORS.allowedOrigins)).toBe(true);
    expect(CORS.allowedOrigins.length).toBeGreaterThan(0);
  });
});

describe('config calculation', () => {
  it('RATE_LIMITS global should be 200 req/min', () => {
    expect(RATE_LIMITS.global.windowMs).toBe(60000);
    expect(RATE_LIMITS.global.max).toBe(200);
    // ~3.3 req/s
    expect(RATE_LIMITS.global.max / (RATE_LIMITS.global.windowMs / 1000)).toBeCloseTo(3.33, 0);
  });

  it('AUTH otpExpiryMs should be 5 minutes', () => {
    expect(AUTH.otpExpiryMs).toBe(300000);
    expect(AUTH.otpMaxPerWindow).toBe(3);
    expect(AUTH.otpMinIntervalMs).toBe(30000);
  });
});
