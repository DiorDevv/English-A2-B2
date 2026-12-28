import { Router } from 'express';
import pool from '../db/pool.js';
import { auth } from '../middleware/auth.js';
import {cacheGet,cacheSet} from '../lib/cache.js';
import {resetAtOf,isStaleSave,staleReply,keepMarker,lockProgress} from '../lib/progress-reset.js';
import logger from '../lib/logger.js';

const router = Router();
router.use(auth);

const isArrayOrNil = v => v == null || Array.isArray(v);
const isObjectOrNil = v => v == null || (typeof v === 'object' && !Array.isArray(v));

router.get('/', async (req, res) => {
  try {
    const {rows}=await pool.query(`
      SELECT u.xp, u.start_lesson, up.progress_data,
        COALESCE((SELECT json_agg(lesson_id) FROM lesson_progress WHERE user_id=$1 AND completed=true),'[]'::json) as done,
        COALESCE((SELECT json_agg(achievement_id) FROM user_achievements WHERE user_id=$1),'[]'::json) as achievements
      FROM users u
      LEFT JOIN user_progress up ON up.user_id=u.id
      WHERE u.id=$1
    `,[req.user.id]);

    if(!rows.length) return res.status(404).json({error:'User topilmadi'});
    const r=rows[0];
    res.json({
      progress:r.progress_data||null,
      done:r.done||[],
      xp:r.xp||0,
      achievements:r.achievements||[],
      startLesson:r.start_lesson||1,
      // Lets the client compare its own clock with the reset time
      ...(resetAtOf(r.progress_data?.stats)?{now:Date.now()}:{})
    });
  } catch (err) {
    logger.error('Progress get error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { done, stats, speakHistory, currentLesson, xp, achievements } = req.body;
    if (!isArrayOrNil(done) || !isArrayOrNil(speakHistory) || !isObjectOrNil(stats) || !isObjectOrNil(currentLesson)) {
      return res.status(400).json({ error: 'Noto\'g\'ri qiymat' });
    }
    // Only the fields that were sent are written, so a partial save keeps the rest.
    // null counts as "not sent", except for currentLesson, where it clears the value.
    const patch = {};
    if (done != null) patch.done = done;
    if (stats != null) patch.stats = stats;
    if (speakHistory != null) patch.speakHistory = speakHistory;
    if (currentLesson !== undefined) patch.currentLesson = currentLesson;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const stored = (await lockProgress(client, [req.user.id]))[0]?.progress_data?.stats;
      if (isStaleSave(stored, req.body.resetAt)) {
        // An admin erased the results and this device does not know it yet: nothing is written, it has to pull first
        await client.query('ROLLBACK');
        return res.status(409).json(staleReply(stored));
      }
      if (patch.stats) patch.stats = keepMarker(patch.stats, stored);
      if (Object.keys(patch).length) {
        await client.query(
          `INSERT INTO user_progress (user_id, progress_data)
           VALUES ($1, $2)
           ON CONFLICT (user_id)
           DO UPDATE SET progress_data = COALESCE(user_progress.progress_data, '{}'::jsonb) || $2::jsonb, updated_at = NOW()`,
          [req.user.id, JSON.stringify(patch)]
        );
      }
      if (done && done.length) {
        // Deduplicated: ON CONFLICT DO UPDATE fails if one INSERT holds the same row twice.
        const validDone = [...new Set(done.filter(id => Number.isInteger(id) && id >= 1 && id <= 22))];
        if (validDone.length) {
          const values = validDone.map((_, i) => `($1, $${i + 2}, true, NOW())`).join(',');
          await client.query(
            `INSERT INTO lesson_progress (user_id, lesson_id, completed, updated_at)
             VALUES ${values}
             ON CONFLICT (user_id, lesson_id)
             DO UPDATE SET completed = true, updated_at = NOW()`,
            [req.user.id, ...validDone]
          );
        }
      }
      if (typeof xp === 'number' && xp >= 0) {
        await client.query('UPDATE users SET xp = $1 WHERE id = $2', [xp, req.user.id]);
      }
      if (achievements && Array.isArray(achievements) && achievements.length) {
        const values = achievements.map((_, i) => `($1, $${i + 2})`).join(',');
        await client.query(
          `INSERT INTO user_achievements (user_id, achievement_id)
           VALUES ${values}
           ON CONFLICT (user_id, achievement_id) DO NOTHING`,
          [req.user.id, ...achievements]
        );
      }
      await client.query('COMMIT');
      res.json({ saved: true });
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch (err) {
    logger.error('Progress save error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/current-lesson', async (req, res) => {
  try {
    const { lessonId, lessonTitle } = req.body;
    const progressData = {
      currentLesson: lessonId ? { id: lessonId, title: lessonTitle, updated_at: new Date().toISOString() } : null
    };
    await pool.query(
      `INSERT INTO user_progress (user_id, progress_data)
       VALUES ($1, $2)
       ON CONFLICT (user_id)
       DO UPDATE SET progress_data = COALESCE(user_progress.progress_data, '{}'::jsonb) || $2::jsonb, updated_at = NOW()`,
      [req.user.id, JSON.stringify(progressData)]
    );
    res.json({ saved: true });
  } catch (err) {
    logger.error('Current lesson error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/update-start-lesson', async (req, res) => {
  try {
    const { startLesson } = req.body;
    if (!Number.isInteger(startLesson) || startLesson < 1 || startLesson > 22) return res.status(400).json({ error: 'Noto\'g\'ri qiymat' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Same rule as POST /: a device that missed the reset must not raise the start lesson an admin has lowered
      const stored = (await lockProgress(client, [req.user.id]))[0]?.progress_data?.stats;
      if (isStaleSave(stored, req.body.resetAt)) {
        await client.query('ROLLBACK');
        return res.status(409).json(staleReply(stored));
      }
      await client.query('UPDATE users SET start_lesson = $1 WHERE id = $2', [startLesson, req.user.id]);
      await client.query('COMMIT');
      res.json({ saved: true, startLesson });
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch (err) {
    logger.error('Update start lesson error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Only the list is shared through the cache. myRank and myXp belong to one user, so they are read on every request.
// Equal XP is ordered by id in both queries, so myRank is the same place the user has in the list.
// XP 0 is ranked like any other value; admins are not in the ranking and get null.
router.get('/leaderboard', async (req, res) => {
  try {
    const cacheKey='leaderboard';
    const cached=await cacheGet(cacheKey);
    let leaderboard=cached&&cached.ts>Date.now()-30000?cached.data.leaderboard:null;
    if(!leaderboard){
      const { rows } = await pool.query(
        `SELECT u.id, u.name, u.level, COALESCE(u.xp, 0) AS xp,
          COALESCE(lp.lessons_done, 0) AS lessons_done
        FROM users u
        LEFT JOIN (
          SELECT user_id, COUNT(*)::int AS lessons_done
          FROM lesson_progress
          WHERE completed = true
          GROUP BY user_id
        ) lp ON lp.user_id = u.id
        WHERE u.role = 'user'
        ORDER BY COALESCE(u.xp, 0) DESC, u.id ASC
        LIMIT 50`
      );
      leaderboard=rows;
      await cacheSet(cacheKey,{data:{leaderboard},ts:Date.now()},60);
    }

    const me = await pool.query(
      `SELECT COALESCE(me.xp, 0) AS xp,
        CASE WHEN me.role = 'user' THEN (
          SELECT COUNT(*)::int + 1 FROM users o
          WHERE o.role = 'user'
            AND (COALESCE(o.xp, 0) > COALESCE(me.xp, 0)
              OR (COALESCE(o.xp, 0) = COALESCE(me.xp, 0) AND o.id < me.id))
        ) END AS rank
      FROM users me WHERE me.id = $1`,
      [req.user.id]
    );

    res.json({ leaderboard, myRank: me.rows[0]?.rank ?? null, myXp: me.rows[0]?.xp ?? 0 });
  } catch (err) {
    logger.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/achievements', async (req, res) => {
  try {
    const { achievements } = req.body;
    if (achievements && Array.isArray(achievements)) {
      for (const aid of achievements) {
        if(typeof aid!=='string'||aid.length>50) continue;
        await pool.query(
          `INSERT INTO user_achievements (user_id, achievement_id)
           VALUES ($1, $2)
           ON CONFLICT (user_id, achievement_id) DO NOTHING`,
          [req.user.id, aid]
        );
      }
    }
    const { rows } = await pool.query(
      'SELECT achievement_id FROM user_achievements WHERE user_id = $1',
      [req.user.id]
    );
    res.json({ achievements: rows.map(r => r.achievement_id) });
  } catch (err) {
    logger.error('Achievements error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
