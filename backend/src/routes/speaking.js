import express,{Router} from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import {fileURLToPath} from 'url';
import pool from '../db/pool.js';
import {auth,SECRET} from '../middleware/auth.js';
import getLogger from '../lib/logger.js';
const r=Router();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR=process.env.VERCEL ? '/tmp/audio' : path.join(__dirname,'../../audio');
if(!fs.existsSync(AUDIO_DIR)) try{fs.mkdirSync(AUDIO_DIR,{recursive:true})}catch(e){getLogger().then(l=>l.error('Audio dir:',e.message))}
const MAX_AUDIO_BYTES=2*1024*1024;

async function handleAudioUpload(req,res,buf,ext){
  const lessonId=req.query.lessonId||req.body?.lessonId;
  const duration=parseInt(req.query.duration||req.body?.duration)||0;
  const words=parseInt(req.query.words||req.body?.words)||0;
  const transcript=String(req.query.transcript||req.body?.transcript||req.headers['x-transcript']||'').replace(/<[^>]*>/g,'').substring(0,2000);
  const score=typeof req.body?.score==='number'?Math.min(Math.max(Math.round(req.body.score),0),10):null;
  if(!buf||buf.length===0) return res.status(400).json({error:'Audio fayl kerak'});
  if(buf.length>MAX_AUDIO_BYTES) return res.status(400).json({error:'Audio 2MB dan katta'});
  const safeLessonId=lessonId?parseInt(lessonId):null;
  if(lessonId!==undefined&&lessonId!==null&&(isNaN(safeLessonId)||safeLessonId<1||safeLessonId>22))
    return res.status(400).json({error:'Noto\'g\'ri dars ID'});
  const fileExt=(ext&&['.webm','.mp4','.aac','.ogg','.m4a'].includes(ext))?ext:'.webm';
  const fn=`u${req.user.id}_l${safeLessonId||0}_${Date.now()}${fileExt}`;
  const filePath=path.join(AUDIO_DIR,fn);
  if(!filePath.startsWith(AUDIO_DIR)) return res.status(400).json({error:'Xatolik'});
  await fs.promises.writeFile(filePath,buf);
  const audioToken=crypto.randomUUID();
  const audioUrl='/api/speaking/audio/'+fn;
  const h=await pool.query(
    'INSERT INTO speaking_history(user_id,lesson_id,transcript,duration,words,score,audio_url,audio_token) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id',
    [req.user.id,safeLessonId,(transcript||'').substring(0,2000),Math.min(Math.round(duration||0),600),Math.min(Math.round(words||0),2000),score,audioUrl,audioToken]
  );
  await pool.query("INSERT INTO activity_log(user_id,type,lesson_id,date) VALUES($1,'speaking',$2,CURRENT_DATE) ON CONFLICT DO NOTHING",[req.user.id,safeLessonId]);
  res.json({id:h.rows[0].id,audioUrl,audioToken});
}

r.post('/upload',auth,async(req,res)=>{
  try{
    const {audio,ext}=req.body;
    if(!audio||typeof audio!=='string') return res.status(400).json({error:'Audio fayl kerak'});
    const b64=String(audio).trim();
    if(b64.length<50) return res.status(400).json({error:'Audio fayl juda kichik'});
    const buf=Buffer.from(b64,'base64');
    if(buf.length===0) return res.status(400).json({error:'Audio fayl bo\'sh'});
    await handleAudioUpload(req,res,buf,ext);
  }catch(e){
    getLogger().then(l=>l.error('Speaking upload error:',e));
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.post('/upload-blob/:ext',auth,express.raw({type:'*/*',limit:'5mb'}),async(req,res)=>{
  try{
    const ext=req.params.ext;
    if(!['webm','mp4','aac','ogg','m4a'].includes(ext)) return res.status(400).json({error:'Noto\'g\'ri format'});
    await handleAudioUpload(req,res,req.body,'.'+ext);
  }catch(e){
    getLogger().then(l=>l.error('Speaking blob upload error:',e));
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.post('/score',auth,async(req,res)=>{
  try{
    const {historyId,score,feedback}=req.body;
    if(!historyId) return res.status(400).json({error:'History ID kerak'});
    await pool.query('UPDATE speaking_history SET score=$1,feedback=$2 WHERE id=$3 AND user_id=$4',[Math.min(Math.max(Math.round(score||0),0),10),feedback||null,historyId,req.user.id]);
    res.json({saved:true});
  }catch(e){
    getLogger().then(l=>l.error('Speaking score error:',e));
    res.status(500).json({error:'Server xatoligi'});
  }
});

async function resolveAudioUser(fn,token,audioToken){
  if(token){
    try{
      const user=jwt.verify(token,SECRET,{algorithms:['HS256']});
      const allowed=await pool.query('SELECT id FROM speaking_history WHERE audio_url LIKE $1 AND user_id=$2',[fn,user.id]);
      if(allowed.rows.length) return user;
    }catch{}
  }
  if(audioToken){
    const allowed=await pool.query('SELECT user_id,created_at FROM speaking_history WHERE audio_token=$1 AND audio_url LIKE $2',[audioToken,fn]);
    if(allowed.rows.length){
      const age=Date.now()-new Date(allowed.rows[0].created_at).getTime();
      if(age<24*60*60*1000) return {id:allowed.rows[0].user_id};
    }
  }
  return null;
}

r.get('/audio/:filename',async(req,res)=>{
  try{
    const fn=req.params.filename;
    const filePath=path.join(AUDIO_DIR,fn);
    if(!filePath.startsWith(AUDIO_DIR)) return res.status(400).json({error:'Xatolik'});
    if(!fs.existsSync(filePath)) return res.status(404).json({error:'Audio topilmadi'});
    const token=req.headers.authorization?.split(' ')[1];
    const audioToken=req.query.at;
    const user=await resolveAudioUser('%'+fn,token,audioToken);
    if(!user) return res.status(403).json({error:'Ruxsat yo\'q'});
    res.sendFile(filePath);
  }catch(e){
    getLogger().then(l=>l.error('Audio serve error:',e));
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.get('/',auth,async(req,res)=>{
  try{
    const page=Math.max(1,parseInt(req.query.page)||1);
    const limit=Math.min(100,Math.max(1,parseInt(req.query.limit)||20));
    const offset=(page-1)*limit;
    const count=await pool.query('SELECT COUNT(*) FROM speaking_history WHERE user_id=$1',[req.user.id]);
    const {rows}=await pool.query(
      'SELECT id,lesson_id,transcript,duration,words,score,feedback,audio_token,created_at FROM speaking_history WHERE user_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [req.user.id,limit,offset]
    );
    res.json({history:rows,total:parseInt(count.rows[0].count),page,limit});
  }catch(e){
    getLogger().then(l=>l.error('Speaking history error:',e));
    res.status(500).json({error:'Server xatoligi'});
  }
});

export default r;
