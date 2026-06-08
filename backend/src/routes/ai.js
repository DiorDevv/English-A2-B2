import {Router} from 'express';
import rateLimit from 'express-rate-limit';
import {auth} from '../middleware/auth.js';
import getLogger from '../lib/logger.js';
const r=Router();
r.use(auth);

const OR_KEY=process.env.OPENROUTER_API_KEY||'';
const AI_MODEL=process.env.AI_MODEL||'openrouter/free';
const AI_MAX_TOKENS=parseInt(process.env.AI_MAX_TOKENS||'2000');

async function callOpenRouter(body,signal){
  const resp=await fetch('https://openrouter.ai/api/v1/chat/completions',{
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      'Authorization':'Bearer '+OR_KEY,
      'HTTP-Referer':'https://english-a2-b2.vercel.app',
      'X-Title':'English A2-B2'
    },
    signal:signal||null,
    body:JSON.stringify(body)
  });
  return resp;
}

function buildBody(messages,system){
  const msgs=[];
  if(typeof system==='string'&&system.trim()){
    msgs.push({role:'system',content:system.substring(0,2000)});
  }
  for(const m of messages){
    msgs.push({role:m.role==='assistant'?'assistant':'user',content:String(m.content||'').substring(0,4000)});
  }
  return {model:AI_MODEL,messages:msgs,max_tokens:AI_MAX_TOKENS};
}

function parseResponse(data){
  return data?.choices?.[0]?.message?.content||null;
}

r.post('/chat',rateLimit({windowMs:60*1000,max:20,message:{error:'Ko\'p so\'rov yubordingiz'}}),async(req,res)=>{
  try{
    if(!OR_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {messages,system}=req.body;
    if(!Array.isArray(messages)) return res.status(400).json({error:'Messages array bo\'lishi kerak'});
    if(messages.length>50) return res.status(400).json({error:'50 tadan ko\'p xabar yuborib bo\'lmaydi'});
    const totalChars=messages.reduce((s,m)=>s+(m.content?.length||0),0);
    if(totalChars>50000) return res.status(400).json({error:'Xabarlar hajmi juda katta'});
    const body=buildBody(messages,system);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),30000);
    const resp=await callOpenRouter(body,controller.signal);
    clearTimeout(timeout);
    const d=await resp.json();
    if(!resp.ok){
      const msg=d.error?.message||'AI xatolik';
      return res.status(500).json({error:msg});
    }
    const text=parseResponse(d);
    if(!text) return res.status(500).json({error:'AI bo\'sh javob qaytardi'});
    res.json({content:[{text}]});
  }catch(e){getLogger().then(l=>l.error('AI error:',e));res.status(500).json({error:'Server xatoligi'})}
});

r.post('/chat/stream',rateLimit({windowMs:60*1000,max:10,message:{error:'Ko\'p so\'rov yubordingiz'}}),async(req,res)=>{
  try{
    if(!OR_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {messages,system}=req.body;
    if(!Array.isArray(messages)) return res.status(400).json({error:'Messages array bo\'lishi kerak'});
    if(messages.length>50) return res.status(400).json({error:'50 tadan ko\'p xabar yuborib bo\'lmaydi'});
    const totalChars=messages.reduce((s,m)=>s+(m.content?.length||0),0);
    if(totalChars>50000) return res.status(400).json({error:'Xabarlar hajmi juda katta'});
    const body={...buildBody(messages,system),stream:true};
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),60000);
    req.on('close',()=>{controller.abort();clearTimeout(timeout)});
    const resp=await callOpenRouter(body,controller.signal);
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
    const decoder=new TextDecoder();
    let closed=false, buffer='';
    req.on('close',()=>{closed=true});
    try{
      while(true){
        const {done,value}=await reader.read();
        if(done||closed) break;
        buffer+=decoder.decode(value,{stream:true});
        const lines=buffer.split('\n');
        buffer=lines.pop()||'';
        for(const line of lines){
          if(!line.startsWith('data: ')) continue;
          const jsonStr=line.slice(6).trim();
          if(!jsonStr||jsonStr==='[DONE]') continue;
          try{
            const chunk=JSON.parse(jsonStr);
            const text=chunk?.choices?.[0]?.delta?.content||chunk?.choices?.[0]?.message?.content||'';
            if(text) res.write(text);
          }catch{}
        }
      }
    }catch(e){
      if(e.name!=='AbortError'&&!closed) getLogger().then(l=>l.error('Stream write error:',e));
    }finally{
      clearTimeout(timeout);
      reader.cancel().catch(()=>{});
      if(!closed) res.end();
    }
  }catch(e){getLogger().then(l=>l.error('AI stream error:',e));if(!res.headersSent) res.status(500).json({error:'Server xatoligi'})}
});

r.post('/grammar',rateLimit({windowMs:60*1000,max:10,message:{error:'Ko\'p so\'rov yubordingiz'}}),async(req,res)=>{
  try{
    if(!OR_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {text}=req.body;
    if(!text||typeof text!=='string') return res.status(400).json({error:'Matn kerak'});
    if(text.length>5000) return res.status(400).json({error:'Matn juda uzun (5000 belgi)'});
    const system='You are an English grammar checker. Analyze the text for grammar, spelling, and style errors. Return JSON with: {errors:[{type:"grammar|spelling|style",original:"...",suggestion:"...",explanation:"..."}],score:0-100,summary:"overall feedback"}';
    const messages=[{role:'user',content:JSON.stringify({text})}];
    const body=buildBody(messages,system);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),30000);
    const resp=await callOpenRouter(body,controller.signal);
    clearTimeout(timeout);
    const d=await resp.json();
    if(!resp.ok) return res.status(500).json({error:'AI xatolik'});
    const raw=parseResponse(d);
    if(!raw) return res.status(500).json({error:'AI bo\'sh javob qaytardi'});
    try{
      const parsed=JSON.parse(raw.replace(/```json|```/g,'').trim());
      res.json(parsed);
    }catch{
      res.json({errors:[],score:null,summary:raw.substring(0,2000)});
    }
  }catch(e){getLogger().then(l=>l.error('Grammar error:',e));res.status(500).json({error:'Server xatoligi'})}
});

export default r;
