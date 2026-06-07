import { Router } from 'express';
import pool from '../db/pool.js';
import { auth } from '../middleware/auth.js';

const router = Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT progress_data FROM user_progress WHERE user_id = $1',
      [req.user.id]
    );
    const { rows: userRows } = await pool.query(
      'SELECT xp, start_lesson FROM users WHERE id = $1',
      [req.user.id]
    );
    const { rows: doneRows } = await pool.query(
      'SELECT lesson_id FROM lesson_progress WHERE user_id = $1 AND completed = true',
      [req.user.id]
    );
    const startLesson = userRows[0]?.start_lesson || 1;
    const { rows: achRows } = await pool.query(
      'SELECT achievement_id FROM user_achievements WHERE user_id = $1',
      [req.user.id]
    );
    res.json({
      progress: rows[0]?.progress_data || null,
      done: doneRows.map(r => r.lesson_id),
      xp: userRows[0]?.xp || 0,
      achievements: achRows.map(r => r.achievement_id),
      startLesson
    });
  } catch (err) {
    console.error('Progress get error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { done, stats, speakHistory, currentLesson, xp, achievements } = req.body;
    const merged = {
      done: done || [],
      stats: stats || {},
      speakHistory: speakHistory || [],
      currentLesson: currentLesson !== undefined ? currentLesson : null
    };
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO user_progress (user_id, progress_data)
         VALUES ($1, $2)
         ON CONFLICT (user_id)
         DO UPDATE SET progress_data = user_progress.progress_data || $2::jsonb, updated_at = NOW()`,
        [req.user.id, JSON.stringify(merged)]
      );
      if (done && Array.isArray(done) && done.length) {
        const values = done.map((_, i) => `($1, $${i + 2}, true, NOW())`).join(',');
        await client.query(
          `INSERT INTO lesson_progress (user_id, lesson_id, completed, updated_at)
           VALUES ${values}
           ON CONFLICT (user_id, lesson_id)
           DO UPDATE SET completed = true, updated_at = NOW()`,
          [req.user.id, ...done]
        );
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
    console.error('Progress save error:', err);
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
       DO UPDATE SET progress_data = user_progress.progress_data || $2::jsonb, updated_at = NOW()`,
      [req.user.id, JSON.stringify(progressData)]
    );
    res.json({ saved: true });
  } catch (err) {
    console.error('Current lesson error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/update-start-lesson', async (req, res) => {
  try {
    const { startLesson } = req.body;
    if (!startLesson || startLesson < 1 || startLesson > 16) return res.status(400).json({ error: 'Noto\'g\'ri qiymat' });
    await pool.query('UPDATE users SET start_lesson = $1 WHERE id = $2', [startLesson, req.user.id]);
    res.json({ saved: true, startLesson });
  } catch (err) {
    console.error('Update start lesson error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/leaderboard', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.level, u.xp,
        COALESCE(lp.lessons_done, 0) AS lessons_done
      FROM users u
      LEFT JOIN (
        SELECT user_id, COUNT(*)::int AS lessons_done
        FROM lesson_progress
        WHERE completed = true
        GROUP BY user_id
      ) lp ON lp.user_id = u.id
      WHERE u.role = 'user'
      ORDER BY u.xp DESC
      LIMIT 50`
    );
    const myRank = req.user ? await pool.query(
      `SELECT rank FROM (
        SELECT id, ROW_NUMBER() OVER (ORDER BY xp DESC) AS rank
        FROM users WHERE role = 'user'
      ) r WHERE r.id = $1`,
      [req.user.id]
    ) : null;
    res.json({
      leaderboard: rows,
      myRank: myRank?.rows[0]?.rank || null,
      myXp: req.user ? (await pool.query('SELECT xp FROM users WHERE id = $1', [req.user.id])).rows[0]?.xp || 0 : 0
    });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/achievements', async (req, res) => {
  try {
    const { achievements } = req.body;
    if (achievements && Array.isArray(achievements)) {
      for (const aid of achievements) {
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
    console.error('Achievements error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
