import {body,validationResult} from 'express-validator';

export function validate(schema){
  const validators=[];
  for(const [field,rules] of Object.entries(schema)){
    let v=body(field);
    for(const rule of rules){
      const [method,arg]=Array.isArray(rule)?[rule[0],rule[1]]:[rule,null];
      if(method==='email') v=v.isEmail();
      else if(method==='notEmpty') v=v.notEmpty();
      else if(method==='minLength') v=v.isLength({min:arg});
      else if(method==='maxLength') v=v.isLength({max:arg});
      else if(method==='password') v=v.isLength({min:arg||8}).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/);
      else if(method==='int') v=v.isInt(arg||{});
      else if(method==='in') v=v.isIn(arg);
      else if(method==='trim') v=v.trim();
      else if(method==='normalizeEmail') v=v.normalizeEmail();
      else if(method==='optional') v=v.optional();
    }
    validators.push(v);
  }
  validators.push((req,res,next)=>{
    const err=validationResult(req);
    if(!err.isEmpty()){
      const first=err.array()[0];
      return res.status(400).json({error:first.msg||`${first.path}: noto'g'ri qiymat`});
    }
    next();
  });
  return validators;
}

export const schemas={
  register:{
    email:[['email'],['normalizeEmail']],
    password:[['password',8]],
    name:[['notEmpty'],['trim'],['maxLength',100]]
  },
  login:{
    email:[['email'],['normalizeEmail']],
    password:[['notEmpty']]
  },
  sendOtp:{
    email:[['email'],['normalizeEmail']]
  },
  verifyOtp:{
    email:[['email'],['normalizeEmail']],
    code:[['minLength',6],['maxLength',6]]
  },
  changePassword:{
    password:[['password',8]]
  }
};
