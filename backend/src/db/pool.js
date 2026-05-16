import pkg from 'pg';
const {Pool}=pkg;
const DATABASE_URL=process.env.DATABASE_URL;
if(!DATABASE_URL) throw new Error('DATABASE_URL environment variable is required');
const pool=new Pool({
  connectionString:DATABASE_URL,
  ssl: DATABASE_URL.includes('neon.tech') ? {rejectUnauthorized:false} : undefined
});
pool.on('error',e=>{console.error('DB error:',e.message)});
export default pool;
