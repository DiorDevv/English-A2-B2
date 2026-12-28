/* Yarim qolgan mashq: umumiy son saqlangan ex uzunligidan emas, darsning o'zidan olinadi (savollar 10 → 25) */
import { it, expect, afterEach } from 'vitest';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';
afterEach(closeAll);
const open=(id,hash)=>loadApp({server:fakeServer({1:{startLesson:id}}),hash,storage:session(1,{eng_cl:{id},eng_done:Array.from({length:id-1},(_,i)=>i+1),
  eng_appStats:{lessons:{[id]:{r:1,t:1,step:'mashq',at:{mashq:4},seen:['boshlash','qoida','sozlar','misollar'],qs:0,ex:'1121000000'}}}})});
const total=async(a,id)=>{const l=await a.window.getLesson(id);return l.exercises.reduce((n,e)=>n+e.questions.length,0)};

it('bosh sahifa: dars yuklanmagan bo\'lsa umumiy son aytilmaydi, yuklangach haqiqiysi',async()=>{
  const a=await open(9,'#dashboard');
  expect(a.run('lessonPlace(9)')).toMatchObject({step:'mashq',got:4});
  a.run('delete _questionCounts[9]');
  expect(a.run('lessonPlace(9)').of).toBe(0);expect(a.run('renderHero(nextAction())')).toContain('>4 ta savolga javob berilgan<');
  const n=await total(a,9);expect(n).toBeGreaterThan(10);
  expect(a.run('lessonPlace(9)')).toMatchObject({got:4,of:n});
  expect(a.run('renderHero(nextAction())')).toContain(`${n} ta savoldan 4 tasiga javob berilgan`);
  expect(a.errors).toEqual([]);
});
it('oy sahifasi: oy yuklangach haqiqiy son chiqadi',async()=>{
  const a=await open(9,'#month-2');await a.advance(1000);
  const n=await total(a,9);
  expect(a.document.querySelector('.is-cur .mo-st').textContent).toBe(`Mashq 4/${n}`);
  expect(a.errors).toEqual([]);
});
it('bosh sahifa: oy fayli kech kelsa ham matn joyida yangilanadi, tugma va fokus joyida qoladi',async()=>{
  const a=await open(9,'#dashboard');await a.advance(1000);
  let give;a.window.__wait=new Promise(r=>{give=r});
  a.run(`{delete _questionCounts[9];for(const k in _minutes)delete _minutes[k];const load=window.getLessonMonth;window.getLessonMonth=n=>window.__wait.then(()=>load(n));
    document.getElementById('root').innerHTML=renderHome();mountHome(true)}`);
  const btn=a.document.querySelector('.hm-go .btn'),text=()=>a.document.querySelector('.hm-go .muted').textContent;btn.focus();
  expect(text()).toBe('4 ta savolga javob berilgan');
  give();await a.advance(100);
  expect(text()).toBe('25 ta savoldan 4 tasiga javob berilgan');
  expect(a.document.activeElement).toBe(btn);expect(a.errors).toEqual([]);
});
it('javob berilmagan mashqda dars davomiyligi turadi',async()=>{
  const a=await open(9,'#dashboard');await a.advance(1000);
  a.run("{const s=getStats();s.lessons[9].ex='0000000000';localStorage.setItem('eng_appStats',JSON.stringify(s))}");
  expect(a.run('lessonPlace(9).got')).toBe(0);
  expect(a.run('renderHero(nextAction())')).toMatch(/data-min="9" data-min-text="Butun dars taxminan"/);
});
