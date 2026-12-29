// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';

/* Kurs tanlash (js/course.js), rus kursi manzillari, bosh sahifa va takrorlash (ru-app.js, ru-home.js).
   Dars ekranining o'zi bu yerda soxta: faqat mount/unmount chaqiruvlari yoziladi. */
const lesson6 = JSON.parse(fs.readFileSync(new URL('../data/ru/lesson-6.json', import.meta.url)));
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

afterEach(closeAll);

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
      ['#dars-06', home], ['#dars-x', home], ['#lesson-3', home], ['#<img src=x>', home],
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
    expect(text(app, '.ruh-where')).toBe('6-dars, Mashq bosqichida to\'xtagansiz');
    await go(app, $(app, '.ruh-go .btn').getAttribute('href'));
    expect(mounts(app)).toEqual([{ id: 6, step: 'mashq' }]);
    app.run('__o.onExit()'); await app.advance(300);
    expect(hash(app)).toBe('#bosh');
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
    expect(app.document.querySelectorAll('.ruh-item')).toHaveLength(26);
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
      if (f.kind === 'choice') expect(f.opts).toBe(it.opts); else expect(f.src).toBe(it);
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
  const place = app => text(app, '.ru-meta .num');
  const wrong = async (app, right, scope = '') => click(app, `${scope} .option[data-i="${right ? 0 : 1}"]`);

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
    expect([hash(app), !!$(app, '.ru-lesson'), text(app, '.ruh-where')]).toEqual(['#bosh', false, '6-dars, Mashq bosqichida to\'xtagansiz']);
    expect(app.errors).toEqual([]);
  });

  it('har bosqichda xato qilingan savol ertasi kuni #takror da chiqadi va oxirigacha o\'tiladi', async () => {
    const app = await real('#dars-6/kirish'), keys = [];
    for (let i = 0; i < lesson6.intro.lines.length; i++) await next(app);
    await wrong(app, lesson6.intro.find[0].a); keys.push('kirish.0');
    await go(app, '#dars-6/qoida');
    await wrong(app, lesson6.rules[0].checks[0].a, '.ru-check'); keys.push('qoida.0.0');
    await go(app, '#dars-6/sozlar');
    await click(app, '[data-act=show]'); await click(app, '[data-act=repeat]'); keys.push('sozlar.0');
    await go(app, '#dars-6/mashq');
    for (const [g, d] of lesson6.drills.entries()) for (const i of d.items.keys()) {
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
