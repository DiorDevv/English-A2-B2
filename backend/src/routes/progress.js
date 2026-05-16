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
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { done, stats, speakHistory, currentLesson } = req.body;
    const { rows } = await pool.query(
      'SELECT progress_data FROM user_progress WHERE user_id = $1',
      [req.user.id]
    );
    const existing = rows[0]?.progress_data || {};
    const merged = {
      done: done ? [...new Set([...(existing.done||[]), ...done])] : (existing.done||[]),
      stats: { ...(existing.stats||{}), ...(stats||{}) },
      speakHistory: speakHistory || (existing.speakHistory||[]),
      currentLesson: currentLesson !== undefined ? currentLesson : (existing.currentLesson||null)
    };
    await pool.query(
      `INSERT INTO user_progress (user_id, progress_data)
       VALUES ($1, $2)
       ON CONFLICT (user_id)
       DO UPDATE SET progress_data = $2, updated_at = NOW()`,
      [req.user.id, JSON.stringify(merged)]
    );
    res.json({ saved: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/current-lesson', async (req, res) => {
  try {
    const { lessonId, lessonTitle } = req.body;
    const { rows } = await pool.query(
      'SELECT progress_data FROM user_progress WHERE user_id = $1',
      [req.user.id]
    );
    const prev = rows[0]?.progress_data || {};
    const progressData = {
      ...prev,
      currentLesson: lessonId ? { id: lessonId, title: lessonTitle, updated_at: new Date().toISOString() } : null
    };
    await pool.query(
      `INSERT INTO user_progress (user_id, progress_data)
       VALUES ($1, $2)
       ON CONFLICT (user_id)
       DO UPDATE SET progress_data = progress_data || $2::jsonb, updated_at = NOW()`,
      [req.user.id, JSON.stringify(progressData)]
    );
    res.json({ saved: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
