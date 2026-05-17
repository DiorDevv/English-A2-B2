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
    res.json({ progress: rows[0]?.progress_data || null });
  } catch (err) {
    console.error('Progress get error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { done, stats, speakHistory, currentLesson } = req.body;
    const merged = {
      done: done || [],
      stats: stats || {},
      speakHistory: speakHistory || [],
      currentLesson: currentLesson !== undefined ? currentLesson : null
    };
    await pool.query(
      `INSERT INTO user_progress (user_id, progress_data)
       VALUES ($1, $2)
       ON CONFLICT (user_id)
       DO UPDATE SET progress_data = user_progress.progress_data || $2::jsonb, updated_at = NOW()`,
      [req.user.id, JSON.stringify(merged)]
    );
    if (done && Array.isArray(done)) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        for (const lessonId of done) {
          await client.query(
            `INSERT INTO lesson_progress (user_id, lesson_id, completed, updated_at)
             VALUES ($1, $2, true, NOW())
             ON CONFLICT (user_id, lesson_id)
             DO UPDATE SET completed = true, updated_at = NOW()`,
            [req.user.id, lessonId]
          );
        }
        await client.query('COMMIT');
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    }
    res.json({ saved: true });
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

export default router;
