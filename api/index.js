import app from '../backend/src/app.js';
import {migrate} from '../backend/src/db/migrate.js';
try{await migrate()}catch(e){console.error('Migration error:',e)}
export default app;
