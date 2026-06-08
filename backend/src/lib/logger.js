const isDev=process.env.NODE_ENV!=='production';
let pinoInstance;

async function getLogger(){
  if(pinoInstance) return pinoInstance;
  try{
    const pino=(await import('pino')).default;
    pinoInstance=pino({
      level:process.env.LOG_LEVEL||(isDev?'debug':'info'),
      ...(isDev?{transport:{target:'pino-pretty',options:{colorize:true,translateTime:'HH:MM:ss'}}}:{}),
      redact:['req.headers.authorization','req.headers.cookie','body.password','req.body.password']
    });
  }catch{
    pinoInstance={
      debug:console.debug.bind(console,'[DEBUG]'),
      info:console.log.bind(console,'[INFO]'),
      warn:console.warn.bind(console,'[WARN]'),
      error:console.error.bind(console,'[ERROR]')
    };
  }
  return pinoInstance;
}

export async function requestLogger(req,res,next){
  const start=Date.now();
  res.on('finish',async()=>{
    const ms=Date.now()-start;
    const level=res.statusCode>=500?'error':res.statusCode>=400?'warn':'info';
    const log=await getLogger();
    log[level](`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
}

export async function log(level,msg,data){
  const log=await getLogger();
  if(data) log[level](data,msg);
  else log[level](msg);
}

export default getLogger;
