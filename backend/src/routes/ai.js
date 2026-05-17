import {Router} from 'express';
import {auth} from '../middleware/auth.js';
const r=Router();
r.use(auth);

const ANTHROPIC_KEY=process.env.ANTHROPIC_API_KEY||'';

r.post('/chat',async(req,res)=>{
  try{
    if(!ANTHROPIC_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {messages,system}=req.body;
    const resp=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'x-api-key':ANTHROPIC_KEY,
        'anthropic-version':'2023-06-01'
      },
      body:JSON.stringify({
        model:'claude-3-haiku-20240307',
        max_tokens:2000,
        system:system||'You are an English teacher assistant.',
        messages:messages||[]
      })
    });
    const d=await resp.json();
    if(!resp.ok) return res.status(resp.status).json({error:d.error?.message||'AI xatolik'});
    res.json(d);
  }catch(e){console.error('AI error:',e);res.status(500).json({error:'Server xatoligi'})}
});

export default r;
