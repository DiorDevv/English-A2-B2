import pool from './pool.js';
import bcrypt from 'bcryptjs';

const sql=`
CREATE TABLE IF NOT EXISTS users(
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) DEFAULT 'Student',
  role VARCHAR(20) DEFAULT 'user',
  level VARCHAR(10) DEFAULT 'A2',
  google_id VARCHAR(255) DEFAULT NULL,
  telegram_id VARCHAR(255) DEFAULT NULL,
  last_seen TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS lesson_progress(
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL,
  completed BOOLEAN DEFAULT false,
  quiz_score INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id,lesson_id)
);
CREATE TABLE IF NOT EXISTS activity_log(
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL,
  lesson_id INTEGER,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS speaking_history(
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER,
  transcript TEXT,
  duration INTEGER DEFAULT 0,
  words INTEGER DEFAULT 0,
  score INTEGER,
  audio_url VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS user_progress(
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  progress_data JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS otp_codes(
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  code VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_progress_user ON lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_log(user_id,date);
DELETE FROM activity_log a USING activity_log b
  WHERE a.id > b.id
    AND a.user_id = b.user_id
    AND a.type = b.type
    AND a.date = b.date
    AND COALESCE(a.lesson_id,-1) = COALESCE(b.lesson_id,-1);
DROP INDEX IF EXISTS idx_activity_unique;
CREATE UNIQUE INDEX IF NOT EXISTS uq_activity_log ON activity_log(user_id,type,COALESCE(lesson_id,-1),date);
CREATE INDEX IF NOT EXISTS idx_speaking_user ON speaking_history(user_id);
CREATE INDEX IF NOT EXISTS idx_speaking_date ON speaking_history(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes(email);
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS xp INTEGER DEFAULT 0;
ALTER TABLE speaking_history ADD COLUMN IF NOT EXISTS feedback TEXT DEFAULT NULL;
ALTER TABLE speaking_history ADD COLUMN IF NOT EXISTS audio_token VARCHAR(64) DEFAULT NULL;
CREATE TABLE IF NOT EXISTS token_blacklist(
  id SERIAL PRIMARY KEY,
  token_hash VARCHAR(64) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_token_blacklist_hash ON token_blacklist(token_hash);
CREATE TABLE IF NOT EXISTS user_achievements(
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  achievement_id VARCHAR(50) NOT NULL,
  unlocked_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id,achievement_id)
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS start_lesson INTEGER DEFAULT 1;
UPDATE users SET start_lesson = sub.max_done FROM (
  SELECT user_id, COALESCE(MAX(lesson_id), 1) as max_done FROM lesson_progress WHERE completed = true GROUP BY user_id
) sub WHERE users.id = sub.user_id AND users.start_lesson IS NULL;
`;

export async function migrate(){
  try{
    await pool.query(sql);
    console.log('Migration completed');

    const ADMIN_EMAIL=process.env.ADMIN_EMAIL;
    const ADMIN_PASSWORD=process.env.ADMIN_PASSWORD;
    if(ADMIN_EMAIL&&ADMIN_PASSWORD){
      const exists=await pool.query("SELECT id FROM users WHERE email=$1",[ADMIN_EMAIL]);
      if(exists.rows.length===0){
        const hash=await bcrypt.hash(ADMIN_PASSWORD,10);
        await pool.query("INSERT INTO users(email,password,name,role) VALUES($1,$2,'Admin','admin')",[ADMIN_EMAIL,hash]);
        console.log('Admin user created from env');
      }
    }
  }catch(e){console.error('Migration error:',e.message);}
}
