import app from './app.js';
import {migrate} from './db/migrate.js';
import pool from './db/pool.js';
import {stopCleanup} from './middleware/auth.js';
import getLogger from './lib/logger.js';

const PORT=process.env.PORT||3001;
let server=null;

const log=await getLogger();

const shutdown=async(signal)=>{
  log.info(`${signal} received, shutting down...`);
  stopCleanup();
  if(server) server.close(()=>{});
  try{await pool.end();log.info('DB pool closed');}catch(e){log.error('DB pool close error: '+e.message)}
  process.exit(0);
};
process.on('SIGTERM',()=>shutdown('SIGTERM'));
process.on('SIGINT',()=>shutdown('SIGINT'));

migrate().then(()=>{
  server=app.listen(PORT,'0.0.0.0',()=>{
    log.info(`API running on port ${PORT}`);
  });
}).catch(e=>{
  log.error('Migration failed: '+e.message);
  process.exit(1);
});
