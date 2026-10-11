import express,{Router} from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';
import {auth,SECRET,JWT_ISSUER,JWT_AUDIENCE} from '../middleware/auth.js';
import logger from '../lib/logger.js';
import {API_PREFIX} from '../config/index.js';
import {saveAudio,readAudio,isSafeFilename} from '../lib/audio-storage.js';
const r=Router();
const MAX_AUDIO_BYTES=2*1024*1024;
const audioUrlFor=fn=>API_PREFIX+'/speaking/audio/'+fn;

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
  await saveAudio(fn,buf);
  const audioToken=crypto.randomUUID();
  const audioUrl=audioUrlFor(fn);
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
    logger.error('Speaking upload error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.post('/upload-blob/:ext',auth,express.raw({type:'*/*',limit:'5mb'}),async(req,res)=>{
  try{
    const ext=req.params.ext;
    if(!['webm','mp4','aac','ogg','m4a'].includes(ext)) return res.status(400).json({error:'Noto\'g\'ri format'});
    await handleAudioUpload(req,res,req.body,'.'+ext);
  }catch(e){
    logger.error('Speaking blob upload error:',e);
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
    logger.error('Speaking score error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

async function resolveAudioUser(fn,token,audioToken){
  if(token){
    try{
      const user=jwt.verify(token,SECRET,{algorithms:['HS256'],issuer:JWT_ISSUER,audience:JWT_AUDIENCE});
      const allowed=await pool.query('SELECT id FROM speaking_history WHERE audio_url=$1 AND user_id=$2',[audioUrlFor(fn),user.id]);
      if(allowed.rows.length) return user;
    }catch{}
  }
  if(audioToken){
    const allowed=await pool.query('SELECT user_id,created_at FROM speaking_history WHERE audio_token=$1 AND audio_url=$2',[audioToken,audioUrlFor(fn)]);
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
    if(!isSafeFilename(fn)) return res.status(400).json({error:'Xatolik'});
    const token=req.headers.authorization?.split(' ')[1];
    const audioToken=typeof req.query.at==='string'?req.query.at:null;
    const user=await resolveAudioUser(fn,token,audioToken);
    if(!user) return res.status(403).json({error:'Ruxsat yo\'q'});
    const audio=await readAudio(fn);
    if(!audio) return res.status(404).json({error:'Audio topilmadi'});
    res.set({'Content-Type':audio.contentType,'Cache-Control':'private, max-age=3600'});
    audio.stream.on('error',e=>{logger.error('Audio stream error:',e.message);res.destroy()});
    audio.stream.pipe(res);
  }catch(e){
    logger.error('Audio serve error:',e);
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
    logger.error('Speaking history error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

export default r;
