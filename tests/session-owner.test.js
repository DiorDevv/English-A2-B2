// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import { loadApp, fakeServer, session, user, closeAll, settle, START_TIME } from './helpers/load-app.js';

const SEC = 1000;
const isPost = c => c.path === '/progress' && c.method === 'POST';
const DEVICE_KEYS = ['eng_mode', 'eng_owner', 'eng_theme', 'eng_token', 'eng_user'];
/* Azizaning (id 1) shu brauzerda to'planishi mumkin bo'lgan ma'lumoti: yangi, prefiksli va eski kalitlar */
const LOCAL_DATA = {
  eng_done: [1, 2], eng_xp: '33', eng_appStats: { scores: { 1: 77 } }, eng_speakHistory: [{ id: '5' }], eng_cl: { id: 2, title: 'x' },
  eng_achievements: ['first_lesson', 'first_speak'], eng_eng_srs_data: { a: 1 }, srs_data: { a: 1 }, writingJournal: [{ text: 'maxfiy' }],
  dailyGoals: { x: 1 }, vocab_3: { x: 1 }, eng_xpClaims: { '1_quiz': 1 }, eng_settings: { name: 'Aziza' }, eng_startLesson: '3',
};
const DEVICE = { eng_theme: 'ruby', eng_mode: 'light' };
const AZIZA = { progress: { stats: { scores: { 1: 77 } }, speakHistory: [{ id: '5' }] }, done: [1, 2], xp: 33, achievements: ['first_lesson', 'first_speak'], startLesson: 3 };

afterEach(closeAll);

const open = (server, storage) => loadApp({ server, storage });
async function logout(app) {
  await app.click([...app.document.querySelectorAll('button')].find(b => b.textContent.includes('Chiqish')));
  return app.reopen({ page: 'login.html', hash: '' });
}
async function login(page, email) {
  page.document.getElementById('email').value = email;
  page.document.getElementById('password').value = 'secret';
  page.run('handleLogin({preventDefault(){}})');
  await settle();
}
const LOGINS = [
  ['parol', 'login.html', page => login(page, 'b@test.uz')],
  ['ro\'yxatdan o\'tish', 'register.html', async page => {
    page.document.getElementById('email').value = 'b@test.uz';
    page.run('handleRegister({preventDefault(){}})');
    await settle();
  }],
  ['Telegram', 'login.html', async page => { page.run("handleTelegramLogin({email:'b@test.uz'})"); await settle(); }],
];

describe('bitta brauzerda boshqa user kirsa', () => {
  it.each(LOGINS)('%s: oldingi user\'ning birorta kaliti qolmaydi, mavzu saqlanadi', async (_, page, signIn) => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, session(1, { ...LOCAL_DATA, ...DEVICE }));
    const loginPage = await (await logout(app)).reopen({ page });
    await signIn(loginPage);
    expect(loginPage.getJson('eng_user').id).toBe(2);
    expect(loginPage.keys()).toEqual(DEVICE_KEYS);
    expect([loginPage.get('eng_theme'), loginPage.get('eng_mode')]).toEqual(['ruby', 'light']);
  });

  it('yangi user noldan boshlaydi va oldingisining natijasi uning hisobiga yozilmaydi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const loginPage = await logout(await open(server, session(1, LOCAL_DATA)));
    await login(loginPage, 'b@test.uz');
    const app = await loginPage.reopen({ page: 'index.html' });
    app.run('recordScore(4,50)');
    await app.advance(30 * SEC);
    expect(app.getJson('eng_done')).toEqual([]);
    expect(server.state(2)).toMatchObject({ done: [], xp: 0, progress: { stats: { scores: { 4: 50 } }, speakHistory: [] } });
  });

  it('oldingi user qaytsa serverdagi progressi tiklanadi', async () => {
    const server = fakeServer({ 1: AZIZA });
    let page = await logout(await open(server, session(1, LOCAL_DATA)));
    await login(page, 'b@test.uz');
    page = await logout(await page.reopen({ page: 'index.html' }));
    await login(page, 'a@test.uz');
    const app = await page.reopen({ page: 'index.html' });
    expect(app.getJson('eng_done')).toEqual([1, 2]);
    expect(app.get('eng_xp')).toBe('33');
    expect(app.getJson('eng_appStats').scores).toEqual({ 1: 77 });
  });

  it('egasi noma\'lum qoldiq ma\'lumot yangi kirgan user\'ga o\'tmaydi', async () => {
    const page = await loadApp({ page: 'login.html', server: fakeServer(), storage: { ...LOCAL_DATA, ...DEVICE } });
    await login(page, 'b@test.uz');
    expect(page.keys()).toEqual(DEVICE_KEYS);
  });

  it('token va user almashgan, egasi eski bo\'lib qolgan bo\'lsa, sahifa ochilishida ma\'lumot o\'chadi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, { ...session(2), ...LOCAL_DATA, eng_owner: '1', eng_syncDirty: 'x' });
    await app.advance(60 * SEC);
    expect(app.getJson('eng_done')).toEqual([]);
    expect(app.get('eng_eng_srs_data')).toBeNull();
    expect(server.state(2)).toMatchObject({ done: [], xp: 0 });
  });

  it('noto\'g\'ri parol oldingi user\'ning ma\'lumotini o\'chirmaydi', async () => {
    const page = await logout(await open(fakeServer({ 1: AZIZA }), session(1, LOCAL_DATA)));
    await login(page, 'yoq@test.uz');
    expect(page.get('eng_token')).toBeNull();
    expect(page.getJson('eng_srs_data')).toEqual({ a: 1 });
  });

  it('server user id\'siz javob bersa sessiya ochilmaydi va lokal ma\'lumot o\'chmaydi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const page = await logout(await open(server, session(1, LOCAL_DATA)));
    server.intercept = c => c.path === '/auth/login' && { body: { token: 't', user: { name: 'X' } } };
    await login(page, 'a@test.uz');
    expect(page.get('eng_token')).toBeNull();
    expect(page.getJson('eng_srs_data')).toEqual({ a: 1 });
    expect(page.document.getElementById('authMsg').textContent).toBe('Server xatoligi');
  });
});

describe('o\'sha user qayta kirsa', () => {
  it('faqat qurilmada turadigan ma\'lumot joyida qoladi', async () => {
    const page = await logout(await open(fakeServer({ 1: AZIZA }), session(1, LOCAL_DATA)));
    await login(page, 'a@test.uz');
    expect(page.getJson('eng_srs_data')).toEqual({ a: 1 });
    expect(page.getJson('eng_xpClaims')).toEqual({ '1_quiz': 1 });
    expect(page.getJson('eng_settings').name).toBe('Aziza');
    expect(page.getJson('eng_writingJournal')).toEqual([{ text: 'maxfiy' }]);
  });

  it('token muddati tugab yuborilmagan natija qayta kirgandan keyin yuboriladi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, session(1, LOCAL_DATA));
    server.expire('tok1');
    app.run('recordScore(2,88);syncImmediate()');
    await settle();
    expect(app.get('eng_token')).toBeNull();
    expect(app.navigations).toBe(1);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 77 });
    const page = await app.reopen({ page: 'login.html' });
    await login(page, 'a@test.uz');
    const back = await page.reopen({ page: 'index.html' });
    await back.advance(3 * SEC);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 77, 2: 88 });
  });

  it('v30 dan yangilanganda kirib turgan user\'ning ma\'lumoti saqlanadi va serverga yetadi', async () => {
    const server = fakeServer({ 1: { xp: 5, achievements: ['first_lesson', 'first_speak'] } });
    const { eng_owner, ...v30 } = session(1, LOCAL_DATA);
    const app = await open(server, v30);
    await app.advance(3 * SEC);
    expect(app.getJson('eng_srs_data')).toEqual({ a: 1 });
    expect(server.state(1)).toMatchObject({ xp: 33, done: [1, 2], progress: { stats: { scores: { 1: 77 } } } });
  });
});

describe('chiqish', () => {
  it('yuborilmagan natija avval saqlanadi, keyin token o\'chadi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, session(1, LOCAL_DATA));
    app.run('recordScore(7,95)');
    const page = await logout(app);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 77, 7: 95 });
    expect([page.get('eng_token'), page.get('eng_user')]).toEqual([null, null]);
  });

  it('server javob bermasa 3 s dan keyin baribir chiqadi, natija qayta kirganda yuboriladi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, session(1, LOCAL_DATA));
    server.intercept = c => isPost(c) && 'hang';
    app.run('recordScore(7,95);handleLogout()');
    await app.advance(3 * SEC - 1);
    expect(app.get('eng_token')).toBe('tok1');
    await app.advance(1);
    expect(app.get('eng_token')).toBeNull();
    server.intercept = null;
    const page = await app.reopen({ page: 'login.html' });
    await login(page, 'a@test.uz');
    await (await page.reopen({ page: 'index.html' })).advance(3 * SEC);
    expect(server.state(1).progress.stats.scores).toEqual({ 1: 77, 7: 95 });
  });
});

describe('boshqa tabda user almashsa', () => {
  /* Boshqa tabda Bobur kirdi: umumiy localStorage uniki bo'ldi, bu tab esa hali Azizaniki */
  const switchToBobur = app => app.otherTabWrites({ eng_token: 'tok2', eng_user: user(2), eng_xp: '5', eng_syncDirty: 'bobur', eng_owner: '2' });

  it('eski tab yopilganda ham, taymeri ishlaganda ham server bilan gaplashmaydi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, session(1, LOCAL_DATA));
    app.run('recordScore(1,99)');
    await switchToBobur(app);
    const before = app.gets().length;
    await app.advance(2 * 60 * SEC);
    await app.closeTab();
    expect(app.posts()).toHaveLength(0);
    expect(app.gets()).toHaveLength(before);
    expect(server.state(2)).toMatchObject({ progress: null, done: [], xp: 0 });
    expect(app.get('eng_syncDirty')).toBe('bobur');
  });

  it('eski tab qayta yuklanadi; o\'sha user qayta kirsa yuklanmaydi', async () => {
    const app = await open(fakeServer({ 1: AZIZA }), session(1));
    await app.otherTabWrites({ eng_owner: '1' });
    expect(app.navigations).toBe(0);
    await app.otherTabWrites({ eng_owner: '2' });
    expect(app.navigations).toBe(1);
  });
});

describe('javob kutilayotganda boshqa tabda user almashsa', () => {
  const AI_REPLY = { body: { content: [{ text: 'Hello!' }] } };
  /* Berilgan so'rovga javobni ushlab turadi va uni yuboradigan funksiyani qaytaradi */
  function holdReply(server, path) {
    let reply;
    server.intercept = c => c.path === path && new Promise(resolve => { reply = resolve; });
    return async response => { reply(response); await settle(); };
  }
  async function askTutor(app, text) {
    app.run('openTutor()');
    app.document.getElementById('tutorInput').value = text;
    app.run('sendTutorMessage()');
    await settle();
  }
  /* Bobur kirdi: Azizaning kalitlari o'chdi, localStorage'da faqat uning sessiyasi bor */
  async function replaceWithBobur(app) {
    app.window.localStorage.clear();
    await app.otherTabWrites(session(2));
    return { ...app.window.localStorage };
  }

  it.each([['tarmoq xatosi', 'network'], ['muvaffaqiyatli javob', AI_REPLY]])('AI chat, %s: suhbat va XP yangi user\'ga yozilmaydi', async (_, response) => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, session(1));
    const reply = holdReply(server, '/ai/chat');
    await askTutor(app, 'maxfiy savol');
    expect(JSON.stringify({ ...app.window.localStorage })).toContain('maxfiy savol');
    const bobur = await replaceWithBobur(app);
    await reply(response);
    expect({ ...app.window.localStorage }).toEqual(bobur);
  });

  it('user almashmasa AI chat tarixi va XP saqlanadi', async () => {
    const server = fakeServer({ 1: AZIZA });
    const app = await open(server, session(1));
    server.intercept = c => c.path === '/ai/chat' && AI_REPLY;
    await askTutor(app, 'savol');
    expect(app.get('eng_xp')).toBe('34');
    const page = await app.reopen();
    page.run('openTutor()');
    expect(page.document.body.textContent).toContain('savol');
    expect(page.document.body.textContent).toContain('Hello!');
  });

  it('ochilgan dars tasdig\'i yangi user\'ga yozilmaydi', async () => {
    const server = fakeServer({ 1: { ...AZIZA, done: [1], progress: { done: [1] }, startLesson: 2 } });
    const app = await open(server, session(1));
    app.run('openLesson(2)');
    await app.advance(300);
    const reply = holdReply(server, '/progress/update-start-lesson');
    app.run('toggleDone()');
    await settle();
    const bobur = await replaceWithBobur(app);
    await reply({ body: { saved: true, startLesson: 3 } });
    expect(app.get('eng_startAck')).toBeNull();
    expect({ ...app.window.localStorage }).toEqual(bobur);
  });
});

it.each(['index.html', 'login.html', 'register.html'])('%s skript xatosisiz ochiladi', async page => {
  const app = await loadApp({ page, server: fakeServer(), storage: page === 'index.html' ? session(1) : {} });
  await app.advance(20 * SEC);
  expect(app.errors).toEqual([]);
  expect(app.navigations).toBe(0);
});

/* Ketma-ket kunlar bonusi (xp-system.js) faqat ilovada: kirish sahifalarida streakOf (storage-migrate.js) yo'q */
describe('ketma-ket kunlar bonusi', () => {
  const load = page => {
    const activity = {};
    for (let d = new Date(START_TIME), i = 0; i < 5; i++, d.setDate(d.getDate() - 1)) activity[dayKey(d)] = 1;
    return loadApp({ page, server: fakeServer(), storage: { ...(page === 'index.html' ? session(1) : {}), eng_appStats: { activity } } });
  };
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const bonus = app => [JSON.parse(app.window.localStorage.getItem('eng_xpLog') || '[]').filter(e => e.source === 'streak').map(e => e.amount), Object.keys(app.window.localStorage).filter(k => k.startsWith('eng_streakBonus_')).length];

  it.each(['login.html', 'register.html'])('%s: hisoblanmaydi, konsol toza', async page => {
    const app = await load(page);
    expect([app.warnings, bonus(app)]).toEqual([[], [[], 0]]);
  });
  it('index.html: 5 kunga 10 XP, bir marta', async () => {
    const app = await load('index.html');
    expect([app.warnings, bonus(app)]).toEqual([[], [[10], 1]]);
  });
});
