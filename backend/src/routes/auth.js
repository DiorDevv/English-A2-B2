import {Router} from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import {body,validationResult} from 'express-validator';
import pool from '../db/pool.js';
import {auth,SECRET,hashToken,JWT_ISSUER,JWT_AUDIENCE} from '../middleware/auth.js';
import logger from '../lib/logger.js';
const r=Router();

const GOOGLE_CLIENT_ID=process.env.GOOGLE_CLIENT_ID;
const TELEGRAM_BOT_TOKEN=process.env.TELEGRAM_BOT_TOKEN;
function env(name,def=''){return process.env[name]||def}
const JWT_EXPIRY=process.env.JWT_EXPIRY||'24h';
// Columns that are safe to send to the client. Never return password hashes or provider IDs.
const PUBLIC_USER_COLUMNS='id,email,username,name,role,level,created_at';
export const USERNAME_RE=/^[a-zA-Z0-9_.]{3,30}$/;

function signToken(user){
  return jwt.sign({
    id:user.id,
    email:user.email,
    role:user.role,
    jti:crypto.randomUUID()
  },SECRET,{expiresIn:JWT_EXPIRY,algorithm:'HS256',issuer:JWT_ISSUER,audience:JWT_AUDIENCE});
}

r.post('/register',[
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({min:8}).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  body('name').trim().notEmpty()
],async(req,res)=>{
  try{
    const err=validationResult(req);
    if(!err.isEmpty()) return res.status(400).json({error:'Ma\'lumotlar noto\'g\'ri. Parol: 8+ belgi, kichik/katta harf va raqam'});
    const {email,password,name}=req.body;
    const ex=await pool.query('SELECT id FROM users WHERE email=$1',[email]);
    if(ex.rows.length) return res.status(400).json({error:'Ma\'lumotlar noto\'g\'ri'});
    const hash=await bcrypt.hash(password,10);
    const u=await pool.query(`INSERT INTO users(email,password,name) VALUES($1,$2,$3) RETURNING ${PUBLIC_USER_COLUMNS}`,[email,hash,name]);
    const token=signToken(u.rows[0]);
    res.json({user:u.rows[0],token});
  }catch(e){
    logger.error('Register error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

// Login accepts an email or a username in the `email` field (or `login`).
r.post('/login',[
  body('email').optional().isString().trim(),
  body('login').optional().isString().trim(),
  body('password').notEmpty()
],async(req,res)=>{
  try{
    const err=validationResult(req);
    if(!err.isEmpty()) return res.status(400).json({error:'Ma\'lumotlar noto\'g\'ri'});
    const identifier=String(req.body.login||req.body.email||'').trim();
    const {password}=req.body;
    let u;
    if(identifier.includes('@')){
      // Same normalisation as /register, so stored emails match
      const probe={body:{identifier}};
      const check=await body('identifier').isEmail().normalizeEmail().run(probe);
      if(!check.isEmpty()) return res.status(400).json({error:'Ma\'lumotlar noto\'g\'ri'});
      u=await pool.query(`SELECT ${PUBLIC_USER_COLUMNS},password FROM users WHERE email=$1`,[probe.body.identifier]);
    }else{
      if(!USERNAME_RE.test(identifier)) return res.status(400).json({error:'Ma\'lumotlar noto\'g\'ri'});
      u=await pool.query(`SELECT ${PUBLIC_USER_COLUMNS},password FROM users WHERE LOWER(username)=LOWER($1)`,[identifier]);
    }
    if(!u.rows.length||!await bcrypt.compare(password,u.rows[0].password))
      return res.status(401).json({error:'Login yoki parol xato'});
    const {password:_hash,...user}=u.rows[0];
    const token=signToken(user);
    res.json({user,token});
  }catch(e){
    logger.error('Login error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.post('/google',async(req,res)=>{
  try{
    const {credential}=req.body;
    if(!credential||!GOOGLE_CLIENT_ID) return res.status(400).json({error:'Google login not configured'});
    let googleUser;
    try{
      const {OAuth2Client}=await import('google-auth-library');
      const client=new OAuth2Client(GOOGLE_CLIENT_ID);
      const ticket=await client.verifyIdToken({idToken:credential,audience:GOOGLE_CLIENT_ID});
      googleUser=ticket.getPayload();
    }catch(e){return res.status(401).json({error:'Google token yaroqsiz'})}
    const {sub:googleId,email,name,email_verified}=googleUser;
    if(!email||!email_verified) return res.status(401).json({error:'Google email tasdiqlanmagan'});
    let u=await pool.query('SELECT id FROM users WHERE email=$1',[email]);
    if(u.rows.length){
      u=await pool.query(`UPDATE users SET google_id=$1,updated_at=NOW() WHERE id=$2 RETURNING ${PUBLIC_USER_COLUMNS}`,[googleId,u.rows[0].id]);
    }else{
      const password=await bcrypt.hash(crypto.randomBytes(16).toString('hex'),10);
      u=await pool.query(`INSERT INTO users(email,password,name,google_id) VALUES($1,$2,$3,$4) RETURNING ${PUBLIC_USER_COLUMNS}`,[email,password,name||email.split('@')[0],googleId]);
    }
    const token=signToken(u.rows[0]);
    res.json({user:u.rows[0],token});
  }catch(e){
    logger.error('Google login error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

// Telegram Login Widget check: https://core.telegram.org/widgets/login#checking-authorization
// The data-check-string uses every received field except `hash`, sorted by key.
export function verifyTelegramAuth(data,botToken){
  const {hash,...fields}=data||{};
  if(typeof hash!=='string'||!/^[a-f0-9]{64}$/i.test(hash)) return false;
  const dataCheckString=Object.keys(fields)
    .filter(k=>fields[k]!==undefined&&fields[k]!==null)
    .sort()
    .map(k=>`${k}=${fields[k]}`)
    .join('\n');
  const secretKey=crypto.createHash('sha256').update(botToken).digest();
  const computed=crypto.createHmac('sha256',secretKey).update(dataCheckString).digest();
  return crypto.timingSafeEqual(computed,Buffer.from(hash,'hex'));
}

r.post('/telegram',async(req,res)=>{
  try{
    const {id,first_name,username,auth_date,hash}=req.body;
    if(!id||typeof hash!=='string'||!TELEGRAM_BOT_TOKEN) return res.status(400).json({error:'Telegram login not configured'});
    if(!verifyTelegramAuth(req.body,TELEGRAM_BOT_TOKEN)) return res.status(401).json({error:'Telegram ma\'lumotlari yaroqsiz'});
    const now=Math.floor(Date.now()/1000);
    const authDate=Number(auth_date);
    if(!Number.isFinite(authDate)||now-authDate>86400) return res.status(401).json({error:'Telegram login expired'});
    const telegramId=id.toString();
    const email=`tg_${telegramId}@telegram.uz`;
    const displayName=first_name||username||'Telegram User';
    let u=await pool.query('SELECT id FROM users WHERE telegram_id=$1',[telegramId]);
    if(!u.rows.length) u=await pool.query('SELECT id FROM users WHERE email=$1',[email]);
    if(u.rows.length){
      u=await pool.query(`UPDATE users SET telegram_id=$1,updated_at=NOW() WHERE id=$2 RETURNING ${PUBLIC_USER_COLUMNS}`,[telegramId,u.rows[0].id]);
    }else{
      const password=await bcrypt.hash(crypto.randomBytes(16).toString('hex'),10);
      u=await pool.query(`INSERT INTO users(email,password,name,telegram_id) VALUES($1,$2,$3,$4) RETURNING ${PUBLIC_USER_COLUMNS}`,[email,password,displayName,telegramId]);
    }
    const token=signToken(u.rows[0]);
    res.json({user:u.rows[0],token});
  }catch(e){
    logger.error('Telegram login error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

async function sendEmail(to,subject,html){
  const smtpUser=env('SMTP_USER'),smtpPass=env('SMTP_PASS');
  if(!smtpUser||!smtpPass) return false;
  const host=env('SMTP_HOST','smtp.gmail.com'),port=parseInt(env('SMTP_PORT','587'));
  const t=nodemailer.createTransport({host,port,secure:port===465,auth:{user:smtpUser,pass:smtpPass}});
  await t.sendMail({from:`"English A2→B2" <${smtpUser}>`,to,subject,html});
  return true;
}

r.post('/send-otp',[body('email').isEmail().normalizeEmail()],async(req,res)=>{
  try{
    const err=validationResult(req);
    if(!err.isEmpty()) return res.status(400).json({error:'Email noto\'g\'ri'});
    const {email}=req.body;
    await pool.query("DELETE FROM otp_codes WHERE email=$1 AND used=false AND expires_at<NOW()",[email]);
    const existing=await pool.query("SELECT COUNT(*) FROM otp_codes WHERE email=$1 AND used=false AND expires_at>NOW()",[email]);
    if(parseInt(existing.rows[0].count)>=3) return res.status(429).json({error:'Kod cheklovi: 3 daqiqa kuting'});
    const recent=await pool.query("SELECT created_at FROM otp_codes WHERE email=$1 ORDER BY created_at DESC LIMIT 1",[email]);
    if(recent.rows.length){
      const elapsed=Date.now()-new Date(recent.rows[0].created_at).getTime();
      if(elapsed<30000) return res.status(429).json({error:'30 soniya kuting'});
    }
    const code=String(crypto.randomInt(100000,999999));
    const expires=new Date(Date.now()+5*60*1000);
    await pool.query('INSERT INTO otp_codes(email,code,expires_at) VALUES($1,$2,$3)',[email,code,expires]);
    const sent=await sendEmail(email,'🔐 English A2→B2 — Kirish kodi',`
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#0F172A;padding:2rem;border-radius:16px;color:#E2E8F0">
        <h2 style="color:#C9A96E;margin:0 0 1rem">English A2→B2</h2>
        <p style="color:#94A3B8;margin:0 0 1.5rem">Kirish uchun quyidagi koddan foydalaning:</p>
        <div style="background:#1E293B;border-radius:12px;padding:1.5rem;text-align:center;font-size:2rem;font-weight:700;letter-spacing:8px;color:#E8C98A;font-family:monospace">${code}</div>
        <p style="color:#64748B;font-size:12px;margin-top:1.5rem">Kod 5 daqiqa ichida amal qiladi.</p>
      </div>
    `);
    res.json({sent:true,email,smtpConfigured:sent});
  }catch(e){
    logger.error('Send OTP error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.post('/verify-otp',[body('email').isEmail().normalizeEmail(),body('code').isLength({min:6,max:6})],async(req,res)=>{
  try{
    const err=validationResult(req);
    if(!err.isEmpty()) return res.status(400).json({error:'Ma\'lumotlar noto\'g\'ri'});
    const {email,code}=req.body;
    const otp=await pool.query("UPDATE otp_codes SET used=true WHERE email=$1 AND code=$2 AND used=false AND expires_at>NOW() RETURNING id,email",[email,code]);
    if(!otp.rows.length) return res.status(401).json({error:'Kod xato yoki muddati o\'tgan'});
    let u=await pool.query(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE email=$1`,[email]);
    if(!u.rows.length){
      const name=email.split('@')[0];
      const password=await bcrypt.hash(crypto.randomBytes(16).toString('hex'),10);
      u=await pool.query(`INSERT INTO users(email,password,name) VALUES($1,$2,$3) RETURNING ${PUBLIC_USER_COLUMNS}`,[email,password,name]);
    }
    const token=signToken(u.rows[0]);
    res.json({user:u.rows[0],token});
  }catch(e){
    logger.error('Verify OTP error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.post('/reset-password',[
  body('email').isEmail().normalizeEmail(),
  body('code').isLength({min:6,max:6}),
  body('password').isLength({min:8}).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
],async(req,res)=>{
  try{
    const err=validationResult(req);
    if(!err.isEmpty()) return res.status(400).json({error:'Ma\'lumotlar noto\'g\'ri. Parol: 8+ belgi, kichik/katta harf va raqam'});
    const {email,code,password}=req.body;
    const otp=await pool.query("UPDATE otp_codes SET used=true WHERE email=$1 AND code=$2 AND used=false AND expires_at>NOW() RETURNING id",[email,code]);
    if(!otp.rows.length) return res.status(401).json({error:'Kod xato yoki muddati o\'tgan'});
    const hash=await bcrypt.hash(password,10);
    await pool.query('UPDATE users SET password=$1,updated_at=NOW() WHERE email=$2',[hash,email]);
    res.json({ok:true,message:'Parol yangilandi'});
  }catch(e){
    logger.error('Reset password error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

r.post('/heartbeat',auth,async(req,res)=>{
  try{
    await pool.query('UPDATE users SET last_seen=NOW() WHERE id=$1',[req.user.id]);
    await pool.query("INSERT INTO activity_log(user_id,type,date) VALUES($1,'heartbeat',CURRENT_DATE) ON CONFLICT DO NOTHING",[req.user.id]);
    res.json({ok:true});
  }catch(e){logger.error('Heartbeat error:',e);res.status(500).json({error:'Server xatoligi'})}
});

r.post('/logout',async(req,res)=>{
  try{
    const h=req.headers.authorization;
    if(h&&h.startsWith('Bearer ')){
      const token=h.split(' ')[1];
      try{
        const decoded=jwt.verify(token,SECRET,{algorithms:['HS256'],issuer:JWT_ISSUER,audience:JWT_AUDIENCE});
        if(decoded&&decoded.exp){
          const expiresAt=new Date(decoded.exp*1000);
          if(expiresAt>new Date()){
            await pool.query('INSERT INTO token_blacklist(token_hash,expires_at) VALUES($1,$2)',[hashToken(token),expiresAt]);
          }
        }
      }catch(e){}
    }
    res.json({ok:true});
  }catch(e){
    logger.error('Logout error:',e);
    res.json({ok:true});
  }
});

// Public feature flags so the UI only shows what is actually configured.
r.get('/config',(req,res)=>{
  res.json({
    googleClientId:process.env.GOOGLE_CLIENT_ID||'',
    features:{
      otp:Boolean(env('SMTP_USER')&&env('SMTP_PASS')),
      ai:Boolean(process.env.OPENROUTER_API_KEY),
      google:Boolean(process.env.GOOGLE_CLIENT_ID),
    },
  });
});

r.get('/me',auth,async(req,res)=>{
  try{
    const u=await pool.query(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id=$1`,[req.user.id]);
    if(!u.rows.length) return res.json({user:null});
    res.json({user:u.rows[0]});
  }catch{res.json({user:null})}
});

r.put('/profile',auth,[
  body('name').isString().bail().trim().isLength({min:1,max:60})
],async(req,res)=>{
  try{
    const err=validationResult(req);
    if(!err.isEmpty()) return res.status(400).json({error:'Ism 1–60 belgidan iborat bo\'lsin'});
    const u=await pool.query(`UPDATE users SET name=$1,updated_at=NOW() WHERE id=$2 RETURNING ${PUBLIC_USER_COLUMNS}`,[req.body.name,req.user.id]);
    if(!u.rows.length) return res.status(401).json({error:'Foydalanuvchi topilmadi'});
    res.json({user:u.rows[0]});
  }catch(e){
    logger.error('Profile update error:',e);
    res.status(500).json({error:'Server xatoligi'});
  }
});

export default r;
