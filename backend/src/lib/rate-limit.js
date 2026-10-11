import rateLimit from 'express-rate-limit';
import pool from '../db/pool.js';
import logger from './logger.js';

// Serverless instances (Vercel) do not share memory, so the default in-memory
// store resets on every cold start. There we keep the counters in PostgreSQL.
const usePostgres = Boolean(process.env.VERCEL) || process.env.RATE_LIMIT_STORE === 'postgres';

export class PgRateLimitStore {
  constructor(prefix) {
    this.prefix = prefix + ':';
    this.localKeys = false;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  async increment(key) {
    const {rows} = await pool.query(
      `INSERT INTO rate_limits(key,hits,reset_at)
       VALUES($1,1,NOW()+($2::bigint*INTERVAL '1 millisecond'))
       ON CONFLICT(key) DO UPDATE SET
         hits=CASE WHEN rate_limits.reset_at<=NOW() THEN 1 ELSE rate_limits.hits+1 END,
         reset_at=CASE WHEN rate_limits.reset_at<=NOW() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
       RETURNING hits,reset_at`,
      [this.prefix + key, this.windowMs]
    );
    // Occasionally drop expired counters so the table stays small.
    if (Math.random() < 0.01) pool.query('DELETE FROM rate_limits WHERE reset_at<NOW()').catch(() => {});
    return {totalHits: rows[0].hits, resetTime: new Date(rows[0].reset_at)};
  }

  async decrement(key) {
    await pool.query('UPDATE rate_limits SET hits=GREATEST(hits-1,0) WHERE key=$1', [this.prefix + key]);
  }

  async resetKey(key) {
    await pool.query('DELETE FROM rate_limits WHERE key=$1', [this.prefix + key]);
  }
}

// Each limiter needs its own store instance and a unique name.
export function limiter(name, options) {
  return rateLimit({
    ...options,
    ...(usePostgres && {
      store: new PgRateLimitStore(name),
      // If the database is briefly unavailable, let the request through instead of failing it.
      passOnStoreError: true,
    }),
  });
}

if (usePostgres) logger.info('Rate limiting uses the PostgreSQL store');
