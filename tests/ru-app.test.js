// @vitest-environment node
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';

/* Kurs tanlash (js/course.js), rus kursi manzillari, bosh sahifa va takrorlash (ru-app.js, ru-home.js).
   Dars ekranining o'zi bu yerda soxta: faqat mount/unmount chaqiruvlari yoziladi. */
const lesson6 = JSON.parse(fs.readFileSync(new URL('../data/ru/lesson-6.json', import.meta.url)));
/* Test kursi: tuzilishi haqiqiy course.json niki, tayyor darslarni test o'zi belgilaydi (odatda faqat 6). Shunda
   saytda yangi dars ochilsa bu testlar o'zgarmaydi. ready=null: haqiqiy fayl o'z holicha */
let ready;
const readFile = fs.readFileSync.bind(fs);
const realCourse = () => JSON.parse(readFile(new URL('../data/ru/course.json', import.meta.url), 'utf8'));
beforeEach(() => {
  ready = ['6'];
  vi.spyOn(fs, 'readFileSync').mockImplementation((file, ...rest) => {
    if (!ready || !String(file).endsWith('data/ru/course.json')) return readFile(file, ...rest);
    const course = realCourse();
    course.stages.flatMap(x => x.lessons).forEach(l => { l.ready = ready.includes(String(l.id)); });
    return JSON.stringify(course);
  });
});
const ruServer = accounts => {
  const s = fakeServer(accounts);
  s.ru = { data: {}, rev: 0 };
  s.intercept = call => (call.path === '/ru/progress' ? { body: call.method === 'GET' ? s.ru : { rev: 1 } } : null);
  return s;
};
const openEn = async ({ hash = '', storage = session(1), server = ruServer() } = {}) => {
  const app = await loadApp({ server, hash, storage });
  await app.advance(800);
  return app;
};
async function openRu({ hash = '', storage = session(1), server = ruServer(), before = '' } = {}) {
  const app = await loadApp({ page: 'ru.html', server, hash, storage });
  app.run(`var mounts=[],unmounts=0;RuLesson.mount=(el,l,o)=>{mounts.push({id:l.id,step:o.step});window.__o=o;el.innerHTML='<h1>dars</h1>'};RuLesson.unmount=()=>{unmounts++};${before}`);
  await app.advance(3000);
  return app;
}
const $ = (app, sel) => app.document.querySelector(sel);
const text = (app, sel) => $(app, sel)?.textContent.replace(/\u0301/g, '').replace(/\s+/g, ' ').trim();
const click = async (app, el) => { (typeof el === 'string' ? $(app, el) : el).click(); await app.advance(300); };
const go = async (app, hash) => { app.run(`location.hash=${JSON.stringify(hash)}`); await app.advance(300); };
const back = async app => { app.run('history.back()'); await app.advance(300); };
const hash = app => app.window.location.hash;
const mounts = app => JSON.parse(app.run('JSON.stringify(mounts)'));
const asked = app => !!$(app, '#courseModal');

afterEach(() => { closeAll(); vi.restoreAllMocks(); });

describe('kurs tanlash: ingliz sahifasi', () => {
  it('yangi o\'quvchidan bir marta so\'raladi, ingliz tanlansa oyna yopiladi va qayta chiqmaydi', async () => {
    let app = await openEn();
    expect(asked(app)).toBe(true);
    expect(app.document.querySelectorAll('#courseModal .cp-card')).toHaveLength(2);
    await click(app, '#courseModal [data-course=en]');
    expect(asked(app)).toBe(false);
    expect(app.get('eng_course')).toBe('en');
    app = await app.reopen(); await app.advance(800);
    expect(asked(app)).toBe(false);
    expect(app.errors).toEqual([]);
  });
  it('rus tili tanlansa yoziladi va havola ru.html ga olib boradi', async () => {
    const app = await openEn(), card = $(app, '#courseModal [data-course=ru]');
    expect(card.getAttribute('href')).toBe('/ru.html');
    await click(app, card);
    expect(app.get('eng_course')).toBe('ru');
  });
  it('Esc: ingliz kursi tanlangan hisoblanadi', async () => {
    const app = await openEn();
    app.document.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(asked(app)).toBe(false);
    expect(app.get('eng_course')).toBe('en');
  });
  it.each([
    ['lokal natijasi bor', { storage: session(1, { eng_done: [1] }) }],
    ['natijasi faqat serverda (yangi qurilma)', { server: ruServer({ 1: { done: [1, 2], xp: 80, progress: { done: [1, 2] } } }) }],
    ['admin ochib bergan dars bor', { server: ruServer({ 1: { startLesson: 5 } }) }],
    ['dars manzili bilan kirgan', { hash: '#lesson-1' }],
    ['admin', { storage: session(9) }],
  ])('so\'ralmaydi: %s', async (_, opts) => { expect(asked(await openEn(opts))).toBe(false); });
  it('server javob bermasa so\'ralmaydi: eski o\'quvchi bo\'lishi mumkin', async () => {
    const server = ruServer(); server.intercept = c => (c.path === '/progress' ? 'network' : null);
    expect(asked(await openEn({ server }))).toBe(false);
  });
  it('almashtirgich: ingliz tili belgilangan, menyuda ham bor, adminda yashirin', async () => {
    const app = await openEn({ storage: session(1, { eng_done: [1] }) });
    expect(text(app, '.top-bar .course-sw [aria-current]')).toBe('Ingliz tili');
    expect($(app, '#sidebarPanel .course-sw [data-course=ru]')).toBeTruthy();
    const admin = await openEn({ storage: session(9) });
    expect($(admin, '.top-bar .course-sw').hidden).toBe(true);
    expect($(admin, '#sidebarPanel .course-sw')).toBeNull();
  });
});

describe('"/" qachon ru.html ga o\'tadi', () => {
  it('sof qoida', async () => {
    const { goesToRu } = (await openEn({ storage: {} })).run('Course');
    const base = { path: '/', search: '', hash: '', course: 'ru', token: 't', admin: false };
    expect(goesToRu(base)).toBe(true);
    expect(goesToRu({ ...base, path: '/index.html' })).toBe(true);
    for (const x of [{ hash: '#lesson-3' }, { hash: '#dashboard' }, { hash: '#month-2' }, { search: '?1' }, { course: 'en' }, { course: '' }, { token: null }, { admin: true }, { path: '/ru.html' }]) expect(goesToRu({ ...base, ...x }), JSON.stringify(x)).toBe(false);
  });
  it('rus tanlangan: "/" yo\'naltiriladi, #lesson-1 yo\'naltirilmaydi', async () => {
    expect((await openEn({ storage: session(1, { eng_course: 'ru' }) })).navigations).toBe(1);
    expect((await openEn({ storage: session(1, { eng_course: 'ru' }), hash: '#lesson-1' })).navigations).toBe(0);
  });
  it('tuzoq yo\'q: rus sahifasidagi "Ingliz tili" manzili yo\'naltirilmaydi', async () => {
    const app = await openRu({ storage: session(1, { eng_course: 'ru' }) });
    const link = $(app, '.course-sw [data-course=en]');
    expect(link.getAttribute('href')).toBe('/#dashboard');
    // yangi tabda ochilsa bosish yozilmaydi: eng_course hali ru
    expect((await openEn({ storage: session(1, { eng_course: 'ru' }), hash: '#dashboard' })).navigations).toBe(0);
    await click(app, link);
    expect(app.get('eng_course')).toBe('en');
  });
});

describe('rus kursi: manzillar', () => {
  it('parse', async () => {
    const app = await openRu(), parse = h => JSON.parse(app.run(`JSON.stringify(RuApp.parse(${JSON.stringify(h)}))`));
    const home = { view: 'bosh', redirect: '#bosh' };
    for (const [h, r] of [
      ['', { view: 'bosh' }], ['#bosh', { view: 'bosh' }], ['#darslar', { view: 'darslar' }], ['#takror', { view: 'takror' }],
      ['#dars-6', { view: 'dars', id: '6', step: null }], ['#dars-6/mashq', { view: 'dars', id: '6', step: 'mashq' }], ['#dars-0a/kirish', { view: 'dars', id: '0a', step: 'kirish' }],
      ['#dars-6/xyz', { view: 'dars', id: '6', step: null, redirect: '#dars-6' }], ['#dars-6/__proto__', { view: 'dars', id: '6', step: null, redirect: '#dars-6' }],
      ['#dars-1.1', { view: 'dars', id: '1.1', step: null }], ['#dars-8.5/mashq', { view: 'dars', id: '8.5', step: 'mashq' }], ['#dars-1.1/xyz', { view: 'dars', id: '1.1', step: null, redirect: '#dars-1.1' }],
      ['#dars-1.0', home], ['#dars-0.1', home], ['#dars-1.10', home], ['#dars-1.', home], ['#dars-1.1.1', home], ['#dars-06', home], ['#dars-x', home], ['#lesson-3', home], ['#<img src=x>', home],
    ]) expect(parse(h), h).toEqual(r);
  });
  it('kirmagan bo\'lsa login sahifasiga', async () => {
    expect((await openRu({ storage: {} })).navigations).toBeGreaterThan(0);
  });
  it('dars ochiladi; bosqich almashsa qayta chizilmaydi; orqaga oldingi bosqichga, keyin bosh sahifaga', async () => {
    const app = await openRu({ hash: '#bosh' });
    await go(app, '#dars-6');
    expect(hash(app)).toBe('#dars-6/kirish');
    app.run('__o.onStep("qoida")'); await app.advance(300);
    expect(hash(app)).toBe('#dars-6/qoida');
    expect(mounts(app)).toEqual([{ id: 6, step: 'kirish' }]);
    await back(app);
    expect([hash(app), mounts(app).at(-1).step]).toEqual(['#dars-6/kirish', 'kirish']);
    await back(app);
    expect([hash(app), !!$(app, '.ruh'), app.run('unmounts')]).toEqual(['#bosh', true, 2]);
    expect(app.errors).toEqual([]);
  });
  it('to\'xtagan bosqichdan davom etadi; onExit bosh sahifaga', async () => {
    const app = await openRu({ before: 'RuState.setStep(6,"mashq",3);' });
    expect(text(app, '.ruh-where')).toBe('6-dars, Mashq bo\'limida to\'xtagansiz');
    await go(app, $(app, '.ruh-go .btn').getAttribute('href'));
    expect(mounts(app)).toEqual([{ id: 6, step: 'mashq' }]);
    app.run('__o.onExit()'); await app.advance(300);
    expect(hash(app)).toBe('#bosh');
  });
  it.each([['qoida', 'Qoida'], ['zanjir', 'Mashq'], ['suhbat', 'Gapirish'], ['natija', 'Test']])('ichki %s bosqichi "%s" bo\'limi deb ko\'rinadi, manzil o\'zgarmaydi', async (step, name) => {
    const app = await openRu({ before: `RuState.setStep(6,"${step}",0);` });
    expect([text(app, '.ruh-where'), $(app, '.ruh-go .btn').getAttribute('href')]).toEqual([`6-dars, ${name} bo'limida to'xtagansiz`, `#dars-6/${step}`]);
  });
  it('tayyor bo\'lmagan dars va yo\'q dars', async () => {
    const app = await openRu({ hash: '#dars-7' });
    expect(text(app, 'h1')).toBe('Tayyorlanmoqda');
    await go(app, '#dars-99');
    expect([hash(app), mounts(app).length]).toEqual(['#bosh', 0]);
  });
  it('dars yuklanmasa "Qayta urinish" yangi so\'rov yuboradi', async () => {
    const app = await openRu({ before: 'var _f=fetch,bad=true;fetch=(u,o)=>bad&&String(u).includes("lesson-6")?Promise.reject(new TypeError("x")):_f(u,o);' });
    await go(app, '#dars-6/qoida');
    expect(text(app, 'h1')).toBe('Yuklab bo\'lmadi');
    app.run('bad=false'); await click(app, '[data-ru-act=retry]');
    expect(mounts(app)).toEqual([{ id: 6, step: 'qoida' }]);
  });
  it('chiqish: rus natijasi yuborilib, token o\'chadi', async () => {
    const app = await openRu({ before: 'var pushed=0;RuState.push=async()=>{pushed++};' });
    await click(app, '[data-ru-act=logout]');
    expect([app.run('pushed'), app.get('eng_token')]).toEqual([1, null]);
  });
});

describe('rus kursi: bosh sahifa', () => {
  it('yangi o\'quvchi: 6-dars, faqat u ochiq, kurs eslab qolinadi', async () => {
    const app = await openRu();
    expect(text(app, '.ruh-go .btn')).toBe('Boshlash');
    expect(app.document.querySelectorAll('.ruh-path .ruh-item')).toHaveLength(26);
    expect([...app.document.querySelectorAll('a.ruh-row')].map(a => a.getAttribute('href'))).toEqual(['#dars-6']);
    expect(app.document.querySelectorAll('.ruh-stage')).toHaveLength(2);
    expect(app.get('eng_course')).toBe('ru');
  });
  it('dars tugagach: tugagan belgisi, ketma-ket kun', async () => {
    const app = await openRu({ before: 'RuState.answer(6,"test.0","1");RuState.finish(6,90);' });
    expect(text(app, '.ruh-item.is-done .ruh-state')).toBe('Tugagan, 90%');
    expect(text(app, 'h1')).toBe('Bugungi ish bajarildi');
    expect([...app.document.querySelectorAll('.ruh-v')].map(x => x.textContent)).toEqual(['0 ta savol', '1 kun']);
  });
});

describe('ko\'p darsli kurs', () => {
  /* Berilgan darslar tayyor deb ochiladi; fayli hali yo'q darslar o'rniga 6-dars mazmuni, belgilari bilan */
  const marked = { ...lesson6, id: '0a', chain: [{ steps: [{ ru: 'Я живу́ [в] Ташке́нт{е}.', uz: 'Men Toshkent{da} yashayman.', add: '' }] }],
    rules: [{ ...lesson6.rules[0], say: { uz: 'Men bankda ishlayman.', a: 'Я рабо́таю в ба́нке.', alt: ['Рабо́таю в ба́нке.'], why: 'sabab' } }] };
  const many = async (ready, before = '') => {
    const app = await openRu({ before: `var _f=fetch,gone=[];fetch=(u,o)=>{const m=/lesson-(\\w+)\\.json/.exec(u);if(m&&gone.includes(m[1]))return Promise.reject(new TypeError('x'));return m&&m[1]!=='6'?Promise.resolve({ok:true,json:async()=>__m}):_f(u,o)};${before}` });
    app.window.__m = marked;
    app.run(`RuApp.getCourse().then(c=>c.stages[0].lessons.forEach(l=>{l.ready=${JSON.stringify(ready)}.includes(String(l.id))}))`);
    await go(app, '#darslar'); await go(app, '#bosh');
    return app;
  };
  const row = (app, id) => [...app.document.querySelectorAll('.ruh-item')].find(x => x.querySelector('.ruh-n').textContent === id);
  const state = (app, id) => row(app, id).querySelector('.ruh-state').textContent;
  const main = app => $(app, '.ruh-go .btn').getAttribute('href');

  it('to\'rt blok, har darsda o\'zbekcha natija; tayyor bo\'lmagani bosilmaydi', async () => {
    const app = await many(['0a', '0b', '1']);
    expect([...app.document.querySelectorAll('.ruh-path .ruh-block')].map(b => [b.querySelector('h3').textContent, b.querySelectorAll('.ruh-item').length]))
      .toEqual([['O\'qish va tanishuv', 7], ['Kundalik gap', 7], ['Yo\'l, reja, natija', 6], ['Odamlar bilan', 6]]);
    expect([...app.document.querySelectorAll('.ruh-rule')].filter(x => !x.textContent || /[а-яё]/i.test(x.textContent))).toHaveLength(0);
    expect([...app.document.querySelectorAll('a.ruh-row')].map(a => a.getAttribute('href'))).toEqual(['#dars-0a', '#dars-0b', '#dars-1']);
    expect([state(app, '0a'), state(app, '1'), state(app, '6')]).toEqual(['Keyingi dars', 'Tayyor', 'Tayyorlanmoqda']);
  });
  it('0a dan boshlanadi; bir marta o\'tkazib yuborilsa 1-dars, qayta ochilsa ham tanlov saqlanadi', async () => {
    let app = await many(['0a', '0b', '1']);
    expect(main(app)).toBe('#dars-0a');
    await click(app, '[data-ru-act=skip]');
    expect([main(app), !!$(app, '[data-ru-act=skip]'), state(app, '0a')]).toEqual(['#dars-1', false, 'O\'tkazib yuborilgan']);
    expect(JSON.parse(app.run('JSON.stringify(RuState.summary())'))).toEqual({ done: [], scores: {}, days: {}, xp: 0 });
    expect(app.document.activeElement).toBe($(app, 'h1'));
    await go(app, '#dars-0a');
    expect([hash(app), mounts(app).at(-1)]).toEqual(['#dars-0a/kirish', { id: '0a', step: 'kirish' }]);
    app.run('RuState.setStep("0a","mashq",2)'); await go(app, '#bosh');
    expect([main(app), state(app, '0a')]).toEqual(['#dars-1', 'Davom etmoqda']);
    expect(app.run('RuState.due().length')).toBe(0);
  });
  it('tartib birinchi: 6-dars chala bo\'lsa ham 1-dars tavsiya qilinadi, chala dars havolasi yonida', async () => {
    const app = await many(['1', '6'], 'RuState.setStep(6,"mashq",3);');
    expect([main(app), $(app, '.ruh-go .btn-text').getAttribute('href')]).toEqual(['#dars-1', '#dars-6']);
    expect(state(app, '6')).toBe('Davom etmoqda');
  });
  it('natijadan keyingi tayyor darsga', async () => {
    const app = await many(['1', '2', '6']);
    await go(app, '#dars-1');
    expect(JSON.parse(app.run('JSON.stringify(__o.next())'))).toMatchObject({ id: 2, label: '2-dars' });
    app.run('RuState.finish(1,90);RuState.finish(2,90);__o.onExit("next")'); await app.advance(300);
    expect([hash(app), mounts(app).at(-1).step]).toEqual(['#dars-6/kirish', 'kirish']);
    app.run('RuState.finish(6,90)');
    expect(app.run('__o.next()')).toBeNull();
    app.run('__o.onExit("next")'); await app.advance(300);
    expect(hash(app)).toBe('#bosh');
  });
  it("saqlangan bosqich nomi noma'lum bo'lsa dars boshidan ochiladi, aylanib qolmaydi", async () => {
    const app = await many(['6']);
    app.run("RuState.setStep(6,'yangi',0)");
    await go(app, '#dars-6');
    expect(hash(app)).toBe('#dars-6/kirish');
  });
  it('darajaning oxirgi darsi natija ekraniga aytiladi', async () => {
    const app = await many(['23', '24']);
    await go(app, '#dars-23'); expect(app.run('__o.last')).toBe(false);
    await go(app, '#dars-24'); expect(app.run('__o.last')).toBe(true);
  });
  it('oxirgi tayyor dars tugasa, oldin tashlab ketilgani "keyingi dars" bo\'lmaydi; bosh sahifa uni ko\'rsatadi', async () => {
    const app = await many(['0a', '1', '6']);
    await go(app, '#dars-6');
    app.run('RuState.finish(6,90)');
    expect(app.run('__o.next()')).toBeNull();
    app.run('__o.onExit("next")'); await app.advance(300);
    expect([hash(app), main(app)]).toEqual(['#bosh', '#dars-0a']);
  });
  it('takror: 0a savoli, qoidadagi gap (qoida.0.s) va belgisiz zanjir; yuklanmagan dars xalaqit bermaydi', async () => {
    const app = await many(['0a', '6'], 'RuState.due=()=>[{id:"0a",key:"qoida.0.s"},{id:"0a",key:"zanjir.0.0"},{id:7,key:"test.0"}];RuState.review=()=>{};gone=["7"];');
    await go(app, '#takror');
    expect([text(app, '.rut-count'), text(app, '.rut-task'), text(app, '.rut-text')]).toEqual(['1 / 2', 'Ruscha yozing', 'Men bankda ishlayman.']);
    const send = async v => { $(app, '.rut-form .input').value = v; $(app, '.rut-form').dispatchEvent(new app.window.Event('submit', { bubbles: true, cancelable: true })); await app.advance(50); };
    await send('работаю в банке');
    expect([...$(app, '.rut-fb').classList]).toContain('is-ok');
    await click(app, '[data-rut=next]');
    expect(text(app, '.rut-text')).toBe('Men Toshkentda yashayman.');
    await send('Я живу в Ташкенте');
    expect([[...$(app, '.rut-fb').classList].includes('is-ok'), text(app, '.rut-right')]).toEqual([true, 'Я живу в Ташкенте.']);
    expect($(app, '#root').textContent).not.toMatch(/[{}[\]]/);
  });
  /* Navbat soxta: RuState.drop chaqirilgan kalitlar undan chiqadi */
  const queue = keys => `var dropped=[],Q=${JSON.stringify(keys)};RuState.due=()=>Q.slice();RuState.review=(id,k)=>{Q=Q.filter(d=>d.key!==k)};RuState.drop=(id,ks)=>{dropped.push([String(id),[...ks]]);Q=Q.filter(d=>!(String(d.id)===String(id)&&ks.includes(d.key)))};`;
  it('takror: mazmundan o\'chgan savollar navbatdan chiqadi, yuklanmagan darsniki va oflaynda hech narsa chiqmaydi', async () => {
    const keys = [{ id: 6, key: 'qoida.9.9' }, { id: 6, key: 'test.99' }, { id: 6, key: 'test.0' }, { id: 7, key: 'test.0' }];
    const app = await many(['6'], queue(keys) + 'gone=["7"];');
    await go(app, '#takror');
    expect(text(app, '.rut-count')).toBe('1 / 1');
    expect(JSON.parse(app.run('JSON.stringify(dropped)'))).toEqual([['6', ['qoida.9.9', 'test.99']]]);
    await go(app, '#bosh');
    expect(app.run('Q.length')).toBe(2);
    const off = await many(['6'], queue(keys));
    await go(off, '#dars-6'); await off.setOnline(false); await go(off, '#takror');
    expect([text(off, '.rut-count'), off.run('dropped.length')]).toEqual(['1 / 2', 0]);
  });
  it('takror: faqat arvoh qolsa bo\'sh ekran va son 0; "Yana takrorlash" faqat haqiqiy savol qolganda', async () => {
    const app = await many(['6'], queue([{ id: 6, key: 'qoida.9.9' }]));
    await go(app, '#takror');
    expect(text(app, 'h1')).toContain('savol yo\'q');
    await go(app, '#bosh');
    expect(text(app, '.ruh-v')).toBe('0 ta savol');
    // yuklanmagan dars savoli navbatda turibdi, lekin hozir so'rab bo'lmaydi
    const one = await many(['6'], queue([{ id: 6, key: 'test.0' }, { id: 7, key: 'test.1' }]) + 'gone=["7"];');
    await go(one, '#takror'); await click(one, '.option'); await click(one, '[data-rut=next]');
    expect([text(one, 'h1').startsWith('1 tadan'), !!$(one, '[data-ru-act=retry]')]).toEqual([true, false]);
    // javobdan keyin ham savol qolgan bo'lsa tugma bor
    const more = await many(['6'], queue([{ id: 6, key: 'test.0' }]) + 'RuState.review=()=>{};');
    await go(more, '#takror'); await click(more, '.option'); await click(more, '[data-rut=next]');
    expect(!!$(more, '[data-ru-act=retry]')).toBe(true);
  });
  it('takror: arvoh savol haqiqiy RuState.drop bilan ham butunlay chiqadi, ball va kun qo\'shilmaydi', async () => {
    const app = await many(['6'], 'RuState.answer(6,"qoida.9.9","2");var _t=__now;__now=()=>_t()+864e5;');
    const before = app.run('JSON.stringify([RuState.summary().xp,RuState.summary().days])');
    expect(text(app, '.ruh-v')).toBe('1 ta savol');
    await go(app, '#takror'); await go(app, '#bosh');
    expect([text(app, '.ruh-v'), app.run('RuState.due().length')]).toEqual(['0 ta savol', 0]);
    expect(app.run('JSON.stringify([RuState.summary().xp,RuState.summary().days])')).toBe(before);
  });
  it('takror: hech bir dars yuklanmasa "Qayta urinish"', async () => {
    const app = await many(['0a'], 'RuState.due=()=>[{id:7,key:"test.0"}];gone=["7"];');
    await go(app, '#takror');
    expect(text(app, 'h1')).toBe('Yuklab bo\'lmadi');
  });
});

describe('dars mavzusi (topic)', () => {
  const withTopic = async topic => {
    const app = await openRu();
    app.run(`RuApp.getCourse().then(c=>c.stages[0].lessons.forEach(l=>{if(['6','7'].includes(String(l.id))){l.ready=true;l.topic=${JSON.stringify(topic)}[l.id]}else delete l.topic}))`);
    await go(app, '#darslar'); await go(app, '#bosh');
    return app;
  };
  const row = (app, n) => [...app.document.querySelectorAll('.ruh-item')].find(x => x.querySelector('.ruh-n').textContent === n);
  it('mavzu asosiy, ruscha nomi ostida, natija izohi qoladi; mavzusiz dars eski ko\'rinishda', async () => {
    const app = await withTopic({ 6: '-da: qayerda <b>', 7: undefined }), h1 = $(app, 'h1'), t = row(app, '6'), old = row(app, '7');
    expect([h1.textContent, h1.lang, $(app, '.ruh-hero .ruh-ru').lang, text(app, '.ruh-hero .ruh-ru')]).toEqual(['-da: qayerda <b>', '', 'ru', 'Я живу в Ташкенте']);
    expect([t.querySelector('b').textContent, t.querySelectorAll('b').length, t.querySelector('[lang=ru]').className]).toEqual(['-da: qayerda <b>', 1, 'ruh-ru']);
    expect(t.querySelector('.ruh-rule').textContent).not.toBe('');
    expect([old.querySelector('b').lang, old.querySelector('.ruh-ru')]).toEqual(['ru', null]);
  });
  it('dars ekraniga va keyingi darsga beriladi, sahifa nomida ham', async () => {
    const app = await withTopic({ 6: 'Qayerda: -da', 7: 'Nimani: -ni' });
    app.run('var _m=RuLesson.mount;RuLesson.mount=(el,l,o)=>{window.__topic=o.topic;return _m(el,l,o)}');
    await go(app, '#dars-6');
    expect([app.run('__topic'), app.document.title, app.run('__o.next().topic')]).toEqual(['Qayerda: -da', 'Qayerda: -da | LinguaLevel', 'Nimani: -ni']);
    const none = await withTopic({});
    await go(none, '#dars-6');
    expect(none.document.title.replace(/\u0301/g, '')).toBe('Я живу в Ташкенте | LinguaLevel');
  });
});

/* A2 darslari soxta (mazmuni hali yo'q): 25-48, to'rt blok. Hammasi tayyor, dars fayli o'rniga 6-dars */
describe('A1 dan A2 ga', () => {
  const A1 = ['0a', '0b', ...Array.from({ length: 24 }, (_, i) => i + 1)], finish = ids => ids.map(id => `RuState.finish(${JSON.stringify(id)},90);`).join('');
  /* b1: B1 ning tayyor darslari soni (haqiqiy course.json dagi 20 dars, tayyorligini test belgilaydi) */
  const levels = async (before = '', a2 = true, b1 = 0) => {
    const app = await openRu({ before: `var _f=fetch;fetch=(u,o)=>_f(/lesson-/.test(u)?'/data/ru/lesson-6.json':u,o);${before}` });
    app.run(`RuApp.getCourse().then(c=>{const s=c.stages;s[0].lessons.forEach(l=>{l.ready=true});s[2].lessons.forEach((l,i)=>{l.ready=i<${b1}});s[1].lessons=Array.from({length:24},(_,i)=>({id:25+i,title:'Дом',uz:'x',can:'uy haqida aytasiz',ready:${a2}}));
      s[1].blocks=[0,1,2,3].map(b=>({title:'Blok '+(b+1),ids:s[1].lessons.slice(b*6,b*6+6).map(l=>l.id)}))})`);
    await go(app, '#darslar'); await go(app, '#bosh');
    return app;
  };
  const main = app => $(app, '.ruh-go .btn').getAttribute('href'), title = app => text(app, '#darslar h2');
  const folds = app => [...app.document.querySelectorAll('.ruh-level')].map(d => [d.dataset.level, d.open, d.querySelector('summary .muted').textContent, d.querySelectorAll('.ruh-item').length]);

  const B1 = ['B1', false, '20 dars, keyinroq ochiladi', 20], A2 = Array.from({ length: 24 }, (_, i) => 25 + i);
  const inB1 = (app, sel) => [...app.document.querySelectorAll(`[data-level=B1] ${sel}`)];

  it('A1 o\'quvchisi: A1 ochiq, A2 yig\'ilgan, lekin darslari bosiladi', async () => {
    const app = await levels(finish(['0a', '0b', 1]));
    expect([main(app), title(app), app.document.querySelectorAll('#darslar .ruh-item').length]).toEqual(['#dars-2', 'A1: Oddiy suhbat', 26]);
    expect(folds(app)).toEqual([['A2', false, '0 / 24 dars tugagan', 24], B1]);
    expect($(app, '.ruh-stages>.muted').textContent).toContain('A1 ni bilsangiz');
    expect(app.document.querySelectorAll('.ruh-level a.ruh-row')).toHaveLength(24);
    // ro'yxat qayta chizilsa (server nusxasi keldi) ochib qo'yilgani yopilmaydi
    $(app, '.ruh-level').open = true; app.run('RuState.setStep(3,"mashq",2)'); await app.advance(300);
    expect([folds(app)[0][1], $(app, '.ruh-go .btn-text').getAttribute('href')]).toEqual([true, '#dars-3']);
  });
  it('24 dan 25 ga: natija ekrani keyingi darajani biladi, bosh sahifada A1 tugagani aytiladi', async () => {
    const app = await levels(finish(A1.slice(0, -1)));
    await go(app, '#dars-23');
    expect(JSON.parse(app.run('JSON.stringify(__o.next())'))).not.toHaveProperty('level');
    await go(app, '#dars-24'); app.run('RuState.finish(24,90)');
    expect(JSON.parse(app.run('JSON.stringify(__o.next())'))).toEqual({ id: 25, label: '25-dars', title: 'Дом', level: 'A2' });
    await go(app, '#bosh');
    expect([text(app, '.ruh-where'), main(app), title(app)]).toEqual(['A1 darajasini tugatdingiz. Endi A2: 25-dars', '#dars-25', 'A2: Kundalik hayot']);
    expect(folds(app)).toEqual([['A1', false, '26 / 26 dars tugagan', 26], B1]);
    await go(app, '#dars-24'); app.run('__o.onExit("next")'); await app.advance(300);
    expect([hash(app), mounts(app).at(-1).step]).toEqual(['#dars-25/kirish', 'kirish']);
    app.run('RuState.setStep(25,"mashq",1)'); await go(app, '#bosh');
    expect(text(app, '.ruh-where')).toBe('25-dars, Mashq bo\'limida to\'xtagansiz');
    expect(app.errors).toEqual([]);
  });
  it('A2 dan boshlagan odam A1 ga qaytarilmaydi; bir qarab chiqqan A1 o\'quvchisi A1 da qoladi', async () => {
    const app = await levels('RuState.setStep(25,"mashq",1);');
    expect([main(app), title(app)]).toEqual(['#dars-25/mashq', 'A2: Kundalik hayot']);
    app.run('RuState.finish(25,90)'); await app.advance(300);
    expect([main(app), folds(app)[0].slice(0, 3)]).toEqual(['#dars-26', ['A1', false, '0 / 26 dars tugagan']]);
    const peek = await levels(finish(['0a', '0b', 1]) + 'RuState.setStep(25,"mashq",1);');
    expect([main(peek), $(peek, '.ruh-go .btn-text').getAttribute('href'), title(peek)]).toEqual(['#dars-2', '#dars-25', 'A1: Oddiy suhbat']);
  });
  it('A2 tugab, A1 da dars qolgan bo\'lsa o\'sha taklif qilinadi (tayyorgarlik emas)', async () => {
    const app = await levels(finish(A2));
    expect([text(app, '.ruh-where'), main(app)]).toEqual(['A2 darajasini tugatdingiz. A1 da qolgan dars: 1-dars', '#dars-1']);
  });
  it('48 dan 49 ga, B1 hali tayyor emas: natijadan bosh sahifaga, A2 tugagani aytiladi, B1 mavzulari ochilib ko\'rinadi', async () => {
    const app = await levels(finish([...A1, ...A2.slice(0, -1)]));
    await go(app, '#dars-48'); app.run('RuState.finish(48,90)');
    expect(app.run('__o.next()')).toBeNull();
    app.run('__o.onExit("next")'); await app.advance(300);
    expect([hash(app), text(app, '.ruh-where'), text(app, 'h1'), title(app)]).toEqual(['#bosh', 'A2 darajasini tugatdingiz', 'Bugungi ish bajarildi', 'A2: Kundalik hayot']);
    expect(folds(app)).toEqual([['A1', false, '26 / 26 dars tugagan', 26], B1]);
    expect([inB1(app, 'a').length, inB1(app, '.is-mixed').length, inB1(app, '.ruh-name b').length]).toEqual([0, 0, 20]);
    expect(new Set(inB1(app, '.ruh-state').map(x => x.textContent))).toEqual(new Set(['Tayyorlanmoqda']));
    expect(text(app, '[data-level=B1]>.muted')).toContain('hali tayyorlanmoqda');
    await go(app, '#dars-49');
    expect(text(app, 'h1')).toBe('Tayyorlanmoqda');
  });
  it('48 dan 49 ga, B1 qisman tayyor (49-54): keyingi dars 49; tayyorlari bosiladi, qolgani soni bilan aytiladi', async () => {
    const app = await levels(finish([...A1, ...A2.slice(0, -1)]), true, 6);
    expect(folds(app)[1]).toEqual(['B1', false, '0 / 20 dars tugagan, 14 tasi tayyorlanmoqda', 20]);
    expect(inB1(app, 'a.ruh-row').map(a => a.getAttribute('href'))).toEqual([49, 50, 51, 52, 53, 54].map(n => `#dars-${n}`));
    expect(inB1(app, '.ruh-block').map(b => [b.classList.contains('is-mixed'), b.querySelector('.muted').textContent]).slice(0, 3))
      .toEqual([[false, '0 / 4 dars tugagan'], [true, '0 / 5 dars tugagan, 3 tasi tayyorlanmoqda'], [false, '5 ta dars, tayyorlanmoqda']]);
    await go(app, '#dars-48'); app.run('RuState.finish(48,90)');
    expect(JSON.parse(app.run('JSON.stringify(__o.next())'))).toMatchObject({ id: 49, label: '49-dars', level: 'B1' });
    await go(app, '#bosh');
    expect([text(app, '.ruh-where'), main(app), title(app)]).toEqual(['A2 darajasini tugatdingiz. Endi B1: 49-dars', '#dars-49', 'B1: Erkin gaplashish']);
    app.run([49, 50, 51, 52, 53, 54].map(n => `RuState.finish(${n},90)`).join(';')); await app.advance(300);
    expect([text(app, '.ruh-where'), text(app, 'h1'), title(app)]).toEqual(['Tayyor darslar tugadi', 'Bugungi ish bajarildi', 'B1: Erkin gaplashish']);
  });
  it('B1 ning tayyor darslari tugab, pastda dars qolgan bo\'lsa sababi aytiladi', async () => {
    const app = await levels(finish(A1), true, 2);
    app.run(finish([49, 50])); await app.advance(300);
    expect([text(app, '.ruh-where'), main(app)]).toEqual(['B1 ning tayyor darslari tugadi. A2 da qolgan dars: 25-dars', '#dars-25']);
  });
  it('A2 hali tayyor emas: A1 tugagani aytiladi, #dars-25 "Tayyorlanmoqda"', async () => {
    const app = await levels(finish(A1), false);
    expect([text(app, '.ruh-where'), text(app, 'h1'), title(app)]).toEqual(['A1 darajasini tugatdingiz', 'Bugungi ish bajarildi', 'A1: Oddiy suhbat']);
    expect(folds(app)).toEqual([['A2', false, '24 dars, keyinroq ochiladi', 24], B1]);
    await go(app, '#dars-25');
    expect(text(app, 'h1')).toBe('Tayyorlanmoqda');
  });
});

describe('haqiqiy course.json', () => {
  it('yangi o\'quvchiga 0a, o\'tkazib yuborgach 1-dars; har tayyor dars ochiladi va savollari takrorlashda topiladi', async () => {
    ready = null;
    const app = await loadApp({ page: 'ru.html', server: ruServer(), storage: session(1) });
    await app.advance(3000);
    const main = () => $(app, '.ruh-go .btn').getAttribute('href');
    expect(main()).toBe('#dars-0a');
    await click(app, '[data-ru-act=skip]');
    expect(main()).toBe('#dars-1');
    const open = realCourse().stages.flatMap(x => x.lessons).filter(l => l.ready);
    expect([...app.document.querySelectorAll('a.ruh-row')].map(a => a.getAttribute('href'))).toEqual(open.map(l => `#dars-${l.id}`));
    for (const { id } of open) {
      await go(app, `#dars-${id}`);
      expect([hash(app), !!$(app, '.ru-lesson[data-step=kirish] .ru-next')], `${id}-dars`).toEqual([`#dars-${id}/kirish`, true]);
      const L = app.window.__l = JSON.parse(readFile(new URL(`../data/ru/lesson-${id}.json`, import.meta.url), 'utf8'));
      const keys = [...(L.drills || []).flatMap((d, g) => d.items.map((_, i) => `mashq.${g}.${i}`)), ...L.quiz.map((_, i) => `test.${i}`), ...L.words.map((_, i) => `sozlar.${i}`),
        ...L.rules.flatMap((x, k) => [...(x.checks || []).map((_, i) => `qoida.${k}.${i}`), ...(x.say ? [`qoida.${k}.s`] : [])]), ...(L.chain || []).flatMap((c, z) => c.steps.map((_, i) => `zanjir.${z}.${i}`))];
      const bad = keys.filter(k => {
        const x = app.run(`RuApp.findItem(__l,${JSON.stringify(k)})`);
        return !x || !(x.text || x.uz) || /[{}[\]]/.test([x.text, x.answer, x.uz, x.why, ...(x.opts || [])].join(' '));
      });
      expect(bad, `${id}-dars`).toEqual([]);
    }
    expect(app.errors).toEqual([]);
  });
});

/* kurs-yangi.json course.json o'rniga qo'yilganda: 8 bosqich, 39 dars, id "1.1" */
describe('yangi kurs', () => {
  const course = open => { const c = JSON.parse(readFile(new URL('../data/ru/kurs-yangi.json', import.meta.url), 'utf8')); c.stages.flatMap(s => s.lessons).forEach(l => { l.ready = open.includes(l.id); }); return c; };
  const fresh = async (before = '', open = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1']) => {
    ready = null;
    const s = ruServer(), plain = fs.readFileSync;
    plain.mockImplementation((f, ...rest) => (String(f).endsWith('data/ru/course.json') ? JSON.stringify(course(open)) : readFile(f, ...rest)));
    return openRu({ server: s, before: `var _f=fetch,asked=[];fetch=(u,o)=>{const m=/lesson-(.+)\\.json/.exec(u);if(m)asked.push(m[1]);return _f(m?'/data/ru/lesson-1.1.json':u,o)};${before}` });
  };
  it("bosh sahifa: bosqich so'zi bilan, test chegarasi aytiladi, 8 bosqich", async () => {
    const app = await fresh();
    expect([text(app, '.ruh-where'), text(app, '#darslar h2'), $(app, '.ruh-go .btn').getAttribute('href')]).toEqual(['1.1-dars, keyingi qadamingiz', "1-bosqich: Birinchi so'zlar", '#dars-1.1']);
    expect(text(app, '#darslar .muted')).toContain("20 savolli test bor: 17 ta to'g'ri javob bilan dars tugaydi");
    expect([text(app, '.ruh-stages h2'), text(app, '.ruh-stages .muted')]).toEqual(['Keyingi bosqichlar', '1-bosqichni bilsangiz, keyingi bosqichning istagan tayyor darsidan boshlashingiz mumkin.']);
    expect([...app.document.querySelectorAll('.ruh-level')].map(d => [d.dataset.level, d.querySelectorAll('.ruh-item').length])).toEqual([['2', 4], ['3', 5], ['4', 5], ['5', 4], ['6', 5], ['7', 6], ['8', 5]]);
    expect($(app, '#root').textContent).not.toMatch(/daraja|A1|undefined/);
  });
  it('dars ochiladi, davom etadi, tugaydi; keyingi bosqichga o\'tadi', async () => {
    const app = await fresh();
    await go(app, '#dars-1.2/mashq');
    expect([hash(app), app.run('asked.join()'), mounts(app).at(-1).step]).toEqual(['#dars-1.2/mashq', '1.2', 'mashq']);
    app.run('RuState.setStep("1.2","mashq",1)'); await go(app, '#bosh');
    expect(app.document.querySelectorAll('.ruh-item.is-open .ruh-state')[0].textContent).toBe('Davom etmoqda');
    app.run('["1.1","1.2","1.3","1.4"].forEach(x=>RuState.finish(x,90))'); await go(app, '#dars-1.5');
    app.run('RuState.finish("1.5",85)');
    expect(JSON.parse(app.run('JSON.stringify(__o.next())'))).toMatchObject({ id: '2.1', label: '2.1-dars', level: '2-bosqich' });
    await go(app, '#bosh');
    expect([text(app, '.ruh-where'), text(app, '#darslar h2'), text(app, '.ruh-stages h2')]).toEqual(['1-bosqichni tugatdingiz. Endi 2-bosqich: 2.1-dars', '2-bosqich: Men nima qilaman', 'Boshqa bosqichlar']);
    app.run('RuState.finish("2.1",90)'); await app.advance(300);
    expect(text(app, '.ruh-where')).toBe('Tayyor darslar tugadi');
    const skip = await fresh('["1.1","1.2","1.3"].forEach(x=>RuState.finish(x,90));');
    skip.run('RuState.finish("2.1",90)'); await skip.advance(300);
    expect(text(skip, '.ruh-where')).toBe('2-bosqichning tayyor darslari tugadi. 1-bosqichda qolgan dars: 1.4-dars');
    expect(app.errors).toEqual([]);
  });
  it('takror: yangi darsniki so\'raladi, eski kursniki sonda ham yo\'q, lekin natijasi saqlanib qoladi', async () => {
    const app = await fresh('RuState.finish(5,90);RuState.answer(5,"test.0","2");RuState.answer("1.1","test.0","2");');
    await app.advance(864e5 * 2); await go(app, '#darslar'); await go(app, '#bosh');
    expect([app.run('RuState.due().length'), text(app, '.ruh-v')]).toEqual([2, '1 ta savol']);
    await go(app, '#takror');
    expect([app.run('asked.join()'), text(app, '.rut-count')]).toEqual(['1.1', '1 / 1']);
    expect(app.run('RuState.lesson(5).score')).toBe(90);
  });
});

describe('takrorlash', () => {
  const group = type => lesson6.drills.findIndex(d => d.type === type);
  const start = async (keys, extra = '') => {
    const app = await openRu({ before: `var log=[];RuState.due=()=>${JSON.stringify(keys)}.filter(k=>!log.some(x=>x[0]===k)).map(key=>({id:6,key}));RuState.review=(id,k,ok)=>log.push([k,ok]);${extra}` });
    await go(app, '#takror');
    return app;
  };
  const log = app => JSON.parse(app.run('JSON.stringify(log)'));
  const send = async (app, value) => {
    $(app, '.rut-form .input').value = value;
    $(app, '.rut-form').dispatchEvent(new app.window.Event('submit', { bubbles: true, cancelable: true })); await app.advance(50);
  };

  it('findItem darsdagi hamma savolni kaliti bilan topadi, begona kalitda null', async () => {
    const app = await openRu();
    app.window.__l = lesson6;
    const find = key => app.run(`RuApp.findItem(__l,${JSON.stringify(key)})`);
    lesson6.drills.forEach((d, g) => d.items.forEach((it, i) => {
      const f = find(`mashq.${g}.${i}`);
      expect(f.kind, d.type).toBe({ choice: 'choice', ending: 'ending', listen: 'listen' }[d.type] || 'write');
      if (f.kind === 'choice') expect(f.opts).toEqual(it.opts); else expect(f.src).toEqual(it);
    }));
    lesson6.quiz.forEach((q, i) => expect(find(`test.${i}`)).toMatchObject({ kind: 'choice', text: q.q, right: q.a }));
    lesson6.rules.forEach((r, c) => r.checks.forEach((q, i) => expect(find(`qoida.${c}.${i}`)).toMatchObject({ text: q.q, right: q.a })));
    for (const k of ['test.99', 'test.1.1', 'mashq.0', 'mashq.99.0', 'mashq.0.99', 'qoida.9.0', '__proto__', 'x', '']) expect(find(k), k).toBeNull();
  });
  it('bo\'sh bo\'lsa tushunarli matn va bosh sahifaga yo\'l', async () => {
    const app = await start([]);
    expect(text(app, 'h1')).toContain('takrorlaydigan savol yo\'q');
    expect($(app, '.ru-empty a[href="#bosh"]')).toBeTruthy();
  });
  it('bittalab: tanlash, qo\'shimcha (butun gap ham qabul), natija hisobi; topilmagan kalit o\'tkaziladi', async () => {
    const g = group('ending'), app = await start(['test.0', 'yoq.1', `mashq.${g}.0`]);
    expect(text(app, '.rut-count')).toBe('1 / 2');
    app.document.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: String((lesson6.quiz[0].a + 1) % 3 + 1), bubbles: true }));
    expect([...$(app, '.rut-fb').classList]).toContain('is-bad');
    expect([text(app, '.rut-verdict'), text(app, '.rut-verdict + p')]).toEqual(['Noto\'g\'ri', 'To\'g\'ri javob:']);
    await click(app, app.document.querySelectorAll('.option')[lesson6.quiz[0].a]); // ikkinchi bosish hisobga olinmaydi
    await click(app, '[data-rut=next]');
    await send(app, lesson6.drills[g].items[0].full);
    expect([...$(app, '.rut-fb').classList]).toContain('is-ok');
    expect(log(app)).toEqual([['test.0', false], [`mashq.${g}.0`, true]]);
    await click(app, '[data-rut=next]');
    expect(text(app, 'h1')).toBe('2 tadan 1 ta to\'g\'ri');
    expect(app.errors).toEqual([]);
  });
  it('ovoz keyin paydo bo\'lsa: tarjima o\'rniga tugma chiqadi, yozilgan javob qoladi; chiqqanda obuna bekor', async () => {
    const g = group('listen');
    const app = await start([`mashq.${g}.0`], 'var can=false,subs=new Set();RuSpeech.canSpeak=()=>can;RuSpeech.on=f=>{subs.add(f);return()=>subs.delete(f)};');
    expect([$(app, '.rut-play').hidden, text(app, '.rut-text')]).toEqual([true, lesson6.drills[g].items[0].uz]);
    const input = $(app, '.rut-form .input'); input.value = 'Где'; input.focus();
    app.run('can=true;subs.forEach(f=>f())');
    expect([$(app, '.rut-play').hidden, $(app, '.rut-text').hidden]).toEqual([false, true]);
    expect([$(app, '.rut-form .input') === input, input.value, app.document.activeElement === input]).toEqual([true, 'Где', true]);
    await go(app, '#bosh');
    expect(app.run('subs.size')).toBe(0);
  });
});

describe('haqiqiy dars ekrani bilan', () => {
  const real = async (hash = '#bosh', storage = session(1)) => {
    const app = await loadApp({ page: 'ru.html', server: ruServer(), hash, storage });
    await app.advance(3000);
    return app;
  };
  const next = app => click(app, '.ru-next');
  const place = app => text(app, '.ru-line .num');
  const wrong = async (app, right) => click(app, `.option[data-i="${right ? 0 : 1}"]`);

  it('bosqich manzili, orqaga tugmasi, sahifa yangilanganda joyi, chiqish', async () => {
    let app = await real();
    await go(app, '#dars-6/mashq');
    await click(app, '[data-act=skip]'); await next(app); await click(app, '[data-act=skip]'); await next(app);
    const at = place(app), shell = $(app, '.ru-lesson');
    expect(at).toMatch(/^3 \//);
    await click(app, '[data-act=step][data-step=test]');
    expect([hash(app), $(app, '.ru-lesson') === shell]).toEqual(['#dars-6/test', true]);
    await back(app);
    expect([hash(app), $(app, '.ru-lesson').dataset.step, place(app)]).toEqual(['#dars-6/mashq', 'mashq', at]);
    app = await app.reopen({ hash: '#dars-6/mashq' }); await app.advance(3000);
    expect([$(app, '.ru-lesson').dataset.step, place(app)]).toEqual(['mashq', at]);
    await click(app, '[data-act=exit]');
    expect([hash(app), !!$(app, '.ru-lesson'), text(app, '.ruh-where')]).toEqual(['#bosh', false, '6-dars, Mashq bo\'limida to\'xtagansiz']);
    expect(app.errors).toEqual([]);
  });

  it("nazariyali dars: #dars-6 nazariyani ochadi, orqaga tugmasi bosh sahifaga qaytaradi (yo'q bosqichda tuzoq yo'q)", async () => {
    const app = await real(), { intro, rules, ...rest } = JSON.parse(fs.readFileSync('data/ru/lesson-6.json', 'utf8'));
    app.window.__T = JSON.stringify({ ...rest, theory: { lead: 'x', sections: ['A', 'B', 'C'].map(title => ({ title, blocks: [{ p: 'x' }] })) } });
    app.run("var _f=fetch;fetch=(u,o)=>/lesson-6\\.json/.test(u)?Promise.resolve({ok:true,status:200,json:async()=>JSON.parse(__T)}):_f(u,o)");
    await go(app, '#dars-6');
    expect([hash(app), $(app, '.ru-lesson').dataset.step]).toEqual(['#dars-6/nazariya', 'nazariya']);
    await next(app); expect(hash(app)).toBe('#dars-6/sozlar');
    await back(app); expect([hash(app), $(app, '.ru-lesson').dataset.step]).toEqual(['#dars-6/nazariya', 'nazariya']);
    await back(app); expect([hash(app), !!$(app, '.ru-lesson')]).toEqual(['#bosh', false]);
    expect(app.errors).toEqual([]);
  });

  it('testda javob berib, Kirishga qaytib chiqilsa ham bosh sahifa va darslar ochiladi', async () => {
    ready = ['1', '6'];
    const app = await real('#dars-6/kirish');
    await click(app, '[data-act=step][data-step=test]');
    await click(app, '.option');
    await click(app, '[data-act=step][data-step=kirish]');
    await click(app, '[data-act=exit]');
    expect([hash(app), !!$(app, '.ruh'), $(app, '.ruh-go .btn-text')?.getAttribute('href')]).toEqual(['#bosh', true, '#dars-6']);
    await go(app, '#darslar');
    expect([...app.document.querySelectorAll('.ruh-state')].map(x => x.textContent)).toContain('Davom etmoqda');
    expect(app.errors).toEqual([]);
  });

  it('har bosqichda xato qilingan savol ertasi kuni #takror da chiqadi va oxirigacha o\'tiladi', async () => {
    const app = await real('#dars-6/kirish'), keys = [];
    for (let i = 0; i < lesson6.intro.lines.length; i++) await next(app);
    await wrong(app, lesson6.intro.find[0].a); keys.push('kirish.0');
    await go(app, '#dars-6/qoida');
    while (!$(app, '.option')) await next(app);
    await wrong(app, lesson6.rules[0].checks[0].a); keys.push('qoida.0.0');
    await go(app, '#dars-6/sozlar');
    await next(app); await click(app, '[data-act=skip]'); keys.push('sozlar.2'); // mashq 3-so'zdan boshlanadi: dastlabki 2 tasi yozishga
    await go(app, '#dars-6/mashq');
    const more = lesson6.drills.findIndex(x => x.type === 'translate'); // majburiysi: guruhdan 2 ta, tanlash va birinchi tarjimadan 3 ta
    for (const [g, d] of lesson6.drills.entries()) for (const i of d.items.slice(0, d.type === 'choice' || g === more ? 3 : 2).keys()) {
      await click(app, '[data-act=skip]'); await next(app); keys.push(`mashq.${g}.${i}`);
    }
    await go(app, '#dars-6/zanjir');
    await click(app, '[data-act=show]'); keys.push('zanjir.0.0');
    await go(app, '#dars-6/test');
    await wrong(app, lesson6.quiz[0].a); keys.push('test.0');

    app.run('var _t=__now;__now=()=>_t()+864e5');
    expect(app.run('RuState.due().map(d=>d.key).join()').split(',').sort()).toEqual([...keys].sort());
    await go(app, '#takror');
    expect(text(app, '.rut-count')).toBe(`1 / ${keys.length}`);
    app.window.__l = lesson6;
    const order = app.run('RuState.due().map(d=>d.key).join()').split(',');
    for (const key of order) {
      const it = app.run(`RuApp.findItem(__l,${JSON.stringify(key)})`), input = $(app, '.rut-form .input');
      if (it.kind === 'choice') await click(app, app.document.querySelectorAll('.option')[it.right]);
      else { input.value = it.answer; $(app, '.rut-form').dispatchEvent(new app.window.Event('submit', { bubbles: true, cancelable: true })); await app.advance(20); }
      expect([...$(app, '.rut-fb').classList], key).toContain('is-ok');
      await click(app, '[data-rut=next]');
    }
    expect(text(app, 'h1')).toBe(`${keys.length} tadan ${keys.length} ta to'g'ri`);
    expect(app.run('RuState.due().length')).toBe(0);
    expect(app.errors).toEqual([]);
  });
});
