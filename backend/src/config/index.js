export const API_PREFIX = '/api/v1';

export const JWT = {
  secret: process.env.JWT_SECRET,
  expiry: process.env.JWT_EXPIRY || '24h',
  issuer: process.env.JWT_ISSUER || 'english-a2-b2',
  audience: process.env.JWT_AUDIENCE || 'english-a2-b2-api',
  algorithm: 'HS256',
};

export const RATE_LIMITS = {
  global: { windowMs: 60 * 1000, max: 200 },
  login: { windowMs: 15 * 60 * 1000, max: 10 },
  register: { windowMs: 60 * 60 * 1000, max: 5 },
  sendOtp: { windowMs: 15 * 60 * 1000, max: 5 },
  verifyOtp: { windowMs: 15 * 60 * 1000, max: 10 },
  speakingUpload: { windowMs: 60 * 1000, max: 5 },
  admin: { windowMs: 60 * 1000, max: 30 },
  progress: { windowMs: 60 * 1000, max: 30 },
};

export const AUTH = {
  passwordMinLength: 8,
  passwordRegex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
  otpLength: 6,
  otpExpiryMs: 5 * 60 * 1000,
  otpMaxPerWindow: 3,
  otpMinIntervalMs: 30000,
};

export const SPEAKING = {
  maxAudioBytes: 2 * 1024 * 1024,
  maxDuration: 600,
  maxWords: 2000,
  validFormats: ['.webm', '.mp4', '.aac', '.ogg', '.m4a'],
};

export const ALLOWED_ORIGINS_DEFAULT = [
  'https://lingualevel.vercel.app',
  'https://english-a2-b2.vercel.app',
  'https://openai-english.vercel.app',
  'https://openaienglish.vercel.app',
];

export const CORS = {
  get allowedOrigins() {
    if (process.env.ALLOWED_ORIGINS) {
      return process.env.ALLOWED_ORIGINS.split(',').filter(Boolean);
    }
    const origins = [...ALLOWED_ORIGINS_DEFAULT];
    if (process.env.NODE_ENV !== 'production') {
      origins.push('http://localhost:3000', 'http://localhost:3001', 'http://localhost:8080');
    }
    return origins;
  },
};
