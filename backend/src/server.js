import app from './app.js';
import {migrate} from './db/migrate.js';
import pool from './db/pool.js';
import {stopCleanup} from './middleware/auth.js';

const PORT=process.env.PORT||3001;
let server=null;

const shutdown=async(signal)=>{
  console.log(`\n${signal} received — shutting down...`);
  stopCleanup();
  if(server) server.close(()=>{});
  try{await pool.end();console.log('DB pool closed');}catch(e){console.error('DB pool close error:',e)}
  process.exit(0);
};
process.on('SIGTERM',()=>shutdown('SIGTERM'));
process.on('SIGINT',()=>shutdown('SIGINT'));

migrate().then(()=>{
  server=app.listen(PORT,'0.0.0.0',()=>console.log(`API running on port ${PORT}`));
});
