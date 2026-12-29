import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import {fileURLToPath} from 'url';
import authRoutes from './routes/auth.js';
import progressRoutes from './routes/progress.js';
import ruProgressRoutes from './routes/ru-progress.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';
import speakingRoutes from './routes/speaking.js';
import lessonRoutes from './routes/lessons.js';
import logger, {requestLogger} from './lib/logger.js';
import {limiter} from './lib/rate-limit.js';
import {API_PREFIX, RATE_LIMITS, CORS} from './config/index.js';
const app=express();
app.set('trust proxy', 1);
const __dirname=path.dirname(fileURLToPath(import.meta.url));

app.use(compression());
app.use(helmet({
  crossOriginResourcePolicy:{policy:'cross-origin'},
  contentSecurityPolicy:false
}));
app.use(cors({
  origin: (origin,cb)=>{
    if(!origin||origin==='null') return cb(null,false);
    if(!CORS.allowedOrigins.includes(origin)) return cb(null,false);
    cb(null,true);
  },
  credentials:true
}));
app.use(express.json({limit:'5mb'}));
app.use(requestLogger);

const applyRateLimit=(paths,limiter)=>paths.forEach(p=>app.use(p,limiter));
applyRateLimit([API_PREFIX+'/'],limiter('global',RATE_LIMITS.global));
applyRateLimit([API_PREFIX+'/auth/login'],limiter('login',{...RATE_LIMITS.login,message:{error:'15 daqiqa kuting'}}));
applyRateLimit([API_PREFIX+'/auth/register'],limiter('register',{...RATE_LIMITS.register,message:{error:'1 soat kuting'}}));
applyRateLimit([API_PREFIX+'/auth/send-otp'],limiter('sendOtp',{...RATE_LIMITS.sendOtp,message:{error:'15 daqiqa kuting'}}));
applyRateLimit([API_PREFIX+'/auth/verify-otp'],limiter('verifyOtp',{...RATE_LIMITS.verifyOtp,message:{error:'15 daqiqa kuting'}}));
applyRateLimit([API_PREFIX+'/speaking/upload'],limiter('speakingUpload',{...RATE_LIMITS.speakingUpload,message:{error:'Ko\'p so\'rov yubordingiz'}}));
applyRateLimit([API_PREFIX+'/admin'],limiter('admin',{...RATE_LIMITS.admin,message:{error:'Ko\'p so\'rov yubordingiz'}}));
applyRateLimit([API_PREFIX+'/progress'],limiter('progress',{...RATE_LIMITS.progress,message:{error:'Ko\'p so\'rov yubordingiz'}}));
applyRateLimit([API_PREFIX+'/ru/progress'],limiter('ruProgress',{...RATE_LIMITS.progress,message:{error:'Ko\'p so\'rov yubordingiz'}}));

const publicDir=path.join(__dirname,'../public');
if(fs.existsSync(publicDir)) app.use(express.static(publicDir));

const dataDir=path.join(__dirname,'../../data');
if(fs.existsSync(dataDir)) app.use('/data',express.static(dataDir));

app.use('/api',(req,res,next)=>{
  if(req.path.startsWith('/v1/')||req.path==='/v1')return next();
  const qs=req.originalUrl.indexOf('?');
  const target=API_PREFIX+req.path+(qs>=0?req.originalUrl.slice(qs):'');
  if(req.method==='GET')return res.redirect(301,target);
  res.status(308).set('Location',target).end();
});
app.use(API_PREFIX+'/auth',authRoutes);
app.use(API_PREFIX+'/progress',progressRoutes);
app.use(API_PREFIX+'/ru/progress',ruProgressRoutes);
app.use(API_PREFIX+'/admin',adminRoutes);
app.use(API_PREFIX+'/ai',aiRoutes);
app.use(API_PREFIX+'/speaking',speakingRoutes);
app.use(API_PREFIX+'/lessons',lessonRoutes);

app.get(API_PREFIX+'/health',async(req,res)=>{
  try{
    const {default:pool}=await import('./db/pool.js');
    await pool.query('SELECT 1');
    res.json({status:'ok',db:'connected',cache:process.env.REDIS_URL?'redis':'memory',version:'v1'});
  }catch{res.status(503).json({status:'error',db:'disconnected',version:'v1'})}
});

app.use('*',(req,res)=>res.status(404).json({error:'API endpoint topilmadi'}));

app.use((err,req,res,next)=>{
  logger.error({err},'Error');
  res.status(500).json({error:'Server xatoligi'});
});

export default app;
