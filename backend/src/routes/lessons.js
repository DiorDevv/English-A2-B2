import {Router} from 'express';
import {ALL_LESSONS} from '../config/lessons.js';
const r=Router();

r.get('/',(req,res)=>{
  const {month}=req.query;
  let data=ALL_LESSONS;
  if(month){
    const m=parseInt(month);
    if(m>=1&&m<=4) data=data.filter(l=>l.m===m);
    else return res.status(400).json({error:'1-4 oy oralig\'ida bo\'lishi kerak'});
  }
  res.json({lessons:data});
});

r.get('/:id',(req,res)=>{
  const id=parseInt(req.params.id);
  const lesson=ALL_LESSONS.find(l=>l.id===id);
  if(!lesson) return res.status(404).json({error:'Dars topilmadi'});
  res.json({lesson});
});

export default r;
