import pool from './pool.js';
import bcrypt from 'bcryptjs';

const migrations=[
  {
    version:1,name:'initial schema',
    up:`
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
      );`
  },
  {
    version:2,name:'indexes & dedup',
    up:`
      CREATE INDEX IF NOT EXISTS idx_progress_user ON lesson_progress(user_id);
      CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_log(user_id,date);
      DELETE FROM activity_log a USING activity_log b
        WHERE a.id>b.id AND a.user_id=b.user_id AND a.type=b.type AND a.date=b.date AND COALESCE(a.lesson_id,-1)=COALESCE(b.lesson_id,-1);
      DROP INDEX IF EXISTS idx_activity_unique;
      CREATE UNIQUE INDEX IF NOT EXISTS uq_activity_log ON activity_log(user_id,type,COALESCE(lesson_id,-1),date);
      CREATE INDEX IF NOT EXISTS idx_speaking_user ON speaking_history(user_id);
      CREATE INDEX IF NOT EXISTS idx_speaking_date ON speaking_history(user_id,created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes(email);`
  },
  {
    version:3,name:'columns: last_seen, xp, feedback, audio_token',
    up:`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP DEFAULT NULL;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS xp INTEGER DEFAULT 0;
      ALTER TABLE speaking_history ADD COLUMN IF NOT EXISTS feedback TEXT DEFAULT NULL;
      ALTER TABLE speaking_history ADD COLUMN IF NOT EXISTS audio_token VARCHAR(64) DEFAULT NULL;`
  },
  {
    version:4,name:'token_blacklist & achievements',
    up:`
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
      );`
  },
  {
    version:5,name:'start_lesson column',
    up:`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS start_lesson INTEGER DEFAULT 1;
      UPDATE users SET start_lesson=sub.max_done FROM (
        SELECT user_id, COALESCE(MAX(lesson_id),1) as max_done FROM lesson_progress WHERE completed=true GROUP BY user_id
      ) sub WHERE users.id=sub.user_id AND users.start_lesson IS NULL;`
  },
  {
    version:6,name:'migration tracking',
    up:`
      CREATE TABLE IF NOT EXISTS _migrations(
        version INTEGER PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        applied_at TIMESTAMP DEFAULT NOW()
      )`
  },
  {
    version:7,name:'rate_limits (shared counters for serverless)',
    up:`
      CREATE TABLE IF NOT EXISTS rate_limits(
        key VARCHAR(255) PRIMARY KEY,
        hits INTEGER NOT NULL DEFAULT 0,
        reset_at TIMESTAMPTZ NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at ON rate_limits(reset_at);`
  },
  {
    version:8,name:'username login',
    up:`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(30);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_lower ON users(LOWER(username)) WHERE username IS NOT NULL;`
  },
  {
    version:9,name:'ru_progress (Russian course)',
    up:`
      CREATE TABLE IF NOT EXISTS ru_progress(
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        data JSONB NOT NULL DEFAULT '{}',
        rev INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMP DEFAULT NOW()
      );`
  }
];

/* Three Vercel projects build from one push and migrate the same database at the same time.
   Each step runs in its own transaction under one advisory lock. The lock is transaction-scoped, because a session
   lock is unreliable behind pgbouncer, and it goes away by itself on commit, rollback or a lost connection.
   It is polled, not waited for: a wait inside one statement would be cut by statement_timeout (8 s on Vercel). */
const LOCK_KEY=722635140,LOCK_WAIT_MS=60000,LOCK_POLL_MS=250;
async function locked(client,fn){
  const until=Date.now()+LOCK_WAIT_MS;
  for(;;){
    await client.query('BEGIN');
    try{
      const {rows}=await client.query('SELECT pg_try_advisory_xact_lock($1::bigint) AS ok',[LOCK_KEY]);
      if(rows[0].ok){
        const out=await fn();
        await client.query('COMMIT');
        return out;
      }
      await client.query('ROLLBACK');
    }catch(e){
      await client.query('ROLLBACK').catch(()=>{}); // keep the original error
      throw e;
    }
    if(Date.now()>=until) throw new Error(`Another migration has held the lock for ${LOCK_WAIT_MS/1000} s`);
    await new Promise(r=>setTimeout(r,LOCK_POLL_MS));
  }
}

export async function migrate(){
  const client=await pool.connect();
  try{
    const applied=await locked(client,async()=>{
      await client.query('CREATE TABLE IF NOT EXISTS _migrations(version INTEGER PRIMARY KEY,name VARCHAR(255) NOT NULL,applied_at TIMESTAMP DEFAULT NOW())');
      return (await client.query('SELECT version FROM _migrations ORDER BY version')).rows;
    });
    const appliedVersions=new Set(applied.map(r=>r.version));

    for(const m of migrations){
      if(appliedVersions.has(m.version)) continue;
      await locked(client,async()=>{
        // A parallel build may have applied it while this one waited
        if((await client.query('SELECT 1 FROM _migrations WHERE version=$1',[m.version])).rows.length) return;
        console.log(`Migration ${m.version}: ${m.name}...`);
        await client.query(m.up);
        await client.query('INSERT INTO _migrations(version,name) VALUES($1,$2)',[m.version,m.name]);
        console.log(`  Done`);
      });
    }

    const ADMIN_EMAIL=process.env.ADMIN_EMAIL;
    const ADMIN_PASSWORD=process.env.ADMIN_PASSWORD;
    if(ADMIN_EMAIL&&ADMIN_PASSWORD){
      await locked(client,async()=>{
        const exists=await client.query("SELECT id FROM users WHERE email=$1",[ADMIN_EMAIL]);
        if(exists.rows.length===0){
          const hash=await bcrypt.hash(ADMIN_PASSWORD,10);
          await client.query("INSERT INTO users(email,password,name,role) VALUES($1,$2,'Admin','admin')",[ADMIN_EMAIL,hash]);
          console.log('Admin user created from env');
        }
      });
    }
    console.log('All migrations completed');
  }finally{
    client.release();
  }
}
