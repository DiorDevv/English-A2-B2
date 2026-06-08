const REDIS_URL=process.env.REDIS_URL||'';
let client=null;
let useMemory=!REDIS_URL;
const memCache=new Map();
const memTimers=new Map();

const memAdapter={
  async get(k){const v=memCache.get(k);if(!v)return null;if(v.e<Date.now()){memCache.delete(k);return null}return v.v;},
  async set(k,v,opts){const ttl=typeof opts==='number'?opts:opts?.EX||300;memCache.set(k,{v,e:Date.now()+ttl*1000});if(memTimers.has(k))clearTimeout(memTimers.get(k));},
  async del(k){memCache.delete(k);},
  async exists(k){return memCache.has(k)?1:0},
  async expire(k,t){},
  async incr(k){const v=(parseInt(memCache.get(k)?.v)||0)+1;memCache.set(k,{v,e:Date.now()+86400000});return v},
  quit(){}
};

async function getClient(){
  if(useMemory) return memAdapter;
  if(client) return client;
  try{
    const {createClient}=await import('redis');
    const c=createClient({url:REDIS_URL});
    c.on('error',e=>console.error('Redis error:',e.message));
    await c.connect();
    client=c;
    return client;
  }catch(e){
    console.error('Redis connection failed, using memory:',e.message);
    useMemory=true;
    return memAdapter;
  }
}

export async function cacheGet(key){
  const c=await getClient();
  const v=await c.get(key);
  return v?JSON.parse(v):null;
}

export async function cacheSet(key,value,ttl=300){
  const c=await getClient();
  await c.set(key,JSON.stringify(value),{EX:ttl});
}

export async function cacheDel(key){
  const c=await getClient();
  await c.del(key);
}

export async function cacheIncr(key){
  const c=await getClient();
  return await c.incr(key);
}

export default {cacheGet,cacheSet,cacheDel,cacheIncr};
