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
  origin: (origin,cb)=>{
    if(!origin||origin==='null') return cb(null,false);
    if(!ALLOWED_ORIGINS.includes(origin)) return cb(null,false);
    cb(null,true);
  },
  credentials:true
}));
app.use(express.json({limit:'5mb'}));

const applyRateLimit=(paths,limiter)=>paths.forEach(p=>app.use(p,limiter));
const API_PREFIX='/api/v1';
applyRateLimit([API_PREFIX+'/'],rateLimit({windowMs:60*1000,max:100,message:{error:'Ko\'p so\'rov yubordingiz'}}));
applyRateLimit([API_PREFIX+'/auth/login'],rateLimit({windowMs:15*60*1000,max:10,message:{error:'15 daqiqa kuting'}}));
applyRateLimit([API_PREFIX+'/auth/register'],rateLimit({windowMs:60*60*1000,max:5,message:{error:'1 soat kuting'} }));
applyRateLimit([API_PREFIX+'/auth/send-otp'],rateLimit({windowMs:15*60*1000,max:5,message:{error:'15 daqiqa kuting'}}));
applyRateLimit([API_PREFIX+'/auth/verify-otp'],rateLimit({windowMs:15*60*1000,max:10,message:{error:'15 daqiqa kuting'}}));
applyRateLimit([API_PREFIX+'/speaking/upload'],rateLimit({windowMs:60*1000,max:5,message:{error:'Ko\'p so\'rov yubordingiz'}}));
applyRateLimit([API_PREFIX+'/admin'],rateLimit({windowMs:60*1000,max:30,message:{error:'Ko\'p so\'rov yubordingiz'}}));
applyRateLimit([API_PREFIX+'/progress'],rateLimit({windowMs:60*1000,max:30,message:{error:'Ko\'p so\'rov yubordingiz'}}));

const publicDir=path.join(__dirname,'../public');
if(fs.existsSync(publicDir)) app.use(express.static(publicDir));

/* API versioning: /api/v1/* (current)
   Legacy /api/* redirects to /api/v1/* */
/* Legacy /api/* redirects to /api/v1/* */
app.use('/api',(req,res,next)=>{
  if(req.path.startsWith('/v1/')||req.path==='/v1')return next();
  const target=API_PREFIX+req.path;
  if(req.method==='GET')return res.redirect(301,target);
  res.status(308).set('Location',target).end();
});
app.use(API_PREFIX+'/auth',authRoutes);
app.use(API_PREFIX+'/progress',progressRoutes);
app.use(API_PREFIX+'/admin',adminRoutes);
app.use(API_PREFIX+'/ai',aiRoutes);
app.use(API_PREFIX+'/speaking',speakingRoutes);
app.use(API_PREFIX+'/lessons',lessonRoutes);

app.get(API_PREFIX+'/health',async(req,res)=>{
  try{
    const {default:pool}=await import('./db/pool.js');
    await pool.query('SELECT 1');
    res.json({status:'ok',db:'connected',version:'v1'});
  }catch{res.status(503).json({status:'error',db:'disconnected',version:'v1'})}
});

app.use('*',(req,res)=>res.status(404).json({error:'API endpoint topilmadi'}));

app.use((err,req,res,next)=>{
  console.error('Error:',err);
  res.status(500).json({error:'Server xatoligi'});
});

export default app;
