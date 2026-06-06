import pkg from 'pg';
const {Pool}=pkg;
const DATABASE_URL=process.env.DATABASE_URL;
if(!DATABASE_URL) throw new Error('DATABASE_URL environment variable is required');
const isLocal = !DATABASE_URL.includes('://') || DATABASE_URL.includes('@localhost') || DATABASE_URL.includes('@db:') || DATABASE_URL.includes('@127.0.0.1') || DATABASE_URL.includes('@host.docker.internal');
const ssl = isLocal ? false : (process.env.DB_SSL_REJECT_UNAUTHORIZED === 'false' ? {rejectUnauthorized:false} : true);
const pool=new Pool({
  connectionString:DATABASE_URL,
  ssl,
  max: process.env.VERCEL ? 5 : 20,
  min: process.env.VERCEL ? 0 : 2,
  idleTimeoutMillis: process.env.VERCEL ? 5000 : 30000,
  connectionTimeoutMillis: 10000,
  query_timeout: process.env.VERCEL ? 8000 : 30000,
  statement_timeout: process.env.VERCEL ? 8000 : 30000,
});
pool.on('error',e=>{
  console.error('DB pool error:',e.message);
  if(e.message.includes('terminating connection')||e.message.includes('connection refused')){
    console.log('Attempting to reconnect...');
    pool.totalCount=0;
    pool.idleCount=0;
    pool.waitingCount=0;
  }
});
export default pool;
