import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import {fileURLToPath} from 'url';
import authRoutes from './routes/auth.js';
import progressRoutes from './routes/progress.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';
import speakingRoutes from './routes/speaking.js';
import lessonRoutes from './routes/lessons.js';
import {migrate} from './db/migrate.js';

migrate().catch(()=>{});

const app=express();
app.set('trust proxy', 1);
const __dirname=path.dirname(fileURLToPath(import.meta.url));

const DEFAULT_ORIGINS=[
  'https://english-a2-b2.vercel.app',
  'https://openai-english.vercel.app',
  'https://openaienglish.vercel.app'
];
if(process.env.NODE_ENV!=='production'){
  DEFAULT_ORIGINS.push('http://localhost:3000','http://localhost:3001','http://localhost:8080');
}
const ALLOWED_ORIGINS=process.env.ALLOWED_ORIGINS?.split(',').filter(Boolean)||DEFAULT_ORIGINS;

app.use(helmet({
  crossOriginResourcePolicy:{policy:'cross-origin'},
  contentSecurityPolicy:{
    directives:{
      defaultSrc:["'self'"],
      scriptSrc:["'self'","https://accounts.google.com","'unsafe-inline'"],
      styleSrc:["'self'","https://fonts.googleapis.com","'unsafe-inline'"],
      fontSrc:["'self'","https://fonts.gstatic.com"],
      imgSrc:["'self'","data:","blob:"],
      connectSrc:["'self'","https://english-a2-b2.vercel.app"],
      frameSrc:["https://accounts.google.com"],
      objectSrc:["'none'"],
      upgradeInsecureRequests:[],
    }
  }
}));

app.use(cors({
  origin: (origin,cb)=>cb(null,origin&&ALLOWED_ORIGINS.includes(origin)),
  credentials:true
}));
app.use(express.json({limit:'5mb'}));

app.use('/api/',rateLimit({windowMs:60*1000,max:100,message:{error:'Ko\'p so\'rov yubordingiz'}}));
app.use('/api/auth/login',rateLimit({windowMs:15*60*1000,max:10,message:{error:'15 daqiqa kuting'}}));
app.use('/api/auth/register',rateLimit({windowMs:60*60*1000,max:5,message:{error:'1 soat kuting'} }));
app.use('/api/auth/send-otp',rateLimit({windowMs:15*60*1000,max:5,message:{error:'15 daqiqa kuting'}}));
app.use('/api/auth/verify-otp',rateLimit({windowMs:15*60*1000,max:10,message:{error:'15 daqiqa kuting'}}));
app.use('/api/speaking/upload',rateLimit({windowMs:60*1000,max:5,message:{error:'Ko\'p so\'rov yubordingiz'}}));
app.use('/api/admin',rateLimit({windowMs:60*1000,max:30,message:{error:'Ko\'p so\'rov yubordingiz'}}));
app.use('/api/progress',rateLimit({windowMs:60*1000,max:30,message:{error:'Ko\'p so\'rov yubordingiz'}}));

const publicDir=path.join(__dirname,'../public');
if(fs.existsSync(publicDir)) app.use(express.static(publicDir));

app.use('/api/auth',authRoutes);
app.use('/api/progress',progressRoutes);
app.use('/api/admin',adminRoutes);
app.use('/api/ai',aiRoutes);
app.use('/api/speaking',speakingRoutes);
app.use('/api/lessons',lessonRoutes);

app.get('/api/health',async(req,res)=>{
  try{
    const {default:pool}=await import('./db/pool.js');
    await pool.query('SELECT 1');
    res.json({status:'ok',db:'connected'});
  }catch{res.status(503).json({status:'error',db:'disconnected'})}
});

app.use('*',(req,res)=>res.status(404).json({error:'API endpoint topilmadi'}));

app.use((err,req,res,next)=>{
  console.error('Error:',err);
  res.status(500).json({error:'Server xatoligi'});
});

export default app;
