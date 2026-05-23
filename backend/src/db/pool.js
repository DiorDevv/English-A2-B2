import pkg from 'pg';
const {Pool}=pkg;
const DATABASE_URL=process.env.DATABASE_URL;
if(!DATABASE_URL) throw new Error('DATABASE_URL environment variable is required');
const pool=new Pool({
  connectionString:DATABASE_URL,
  ssl: process.env.DB_SSL === 'false' ? false : {rejectUnauthorized:false},
  max: 10,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 5000,
});
pool.on('error',e=>{console.error('DB error:',e.message)});
export default pool;
