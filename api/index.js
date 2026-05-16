import app from '../backend/src/app.js';
import {migrate} from '../backend/src/db/migrate.js';
await migrate();
export default app;
