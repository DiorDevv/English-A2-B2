import app from './app.js';
import {migrate} from './db/migrate.js';

const PORT=process.env.PORT||3001;

migrate().then(()=>{
  app.listen(PORT,'0.0.0.0',()=>console.log(`API running on port ${PORT}`));
});
