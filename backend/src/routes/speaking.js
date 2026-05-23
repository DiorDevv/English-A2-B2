import {Router} from 'express';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import {fileURLToPath} from 'url';
import pool from '../db/pool.js';
import {auth,SECRET} from '../middleware/auth.js';
const r=Router();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR=process.env.VERCEL ? '/tmp/audio' : path.join(__dirname,'../../audio');
if(!fs.existsSync(AUDIO_DIR)) try{fs.mkdirSync(AUDIO_DIR,{recursive:true})}catch(e){console.error('Audio dir:',e.message)}
const MAX_AUDIO_BYTES=2*1024*1024;

r.post('/upload',auth,async(req,res)=>{
  try{
    const {audio,lessonId,duration,words,transcript,ext}=req.body;
    if(!audio) return res.status(400).json({error:'Audio fayl kerak'});
    const buf=Buffer.from(audio,'base64');
    if(buf.length>MAX_AUDIO_BYTES) return res.status(400).json({error:'Audio 2MB dan katta'});
    const safeLessonId=lessonId?parseInt(lessonId):null;
    if(lessonId!==undefined&&lessonId!==null&&(isNaN(safeLessonId)||safeLessonId<1||safeLessonId>16))
      return res.status(400).json({error:'Noto\'g\'ri dars ID'});
    const fileExt=(ext&&['.webm','.mp4','.aac','.ogg'].includes(ext))?ext:'.webm';
    const fn=`u${req.user.id}_l${safeLessonId||0}_${Date.now()}${fileExt}`;
    const filePath=path.join(AUDIO_DIR,fn);
    if(!filePath.startsWith(AUDIO_DIR)) return res.status(400).json({error:'Xatolik'});
    await fs.promises.writeFile(filePath,buf);
    const token=req.headers.authorization?.split(' ')[1]||'';
    const audioUrl='/api/speaking/audio/'+fn+'?token='+token;
    const h=await pool.query(
      'INSERT INTO speaking_history(user_id,lesson_id,transcript,duration,words,score,audio_url) VALUES($1,$2,$3,$4,$5,0,$6) RETURNING id',
      [req.user.id,safeLessonId,(transcript||'').substring(0,2000),Math.min(Math.round(duration||0),600),Math.min(Math.round(words||0),2000),audioUrl]
    );
    await pool.query("INSERT INTO activity_log(user_id,type,lesson_id,date) VALUES($1,'speaking',$2,CURRENT_DATE) ON CONFLICT DO NOTHING",[req.user.id,safeLessonId]);
    res.json({id:h.rows[0].id,audioUrl});
  }catch(e){
    console.error('Speaking upload error:',e);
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
    console.error('Speaking score error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.get('/audio/:filename',async(req,res)=>{
  try{
    const fn=req.params.filename;
    const token=req.query.token||req.headers.authorization?.split(' ')[1];
    if(!token) return res.status(401).json({error:'Token kerak'});
    let user;
    try{user=jwt.verify(token,SECRET)}catch{return res.status(401).json({error:'Token yaroqsiz'})}
    const filePath=path.join(AUDIO_DIR,fn);
    if(!filePath.startsWith(AUDIO_DIR)) return res.status(400).json({error:'Xatolik'});
    if(!fs.existsSync(filePath)) return res.status(404).json({error:'Audio topilmadi'});
    const allowed=await pool.query('SELECT id FROM speaking_history WHERE audio_url LIKE $1 AND user_id=$2',['%/audio/'+fn,user.id]);
    if(!allowed.rows.length) return res.status(403).json({error:'Ruxsat yo\'q'});
    res.sendFile(filePath);
  }catch(e){
    console.error('Audio serve error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.get('/',auth,async(req,res)=>{
  try{
    const {rows}=await pool.query(
      'SELECT id,lesson_id,transcript,duration,words,score,feedback,created_at FROM speaking_history WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    res.json({history:rows});
  }catch(e){
    console.error('Speaking history error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

export default r;
