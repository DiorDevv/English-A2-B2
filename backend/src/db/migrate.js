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
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_progress_user ON lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_log(user_id,date);
CREATE INDEX IF NOT EXISTS idx_speaking_user ON speaking_history(user_id);
CREATE TABLE IF NOT EXISTS user_progress(
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  progress_data JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
`;
const otpSql=`
CREATE TABLE IF NOT EXISTS otp_codes(
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  code VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes(email);
`;
export async function migrate(){
  try{
    await pool.query(sql);
    await pool.query(otpSql);
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) DEFAULT NULL").catch(()=>{});
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_id VARCHAR(255) DEFAULT NULL").catch(()=>{});
    await pool.query("ALTER TABLE speaking_history ADD COLUMN IF NOT EXISTS audio_url VARCHAR(500) DEFAULT NULL").catch(()=>{});
    console.log('Migration completed');
    const exists=await pool.query("SELECT id FROM users WHERE email='admin@english.uz'");
    if(exists.rows.length===0){
      const hash=await bcrypt.hash('admin123',10);
      await pool.query("INSERT INTO users(email,password,name,role) VALUES('admin@english.uz',$1,'Admin','admin')",[hash]);
      console.log('Admin user created: admin@english.uz / admin123');
    }
  }catch(e){console.error('Migration error:',e.message)}
}
