import pkg from 'pg';
const {Pool}=pkg;
const DATABASE_URL=process.env.DATABASE_URL;
if(!DATABASE_URL) throw new Error('DATABASE_URL environment variable is required');
const pool=new Pool({
  connectionString:DATABASE_URL,
  ssl: process.env.DB_SSL === 'false' ? false : {rejectUnauthorized:false},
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
