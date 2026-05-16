import jwt from 'jsonwebtoken';
const SECRET=process.env.JWT_SECRET;
if(!SECRET) throw new Error('JWT_SECRET environment variable is required');
export function auth(req,res,next){
  const h=req.headers.authorization;
  if(!h||!h.startsWith('Bearer ')) return res.status(401).json({error:'Token kerak'});
  try{
    req.user=jwt.verify(h.split(' ')[1],SECRET);
    next();
  }catch{res.status(401).json({error:'Token yaroqsiz'})}
}
export function adminOnly(req,res,next){
  if(req.user.role!=='admin') return res.status(403).json({error:'Admin huquqi kerak'});
  next();
}
export {SECRET};
