import {Router} from 'express';
import rateLimit from 'express-rate-limit';
import {auth} from '../middleware/auth.js';
const r=Router();
r.use(auth);

const GEMINI_KEY=process.env.GEMINI_API_KEY||'';
const AI_MODEL=process.env.AI_MODEL||'gemini-2.0-flash';
const AI_MAX_TOKENS=parseInt(process.env.AI_MAX_TOKENS||'2000');
const GEMINI_BASE='https://generativelanguage.googleapis.com/v1beta/models/';

function toGeminiMessages(messages,system){
  const contents=[];
  for(const m of messages){
    const role=m.role==='assistant'?'model':'user';
    contents.push({role,parts:[{text:String(m.content||'').substring(0,4000)}]});
  }
  const body={contents,generationConfig:{maxOutputTokens:AI_MAX_TOKENS}};
  if(typeof system==='string'&&system.trim()){
    body.systemInstruction={parts:[{text:system.substring(0,2000)}]};
  }
  return body;
}

function parseGeminiResponse(data){
  if(!data) return null;
  const candidate=data.candidates?.[0];
  if(!candidate) return null;
  const text=candidate.content?.parts?.map(p=>p.text).filter(Boolean).join('')||'';
  return text||null;
}

r.post('/chat',rateLimit({windowMs:60*1000,max:20,message:{error:'Ko\'p so\'rov yubordingiz'}}),async(req,res)=>{
  try{
    if(!GEMINI_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {messages,system}=req.body;
    if(!Array.isArray(messages)) return res.status(400).json({error:'Messages array bo\'lishi kerak'});
    if(messages.length>50) return res.status(400).json({error:'50 tadan ko\'p xabar yuborib bo\'lmaydi'});
    const totalChars=messages.reduce((s,m)=>s+(m.content?.length||0),0);
    if(totalChars>50000) return res.status(400).json({error:'Xabarlar hajmi juda katta'});
    const geminiBody=toGeminiMessages(messages,system);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),30000);
    const resp=await fetch(GEMINI_BASE+AI_MODEL+':generateContent?key='+GEMINI_KEY,{
      method:'POST',headers:{'Content-Type':'application/json'},
      signal:controller.signal,body:JSON.stringify(geminiBody)
    });
    clearTimeout(timeout);
    const d=await resp.json();
    if(!resp.ok){
      const msg=d.error?.message||'AI xatolik';
      return res.status(500).json({error:msg});
    }
    const text=parseGeminiResponse(d);
    if(!text) return res.status(500).json({error:'AI bo\'sh javob qaytardi'});
    res.json({content:[{text}]});
  }catch(e){console.error('AI error:',e);res.status(500).json({error:'Server xatoligi'})}
});

r.post('/chat/stream',rateLimit({windowMs:60*1000,max:10,message:{error:'Ko\'p so\'rov yubordingiz'}}),async(req,res)=>{
  try{
    if(!GEMINI_KEY) return res.status(400).json({error:'AI sozlanmagan'});
    const {messages,system}=req.body;
    if(!Array.isArray(messages)) return res.status(400).json({error:'Messages array bo\'lishi kerak'});
    if(messages.length>50) return res.status(400).json({error:'50 tadan ko\'p xabar yuborib bo\'lmaydi'});
    const totalChars=messages.reduce((s,m)=>s+(m.content?.length||0),0);
    if(totalChars>50000) return res.status(400).json({error:'Xabarlar hajmi juda katta'});
    const geminiBody=toGeminiMessages(messages,system);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),60000);
    req.on('close',()=>{controller.abort();clearTimeout(timeout)});
    const resp=await fetch(GEMINI_BASE+AI_MODEL+':streamGenerateContent?alt=sse&key='+GEMINI_KEY,{
      signal:controller.signal,method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(geminiBody)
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
            const text=parseGeminiResponse(chunk);
            if(text) res.write(text);
          }catch{}
        }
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
