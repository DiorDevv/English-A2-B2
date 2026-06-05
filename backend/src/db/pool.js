import pkg from 'pg';
const {Pool}=pkg;
const DATABASE_URL=process.env.DATABASE_URL;
if(!DATABASE_URL) throw new Error('DATABASE_URL environment variable is required');
const isLocal = !DATABASE_URL.includes('://') || DATABASE_URL.includes('@localhost') || DATABASE_URL.includes('@db:') || DATABASE_URL.includes('@127.0.0.1') || DATABASE_URL.includes('@host.docker.internal');
const ssl = process.env.DB_SSL === 'true' ? {rejectUnauthorized:false} : (isLocal ? false : {rejectUnauthorized:false});
const pool=new Pool({
  connectionString:DATABASE_URL,
  ssl,
  max: 20,
  min: 2,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  query_timeout: 30000,
  statement_timeout: 30000,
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
