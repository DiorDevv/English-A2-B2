import {Router} from 'express';
import rateLimit from 'express-rate-limit';
import {auth} from '../middleware/auth.js';
const r=Router();
r.use(auth);

const ANTHROPIC_KEY=process.env.ANTHROPIC_API_KEY||'';
const AI_MODEL=process.env.AI_MODEL||'claude-3-haiku-20240307';
const AI_MAX_TOKENS=parseInt(process.env.AI_MAX_TOKENS||'2000');

r.post('/chat',rateLimit({windowMs:60*1000,max:20,message:{error:'Ko\'p so\'rov yubordingiz'}}),async(req,res)=>{
  try{
    if(!ANTHROPIC_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {messages,system}=req.body;
    if(!Array.isArray(messages)) return res.status(400).json({error:'Messages array bo\'lishi kerak'});
    if(messages.length>50) return res.status(400).json({error:'50 tadan ko\'p xabar yuborib bo\'lmaydi'});
    const totalChars=messages.reduce((s,m)=>s+(m.content?.length||0),0);
    if(totalChars>50000) return res.status(400).json({error:'Xabarlar hajmi juda katta'});
    const sanitizedMsg=messages.map(m=>({role:m.role,content:String(m.content||'').substring(0,4000)}));
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),30000);
    const resp=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'x-api-key':ANTHROPIC_KEY,
        'anthropic-version':'2023-06-01'
      },
      signal:controller.signal,
      body:JSON.stringify({
        model:AI_MODEL,
        max_tokens:AI_MAX_TOKENS,
        system:typeof system==='string'?system.substring(0,2000):'You are an English teacher assistant.',
        messages:sanitizedMsg
      })
    });
    clearTimeout(timeout);
    const d=await resp.json();
    if(!resp.ok) return res.status(500).json({error:'AI xatolik'});
    res.json(d);
  }catch(e){console.error('AI error:',e);res.status(500).json({error:'Server xatoligi'})}
});

r.post('/chat/stream',rateLimit({windowMs:60*1000,max:10,message:{error:'Ko\'p so\'rov yubordingiz'}}),async(req,res)=>{
  try{
    if(!ANTHROPIC_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {messages,system}=req.body;
    if(!Array.isArray(messages)) return res.status(400).json({error:'Messages array bo\'lishi kerak'});
    if(messages.length>50) return res.status(400).json({error:'50 tadan ko\'p xabar yuborib bo\'lmaydi'});
    const totalChars=messages.reduce((s,m)=>s+(m.content?.length||0),0);
    if(totalChars>50000) return res.status(400).json({error:'Xabarlar hajmi juda katta'});
    const sanitizedMsg=messages.map(m=>({role:m.role,content:String(m.content||'').substring(0,4000)}));
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),60000);
    req.on('close',()=>{controller.abort();clearTimeout(timeout)});
    const resp=await fetch('https://api.anthropic.com/v1/messages',{
      signal:controller.signal,
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'x-api-key':ANTHROPIC_KEY,
        'anthropic-version':'2023-06-01'
      },
      body:JSON.stringify({
        model:AI_MODEL,
        max_tokens:AI_MAX_TOKENS,
        stream:true,
        system:typeof system==='string'?system.substring(0,2000):'You are an English teacher assistant.',
        messages:sanitizedMsg
      })
    });
    if(!resp.ok){
      const d=await resp.json().catch(()=>({}));
      clearTimeout(timeout);
      return res.status(resp.status).json({error:d.error?.message||'AI xatolik'});
    }
    res.setHeader('Content-Type','text/event-stream');
    res.setHeader('Cache-Control','no-cache');
    res.setHeader('Connection','keep-alive');
    res.flushHeaders();
    const reader=resp.body.getReader();
    let closed=false;
    req.on('close',()=>{closed=true});
    try{
      while(true){
        const {done,value}=await reader.read();
        if(done||closed) break;
        res.write(value);
      }
    }catch(e){
      if(e.name!=='AbortError'&&!closed) console.error('Stream write error:',e);
    }finally{
      clearTimeout(timeout);
      reader.cancel().catch(()=>{});
      if(!closed) res.end();
    }
  }catch(e){console.error('AI stream error:',e);if(!res.headersSent) res.status(500).json({error:'Server xatoligi'})}
});

export default r;
