import { Router } from 'express';
import pool from '../db/pool.js';
import { auth } from '../middleware/auth.js';
import { ruDataError } from '../lib/ru-progress.js';
import logger from '../lib/logger.js';

/* Russian course progress. Kept apart from the English results, XP and ranking.
   rev grows with every write. A save must name the rev it was built on, otherwise 409 with the stored state:
   the client merges and sends again, so two devices never overwrite each other. */
const router = Router();
router.use(auth);

const load = async id => {
  const { rows } = await pool.query('SELECT data, rev FROM ru_progress WHERE user_id=$1', [id]);
  return { data: rows[0]?.data || {}, rev: rows[0]?.rev || 0 };
};

router.get('/', async (req, res) => {
  try {
    // now: lets the client compare its own clock with data.resetAt
    res.json({ ...await load(req.user.id), now: Date.now() });
  } catch (err) {
    logger.error('Ru progress get error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { data, rev } = req.body || {};
    if (!Number.isInteger(rev) || rev < 0 || rev > 2147483646) return res.status(400).json({ error: 'Noto\'g\'ri qiymat' });
    const bad = ruDataError(data);
    if (bad) return res.status(400).json({ error: bad });
    // resetAt belongs to the server (lib/progress-reset.js): it is compared, never taken from the client
    const { resetAt = 0, ...rest } = data;
    const json = JSON.stringify(rest);
    // One statement each, so a parallel save or an admin reset cannot slip in between the check and the write
    let { rows } = await pool.query(
      `UPDATE ru_progress SET rev=rev+1, updated_at=NOW(),
         data=$2::jsonb || CASE WHEN data->'resetAt' IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('resetAt',data->'resetAt') END
       WHERE user_id=$1 AND rev=$3 AND COALESCE((data->>'resetAt')::bigint,0)<=$4::bigint
       RETURNING rev`,
      [req.user.id, json, rev, resetAt]
    );
    if (!rows.length && rev === 0) {
      ({ rows } = await pool.query(
        `INSERT INTO ru_progress(user_id,data,rev) VALUES($1,$2::jsonb,1)
         ON CONFLICT(user_id) DO NOTHING RETURNING rev`,
        [req.user.id, json]
      ));
    }
    if (!rows.length) return res.status(409).json({ error: 'Natijalar yangilangan', ...await load(req.user.id), now: Date.now() });
    res.json({ rev: rows[0].rev }); // data is not echoed: the client keeps its own copy and only needs the rev
  } catch (err) {
    logger.error('Ru progress save error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
