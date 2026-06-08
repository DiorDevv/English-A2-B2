const REDIS_URL=process.env.REDIS_URL||'';
let client=null;
const memCache=new Map();
const memTimers=new Map();

async function getClient(){
  if(client) return client;
  if(!REDIS_URL){
    const mem=memCache;
    return {
      async get(k){const v=mem.get(k);if(!v)return null;if(v.e<Date.now()){mem.delete(k);return null}return v.v;},
      async set(k,v,ttl){mem.set(k,{v,e:Date.now()+ttl*1000});if(memTimers.has(k))clearTimeout(memTimers.get(k));},
      async del(k){mem.delete(k);},
      async exists(k){return mem.has(k)?1:0},
      async expire(k,t){},
      async incr(k){const v=(parseInt(mem.get(k)?.v)||0)+1;mem.set(k,{v,e:Date.now()+86400000});return v},
      quit(){}
    };
  }
  try{
    const {createClient}=await import('redis');
    client=createClient({url:REDIS_URL});
    client.on('error',e=>console.error('Redis error:',e.message));
    await client.connect();
    return client;
  }catch(e){
    console.error('Redis connection failed, using memory:',e.message);
    return getClient.call({client:null});
  }
}

export async function cacheGet(key){
  const c=await getClient();
  const v=await c.get(key);
  return v?JSON.parse(v):null;
}

export async function cacheSet(key,value,ttl=300){
  const c=await getClient();
  await c.set(key,JSON.stringify(value),ttl);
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
