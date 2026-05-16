import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import {fileURLToPath} from 'url';
import {migrate} from './db/migrate.js';
import authRoutes from './routes/auth.js';
import progressRoutes from './routes/progress.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';
import speakingRoutes from './routes/speaking.js';

const app=express();
const PORT=process.env.PORT||3001;
const __dirname=path.dirname(fileURLToPath(import.meta.url));

app.use(cors({origin:true,credentials:true}));
app.use(express.json({limit:'10mb'}));
app.use('/audio',express.static(path.join(__dirname,'../audio')));

// Serve frontend static files (for Render / single-server deploy)
const publicDir=path.join(__dirname,'../public');
if(fs.existsSync(publicDir)) app.use(express.static(publicDir));

app.use('/api/auth',authRoutes);
app.use('/api/progress',progressRoutes);
app.use('/api/admin',adminRoutes);
app.use('/api/ai',aiRoutes);
app.use('/api/speaking',speakingRoutes);

app.get('/api/health',(req,res)=>res.json({status:'ok'}));

app.use((err,req,res,next)=>{
  console.error('Error:',err);
  res.status(500).json({error:'Server xatoligi'});
});

migrate().then(()=>{
  app.listen(PORT,'0.0.0.0',()=>console.log(`API running on port ${PORT}`));
});
