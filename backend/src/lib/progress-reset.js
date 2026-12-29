/* Admin reset marker, kept inside progress_data.stats (no migration):
     resetAt:  ms of the latest reset of any kind. It only grows.
     resetMap: only after a partial reset (start lesson changed): {all: ms of the last full reset or 0, "<lessonId>": ms}.
               Without resetMap, resetAt is a full reset.
   A client sends the last marker it has applied as top-level `resetAt` in POST /progress. It is not read from
   body.stats: v31 clients copy unknown stats fields from the server without clearing their local progress. */
const LESSON_COUNT=22;
const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const ms=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:0;

export const resetAtOf=stats=>isObj(stats)?ms(stats.resetAt):0;

/* true = the sender has not seen the latest reset, so its done/stats may be the erased ones */
export function isStaleSave(stats,ack){const at=resetAtOf(stats);return at>0&&ms(ack)<at}

/* 409 body: nothing was written, the client has to pull first */
export const staleReply=stats=>({error:'Natijalar yangilangan, sahifani qayta oching',stale:true,resetAt:resetAtOf(stats)});

/* Only an admin reset writes the marker: whatever the client sent is replaced by the stored one */
export function keepMarker(sent,stored){
  const {resetAt,resetMap,...out}=sent;
  const at=resetAtOf(stored);
  if(at){out.resetAt=at;if(isObj(stored.resetMap))out.resetMap=stored.resetMap}
  return out;
}

/* Saves and resets of one user run one after another. The users row is locked because user_progress may not exist yet */
export async function lockProgress(client,ids){
  await client.query('SELECT id FROM users WHERE id=ANY($1) ORDER BY id FOR NO KEY UPDATE',[ids]);
  const {rows}=await client.query('SELECT user_id,progress_data FROM user_progress WHERE user_id=ANY($1)',[ids]);
  return rows;
}

const nextMark=(rows,now)=>Math.max(now,...rows.map(r=>resetAtOf(r.progress_data?.stats)+1));

/* Full reset. Must run inside a transaction */
export async function resetAll(client,ids,now=Date.now()){
  const at=nextMark(await lockProgress(client,ids),now);
  await client.query('DELETE FROM lesson_progress WHERE user_id=ANY($1)',[ids]);
  await client.query('DELETE FROM activity_log WHERE user_id=ANY($1)',[ids]);
  await client.query('DELETE FROM speaking_history WHERE user_id=ANY($1)',[ids]);
  await client.query(
    `INSERT INTO user_progress(user_id,progress_data)
     SELECT id,$2::jsonb FROM users WHERE id=ANY($1)
     ON CONFLICT(user_id) DO UPDATE SET progress_data=EXCLUDED.progress_data,updated_at=NOW()`,
    [ids,JSON.stringify({stats:{resetAt:at}})]
  );
  // Russian course: a row is written even for a user without one, so a device with unsent results learns about the reset
  await client.query(
    `INSERT INTO ru_progress(user_id,data,rev)
     SELECT id,$2::jsonb,1 FROM users WHERE id=ANY($1)
     ON CONFLICT(user_id) DO UPDATE SET data=EXCLUDED.data,rev=ru_progress.rev+1,updated_at=NOW()`,
    [ids,JSON.stringify({resetAt:at})]
  );
}

/* Erases the results of lesson `from` and later ones. Must run inside a transaction */
export async function resetFrom(client,id,from,now=Date.now()){
  const rows=await lockProgress(client,[id]),at=nextMark(rows,now);
  const data=isObj(rows[0]?.progress_data)?rows[0].progress_data:{};
  const stats=isObj(data.stats)?data.stats:{};
  const before=o=>Object.fromEntries(Object.entries(o).filter(([k])=>!(Number(k)>=from)));
  const map=isObj(stats.resetMap)?{...stats.resetMap}:{all:resetAtOf(stats)};
  for(let n=from;n<=LESSON_COUNT;n++)map[n]=at;
  const next={...stats,resetAt:at,resetMap:map};
  for(const k of ['scores','lessons'])if(isObj(stats[k]))next[k]=before(stats[k]);
  await client.query('DELETE FROM lesson_progress WHERE user_id=$1 AND lesson_id>=$2',[id,from]);
  await client.query(
    `INSERT INTO user_progress(user_id,progress_data)
     SELECT id,$2::jsonb FROM users WHERE id=$1
     ON CONFLICT(user_id) DO UPDATE SET progress_data=EXCLUDED.progress_data,updated_at=NOW()`,
    [id,JSON.stringify({...data,done:(Array.isArray(data.done)?data.done:[]).filter(n=>Number(n)<from),stats:next})]
  );
}
