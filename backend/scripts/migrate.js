// Runs database migrations once per deploy (Vercel build step), so
// serverless functions never have to migrate on a request.
import {migrate} from '../src/db/migrate.js';
import pool from '../src/db/pool.js';

try {
  await migrate();
  await pool.end();
} catch (e) {
  console.error('Migration failed:', e.message);
  process.exit(1);
}
