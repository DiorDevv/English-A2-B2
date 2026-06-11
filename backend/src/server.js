import app from './app.js';
import {migrate} from './db/migrate.js';
import pool from './db/pool.js';
import {stopCleanup} from './middleware/auth.js';
import logger from './lib/logger.js';

const PORT=process.env.PORT||3001;
let server=null;

const shutdown=async(signal)=>{
  logger.info(`${signal} received, shutting down...`);
  stopCleanup();
  if(server) server.close(()=>{});
  try{await pool.end();logger.info('DB pool closed');}catch(e){logger.error({err:e},'DB pool close error')}
  process.exit(0);
};
process.on('SIGTERM',()=>shutdown('SIGTERM'));
process.on('SIGINT',()=>shutdown('SIGINT'));

migrate().then(()=>{
  server=app.listen(PORT,'0.0.0.0',()=>{
    logger.info(`API running on port ${PORT}`);
  });
}).catch(e=>{
  logger.error({err:e},'Migration failed');
  process.exit(1);
});
