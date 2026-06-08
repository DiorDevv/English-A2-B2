import {Router} from 'express';
import pool from '../db/pool.js';
import bcrypt from 'bcryptjs';
import {auth,adminOnly} from '../middleware/auth.js';
import {ALL_LESSONS} from '../config/lessons.js';
import {migrate} from '../db/migrate.js';
import getLogger from '../lib/logger.js';
const r=Router();
r.use(auth,adminOnly);

r.post('/migrate',async(req,res)=>{
  try{await migrate();res.json({ok:true,message:'Migratsiya bajarildi'})}
  catch(e){getLogger().then(l=>l.error('Migration error:',e));res.status(500).json({error:'Migratsiya xatoligi'})}
});

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function validateEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
function validateRole(r){return ['user','admin'].includes(r)}
function validateLevel(l){return ['A2','B1','B2'].includes(l)}

r.get('/stats',async(req,res)=>{
  try{
    const total=await pool.query('SELECT COUNT(*) FROM users');
    const active=await pool.query("SELECT COUNT(*) FROM users WHERE last_seen >= CURRENT_DATE");
    const online=await pool.query("SELECT COUNT(*) FROM users WHERE last_seen >= NOW() - INTERVAL '2 minutes'");
    const lessons=await pool.query('SELECT COUNT(*) FROM lesson_progress WHERE completed=true');
    const speaking=await pool.query('SELECT COUNT(*) FROM speaking_history');
    const weekly=await pool.query(`SELECT date,COUNT(DISTINCT user_id) as users,COUNT(*) as actions
      FROM activity_log WHERE date >= CURRENT_DATE - INTERVAL '6 days'
      GROUP BY date ORDER BY date`);
    const recent=await pool.query(`SELECT u.name,u.email,lp.lesson_id,lp.updated_at FROM lesson_progress lp
      JOIN users u ON u.id=lp.user_id WHERE lp.completed=true ORDER BY lp.updated_at DESC LIMIT 10`);
    const weekDays=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d.toISOString().split('T')[0]});
    const daily=weekDays.map(d=>{
      const f=weekly.rows.find(r=>r.date.toISOString().split('T')[0]===d);
      return{date:d,users:f?parseInt(f.users):0,actions:f?parseInt(f.actions):0};
    });
    const dn=['Yak','Du','Se','Chor','Pay','Jum','Shan'];
    res.json({
      totalUsers:parseInt(total.rows[0].count),
      activeToday:parseInt(active.rows[0].count),
      onlineNow:parseInt(online.rows[0].count),
      totalLessonsDone:parseInt(lessons.rows[0].count),
      totalSpeaking:parseInt(speaking.rows[0].count),
      dailyActivity:daily.map(d=>({label:dn[new Date(d.date).getDay()],users:d.users,actions:d.actions})),
      recentActivity:recent.rows
    });
  }catch(e){getLogger().then(l=>l.error('Stats error:',e));res.status(500).json({error:'Server xatoligi'})}
});

r.get('/users',async(req,res)=>{
  try{
    const {search,role,level,sort='created_at',dir='desc'}=req.query;
    const page=Math.max(1,parseInt(req.query.page)||1);
    const limit=Math.min(100,Math.max(1,parseInt(req.query.limit)||20));
    const offset=(page-1)*limit;
    const where=[];const vals=[];let idx=1;
    if(search){where.push(`(u.name ILIKE $${idx} OR u.email ILIKE $${idx})`);vals.push(`%${search}%`);idx++}
    if(role){where.push(`u.role=$${idx}`);vals.push(role);idx++}
    if(level){where.push(`u.level=$${idx}`);vals.push(level);idx++}
    const w=where.length?'WHERE '+where.join(' AND '):'';
    const allowSort={id:'u.id',email:'u.email',name:'u.name',role:'u.role',level:'u.level',created_at:'u.created_at',activity_count:'activity_count',done_count:'done_count',last_active:'last_active',last_seen:'last_seen'};
    const sc=allowSort[sort];
    if(!sc) return res.status(400).json({error:'Invalid sort field'});
    const d=dir==='asc'?'ASC':'DESC';
    const cnt=await pool.query(`SELECT COUNT(*) FROM users u ${w}`,vals);
    const q=await pool.query(`SELECT u.id,u.email,u.name,u.role,u.level,u.created_at,u.last_seen,u.start_lesson,
      (SELECT COUNT(*) FROM lesson_progress WHERE user_id=u.id AND completed=true) as done_count,
      (SELECT COUNT(*) FROM activity_log WHERE user_id=u.id) as activity_count,
      (SELECT MAX(updated_at) FROM lesson_progress WHERE user_id=u.id) as last_active
      FROM users u ${w} ORDER BY ${sc} ${d} LIMIT $${idx} OFFSET $${idx+1}`,[...vals,parseInt(limit),offset]);
    res.json({users:q.rows,total:parseInt(cnt.rows[0].count),page:parseInt(page),limit:parseInt(limit)});
  }catch(e){getLogger().then(l=>l.error('Users list error:',e));res.status(500).json({error:'Server xatoligi'})}
});

r.get('/users/export',async(req,res)=>{
  try{
    const q=await pool.query(`SELECT u.id,u.email,u.name,u.role,u.level,u.created_at,
      (SELECT COUNT(*) FROM lesson_progress WHERE user_id=u.id AND completed=true) as done_count,
      (SELECT COUNT(*) FROM speaking_history WHERE user_id=u.id) as speaking_count,
      (SELECT COUNT(*) FROM activity_log WHERE user_id=u.id) as activity_count
      FROM users u ORDER BY u.created_at DESC`);
    const escCsv=s=>String(s).replace(/"/g,'""').replace(/^[=\-+@]/,'\'$&');
    const h='ID,Email,Name,Role,Level,Done Lessons,Speaking,Activities,Registered\n';
    const rows=q.rows.map(r=>`${r.id},"${escCsv(r.email)}","${escCsv(r.name)}","${escCsv(r.role)}","${escCsv(r.level)}",${r.done_count},${r.speaking_count},${r.activity_count},"${(r.created_at||'').toISOString?.()||r.created_at}"`).join('\n');
    res.setHeader('Content-Type','text/csv; charset=utf-8');
    res.setHeader('Content-Disposition','attachment; filename=users.csv');
    res.status(200).send('\uFEFF'+h+rows);
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

r.get('/users/:id',async(req,res)=>{
  try{
    const id=parseInt(req.params.id);
    if(!id) return res.status(400).json({error:'Noto\'g\'ri ID'});
    const user=await pool.query('SELECT id,email,name,role,level,created_at,last_seen,start_lesson FROM users WHERE id=$1',[id]);
    if(!user.rows[0]) return res.status(404).json({error:'User topilmadi'});
    const progress=await pool.query('SELECT progress_data FROM user_progress WHERE user_id=$1',[id]);
    const lessons=await pool.query('SELECT lesson_id,completed,quiz_score,updated_at FROM lesson_progress WHERE user_id=$1 ORDER BY lesson_id',[id]);
    const {type,search,alimit=50}=req.query;
    const avals=[id];let aIdx=2;
    let aWhere='user_id=$1';
    if(type&&['lesson','quiz','speaking','login'].includes(type)){aWhere+=` AND type=$${aIdx++}`;avals.push(type)}
    if(search){aWhere+=` AND (type::text ILIKE $${aIdx} OR lesson_id::text ILIKE $${aIdx})`;avals.push(`%${search}%`);aIdx++}
    const activity=await pool.query(`SELECT type,date,lesson_id,created_at FROM activity_log WHERE ${aWhere} ORDER BY created_at DESC LIMIT $${aIdx}`,[...avals,parseInt(alimit)]);
    const speaking=await pool.query(`SELECT lesson_id,transcript,duration,words,score,created_at FROM speaking_history WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50`,[id]);
    const speakingStats=await pool.query('SELECT COUNT(*) as total,ROUND(AVG(score)) as avg_score,COALESCE(SUM(words),0) as total_words FROM speaking_history WHERE user_id=$1 AND score IS NOT NULL',[id]);
    res.json({
      user:user.rows[0],
      progress:progress.rows[0]?.progress_data||null,
      lessons:lessons.rows,
      activity:activity.rows,
      speaking:speaking.rows,
      speakingStats:speakingStats.rows[0]
    });
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

r.post('/users',async(req,res)=>{
  try{
    const {email,password,name,role,level}=req.body;
    if(!email||!password) return res.status(400).json({error:'Email va parol majburiy'});
    if(password.length<8) return res.status(400).json({error:'Parol kamida 8 belgi'});
    if(!/[a-z]/.test(password)||!/[A-Z]/.test(password)||!/\d/.test(password)) return res.status(400).json({error:'Parol kichik/katta harf va raqamni o\'z ichiga olishi kerak'});
    if(!validateEmail(email)) return res.status(400).json({error:'Noto\'g\'ri email format'});
    if(name&&name.length>100) return res.status(400).json({error:'Ism juda uzun'});
    if(role&&!validateRole(role)) return res.status(400).json({error:'Noto\'g\'ri rol'});
    if(level&&!validateLevel(level)) return res.status(400).json({error:'Noto\'g\'ri level'});
    const hash=await bcrypt.hash(password,10);
    const u=await pool.query(
      'INSERT INTO users(email,password,name,role,level) VALUES($1,$2,$3,$4,$5) RETURNING id,email,name,role,level,created_at',
      [email,hash,name||'Student',role||'user',level||'A2']
    );
    res.json({user:u.rows[0]});
  }catch(e){
    if(e.code==='23505') return res.status(400).json({error:'Bu email allaqachon band'});
    getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"});
  }
});

r.put('/users/:id',async(req,res)=>{
  try{
    const {name,email,role,level,password}=req.body;
    const fields=[];const vals=[];let idx=1;
    if(name){if(name.length>100) return res.status(400).json({error:'Ism juda uzun'});fields.push(`name=$${idx++}`);vals.push(name);}
    if(email){if(!validateEmail(email)) return res.status(400).json({error:'Noto\'g\'ri email format'});fields.push(`email=$${idx++}`);vals.push(email);}
    if(role){if(!validateRole(role)) return res.status(400).json({error:'Noto\'g\'ri rol'});fields.push(`role=$${idx++}`);vals.push(role);}
    if(level){if(!validateLevel(level)) return res.status(400).json({error:'Noto\'g\'ri level'});fields.push(`level=$${idx++}`);vals.push(level);}
    if(password){
      if(password.length<8) return res.status(400).json({error:'Parol kamida 8 belgi'});
      if(!/[a-z]/.test(password)||!/[A-Z]/.test(password)) return res.status(400).json({error:'Parol katta va kichik harflarni o\'z ichiga olishi kerak'});
      const h=await bcrypt.hash(password,10);fields.push(`password=$${idx++}`);vals.push(h);
    }
    if(fields.length===0) return res.status(400).json({error:'Hech qanday o\'zgarish kiritilmadi'});
    fields.push(`updated_at=NOW()`);
    vals.push(req.params.id);
    const u=await pool.query(`UPDATE users SET ${fields.join(',')} WHERE id=$${idx} RETURNING id,email,name,role,level`,vals);
    if(!u.rows[0]) return res.status(404).json({error:'User topilmadi'});
    res.json({user:u.rows[0]});
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

r.delete('/users/:id',async(req,res)=>{
  try{
    const id=parseInt(req.params.id);
    if(id===req.user.id) return res.status(400).json({error:'O\'zingizni o\'chira olmaysiz'});
    const u=await pool.query('DELETE FROM users WHERE id=$1 RETURNING id,name,email',[id]);
    if(!u.rows[0]) return res.status(404).json({error:'User topilmadi'});
    res.json({deleted:u.rows[0]});
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

r.put('/users/:id/reset-progress',async(req,res)=>{
  try{
    const id=parseInt(req.params.id);
    if(!id) return res.status(400).json({error:'Noto\'g\'ri ID'});
    const client=await pool.connect();
    try{
      await client.query('BEGIN');
      await client.query('DELETE FROM lesson_progress WHERE user_id=$1',[id]);
      await client.query('DELETE FROM activity_log WHERE user_id=$1',[id]);
      await client.query('DELETE FROM speaking_history WHERE user_id=$1',[id]);
      await client.query('DELETE FROM user_progress WHERE user_id=$1',[id]);
      await client.query('COMMIT');
      res.json({reset:true});
    }catch(e){await client.query('ROLLBACK');throw e}
    finally{client.release()}
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

r.put('/users/:id/start-lesson', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { lessonId } = req.body;
    if (!id) return res.status(400).json({ error: 'Noto\'g\'ri ID' });
    if (!lessonId || lessonId < 1 || lessonId > 22) return res.status(400).json({ error: 'Dars ID 1-22 oralig\'ida bo\'lishi kerak' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM lesson_progress WHERE user_id = $1 AND lesson_id >= $2', [id, lessonId]);
      await client.query(`
        UPDATE user_progress
        SET progress_data = jsonb_set(
          COALESCE(progress_data, '{}'::jsonb),
          '{done}',
          (SELECT COALESCE(jsonb_agg(value), '[]'::jsonb)
           FROM jsonb_array_elements(COALESCE(progress_data->'done', '[]'::jsonb))
           WHERE (value::text)::int < $1)
        )
        WHERE user_id = $2
      `, [lessonId, id]);
      const { rows: [{ cnt }] } = await client.query(
        'SELECT COUNT(*) as cnt FROM lesson_progress WHERE user_id = $1 AND completed = true', [id]
      );
      const newXp = parseInt(cnt) * 5;
      const u = await client.query(
        'UPDATE users SET start_lesson = $1, xp = $2 WHERE id = $3 RETURNING id, name, email, start_lesson, xp',
        [lessonId, newXp, id]
      );
      await client.query('COMMIT');
      if (!u.rows[0]) return res.status(404).json({ error: 'User topilmadi' });
      res.json({ user: u.rows[0], reset: true });
    } catch (e) { await client.query('ROLLBACK'); throw e }
    finally { client.release() }
  } catch (e) { getLogger().then(l=>l.error("Admin error:", e)); res.status(500).json({ error: "Server xatoligi" }) }
});

r.post('/users/bulk/delete',async(req,res)=>{
  try{
    const {ids}=req.body;
    if(!ids||!Array.isArray(ids)||ids.length===0) return res.status(400).json({error:'IDs required'});
    const safe=ids.map(Number).filter(id=>id&&id!==req.user.id);
    if(safe.length===0) return res.json({deleted:[]});
    const client=await pool.connect();
    try{
      await client.query('BEGIN');
      await client.query('DELETE FROM lesson_progress WHERE user_id=ANY($1)',[safe]);
      await client.query('DELETE FROM activity_log WHERE user_id=ANY($1)',[safe]);
      await client.query('DELETE FROM speaking_history WHERE user_id=ANY($1)',[safe]);
      await client.query('DELETE FROM user_progress WHERE user_id=ANY($1)',[safe]);
      await client.query('DELETE FROM users WHERE id=ANY($1)',[safe]);
      await client.query('COMMIT');
      res.json({deleted:safe});
    }catch(e){await client.query('ROLLBACK');throw e}
    finally{client.release()}
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

r.post('/users/bulk/reset-progress',async(req,res)=>{
  try{
    const {ids}=req.body;
    if(!ids||!Array.isArray(ids)||ids.length===0) return res.status(400).json({error:'IDs required'});
    const safe=ids.map(Number).filter(Boolean);
    if(safe.length===0) return res.json({reset:[]});
    const client=await pool.connect();
    try{
      await client.query('BEGIN');
      await client.query('DELETE FROM lesson_progress WHERE user_id=ANY($1)',[safe]);
      await client.query('DELETE FROM activity_log WHERE user_id=ANY($1)',[safe]);
      await client.query('DELETE FROM speaking_history WHERE user_id=ANY($1)',[safe]);
      await client.query('DELETE FROM user_progress WHERE user_id=ANY($1)',[safe]);
      await client.query('COMMIT');
      res.json({reset:safe});
    }catch(e){await client.query('ROLLBACK');throw e}
    finally{client.release()}
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

r.get('/analytics',async(req,res)=>{
  try{
    const total=await pool.query('SELECT COUNT(*) FROM users');
    const tc=parseInt(total.rows[0].count)||1;
    const dc=await pool.query('SELECT lesson_id,COUNT(*) as cnt FROM lesson_progress WHERE completed=true GROUP BY lesson_id');
    const cm={};dc.rows.forEach(r=>cm[r.lesson_id]=parseInt(r.cnt));
    const lessonStats=ALL_LESSONS.map(l=>({...l,completed:cm[l.id]||0,totalUsers:tc,rate:Math.round(((cm[l.id]||0)/tc)*100)}));

    const trend=await pool.query(`SELECT date,COUNT(DISTINCT user_id) as users,COUNT(*) as actions
      FROM activity_log WHERE date >= CURRENT_DATE - INTERVAL '29 days'
      GROUP BY date ORDER BY date`);
    const trendDays=[...Array(30)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-29+i);return d.toISOString().split('T')[0]});
    const dn=['Yak','Du','Se','Chor','Pay','Jum','Shan'];
    const fullTrend=trendDays.map(d=>{
      const f=trend.rows.find(r=>r.date.toISOString().split('T')[0]===d);
      return{date:d,label:dn[new Date(d).getDay()],users:f?parseInt(f.users):0,actions:f?parseInt(f.actions):0};
    });

    const lev=await pool.query('SELECT level,COUNT(*) as cnt FROM users GROUP BY level ORDER BY level');
    res.json({lessonStats,totalUsers:tc,trend30:fullTrend,levelDist:lev.rows});
  }catch(e){getLogger().then(l=>l.error("Admin error:",e));res.status(500).json({error:"Server xatoligi"})}
});

export default r;
