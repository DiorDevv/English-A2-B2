import {Router} from 'express';
import path from 'path';
import fs from 'fs';
import {fileURLToPath} from 'url';
import pool from '../db/pool.js';
import {auth} from '../middleware/auth.js';
const r=Router();
r.use(auth);
const AUDIO_DIR=process.env.VERCEL ? '/tmp/audio' : path.join(path.dirname(fileURLToPath(import.meta.url)),'../../audio');
if(!fs.existsSync(AUDIO_DIR)) try{fs.mkdirSync(AUDIO_DIR,{recursive:true})}catch(e){console.error('Audio dir:',e.message)}

r.post('/upload',async(req,res)=>{
  try{
    const {audio,lessonId,duration,words,transcript}=req.body;
    if(!audio) return res.status(400).json({error:'Audio fayl kerak'});
    const buf=Buffer.from(audio,'base64');
    const fn=`u${req.user.id}_l${lessonId||0}_${Date.now()}.webm`;
    fs.writeFileSync(path.join(AUDIO_DIR,fn),buf);
    const audioUrl='/audio/'+fn;
    const h=await pool.query(
      'INSERT INTO speaking_history(user_id,lesson_id,transcript,duration,words,score,audio_url) VALUES($1,$2,$3,$4,$5,0,$6) RETURNING id',
      [req.user.id,lessonId||null,transcript||'',Math.round(duration||0),Math.round(words||0),audioUrl]
    );
    await pool.query("INSERT INTO activity_log(user_id,type,lesson_id,date) VALUES($1,'speaking',$2,CURRENT_DATE) ON CONFLICT DO NOTHING",[req.user.id,lessonId||null]).catch(()=>{});
    res.json({id:h.rows[0].id,audioUrl});
  }catch(e){res.status(500).json({error:e.message})}
});

r.post('/score',async(req,res)=>{
  try{
    const {historyId,score,feedback}=req.body;
    if(!historyId) return res.status(400).json({error:'History ID kerak'});
    await pool.query('UPDATE speaking_history SET score=$1 WHERE id=$2 AND user_id=$3',[Math.round(score||0),historyId,req.user.id]);
    res.json({saved:true});
  }catch(e){res.status(500).json({error:e.message})}
});

r.get('/',async(req,res)=>{
  try{
    const {rows}=await pool.query(
      'SELECT id,lesson_id,transcript,duration,words,score,created_at FROM speaking_history WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    res.json({history:rows});
  }catch(e){res.status(500).json({error:e.message})}
});

export default r;
