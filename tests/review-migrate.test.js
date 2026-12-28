import { it, expect, afterEach } from 'vitest';
import { loadApp, fakeServer, session, settle, closeAll } from './helpers/load-app.js';
afterEach(closeAll);
const DAY='2026-01-15'; // yuklagich vaqti
const card=(w,o={})=>({lessonId:2,word:w,ef:2.5,interval:1,rep:1,nextDate:'2026-01-10',...o});
const open=(st={},o={})=>loadApp({server:fakeServer(),storage:session(1,st),...o});
const snap=a=>Object.fromEntries(a.keys().filter(k=>/srs|quizSRS|dailyGoals|writing|aiTutorH|vocab/.test(k)).map(k=>[k,a.get(k)]));

const OLD={
  eng_eng_srs_data:{'2_habit':card('habit',{lastReview:'2026-01-09T00:00:00Z',rep:3}),'2_a':card('a')},
  eng_srs_data:{'2_habit':card('habit',{lastReview:'2026-01-01T00:00:00Z'}),'2_b':card('b')}, srs_data:{'2_c':card('c'),'2_b':card('b',{rep:9})},
  eng_eng_quizSRS:{'2_q0':{lessonId:2,qi:0,ef:2.5,interval:1,rep:0,nextDate:'2026-01-10',wrongCount:1}}, eng_quizSRS:{'2_q0':{lessonId:2,qi:0,ef:2.5,interval:1,rep:0,nextDate:'2026-01-09',wrongCount:4}},
  eng_eng_dailyGoals:{[DAY]:{date:DAY,lessons:1,srs:2,srsTarget:5,done:false}}, dailyGoals:{[DAY]:{date:DAY,lessons:0,srs:7,srsTarget:10,done:true},'2026-01-14':{done:true}},
  eng_eng_writingJournal:[{id:'3',text:'c',score:5},{id:'1',text:'a'}], writingJournal:[{id:'2',text:'b'},{id:'1',text:'a'}],
  eng_eng_aiTutorHistory:[{role:'user',content:'yes'},{role:'user',content:'yes'}], eng_aiTutorHistory:[{role:'user',content:'hi'},{role:'user',content:'yes'}],
  vocab_2:{habit:'known',x:'review'}, eng_vocab_2:{habit:'review'}, eng_eng_boshqa:{a:1},
};
const RESULT=a=>{
  const srs=a.getJson('eng_srs_data');expect(Object.keys(srs).sort()).toEqual(['2_a','2_b','2_c','2_habit']);expect(srs['2_habit'].rep).toBe(3);expect(srs['2_b'].rep).toBe(1);
  expect(a.getJson('eng_quizSRS')['2_q0']).toMatchObject({wrongCount:4,nextDate:'2026-01-10'});
  expect(a.getJson('eng_dailyGoals')[DAY]).toMatchObject({lessons:1,srs:7,srsTarget:5,done:true});expect(a.getJson('eng_dailyGoals')['2026-01-14'].done).toBe(true);
  expect(a.getJson('eng_writingJournal').map(x=>x.id)).toEqual(['3','2','1']);expect(a.getJson('eng_writingJournal')[0].score).toBe(5);
  expect(a.getJson('eng_aiTutorHistory').map(x=>x.content)).toEqual(['hi','yes','yes']);
  expect(a.getJson('eng_vocab_2')).toEqual({habit:'review',x:'review'});expect(a.getJson('eng_boshqa')).toEqual({a:1});
  expect(a.keys().filter(k=>/^eng_eng_|^(srs_data|quizSRS|dailyGoals|writingJournal|vocab_2)$/.test(k))).toEqual([]);
};
it('kochish: birlashadi, ikki marta yurgizilsa ozgarmaydi',async()=>{
  const a=await open(OLD);RESULT(a);const s=snap(a);
  a.run('migrateStorage();migrateStorage()');expect(snap(a)).toEqual(s);
  const b=await a.reopen();RESULT(b);expect(b.errors).toEqual([]);
});
it('yarmida uzilish: har yozish/ochirishdan keyin toxtasa ham davom etadi',async()=>{
  const a=await open(); const n=Object.keys(OLD).length*2;
  for(let stop=0;stop<n;stop++){
    a.window.localStorage.clear();for(const[k,v]of Object.entries(OLD))a.window.localStorage.setItem(k,JSON.stringify(v));
    a.window.__stop=stop;
    a.run(`(()=>{const P=Storage.prototype,s=P.setItem,r=P.removeItem;let n=0;const die=()=>{if(n++>=__stop)throw new Error('uzildi')};
      P.setItem=function(k,v){die();return s.call(this,k,v)};P.removeItem=function(k){die();return r.call(this,k)};
      const w=console.warn;console.warn=()=>{};try{migrateStorage()}finally{P.setItem=s;P.removeItem=r;console.warn=w}})()`);
    a.run('migrateStorage()');RESULT(a);
  }
});
const quota=(a,on)=>a.run(on?`__s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this.getItem(k)===null||String(v).length>this.getItem(k).length+${on})throw new DOMException('full','QuotaExceededError');return __s.call(this,k,v)}`:'Storage.prototype.setItem=__s');
it('saqlagich tolgan: malumot butun, korinadi va yozilaveradi',async()=>{
  const a=await open(); const src={'2_habit':card('habit',{lastReview:'2026-01-01T00:00:00Z'})};
  a.window.localStorage.setItem('eng_eng_srs_data',JSON.stringify(src));
  quota(a,400);a.run('migrateStorage()');
  expect(a.get('eng_srs_data')).toBeNull();expect(a.getJson('eng_eng_srs_data')).toEqual(src);
  expect(a.run('srsDueCount()')).toBe(1);
  a.run("srsReview(2,'habit',4)");expect(a.run("srsGet(2,'habit').rep")).toBe(2);
  quota(a,0);a.run('migrateStorage()');expect(a.getJson('eng_srs_data')['2_habit'].rep).toBe(2);expect(a.get('eng_eng_srs_data')).toBeNull();
});
it('ochiq qolgan v31 tab: ikki tomonning yozgani yoqolmaydi',async()=>{
  const a=await open(OLD);
  const v31=fn=>a.run(`(()=>{const k='eng_srs_data',g=JSON.parse(localStorage.getItem('eng_'+k)||localStorage.getItem(k)||'{}');(${fn})(g);localStorage.setItem('eng_'+k,JSON.stringify(g));localStorage.removeItem(k)})()`);
  v31("g=>{g['2_v31']={lessonId:2,word:'v31',ef:2.5,interval:1,rep:0,nextDate:'2026-01-10'}}");
  expect(a.run("srsLoad()['2_v31'].word")).toBe('v31');
  a.run("srsReview(2,'v32',4)");
  v31("g=>{g['2_v31b']={lessonId:2,word:'v31b',ef:2.5,interval:1,rep:0,nextDate:'2026-01-10'}}");
  const b=await a.reopen();
  expect(Object.keys(b.getJson('eng_srs_data')).sort()).toEqual(['2_a','2_b','2_c','2_habit','2_v31','2_v31b','2_v32']);
});
it('ikki tab bir paytda kochiradi, orada v31 tab yozadi',async()=>{
  const a=await open();a.window.localStorage.clear();for(const[k,v]of Object.entries(OLD))a.window.localStorage.setItem(k,JSON.stringify(v));
  a.run(`(()=>{const P=Storage.prototype,s=P.setItem;let once=false;P.setItem=function(k,v){if(!once&&k==='eng_srs_data'){once=true;
    const g=JSON.parse(localStorage.getItem('eng_eng_srs_data'));g['2_orada']={lessonId:2,word:'orada',nextDate:'2026-01-10'};s.call(this,'eng_eng_srs_data',JSON.stringify(g))}
    else if(k==='eng_quizSRS'&&once!==2){once=2;migrateStorage()}return s.call(this,k,v)};migrateStorage();P.setItem=s})()`);
  expect(a.run("Object.keys(srsLoad()).length")).toBe(5);a.run('migrateStorage()');expect(Object.keys(a.getJson('eng_srs_data'))).toContain('2_orada');
  a.run("{const d=srsLoad();delete d['2_orada'];srsSave(d)}");RESULT(a);
});
it('buzuq yozuv tegilmaydi, ilova ochiladi',async()=>{
  const a=await open({eng_eng_srs_data:'{buzuq',eng_srs_data:{'2_a':card('a')},eng_eng_quizSRS:'yoq'});
  expect(a.get('eng_eng_srs_data')).toBe('{buzuq');expect(a.run('srsDueCount()')).toBe(1);expect(a.run('qzGetDue().length')).toBe(0);expect(a.errors).toEqual([]);
});
it('streak: UTC dan mahalliy sanaga otishda uzilmaydi, haqiqiy tanaffusda uziladi',async()=>{
  const a=await open();const st=o=>a.run(`localStorage.setItem('eng_dayKeySince','${o.since}');streakOf(${JSON.stringify(Object.fromEntries(o.days.map(d=>[d,1])))})`);
  expect(st({since:'2026-01-15',days:['2026-01-15','2026-01-13','2026-01-12']})).toBe(3);
  expect(st({since:'2026-01-14',days:['2026-01-15','2026-01-13','2026-01-12']})).toBe(3);
  expect(st({since:'2026-01-10',days:['2026-01-15','2026-01-13','2026-01-12']})).toBe(1);
  expect(st({since:'2026-01-15',days:['2026-01-15','2026-01-12']})).toBe(1);
  expect(st({since:'2026-01-15',days:['2026-01-14','2026-01-13']})).toBe(0);
});
it('maqsad: 0 da NaN yoq, Bajarildi darhol, takror setDone oshirmaydi',async()=>{
  const a=await open({eng_eng_dailyGoals:{[DAY]:{date:DAY,lessons:0,lessonsTarget:0,speaking:0,speakingTarget:0,srs:0,srsTarget:0,quiz:0,quizTarget:0,writing:0,writingTarget:0,done:false}}},{hash:'#dashboard'});
  await a.advance(500);const G=()=>a.document.getElementById('homeGoal');
  expect(G().innerHTML).not.toMatch(/NaN|Infinity/);expect(G().textContent).toMatch('maqsad tanlanmagan');
  a.run('setGoalTargets({lessons:2,srs:0})');expect(G().textContent).toMatch('0/2');expect(a.getJson('eng_settings')).toMatchObject({dailyLessonsTarget:2,dailySrsTarget:0});
  a.run('setDone(1);setDone(1)');expect(a.getJson('eng_dailyGoals')[DAY].lessons).toBe(1);expect(G().textContent).toMatch('1/2');a.run('getTodayGoals()');
  a.run("localStorage.setItem('eng_done','[]');setDone(1)");expect(a.getJson('eng_dailyGoals')[DAY].lessons).toBe(1);
  G().querySelector('[data-home=goal-done]').click();const m=a.document.getElementById('goalDoneModal');m.querySelector('.btn').click();
  expect(G().textContent).toMatch('Bajarildi');expect(G().querySelector('[data-home=goal-done]')).toBeNull();expect(a.getJson('eng_dailyGoals')[DAY].done).toBe(true);await a.advance(1000);expect(a.errors).toEqual([]); // advance: yutuqdan keyingi sinxron tugasin
});
it('takrorlash: boshdan oxirigacha',async()=>{
  const a=await open({eng_eng_srs_data:{'2_habit':card('habit'),'2_yoqsoz':card('yoqsoz')},eng_eng_quizSRS:{'2_q0':{lessonId:2,qi:0,ef:2.5,interval:1,rep:0,nextDate:'2026-01-10',wrongCount:1},'2_q99':{lessonId:2,qi:99,ef:2.5,interval:1,rep:0,nextDate:'2026-01-10',wrongCount:1}}},{hash:'#dashboard'});
  a.run('qzTrackEx(2,0,2,false);qzTrackEx(2,0,0,true)'); // ikki bo'shliqli savol; to'g'risi navbatga tushmaydi
  expect(Object.keys(a.getJson('eng_quizSRS'))).toEqual(['2_q0','2_q99','2_e0_2']);
  a.run('srsReviewNow()');await a.advance(1000);const R=()=>a.document.getElementById('rv');const c=s=>{const e=R().querySelector(s);if(!e)throw Error(s+' yoq: '+R().textContent);e.click()};
  expect(R().querySelector('.rv-n').textContent).toBe('1 / 3');expect(R().textContent).toMatch('She teach English');
  c('[data-act=pick][data-i="0"]');expect(R().textContent).toMatch('teaches');expect(R().textContent).toMatch('-es qo\'shiladi');expect(R().textContent).toMatch('oxirida yana');
  c('[data-act=next]');const I=R().querySelectorAll('input');expect(I.length).toBe(2);I[0].value='does';I[1].value='work';c('[data-act=check]');expect(R().querySelector('.verdict').textContent).toMatch('To\'g\'ri');
  c('[data-act=next]');expect(R().textContent).toMatch('habit');expect(R().textContent).not.toMatch('odat');c('[data-act=flip]');expect(R().textContent).toMatch('odat');c('[data-v="4"]');
  expect(R().querySelector('.rv-n').textContent).toBe('4 / 4');c('[data-act=pick][data-i="1"]');c('[data-act=next]');expect(R().textContent).toMatch('Bugungi takrorlash tugadi');
  expect(a.getJson('eng_srs_data')['2_yoqsoz'].gone).toBe(true);expect(a.getJson('eng_quizSRS')['2_q99'].gone).toBe(true);expect(a.getJson('eng_quizSRS')['2_q0']).toMatchObject({wrongCount:2,rep:1});
  expect(a.getJson('eng_dailyGoals')[DAY].srs).toBe(1);expect(a.run('srsDueCount()+qzGetDue().length')).toBe(0);
  a.run('srsReviewNow()');await a.advance(1000);expect(R().textContent).toMatch('Bugun takrorlash yo\'q');expect(R().textContent).toMatch('Keyingi takrorlash');
  a.run("qzTrack(2,0,true);qzTrack(2,0,true)");expect(a.run('qzGetWrongCount()')).toBe(1);
  c('[data-act=home]');await a.advance(1000);expect(R()).toBeNull();expect(a.document.getElementById('homeGoal')).toBeTruthy();expect(a.errors).toEqual([]);
});
it('bo\'sh, xato va admin holatlari; showVocabCards',async()=>{
  const a=await open({},{hash:'#review'});await a.advance(500);expect(a.document.getElementById('rv').textContent).toMatch('Hali takrorlanadigan');
  a.run("srsReview(2,'habit',1);{const d=srsLoad();d['2_habit'].nextDate='2026-01-10';srsSave(d)}getLesson=async id=>getLessonIndex()[id-1];srsReviewNow()");await a.advance(500);
  expect(a.document.getElementById('rv').textContent).toMatch('Savollar yuklanmadi');expect(a.getJson('eng_srs_data')['2_habit'].gone).toBeUndefined();
  const b=await loadApp({server:fakeServer(),storage:session(9),hash:'#review'});await b.advance(500);expect(b.window.location.hash).toBe('#dashboard');
  const l=await open({eng_startLesson:'3'},{hash:'#lesson-2'});await l.advance(1500);l.run('showVocabCards()');
  const m=l.document.getElementById('vocabModal');expect(m.textContent).toMatch('routine');m.querySelector('[data-act=flip]').click();expect(m.textContent).toMatch('muntazam');m.querySelector('[data-act=known]').click();
  expect(l.getJson('eng_vocab_2')).toEqual({routine:'known'});expect(l.getJson('eng_srs_data')['2_routine'].rep).toBe(1);expect(l.errors).toEqual([]);
});
it('yutuqlar eski kalitdan ochiladi, oynalar',async()=>{
  const j=Array.from({length:5},(_,i)=>({id:String(i+1),text:'x'}));
  const a=await open({eng_eng_writingJournal:j},{hash:'#dashboard'});await a.advance(3000);
  expect(a.getJson('eng_achievements')).toContain('writing_5');
  a.run('showAchievementsModal()');expect(a.document.querySelectorAll('#achModal .ach').length).toBe(21);a.run('showAchievementsModal()');expect(a.document.getElementById('achModal')).toBeNull();
  a.run('showLeaderboardModal()');await settle();expect(a.document.getElementById('lbModal').textContent).toMatch('hali bo\'sh');expect(a.errors).toEqual([]);
});

it('maqsad manbai bitta: sozlamalar oynasi, goals.js va ertangi kun',async()=>{
  const a=await open({eng_settings:{dailyLessonsTarget:3,dailySrsTarget:0},eng_eng_dailyGoals:{[DAY]:{date:DAY,lessons:1,lessonsTarget:1,srs:4,srsTarget:10,done:false}}},{hash:'#dashboard'});
  await a.advance(500);expect(a.run('getTodayGoals()')).toMatchObject({date:DAY,lessons:1,lessonsTarget:3,srs:4,srsTarget:0});
  expect(a.document.getElementById('homeGoal').textContent).toMatch('Dars 1/3');
  a.run('sst({...gst(),dailyQuizTarget:0});{const d=getTodayGoals().date,all=gl();all[d].quizTarget=0;gs(all)};renderGoalBadge()'); // settings.js saveTarget kabi
  expect(a.document.getElementById('homeGoal').textContent).not.toMatch('Test');
  a.run("{const all=gl();delete all[dayKey()];gs(all)}");expect(a.run('getTodayGoals()')).toMatchObject({lessons:0,lessonsTarget:3,srsTarget:0,quizTarget:0});
  a.run('setGoalTargets({quiz:2})');expect(a.getJson('eng_settings').dailyQuizTarget).toBe(2);expect(a.run('getTodayGoals().quizTarget')).toBe(2);expect(a.errors).toEqual([]);
});

/* ── Tekshiruv 2 topgan nuqsonlar ── */
const GOALS_OFF={dailySpeakingTarget:0,dailySrsTarget:0,dailyQuizTarget:0,dailyWritingTarget:0};
it('hamma yoqilgan maqsad to\'lsa kun bajarildi deb saqlanadi va yutuq ochiladi',async()=>{
  const a=await open({eng_settings:{...GOALS_OFF,dailyLessonsTarget:1,dailySrsTarget:2}},{hash:'#dashboard'});await a.advance(500);
  a.run("updateGoal('srs',2)");expect(a.getJson('eng_dailyGoals')[DAY].done).toBe(false);
  a.run('setDone(1)');expect(a.getJson('eng_dailyGoals')[DAY].done).toBe(true);expect(a.getJson('eng_achievements')).toContain('goals_done');await a.advance(1000);
  const b=await open({eng_settings:{...GOALS_OFF,dailyLessonsTarget:0}},{hash:'#dashboard'});await b.advance(500);
  b.run("updateGoal('srs',2)");expect(b.getJson('eng_dailyGoals')[DAY].done).toBe(false); // hammasi o'chiq: bajarilgan emas
});
it('takrorlash XP\'si darsdan yoki to\'g\'ridan ochilganiga bog\'liq emas',async()=>{
  const words=['habit','routine','wake up'],xp=async hash=>{
    const a=await open({eng_srs_data:Object.fromEntries(words.map(w=>['2_'+w,card(w)]))},{hash,server:fakeServer({1:{startLesson:5}})});await a.advance(1000);
    expect(a.run('!!currentLesson')).toBe(hash!=='#review');
    a.run('srsReviewNow()');await a.advance(1000);
    for(const v of [4,3,1]){a.document.querySelector('#rv [data-act=flip]').click();a.document.querySelector(`#rv [data-v="${v}"]`).click()}
    expect(a.errors).toEqual([]);
    return a.run("xpEngine.getSources().srs");
  };
  expect(await xp('#review')).toBe(2);expect(await xp('#lesson-2/qoida')).toBe(2); // "Unutdim" XP bermaydi
});
it('takrorlashda qoida oynada ochiladi, navbat o\'rni va javob joyida qoladi',async()=>{
  const q=qi=>({lessonId:2,qi,ef:2.5,interval:1,rep:0,nextDate:'2026-01-10',wrongCount:1});
  const a=await open({eng_quizSRS:{'2_q0':q(0),'2_q1':q(1)}},{hash:'#review'});await a.advance(1000);const $=s=>a.document.querySelector(s);
  $('#rv [data-act=pick]').click();$('#rv [data-act=next]').click();$('#rv [data-act=pick]').click();
  const before=$('#rv').textContent;expect($('.rv-n').textContent).toMatch(/^2 /);
  $('#rv [data-act=rule]').click();await a.advance(100);
  expect($('#lessonRuleModal .rule-body').textContent.length).toBeGreaterThan(20);expect(a.window.location.hash).toBe('#review');
  $('#lessonRuleModal .modal-foot .btn').click();await a.advance(500);
  expect($('#lessonRuleModal')).toBeNull();expect($('#rv').textContent).toBe(before);expect(a.errors).toEqual([]);
});
it('statistika: tarixdagi buzuq son HTML bo\'lib chiqmaydi',async()=>{
  const a=await open({eng_speakHistory:[{id:1,topic:'x',words:'<img id=yomon>',duration:'<b id=yomon2>'},{id:2,topic:'y',words:'12',duration:30}]},{hash:'#stats'});await a.advance(500);
  const t=a.document.querySelector('.st-talk');expect(t.querySelector('#yomon,#yomon2')).toBeNull();expect(t.textContent).toMatch('30 soniya, 12 so\'z');expect(t.textContent).not.toMatch('NaN');
});
it('kunlik topshiriq ikki tabda: XP bir marta, birinchi natija qoladi',async()=>{
  const a=await open({eng_done:[1]},{hash:'#dashboard'});await a.advance(500);
  a.run('openDailyChallenge()');await a.advance(200);const xp=a.run('getXP()');
  await a.otherTabWrites({eng_dailyLog:{[DAY]:{score:5,total:5}}});
  for(let i=0;i<5;i++){a.document.querySelector('#dailyModal .option').click();a.document.querySelector('#dailyModal .dq-foot .btn').click()}
  expect(a.getJson('eng_dailyLog')[DAY]).toEqual({score:5,total:5});expect(a.run('getXP()')).toBe(xp);
  expect(a.document.querySelector('.dq-end').textContent).toMatch('birinchi natija qoladi: 5/5');
});
it('dayKeySince faqat v31 ishlagan brauzerda qo\'yiladi',async()=>{
  const act=Object.fromEntries(['2026-01-11','2026-01-12','2026-01-13','2026-01-15'].map(d=>[d,{lessonsDone:1}])),st={eng_appStats:{activity:act},eng_eng_aiTutorHistory:[]};
  const a=await open(st);expect(a.get('eng_dayKeySince')).toBeNull();expect(a.run('streakOf(getStats().activity)')).toBe(1);
  const b=await open({...st,eng_eng_dailyGoals:{'2026-01-13':{done:false}}});expect(b.get('eng_dayKeySince')).toBe(DAY);expect(b.run('streakOf(getStats().activity)')).toBe(4);
});
it('past natija ekranida "Davom ettirish" javoblarni o\'chirmaydi',async()=>{
  const st={eng_cl:{id:2},eng_done:[1],eng_appStats:{scores:{2:40}}};
  const a=await open(st,{hash:'#lesson-2',server:fakeServer({1:{startLesson:5}})});await a.advance(1000);
  a.run("{const n=currentLesson.quiz.length;LessonState.submitQuiz(2,n,Object.fromEntries([...Array(n).keys()].map(i=>[i,0])));LessonState.complete(2,'test','natija');openLesson(2,'natija')}");await a.advance(1000);
  const qz=a.run('LessonState.get(2).qz');expect(a.run('nextAction().retake')).toBe(true);
  a.run('GO.resume()');await a.advance(1000);
  expect(a.window.location.hash).toBe('#lesson-2/natija');expect(a.run('LessonState.get(2)')).toMatchObject({qz,qs:1,step:'natija'});
  a.run("navigateTo('dashboard')");await a.advance(1000);a.run('GO.resume()');await a.advance(1000); // bosh sahifadan ham natijaga
  expect(a.window.location.hash).toBe('#lesson-2/natija');expect(a.run('LessonState.get(2)')).toMatchObject({qz,qs:1});expect(a.errors).toEqual([]);
});
