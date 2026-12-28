// @vitest-environment node
/* Admin natijani tozalagandan keyin eski lokal natija serverga qaytmaydi, keyingi harakat yo'qolmaydi.
   Server qoidasi (409, belgini saqlash) backend/tests/progress.test.js da haqiqiy router'da sinaladi. */
import { describe, it, expect, afterEach } from 'vitest';
import { loadApp, fakeServer, saveProgress, session, closeAll, settle } from './helpers/load-app.js';

const SEC = 1000, MIN = 60 * SEC, DAY = '2026-01-15';
const T0 = Date.parse(DAY + 'T09:00:00Z');
const ACH = ['first_lesson', 'perfect_quiz', 'first_speak', 'streak_3'];
const isPost = c => c.path === '/progress' && c.method === 'POST';
const isStart = c => c.path === '/progress/update-start-lesson';
const pos = (t, step = 'sozlar') => ({ r: 1, t, step, at: {}, seen: ['qoida'], qs: 0 });
afterEach(closeAll);

const OLD = () => ({
  eng_done: [1, 2, 3], eng_speakDone: [1, 2, 3], eng_startLesson: '4', eng_startAck: '4', eng_xp: '40',
  eng_appStats: { scores: { 1: 90, 2: 80, 3: 70 }, activity: { '2026-01-14': { lessonsDone: 3 }, [DAY]: { lessonsDone: 1, quizzesPassed: 2, quizAttempts: 0, speakingCount: 0 } }, startDate: '2026-01-14', lessons: { 1: pos(T0 - 5000), 3: pos(T0 - 4000) } },
  eng_speakHistory: [{ id: String(T0 - 9000), transcript: 'eski' }], eng_cl: { id: 3, title: 'x' },
  eng_lessonDraft_1: { r: 1, ans: { 0: 'a' }, left: null }, eng_lessonDraft_3: { r: 1, ans: { 0: 'b' }, left: null },
  eng_xpClaims: { '1_quiz': 1, '3_quiz': 1 }, eng_srs_data: { a: 1 }, eng_quizSRS: { b: 1 },
});
function resetServer(state = {}) {
  const server = fakeServer({ 1: { startLesson: 4, xp: 40, achievements: ACH, ...state } });
  const s = server.state(1);
  server.intercept = c => {
    if (!isPost(c) && !isStart(c)) return;
    const at = s.progress?.stats?.resetAt, map = s.progress?.stats?.resetMap;
    if (at && !(c.body.resetAt >= at)) return { status: 409, body: { error: 'x', stale: true, resetAt: at } };
    if (isStart(c)) return;
    const res = saveProgress(s, c.body);
    if (at && s.progress.stats) Object.assign(s.progress.stats, { resetAt: at }, map && { resetMap: map });
    return res;
  };
  return Object.assign(server, { reset(at) { s.done = []; s.progress = { stats: { resetAt: at } }; } });
}
const open = (server, storage = OLD(), opts = {}) => loadApp({ server, storage: session(1, storage), ...opts });
const local = app => ({ done: app.getJson('eng_done'), stats: app.getJson('eng_appStats'), hist: app.getJson('eng_speakHistory') });

describe('to\'liq tozalash', () => {
  it('sayt ochilganda lokal natija tozalanadi va serverga qaytmaydi', async () => {
    const server = resetServer();
    server.reset(T0 - 1000);
    const app = await open(server);
    await app.advance(5 * MIN);
    expect(local(app)).toEqual({ done: [], stats: { resetAt: T0 - 1000 }, hist: [] });
    expect(server.state(1)).toMatchObject({ done: [], xp: 40, progress: { stats: { resetAt: T0 - 1000 } } });
    expect(app.posts()).toHaveLength(0);
    for (const k of ['eng_lessonDraft_1', 'eng_lessonDraft_3', 'eng_cl']) expect(app.get(k)).toBeNull();
    expect(app.getJson('eng_xpClaims')).toEqual({});
    expect([app.get('eng_xp'), app.get('eng_startLesson')]).toEqual(['40', '4']);
    // Server bularni saqlamaydi, admin ham o'chirmaydi
    expect([app.getJson('eng_srs_data'), app.getJson('eng_quizSRS'), app.getJson('eng_achievements')]).toEqual([{ a: 1 }, { b: 1 }, ACH]);
    expect(app.errors).toEqual([]);
  });

  it('yuborilmagan eski o\'zgarishi bor oflayn qurilma ulansa ham serverni orqaga surmaydi', async () => {
    const server = resetServer();
    const app = await open(server, { ...OLD(), eng_syncDirty: 'eski' });
    await app.setOnline(false);
    server.reset(T0 + 1000);
    await app.advance(10 * MIN);
    await app.setOnline(true);
    await app.advance(10 * MIN);
    expect(server.state(1).done).toEqual([]);
    expect(server.state(1).progress.stats.scores).toBeUndefined();
    expect(local(app).done).toEqual([]);
  });

  it('sahifa ochiq turganda tozalansa: tozalashdan keyingi dars, ball, gapirish va XP saqlanadi, eskisi ketadi', async () => {
    const server = resetServer({ done: [1, 2, 3], progress: { done: [1, 2, 3], stats: OLD().eng_appStats } });
    const app = await open(server);
    await app.advance(MIN);
    server.reset(T0 + MIN);
    await app.advance(SEC);
    app.run("setDone(4);recordScore(4,75);recordScore(1,60);recordActivity('quiz');saveSpeakHistory('yangi',5,3);LessonState.setStep(4,'mashq')");
    await app.advance(2 * MIN);
    const s = server.state(1), l = local(app);
    expect(s.done).toEqual([4]);
    expect(l.done).toEqual([4]);
    expect(s.progress.stats.scores).toEqual({ 1: 60, 4: 75 }); // 1-darsning eski 90 balli emas
    expect(s.progress.stats.activity).toEqual({ [DAY]: { lessonsDone: 1, quizzesPassed: 1, quizAttempts: 0, speakingCount: 1 } });
    expect(Object.keys(s.progress.stats.lessons)).toEqual(['4']);
    expect(s.progress.speakHistory.map(h => h.transcript)).toEqual(['yangi']);
    expect(s.xp).toBeGreaterThan(40);
    expect(app.get('eng_xp')).toBe(String(s.xp));
    expect(app.get('eng_startLesson')).toBe('5');
    expect(app.get('eng_syncDirty')).toBeNull();
  });

  it('ikki qurilma: A tozalashdan keyin o\'qiydi, B eski natija bilan keyin ulanadi', async () => {
    const server = resetServer();
    server.reset(T0 - 1000);
    const a = await open(server);
    a.run('setDone(1);recordScore(1,55)');
    await a.advance(MIN);
    const b = await open(server, { ...OLD(), eng_syncDirty: 'eski' });
    await b.advance(5 * MIN);
    expect(server.state(1).done).toEqual([1]);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 55 });
    expect(local(b).done).toEqual([1]);
    expect(local(b).stats.scores).toEqual({ 1: 55 });
  });

  it('v31 stats.resetAt ni tozalamasdan ko\'chirib olgan bo\'lsa ham yangi versiya tozalaydi', async () => {
    const server = resetServer();
    server.reset(T0 - 1000);
    const o = OLD(); o.eng_appStats.resetAt = T0 - 1000;
    const app = await open(server, o);
    await app.advance(MIN);
    expect(local(app).done).toEqual([]);
    expect(server.state(1).done).toEqual([]);
  });

  it('bir tozalash bir marta bajariladi, ikkinchisi yana ishlaydi', async () => {
    const server = resetServer();
    server.reset(T0 - 1000);
    let app = await open(server);
    app.run('setDone(1)');
    await app.advance(MIN);
    app = await app.reopen();
    await app.advance(MIN);
    expect(local(app).done).toEqual([1]);
    server.reset(T0 + 10 * MIN);
    app = await app.reopen();
    await app.advance(MIN);
    expect(local(app).done).toEqual([]);
    expect(server.state(1).done).toEqual([]);
  });

  it('boshqa tab tozalashni bajargan bo\'lsa, undan oldingi kechikkan javob natijani qaytarmaydi', async () => {
    const server = resetServer({ done: [1, 2, 3], progress: { done: [1, 2, 3] } });
    const app = await open(server);
    const release = server.holdGets();
    app.run('fetchProgress()');
    await settle();
    server.reset(T0 + 1000);
    await app.otherTabWrites({ eng_resetAck: String(T0 + 1000), eng_done: [], eng_appStats: {} });
    await release();
    expect(local(app).done).toEqual([]);
  });

  it('qurilma soati bir soat orqada bo\'lsa ham tozalashdan keyingi dars qoladi', async () => {
    const server = resetServer(), HOUR = 60 * MIN;
    const inner = server.intercept;
    server.intercept = c => c.path === '/progress' && c.method === 'GET' && server.state(1).progress
      ? { status: 200, body: { ...structuredClone(server.state(1)), now: T0 + HOUR + 2 * MIN } } : inner(c);
    const app = await open(server);
    await app.advance(MIN);
    server.reset(T0 + HOUR + MIN); // qurilma soatida T0+1 daqiqa
    await app.advance(MIN);
    app.run('setDone(4);syncImmediate()');
    await app.advance(SEC);
    expect(server.state(1).done).toEqual([4]);
  });
});

describe('boshlash darsi o\'zgarganda', () => {
  it('faqat shu darsdan keyingi natija o\'chadi', async () => {
    const map = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [i + 2, T0 - 1000]));
    const server = resetServer({ startLesson: 2, xp: 5, done: [1], progress: { done: [1], stats: { scores: { 1: 90 }, resetAt: T0 - 1000, resetMap: { all: 0, ...map } } } });
    const app = await open(server);
    await app.advance(5 * MIN);
    const l = local(app);
    expect(l.done).toEqual([1]);
    expect(l.stats.scores).toEqual({ 1: 90 });
    expect(Object.keys(l.stats.lessons)).toEqual(['1']);
    expect(l.stats.activity['2026-01-14']).toEqual({ lessonsDone: 3 });
    expect(l.hist).toHaveLength(1);
    expect(app.get('eng_lessonDraft_1')).not.toBeNull();
    expect(app.get('eng_lessonDraft_3')).toBeNull();
    expect(app.getJson('eng_xpClaims')).toEqual({ '1_quiz': 1 });
    expect([app.get('eng_xp'), app.get('eng_startLesson')]).toEqual(['5', '2']);
    expect(server.state(1).done).toEqual([1]);
  });
});

describe('tozalashdan bexabar ochiq sahifa', () => {
  const partial = (from, at) => ({ resetAt: at, resetMap: { all: 0, ...Object.fromEntries(Array.from({ length: 23 - from }, (_, i) => [from + i, at])) } });
  const online = () => resetServer({ done: [1, 2, 3], progress: { done: [1, 2, 3], stats: OLD().eng_appStats } });

  it('avval tugagan dars testi qayta topshirilsa: ball ham, done ham qoladi, XP takrorlanmaydi', async () => {
    const server = online();
    const app = await open(server, { ...OLD(), eng_xpClaims: { '1_quiz': 1, '1_quizPerfect': 1, '1_lessonDone': 1 } }, { hash: '#lesson-1/test' });
    await app.advance(MIN);
    server.reset(T0 + MIN);
    await app.advance(SEC);
    const xp = app.get('eng_xp');
    app.run('currentLesson.quiz.forEach((q,i)=>selectQuiz(i,q.a));submitQuiz()');
    expect(app.get('eng_xp')).toBe(xp);
    await app.advance(2 * MIN);
    expect(server.state(1).done).toEqual([1]);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 100 });
    expect(local(app).done).toEqual([1]);
    expect(server.state(1).xp).toBe(40);
  });

  it('admin tushirgan boshlash darsini qayta ko\'tarmaydi va so\'rov aylanib qolmaydi', async () => {
    const server = online(), s = server.state(1);
    const app = await open(server);
    await app.advance(MIN);
    Object.assign(s, { done: [1], startLesson: 2, xp: 5, progress: { done: [1], stats: { scores: { 1: 90 }, ...partial(2, T0 + MIN) } } });
    await app.advance(SEC);
    app.run('setDone(4)');
    await app.advance(10 * MIN);
    expect(s.startLesson).toBe(2);
    expect(app.get('eng_startLesson')).toBe('2');
    expect(s.done.sort()).toEqual([1, 4]); // yangi harakat yo'qolmaydi
    expect(app.calls.filter(isStart)).toHaveLength(1);
  });

  it('tozalashdan keyin boshlash darsining o\'zi tugatilsa, keyingisi serverda ham ochiladi', async () => {
    const server = online();
    const app = await open(server);
    await app.advance(MIN);
    server.reset(T0 + MIN);
    await app.advance(SEC);
    app.run('setDone(4)');
    await app.advance(MIN);
    expect(app.calls.filter(isStart).map(c => c.body)).toEqual([{ startLesson: 5 }, { startLesson: 5, resetAt: T0 + MIN }]);
    expect(server.state(1).startLesson).toBe(5);
  });

  it('server doim 409 qaytarsa ham bir marta qayta uriniladi', async () => {
    const server = online(), inner = server.intercept;
    const app = await open(server);
    await app.advance(MIN);
    server.reset(T0 + MIN);
    server.intercept = c => (isStart(c) ? { status: 409, body: { error: 'x', stale: true } } : inner(c));
    await app.advance(SEC);
    app.run('setDone(4)');
    await app.advance(10 * MIN);
    expect(app.calls.filter(isStart)).toHaveLength(2);
    expect(server.state(1).done).toEqual([4]);
  });
});

describe('tozalash bo\'lmaganda', () => {
  it('tugatilgan dars boshlash darsidan keyin bo\'lsa ham ochiq qoladi', async () => {
    const server = resetServer({ startLesson: 1, done: [1, 2, 4], progress: { done: [1, 2, 4] } });
    const app = await open(server, { eng_done: [1, 2, 4] });
    await app.advance(MIN);
    expect(app.get('eng_startLesson')).toBe('1');
    expect([3, 4, 5, 6].map(id => app.run(`isLessonLocked(${id})`))).toEqual([false, false, false, true]);
  });

  it('so\'rovda resetAt yo\'q va lokal natija avvalgidek birlashadi', async () => {
    const server = resetServer({ done: [5], progress: { done: [5], stats: { scores: { 5: 50 } } } });
    const app = await open(server);
    app.run('recordScore(3,99)');
    await app.advance(MIN);
    expect(app.posts().at(-1).body).not.toHaveProperty('resetAt');
    expect(server.state(1).done.sort()).toEqual([1, 2, 3, 5]);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 90, 2: 80, 3: 99, 5: 50 });
    expect(app.get('eng_resetAck')).toBeNull();
  });
});
