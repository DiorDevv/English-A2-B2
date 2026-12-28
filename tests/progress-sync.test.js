// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import { loadApp, fakeServer, saveProgress, session, closeAll, settle } from './helpers/load-app.js';
import { SAVED, ACCEPTED, REJECTED } from './helpers/progress-contract.js';

const SEC = 1000, MIN = 60 * SEC;
/* Yutuqlar oldindan olingan: sahifa ochilganda ularning XP'si hisobga aralashmaydi */
const ACHIEVEMENTS = ['first_lesson', 'perfect_quiz', 'first_speak'];
const isPost = c => c.path === '/progress' && c.method === 'POST';
const failPosts = status => c => isPost(c) && { status, body: { error: 'x' } };

afterEach(closeAll);

/* Aziza (id 1) kirib turgan sahifa; state = serverdagi progressi */
async function start(state = {}, storage = {}) {
  const server = fakeServer({ 1: { achievements: ACHIEVEMENTS, ...state } });
  const app = await loadApp({ server, storage: session(1, storage) });
  return { server, app, saved: server.state(1) };
}
const scores = app => app.getJson('eng_appStats').scores;

describe('soxta server backend kelishuviga mos', () => {
  it.each(ACCEPTED)('$name', ({ body, after }) => {
    const state = structuredClone(SAVED);
    expect(saveProgress(state, body)).toEqual({ status: 200, body: { saved: true } });
    expect(state).toEqual(after);
  });
  it.each(REJECTED)('%s = %j: 400', (field, value) => {
    const state = structuredClone(SAVED);
    expect(saveProgress(state, { xp: 999, [field]: value }).status).toBe(400);
    expect(state).toEqual(SAVED);
  });
});

describe('yuborish', () => {
  it('yangi yutuq olinganda so\'rovda progressning hamma maydoni bor', async () => {
    const { app } = await start({ achievements: [], progress: { stats: { scores: { 3: 90 } }, speakHistory: [{ id: '5' }] } });
    app.run('syncToServer()');
    await settle();
    const { body } = app.posts().at(-1);
    expect(Object.keys(body)).toEqual(expect.arrayContaining(['done', 'stats', 'speakHistory', 'xp', 'achievements']));
    expect(body.stats.scores).toEqual({ 3: 90 });
    expect(body.speakHistory.map(h => h.id)).toEqual(['5']);
  });

  it('o\'zgarishdan 30 s keyin bitta so\'rov ketadi', async () => {
    const { app, saved } = await start();
    app.run('recordScore(4,80)');
    await app.advance(30 * SEC - 1);
    expect(app.posts()).toHaveLength(0);
    await app.advance(1);
    expect(app.posts()).toHaveLength(1);
    expect(saved.progress.stats.scores).toEqual({ 4: 80 });
    await app.advance(10 * MIN);
    expect(app.posts()).toHaveLength(1);
  });

  it('faqat XP o\'zgarsa ham yuboriladi', async () => {
    const { app, saved } = await start({ xp: 10 });
    app.run('addXP(5)');
    await app.advance(30 * SEC);
    expect(saved.xp).toBe(15);
  });

  it('so\'rov ketayotganda qilingan o\'zgarish ham serverga yetadi', async () => {
    const { app, server, saved } = await start();
    let release;
    server.intercept = c => isPost(c) && new Promise(resolve => { release = resolve; });
    app.run('recordScore(3,60);syncImmediate()');
    await settle();
    app.run('recordScore(5,90)');
    server.intercept = null;
    release();
    await app.advance(30 * SEC);
    expect(saved.progress.stats.scores).toEqual({ 3: 60, 5: 90 });
  });

  it.each([['500', 500], ['429', 429], ['tarmoq xatosi', null]])('%s: bir marta urinadi, 60 s dan keyin qayta yuboradi', async (_, status) => {
    const { app, server, saved } = await start();
    server.intercept = status ? failPosts(status) : c => isPost(c) && 'network';
    app.run('recordScore(1,50);syncImmediate()');
    await app.advance(59 * SEC);
    expect(app.posts()).toHaveLength(1);
    server.intercept = null;
    await app.advance(1 * SEC);
    expect(app.posts()).toHaveLength(2);
    expect(saved.progress.stats.scores).toEqual({ 1: 50 });
  });

  it('400: o\'zi qayta urinmaydi, keyingi o\'zgarishda hammasi yuboriladi', async () => {
    const { app, server, saved } = await start();
    server.intercept = failPosts(400);
    app.run('recordScore(1,50);syncImmediate()');
    await app.advance(10 * MIN);
    expect(app.posts()).toHaveLength(1);
    server.intercept = null;
    app.run('recordScore(2,70)');
    await app.advance(30 * SEC);
    expect(saved.progress.stats.scores).toEqual({ 1: 50, 2: 70 });
  });

  it('tarmoqsiz qilingan o\'zgarish tarmoq qaytishi bilan yuboriladi', async () => {
    const { app, saved } = await start();
    await app.setOnline(false);
    app.run('recordScore(1,50)');
    await app.advance(31 * SEC);
    expect(app.posts()).toHaveLength(0);
    await app.setOnline(true);
    expect(saved.progress.stats.scores).toEqual({ 1: 50 });
  });

  it('localStorage to\'lgan bo\'lsa ham ball yoziladi va yuboriladi', async () => {
    const { app, saved } = await start();
    app.run(`{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
      if(k==='eng_syncDirty')throw new Error('QuotaExceededError');return set.call(this,k,v)}}`);
    app.run('recordScore(2,70)');
    await app.advance(30 * SEC);
    expect(saved.progress.stats.scores).toEqual({ 2: 70 });
  });
});

describe('sahifa yopilishi', () => {
  it('oxirgi o\'zgarish bitta keepalive so\'rov bilan token ostida saqlanadi', async () => {
    const { app, saved } = await start();
    app.run('recordScore(4,80)');
    await app.closeTab();
    expect(saved.progress?.stats.scores).toEqual({ 4: 80 });
    expect(app.posts()).toHaveLength(1);
    expect(app.posts()[0]).toMatchObject({ keepalive: true, auth: 'Bearer tok1' });
  });

  it('faqat pagehide kelsa ham (visibilitychange\'siz) saqlanadi', async () => {
    const { app, saved } = await start();
    app.run('recordScore(4,80)');
    app.window.dispatchEvent(new app.window.Event('pagehide'));
    await settle();
    expect(saved.progress?.stats.scores).toEqual({ 4: 80 });
  });

  it('tab yashirilganda ham saqlanadi, qaytib yopilganda takrorlanmaydi', async () => {
    const { app, saved } = await start();
    app.run('recordScore(4,80)');
    await app.hide();
    expect(saved.progress.stats.scores).toEqual({ 4: 80 });
    await app.closeTab();
    expect(app.posts()).toHaveLength(1);
  });

  it('o\'zgarish bo\'lmasa so\'rov ketmaydi', async () => {
    const { app } = await start({ xp: 10 });
    await app.closeTab();
    expect(app.posts()).toHaveLength(0);
  });

  it.each([['500', failPosts(500)], ['tarmoq xatosi', c => isPost(c) && 'network']])('%s: o\'zgarish keyingi ochilishda yuboriladi', async (_, failure) => {
    const { app, server, saved } = await start();
    server.intercept = failure;
    app.run('recordScore(4,80)');
    await app.closeTab();
    expect(saved.progress).toBeNull();
    server.intercept = null;
    const next = await app.reopen();
    await next.advance(3 * SEC);
    expect(saved.progress?.stats.scores).toEqual({ 4: 80 });
  });

  it.each([['lotin', 'x', 3000], ['kirill, belgisi 2 bayt', 'ў', 800]])('64 KB dan katta tarix (%s): ball darhol, tarix keyingi ochilishda yetadi', async (_, char, length) => {
    const { app, server, saved } = await start({ achievements: [...ACHIEVEMENTS, 'speak_10'] });
    const history = Array.from({ length: 50 }, (_, i) => ({ id: String(i + 1), transcript: char.repeat(length) }));
    await app.otherTabWrites({ eng_speakHistory: history });
    app.run('recordScore(4,80)');
    await app.closeTab();
    expect(saved.progress?.stats.scores).toEqual({ 4: 80 });
    expect(saved.progress.speakHistory).toBeUndefined();
    const next = await app.reopen({ server });
    await next.advance(3 * SEC);
    expect(saved.progress.speakHistory).toHaveLength(50);
  });

  it('server nusxasi hali olinmagan bo\'lsa yubormaydi: boshqa qurilmadagi natija bosilib ketmaydi', async () => {
    const server = fakeServer({ 1: { achievements: ACHIEVEMENTS, progress: { stats: { scores: { 1: 95 } } } } });
    const release = server.holdGets();
    const app = await loadApp({ server, storage: session(1) });
    app.run('recordScore(2,60)');
    await app.closeTab();
    expect(app.posts()).toHaveLength(0);
    await release();
    const next = await app.reopen();
    await next.advance(3 * SEC);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 95, 2: 60 });
  });
});

describe('server nusxasi va lokal natija', () => {
  it('testdan 100 ball olib dashboard\'ga qaytganda ball va XP kamaymaydi', async () => {
    const { app } = await start({ progress: { stats: { scores: { 1: 40 } }, speakHistory: [{ id: '9' }] }, xp: 10 });
    app.run('openLesson(1)');
    await app.advance(300);
    app.run("openLesson(1,'test')");
    await app.advance(20);
    app.run('currentLesson.quiz.forEach((q,i)=>selectQuiz(i,q.a));submitQuiz()');
    const xp = Number(app.get('eng_xp'));
    expect(xp).toBeGreaterThan(10);
    app.run('rD()');
    await settle();
    expect(scores(app)).toEqual({ 1: 100 });
    expect(Number(app.get('eng_xp'))).toBe(xp);
  });

  it('kechikib kelgan eski javob undan keyin saqlangan XP\'ni bosmaydi', async () => {
    const { app, server, saved } = await start({ xp: 10 });
    const release = server.holdGets();
    app.run('fetchProgress()');
    app.run('addXP(5);syncImmediate()');
    await settle();
    expect(saved.xp).toBe(15);
    await release();
    expect(app.get('eng_xp')).toBe('15');
  });

  it('javob kelguncha boshqa tab saqlagan holatni eski javob bosmaydi', async () => {
    const { app, server } = await start({ xp: 10, progress: { currentLesson: { id: 1, title: 'one' } } });
    const release = server.holdGets();
    app.run('fetchProgress()');
    await app.otherTabWrites({ eng_xp: '15', eng_cl: { id: 2, title: 'two' } });
    await release();
    expect(app.get('eng_xp')).toBe('15');
    expect(app.getJson('eng_cl').id).toBe(2);
  });

  it('lokal o\'zgarish bo\'lmasa serverdagi holat olinadi (XP pasaygan bo\'lsa ham)', async () => {
    const { app, saved } = await start({ xp: 300 });
    Object.assign(saved, { xp: 200, done: [1, 2], progress: { stats: { scores: { 2: 70 } }, currentLesson: { id: 3, title: 'three' } } });
    app.run('rD()');
    await settle();
    expect(app.get('eng_xp')).toBe('200');
    expect(app.getJson('eng_done')).toEqual([1, 2]);
    expect(scores(app)).toEqual({ 2: 70 });
    expect(app.getJson('eng_cl').id).toBe(3);
  });

  it('5 daqiqadan keyingi yuborish boshqa qurilma natijasini saqlab qoladi', async () => {
    const { app, saved } = await start({ progress: { stats: { scores: { 1: 40 } } }, xp: 10 });
    await app.advance(6 * MIN);
    Object.assign(saved, { xp: 60, progress: { stats: { scores: { 1: 40, 2: 85 } } } });
    app.run('recordScore(3,70)');
    await app.advance(30 * SEC);
    expect(saved.progress.stats.scores).toEqual({ 1: 40, 2: 85, 3: 70 });
    expect(saved.xp).toBe(60);
  });

  it('server nusxasini olib bo\'lmasa yozilmaydi, keyinroq birlashtirib yuboriladi', async () => {
    const server = fakeServer({ 1: { achievements: ACHIEVEMENTS, progress: { stats: { scores: { 1: 95 } } } } });
    server.intercept = c => c.path === '/progress' && c.method === 'GET' && { status: 500, body: { error: 'x' } };
    const app = await loadApp({ server, storage: session(1) });
    app.run('recordScore(2,60);syncImmediate()');
    await settle();
    expect(app.posts()).toHaveLength(0);
    server.intercept = null;
    await app.advance(60 * SEC);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 95, 2: 60 });
  });

  it('statistika birlashadi: ball va kunlik hisob kattasi, boshlangan sana ertasi', async () => {
    const { app } = await start({ progress: { stats: {
      scores: { 1: 60, 3: 70 }, startDate: '2026-01-01',
      activity: { '2026-01-10': { lessonsDone: 0, quizzesPassed: 2 }, '2026-01-11': { lessonsDone: 1 } },
    } } }, { eng_syncDirty: 'x', eng_appStats: {
      scores: { 1: 80, 2: 50 }, startDate: '2026-01-05', activity: { '2026-01-10': { lessonsDone: 1, quizzesPassed: 0 } },
    } });
    expect(app.getJson('eng_appStats')).toEqual({
      scores: { 1: 80, 2: 50, 3: 70 }, startDate: '2026-01-01',
      activity: { '2026-01-10': { lessonsDone: 1, quizzesPassed: 2 }, '2026-01-11': { lessonsDone: 1 } },
    });
  });

  it('speaking tarixi id bo\'yicha birlashadi: lokal ustun, serverdagi baho yo\'qolmaydi', async () => {
    const { app } = await start(
      { progress: { speakHistory: [{ id: '1', score: 5 }, { id: '2', score: 8, transcript: 'server' }] } },
      { eng_syncDirty: 'x', eng_speakHistory: [{ id: '2', score: null, transcript: 'lokal' }, { id: '3', score: 7 }] });
    expect(app.getJson('eng_speakHistory')).toEqual([
      { id: '1', score: 5 }, { id: '2', score: 8, transcript: 'lokal' }, { id: '3', score: 7 },
    ]);
  });

  it('speaking tarixida oxirgi 50 ta yozuv qoladi', async () => {
    const items = (from, n) => Array.from({ length: n }, (_, i) => ({ id: String(from + i) }));
    const { app } = await start({ progress: { speakHistory: items(1, 40) } }, { eng_syncDirty: 'x', eng_speakHistory: items(101, 40) });
    const ids = app.getJson('eng_speakHistory').map(h => h.id);
    expect(ids).toHaveLength(50);
    expect([ids[0], ids.at(-1)]).toEqual(['31', '140']);
  });

  it('serverdan buzuq qiymat kelsa lokal progress saqlanadi va yuborish ishlayveradi', async () => {
    const { app, server, saved } = await start({ xp: 12, progress: { stats: { scores: { 1: 50 } } } });
    server.intercept = c => c.path === '/progress' && c.method === 'GET' && { body: {
      progress: { done: 'x', stats: [1], speakHistory: { a: 1 }, currentLesson: 'bad' }, done: { no: 1 }, xp: 'many', achievements: 'none', startLesson: 'two',
    } };
    app.run('rD()');
    await settle();
    expect(app.get('eng_xp')).toBe('12');
    expect(scores(app)).toEqual({ 1: 50 });
    await app.advance(6 * MIN);
    app.run('recordScore(2,60)');
    await app.advance(30 * SEC);
    expect(saved.progress.stats.scores).toEqual({ 1: 50, 2: 60 });
  });
});

describe('uzoq ochiq turgan tab (server nusxasi eskirgan)', () => {
  const LAPTOP_SCORES = { 1: 40, 2: 85 };
  /* Telefon 60 daqiqa ochiq turdi, shu orada noutbuk 2-darsdan 85 ball va 50 XP yubordi */
  async function startStale() {
    const { app: phone, server, saved } = await start({ xp: 10, progress: { stats: { scores: { 1: 40 } } } });
    await phone.advance(60 * MIN);
    const laptop = await loadApp({ server, storage: session(1) });
    laptop.run('recordScore(2,85);addXP(50)');
    await laptop.advance(30 * SEC);
    laptop.close();
    expect(saved).toMatchObject({ xp: 60, progress: { stats: { scores: LAPTOP_SCORES } } });
    return { phone, server, saved };
  }

  it('o\'zgarishdan keyin darhol yashirilsa ikkala qurilma natijasi saqlanadi', async () => {
    const { phone, saved } = await startStale();
    phone.run('recordScore(3,70);addXP(5)');
    await phone.hide();
    expect(saved.progress.stats.scores).toEqual({ ...LAPTOP_SCORES, 3: 70 });
    expect(saved.xp).toBe(60);
  });

  it('server nusxasi kelmasdan yopilsa hech narsa yozilmaydi, keyingi ochilishda hammasi birlashadi', async () => {
    const { phone, server, saved } = await startStale();
    server.intercept = c => c.path === '/progress' && c.method === 'GET' && 'hang';
    phone.run('recordScore(3,70);addXP(5)');
    await phone.closeTab();
    expect(phone.posts()).toHaveLength(0);
    expect(phone.get('eng_syncDirty')).not.toBeNull();
    expect(saved.progress.stats.scores).toEqual(LAPTOP_SCORES);
    server.intercept = null;
    const next = await phone.reopen();
    await next.advance(3 * SEC);
    expect(saved.progress.stats.scores).toEqual({ ...LAPTOP_SCORES, 3: 70 });
    expect(saved.xp).toBe(60);
  });

  it('server nusxasini olish xato bersa yashirilganda yozilmaydi, 60 s dan keyin birlashib yetadi', async () => {
    const { phone, server, saved } = await startStale();
    server.intercept = c => c.path === '/progress' && c.method === 'GET' && { status: 500, body: { error: 'x' } };
    phone.run('recordScore(3,70);addXP(5)');
    await phone.hide();
    expect(phone.posts()).toHaveLength(0);
    server.intercept = null;
    await phone.advance(60 * SEC);
    expect(saved.progress.stats.scores).toEqual({ ...LAPTOP_SCORES, 3: 70 });
    expect(saved.xp).toBe(60);
  });

  it('20 daqiqa ochiq tab o\'zgarishdan 1 s keyin yopilsa bitta keepalive so\'rov bilan saqlanadi', async () => {
    const { app, saved } = await start();
    await app.advance(20 * MIN);
    app.run('recordScore(4,80)');
    await app.advance(1 * SEC);
    await app.closeTab();
    expect(app.posts()).toHaveLength(1);
    expect(app.posts()[0]).toMatchObject({ keepalive: true, auth: 'Bearer tok1' });
    expect(saved.progress.stats.scores).toEqual({ 4: 80 });
  });
});

describe('o\'chirilgan speaking yozuvi', () => {
  const history = { progress: { speakHistory: [{ id: '100', transcript: 'a' }, { id: '200', transcript: 'b' }] } };
  const ids = list => list.map(h => h.id);

  it.each([['yaqinda olingan', 0], ['6 daqiqa oldin olingan', 6 * MIN]])('server nusxasi %s: lokalda ham, serverda ham qaytmaydi', async (_, age) => {
    const { app, saved } = await start(history);
    await app.advance(age);
    app.run("deleteSpeakHistory('100')");
    await settle();
    expect(ids(saved.progress.speakHistory)).toEqual(['200']);
    app.run('rD()');
    await settle();
    expect(ids(app.getJson('eng_speakHistory'))).toEqual(['200']);
  });

  it('o\'chirish serverga yetmagan bo\'lsa ham dashboard uni qaytarmaydi, keyin serverdan ham o\'chadi', async () => {
    const { app, server, saved } = await start(history);
    server.intercept = failPosts(500);
    app.run("deleteSpeakHistory('100')");
    await settle();
    app.run('rD()');
    await settle();
    expect(ids(app.getJson('eng_speakHistory'))).toEqual(['200']);
    server.intercept = null;
    await app.advance(60 * SEC);
    expect(ids(saved.progress.speakHistory)).toEqual(['200']);
  });

  it('o\'chirilgan paytda yo\'lda bo\'lgan eski javob yozuvni qaytarmaydi', async () => {
    const { app, server, saved } = await start(history);
    const release = server.holdGets();
    app.run('rD()');
    app.run("deleteSpeakHistory('100')");
    await settle();
    expect(ids(saved.progress.speakHistory)).toEqual(['200']);
    await release();
    expect(ids(app.getJson('eng_speakHistory'))).toEqual(['200']);
  });

  it('boshqa tabda o\'chirilgan yozuvni bu tabga kechikib kelgan eski javob qaytarmaydi', async () => {
    const { app, server, saved } = await start(history);
    const other = await loadApp({ server, storage: { ...app.window.localStorage } });
    const release = server.holdGets();
    app.run('rD()');
    await settle();
    other.run("deleteSpeakHistory('100')");
    await settle();
    expect(ids(saved.progress.speakHistory)).toEqual(['200']);
    expect(other.get('eng_syncDirty')).toBeNull();
    await app.otherTabWrites({ ...other.window.localStorage }); // localStorage ikkala tabda umumiy
    await release();
    expect(ids(app.getJson('eng_speakHistory'))).toEqual(['200']);
  });
});

describe('boshlanish darsi', () => {
  it('dars tugatilgan paytda yo\'lda bo\'lgan eski javob ochilgan darsni va XP\'ni qaytarib olmaydi', async () => {
    const { app, server } = await start({ startLesson: 2, done: [1], progress: { done: [1] }, xp: 30 });
    app.run('openLesson(2)');
    await app.advance(300);
    const release = server.holdGets();
    app.run('fetchProgress()');
    app.run('toggleDone()');
    await settle();
    const xp = app.get('eng_xp');
    expect(Number(xp)).toBeGreaterThan(30);
    await release();
    expect(app.get('eng_startLesson')).toBe('3');
    expect(app.get('eng_xp')).toBe(xp);
  });

  it('admin pasaytirsa boshlanish darsi va XP serverdan olinadi, qayta ochilgan darslar mukofoti tozalanadi', async () => {
    const { app, saved } = await start({ startLesson: 3, xp: 30 }, { eng_startLesson: '3', eng_xpClaims: { '1_quiz': 1, '2_quiz': 1 } });
    Object.assign(saved, { startLesson: 2, xp: 5 });
    app.run('rD()');
    await settle();
    expect(app.get('eng_startLesson')).toBe('2');
    expect(app.get('eng_xp')).toBe('5');
    expect(app.getJson('eng_xpClaims')).toEqual({ '1_quiz': 1 });
  });
});
