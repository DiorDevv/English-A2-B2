const jobs=[];
let processing=false;

async function processQueue(){
  if(processing||jobs.length===0) return;
  processing=true;
  const job=jobs.shift();
  try{
    await job.handler();
  }catch(e){
    console.error('Queue job error:',e);
  }
  processing=false;
  processQueue();
}

export function enqueue(name,handler){
  jobs.push({name,handler});
  processQueue();
  return jobs.length;
}

export function queueSize(){
  return jobs.length;
}

export default {enqueue,queueSize};
