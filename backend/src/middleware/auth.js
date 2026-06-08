import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../db/pool.js';
const SECRET=process.env.JWT_SECRET;
const JWT_ISSUER=process.env.JWT_ISSUER||'english-a2-b2';
const JWT_AUDIENCE=process.env.JWT_AUDIENCE||'english-a2-b2-api';
if(!SECRET) throw new Error('JWT_SECRET environment variable is required');

function hashToken(token){
  return crypto.createHash('sha256').update(token).digest('hex');
}

let _cleanupInterval=null;
function startCleanup(){
  if(_cleanupInterval||process.env.VERCEL) return;
  _cleanupInterval=setInterval(()=>{
    pool.query('DELETE FROM token_blacklist WHERE expires_at<NOW()').catch(()=>{});
  },5*60*1000);
}
startCleanup();

export async function auth(req,res,next){
  const h=req.headers.authorization;
  if(!h||!h.startsWith('Bearer ')) return res.status(401).json({error:'Token kerak'});
  try{
    const token=h.split(' ')[1];
    const decoded=jwt.verify(token,SECRET,{algorithms:['HS256'],issuer:JWT_ISSUER,audience:JWT_AUDIENCE});
    const blacklisted=await pool.query('SELECT id FROM token_blacklist WHERE token_hash=$1 AND expires_at>NOW()',[hashToken(token)]);
    if(blacklisted.rows.length) return res.status(401).json({error:'Token bekor qilingan'});
    const userExists=await pool.query('SELECT id FROM users WHERE id=$1',[decoded.id]);
    if(!userExists.rows.length) return res.status(401).json({error:'Foydalanuvchi topilmadi'});
    req.user=decoded;
    next();
  }catch{res.status(401).json({error:'Token yaroqsiz'})}
}
export function adminOnly(req,res,next){
  if(req.user.role!=='admin') return res.status(403).json({error:'Admin huquqi kerak'});
  next();
}
export function stopCleanup(){
  if(_cleanupInterval){clearInterval(_cleanupInterval);_cleanupInterval=null}
}
export {SECRET,hashToken,JWT_ISSUER,JWT_AUDIENCE};
