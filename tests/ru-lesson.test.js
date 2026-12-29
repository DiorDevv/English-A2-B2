// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import { loadApp, fakeServer, session, closeAll, settle } from './helpers/load-app.js';

/* Dars ekrani haqiqiy sahifada: ru.html, haqiqiy RuCheck, RuState, RuSpeech. Data: shu yerdagi kichik namuna (2-nashr maydonlari bilan),
   oxirida data/ru dagi hamma haqiqiy dars. jsdom'da ovoz va mikrofon yo'q, shuning uchun asosiy yo'l to'liq yozma. voice: soxta ovoz bilan */
/* Test kursi: tayyor darslarni test o'zi belgilaydi, saytda yangi dars ochilsa bu testlar o'zgarmaydi (ru-app.test.js dagidek) */
let ready;
const readFile = fs.readFileSync.bind(fs);
beforeEach(() => {
  ready = ['6'];
  vi.spyOn(fs, 'readFileSync').mockImplementation((file, ...rest) => {
    const text = readFile(file, ...rest);
    if (!String(file).endsWith('data/ru/course.json')) return text;
    const course = JSON.parse(text);
    course.stages.forEach(s => (s.lessons || []).forEach(l => { l.ready = ready.includes(String(l.id)); }));
    return JSON.stringify(course);
  });
});
const choice = (q, opts, a, why = 'Sababi shu.') => ({ q, opts, a, why });
const check = choice('“Bankda” qanday bo\'ladi?', ['в банк', 'в ба́нке'], 1);
const word = (ru, uz, set, form) => ({ ru, uz, g: 'm', set, form, ex: { ru: `Я [в] ба́нк{е}.`, uz: 'Men bankdaman.' } });
const turn = (bot, a, keys = [], alt = []) => ({ bot, botUz: 'savol', task: 'Javob bering.', a, alt, keys });
const L = {
  id: 6, level: 'A1', title: 'Я живу́ в Ташке́нте', uz: "-da qo'shimchasi", minutes: 35, goals: ['Qayerda yashashingizni aytasiz', 'Savol berasiz'],
  intro: { scene: 'Ikki kishi yozishyapti.', lines: [{ who: 'A', name: 'А́нна', ru: 'Я живу́ [в] Москв{е́}.', uz: 'Men Moskvada yashayman.' }, { who: 'B', name: 'Али́', ru: 'Я на рабо́те.', uz: 'Men ishdaman.' }], find: [choice('So\'z oxirida nima bor?', ['-а', '-е'], 1), choice('Oldida nima bor?', ['в', 'с'], 0)] },
  rules: [
    { title: '-da = в + -е', uzbek: { uz: 'Toshkent{da}', ru: '[в] Ташке́нт{е}', note: 'Ikki o\'zgarish.' }, text: 'Oldiga в, oxiriga -е.', table: { head: ['Nima?', 'Qayerda?'], rows: [['банк', '[в] ба́нк{е}'], ['Toshkent{da}', '[в] Ташке́нт{е}']] }, examples: [{ ru: 'Я [в] ба́нк{е}.', uz: 'Men bankdaman.' }], warn: 'в ni unutmang.', checks: [check, choice('Qaysi biri to\'g\'ri?', ['в шко́ле', 'шко́ле'], 0)], say: { uz: 'Men bankda ishlayman.', a: 'Я рабо́таю в ба́нке.', alt: [], why: 'в va -е.' } },
    { title: 'Harflar', text: 'Yangi harflar.', letters: [{ l: 'Ж ж', uz: 'j', tip: 'til orqada', ex: { ru: 'журна́л', uz: 'jurnal' } }, { l: 'Ы ы', uz: 'i', tip: 'til orqaga', ex: { ru: 'ры́нок', uz: 'bozor' } }], checks: [check] },
  ],
  sets: ['Joylar', 'Odamlar'],
  words: [word('банк', 'bank', 1, '[в] ба́нк{е}'), word('го́род', 'shahar', 1), word('шко́ла', 'maktab', 1), word('ры́нок', 'bozor', 1), word('врач', 'shifokor', 2), word('друг', 'do\'st', 2), word('брат', 'aka', 2), word('студе́нт', 'talaba', 2)],
  drills: [
    { type: 'choice', title: 'в yoki на?', desc: 'Tanlang.', items: [choice('Я живу́ ___ Ташке́нте.', ['в', 'на'], 0), choice('Я ___ рабо́те.', ['в', 'на'], 1)] },
    { type: 'ending', title: 'Oxiri', desc: 'Yozing.', items: [{ q: 'Я рабо́таю в ба́нк___.', a: 'е', full: 'Я рабо́таю в ба́нке.', why: '-е.' }, { q: 'А́нна в шко́л___.', a: 'е', full: 'А́нна в шко́ле.', why: '-е.' }] },
    { type: 'change', title: 'O\'zgartiring', desc: 'Yozing.', items: [{ q: 'о́фис → Я рабо́таю ...', uz: 'Men ofisda ishlayman.', a: 'Я рабо́таю в о́фисе.', alt: [], why: 'в.' }] },
    { type: 'order', title: 'Tartib', desc: 'Tuzing.', items: [{ uz: 'Men Toshkentda yashayman.', a: 'Я живу́ в Ташке́нте.', alt: [], extra: ['на'], why: 'в.' }] },
    { type: 'listen', title: 'Tinglang', desc: 'Yozing.', items: [{ a: 'Где ты живёшь?', uz: 'Sen qayerda yashaysan?', alt: [] }] },
    { type: 'translate', title: 'Tarjima', desc: 'Yozing.', items: [{ uz: 'Men bankda ishlayman.', a: 'Я рабо́таю в ба́нке.', alt: [], why: 'в.' }] },
  ],
  chain: [{ steps: [{ ru: 'Я живу́.', uz: 'Men yashayman.', add: 'kim?' }, { ru: 'Я живу́ [в] Ташке́нт{е}.', uz: 'Men Toshkentda yashayman.', add: 'qayerda?', alt: ['В Ташке́нте я живу́.'] }, { ru: 'Сейча́с я живу́ [в] Ташке́нт{е}.', uz: 'Hozir men Toshkentda yashayman.', add: 'qachon?', alt: ['Я сейча́с живу́ в Ташке́нте.'] }] }],
  own: [{ ask: 'Где вы живёте?', uz: 'Qayerda yashaysiz?', frame: 'Я живу́ в ___.', hints: ['в Самарка́нде'], must: ['жив'] }, { ask: 'Где вы сейча́с?', uz: 'Hozir qayerdasiz?', frame: 'Сейча́с я ___.', hints: ['до́ма'], must: ['я'] }],
  talk: [{ scene: 'Bekat.', you: 'Siz: bankda ishlaysiz.', bot: 'О́льга', turns: [turn('Вы живёте здесь?', 'Да, я живу́ здесь.', ['да']), turn('Где вы рабо́таете?', 'Я рабо́таю в ба́нке.', ['банке'])] },
    { scene: 'Bozor.', you: 'Siz: xaridor.', bot: 'Продаве́ц', turns: [turn('До́брый день!', 'До́брый день!')] }],
  speech: { task: 'O\'zingiz haqingizda gapiring.', plan: ['Ism', 'Joy'], model: 'Я Али́. Я живу́ [в] Каза́н{и}. Я рабо́таю [в] ба́нк{е}.', modelUz: 'Men Aliman.', rounds: [60, 45, 30], watch: ['в bormi?', 'Oxiri -е?', 'Fe\'l mosmi?'] },
  quiz: Array.from({ length: 10 }, (_, i) => ({ ...choice(`${i + 1}. Я ___ ба́нке.`, ['на', 'в'], 1), rule: 1 + i % 2 })),
};
const plain = s => s.replace(/[\u0301{}[\]]/g, '');
const drillsOf = L => L.drills.flatMap((g, gi) => g.items.map((it, i) => ({ type: g.type, it, key: `mashq.${gi}.${i}` })));
const drills = drillsOf(L);
const server = () => Object.assign(fakeServer(), { intercept: c => (c.path === '/ru/progress' ? { body: c.method === 'GET' ? { data: {}, rev: 0 } : { rev: 1 } } : null) });
const VOICE = `var said=[],calls=[],heardCb=null,recs=[];Object.assign(RuSpeech,{canSpeak:()=>true,canListen:()=>true,
  say(t,o){said.push(t);window.__end=o.onend},stop(){calls.push('stop')},free(){calls.push('free')},
  listen(o){heardCb=o;return{stop(){o.onend('',{reason:'stop'})}}},
  async record(){const h={url:null,error:null,free(){},async stop(){h.stopped=true;h.url='blob:x'+recs.length;return h.url}};recs.push(h);return h}})`;

const sample = app => { app.window.__L = JSON.stringify(L); app.run("var _f=fetch;fetch=(u,o)=>/lesson-6\\.json/.test(u)?Promise.resolve({ok:true,status:200,json:async()=>JSON.parse(__L)}):_f(u,o)"); };
async function open(step, { voice = false, storage = session(1) } = {}) {
  const app = await loadApp({ page: 'ru.html', server: server(), hash: '#bosh', storage });
  sample(app);
  if (voice) app.run(VOICE);
  await app.advance(3000);
  await go(app, step);
  return app;
}
const go = async (app, step) => { app.run(`location.hash='#dars-6/${step}'`); await app.advance(300); };
const $ = (app, s) => app.document.querySelector(s);
const $$ = (app, s) => [...app.document.querySelectorAll(s)];
const step = app => $(app, '.ru-lesson').dataset.step;
const h1 = app => plain($(app, '.ru-stage h1').textContent);
const act = (app, a) => { const b = $(app, `.ru-stage [data-act="${a}"]`); if (!b) throw new Error(`${a} tugmasi yo'q: ${h1(app)}`); b.click(); };
const main = app => $(app, '.ru-next').click();
const pick = (app, i) => $(app, `.ru-stage .option[data-i="${i}"]`).click();
const type = (app, v) => { const f = $(app, '.ru-in'); f.value = v; f.dispatchEvent(new app.window.Event('input', { bubbles: true })); };
const press = (app, key, init = {}) => app.document.activeElement.dispatchEvent(Object.assign(new app.window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })));
const state = app => JSON.parse(app.run('JSON.stringify(RuState.lesson(6))'));
const fb = app => $(app, '.ru-fb');

/* Mashqdagi ochiq savolga javob */
function solve(app, { type: t, it }, ok = true) {
  if (t === 'choice') return pick(app, ok ? it.a : (it.a + 1) % it.opts.length);
  if (t === 'order') {
    const free = () => $$(app, '.ru-bank button:not(:disabled)');
    if (!ok) free()[0].click();
    else for (const w of plain(it.a).replace(/[.!?]$/, '').split(' ').filter(w => w !== '—')) {
      const n = s => plain(s).toLowerCase().replace(/[.,!?]/g, '');
      free().find(b => n(b.textContent) === n(w)).click();
    }
    return main(app);
  }
  type(app, ok ? plain(it.a) : 'ы');
  main(app);
}

afterEach(async () => { await settle(); closeAll(); vi.restoreAllMocks(); });

/* Bir darsni boshidan natijagacha yozma o'tadi. fail: testda birinchi savol xato */
async function walk(app, L, fail) {
  const drills = drillsOf(L), talks = [].concat(L.talk || []), seq = [], see = () => { if (seq.at(-1) !== step(app)) seq.push(step(app)); };
  const ok = where => expect([where, fb(app)?.className]).toEqual([where, 'ru-fb is-ok']);
  const leave = () => { see(); expect($(app, '[data-act="over"]')).toBeTruthy(); main(app); see(); };
  see();
  expect($(app, '.ru-info').textContent).toContain('qism');
  L.intro.lines.forEach(() => main(app));
  (L.intro.find || []).forEach(f => { pick(app, f.a); main(app); });
  see();
  L.rules.forEach((r, i) => {
    if (r.uzbek || r.text) main(app);
    if (r.letters) { r.letters.forEach((l, k) => { $(app, `.ru-let[data-i="${k}"]`).click(); expect(plain($(app, '.ru-let-b').textContent)).toContain(plain(l.ex.ru).slice(0, 1)); }); main(app); }
    if (r.table?.rows?.length) main(app);
    if (r.examples?.length || r.warn) main(app);
    r.checks.forEach(c => { pick(app, c.a); ok(`qoida ${i}`); main(app); });
    if (r.say) { type(app, plain(r.say.a)); main(app); ok(`qoida ${i} ayting`); main(app); }
  });
  see();
  for (let left = L.words.length * 3, first = true; !$(app, '[data-act="over"]'); left--) {
    if (!left) throw new Error("so'zlar tugamadi");
    if ($(app, '[data-act="show"]')) { act(app, 'show'); act(app, first ? 'repeat' : 'know'); first = false; continue; }
    const w = L.words.find(x => $(app, '.ru-card-w') ? plain(x.ru) === plain($(app, '.ru-card-w').textContent) : x.uz === $(app, '.ru-q').textContent);
    if ($(app, '.ru-in')) { type(app, plain(w.ru)); main(app); } else $$(app, '.option').find(o => o.textContent === w.uz).click();
    ok(w.ru); main(app);
  }
  leave();
  for (const x of drills) { solve(app, x); ok(x.key); main(app); }
  leave();
  if (L.chain?.length) {
    for (const c of L.chain) c.steps.forEach((s, i) => {
      if (i) expect($(app, '.ru-in').value).toBe(plain(c.steps[i - 1].ru).replace(/[.!?]$/, '') + ' ');
      type(app, plain(s.ru)); main(app); ok('zanjir ' + s.ru); main(app);
    });
    leave();
  }
  if (L.own?.length) { for (const o of L.own) { if ($(app, '.ru-hints button')) $(app, '.ru-hints button').click(); else type(app, 'Да, я.'); expect($(app, '.ru-in').value).not.toMatch(/_|(^| )в в /); main(app); expect($$(app, '.ru-cmp > div')).toHaveLength(2); main(app); } leave(); }
  if (talks.length) { for (const t of talks.flatMap(t => t.turns)) { type(app, plain(t.a)); main(app); ok('suhbat ' + t.a); main(app); } leave(); }
  if (L.speech) {
    for (const s of L.speech.rounds) { main(app); await app.advance(s * 1000 + 500); expect($$(app, '.ru-tick')).toHaveLength(L.speech.watch.length); main(app); }
    leave();
  }
  L.quiz.forEach((q, i) => { pick(app, fail && !i ? (q.a + 1) % q.opts.length : q.a); main(app); });
  see();
  return seq;
}
const ALL = ['kirish', 'qoida', 'sozlar', 'mashq', 'zanjir', 'ozim', 'suhbat', 'nutq', 'test', 'natija'];

describe('butun dars', () => {
  it('ovoz va mikrofonsiz boshidan natijagacha yozma o\'tiladi', async () => {
    const app = await open('kirish');
    expect($(app, '.ru-info').textContent).toBe('≈35 daqiqa, 3 qism');
    expect($(app, '.ru-side .note').textContent).toContain('ovoz');
    expect(await walk(app, L, true)).toEqual(ALL);
    expect($(app, '.ru-score').textContent).toBe('90%');
    expect($$(app, '.ru-can li')).toHaveLength(L.goals.length);
    expect($$(app, '.ru-miss li')).toHaveLength(1);
    expect(state(app)).toMatchObject({ step: 'natija', done: true, score: 90, talk: 100 });
    expect(state(app).ans).toMatchObject({ 'sozlar.0': '3', 'qoida.0.s': '1', 'suhbat.2': '1' });
    main(app); await app.advance(300);
    expect(app.window.location.hash).toBe('#bosh');
    expect(app.errors).toEqual([]);
  }, 20000);

  it('chain, own, talk, speech yo\'q dars: bosqichlar yo\'lda ham yo\'q, id satr', async () => {
    const app = await open('kirish'), { chain, own, talk, speech, ...rest } = L, small = { ...rest, id: '0a' };
    app.window.__S = JSON.stringify(small);
    app.run("RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'suhbat',onStep(s){window.__step=s}})");
    expect([step(app), app.run('__step')]).toEqual(['test', 'test']);
    expect($(app, '.ru-name').textContent).toContain('Tayyorgarlik');
    $(app, '[data-act="step"][data-step="kirish"]').click();
    expect($$(app, '.ru-track button')).toHaveLength(6);
    expect($$(app, '.ru-track-g')).toHaveLength(3);
    expect(await walk(app, small)).toEqual(['kirish', 'qoida', 'sozlar', 'mashq', 'test', 'natija']);
    expect(JSON.parse(app.run("JSON.stringify(RuState.lesson('0a'))"))).toMatchObject({ done: true, score: 100 });
    expect(app.errors).toEqual([]);
  }, 20000);

  for (const f of fs.readdirSync(new URL('../data/ru/', import.meta.url)).filter(f => /^lesson-.+\.json$/.test(f))) it(`haqiqiy dars oxirigacha: ${f}`, async () => {
    const real = JSON.parse(fs.readFileSync(new URL('../data/ru/' + f, import.meta.url))), app = await open('kirish');
    app.window.__S = JSON.stringify(real);
    app.run("RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'kirish'})");
    const seq = await walk(app, real);
    expect(seq[0] + seq.at(-1)).toBe('kirishnatija');
    expect($(app, '.ru-score').textContent).toBe('100%');
    expect(app.errors).toEqual([]);
  }, 20000);

  it('takrorlash ekrani har xato javob kalitini savolga aylantira oladi', async () => {
    const app = await open('test');
    pick(app, (L.quiz[0].a + 1) % L.quiz[0].opts.length);
    await go(app, 'zanjir'); act(app, 'show');
    await go(app, 'sozlar'); act(app, 'show'); act(app, 'repeat');
    await go(app, 'mashq'); act(app, 'skip');
    await go(app, 'kirish');
    const keys = Object.entries(state(app).ans).filter(([, v]) => v !== '1').map(([k]) => k);
    expect(keys.sort()).toEqual(['mashq.0.0', 'sozlar.0', 'test.0', 'zanjir.0.0']);
    await app.advance(864e5);
    app.run("location.hash='#takror'"); await app.advance(500);
    expect($(app, '.rut-count').textContent).toContain('4');
  });
});

describe('mashq', () => {
  it('xato savol oxirida bir marta qaytadi, farq so\'zlar belgilanadi', async () => {
    const app = await open('mashq');
    drills.forEach((x, i) => {
      solve(app, x, i !== 1);
      if (i === 1) {
        expect(fb(app).className).toContain('is-bad');
        expect($(app, '.ru-w.is-bad').textContent).toContain(plain(x.it.opts[(x.it.a + 1) % 2]));
        expect($(app, '.ru-w.is-ok').textContent).toBe(x.it.opts[x.it.a]);
        expect($(app, '.ru-why').textContent).not.toBe('');
        expect($(app, '.ru-again')).toBeTruthy();
        expect($(app, '.ru-gap.is-ok').textContent).toBe(x.it.opts[x.it.a]);
      }
      main(app);
    });
    expect(h1(app)).toBe('Yana bir marta');
    solve(app, drills[1]);
    expect(state(app).ans[drills[1].key]).toBe('3');
    main(app);
    expect(h1(app)).toBe('Mashq tugadi');
    expect($(app, '.ru-main').textContent).toContain('1 / 1');
  });

  it("qo'shimcha o'rniga butun so'z yozilsa qabul, xatosi to'liq gapda ko'rinadi", async () => {
    const app = await open('mashq');
    const at = drills.findIndex(x => x.type === 'ending'), { it } = drills[at];
    app.run(`RuState.draft(6,'mashq',{pos:${at},v:{}})`); await go(app, 'kirish'); await go(app, 'mashq');
    type(app, 'у'); main(app);
    expect(fb(app).className).toContain('is-bad');
    expect(plain($(app, '.ru-diff').textContent)).toContain(plain(it.q.replace('___', 'у')).split(' ').pop().replace('.', ''));
    main(app);
    const next = drills[at + 1].it, word = plain(next.full).split(' ').find((w, i) => w !== plain(next.q).split(' ')[i]).replace(/[.!?]/, '');
    type(app, word); main(app);
    expect(fb(app).className).toContain('is-ok');
  });

  it('bo\'sh va lotincha javob xato hisoblanmaydi', async () => {
    const app = await open('zanjir');
    main(app);
    expect($(app, '.ru-lat').textContent).toContain('yozing');
    type(app, 'Ya jivu');
    expect($(app, '.ru-lat').hidden).toBe(false);
    main(app);
    expect(fb(app)).toBeNull();
    expect(state(app).ans).toEqual({});
  });
});

describe('mayda bo\'laklar', () => {
  it('qoida kartasi bittadan ochiladi, oxirida o\'zi aytadi: xatoda sabab, keyin qayta urinish', async () => {
    const app = await open('qoida', { voice: true }), now = () => $(app, '.ru-parts .is-now b').textContent;
    const seen = [now()];
    for (let i = 0; i < 2; i++) { main(app); seen.push(now()); }
    main(app); seen.push(now()); pick(app, 0);
    expect($(app, '.ru-next')).toBeNull();
    pick(app, 1); main(app); pick(app, 0); main(app); seen.push(now());
    expect(seen).toEqual(['Tushuntirish', 'Misol', 'Misol', 'Tekshiruv', 'Ayting']);
    type(app, 'Я работаю банке'); main(app);
    expect(fb(app).className).toContain('is-bad');
    expect($(app, '.ru-tip').textContent).toContain('в');
    // Ovoz bilan ham tushib qolgan в kechirilmaydi: shu qoidaning o'zi
    act(app, 'mic'); app.run("heardCb.onresult('я работаю банке',true);heardCb.onend('я работаю банке',{reason:'silence'})"); main(app);
    expect(fb(app).className).toContain('is-bad');
    type(app, 'Я работаю в банке'); main(app);
    expect(fb(app).className).toContain('is-ok');
    expect(state(app).ans).toMatchObject({ 'qoida.0.0': '3', 'qoida.0.1': '1', 'qoida.0.s': '3' });
    main(app); main(app);
    $(app, '.ru-let').click();
    expect(app.run('said.at(-1)')).toBe('журна́л'); // harf nomi emas, misol so'z
    expect($(app, '.ru-let-b .ru-end').textContent).toBe('ж');
    expect($(app, '.ru-let-b').textContent).toContain('til orqada');
  });

  it("so'zlar to'plam bo'yicha: kartalar, shu to'plamdan mashq, keyin keyingisi", async () => {
    const app = await open('sozlar'), asked = [];
    for (let i = 0; i < 4; i++) { act(app, 'show'); act(app, 'know'); }
    expect($(app, '.ru-parts .is-now').textContent).toContain('Joylar');
    while (!$(app, '[data-act="show"]')) { act(app, 'skip'); asked.push(+Object.keys(state(app).ans).length); main(app); }
    expect(asked).toHaveLength(6);
    expect(Object.keys(state(app).ans).sort()).toEqual(['sozlar.0', 'sozlar.1', 'sozlar.2', 'sozlar.3']);
    expect($(app, '.ru-parts .is-now').textContent).toContain('Odamlar');
    expect(state(app).at).toBe(100);
  });

  it("belgilar rangga aylanadi, matn, ovoz va aria'da qolmaydi", async () => {
    const app = await open('kirish', { voice: true });
    expect($(app, '.ru-dlg .ru-end').textContent).toBe('е́');
    expect($(app, '.ru-dlg .ru-prep').textContent).toBe('в');
    main(app); expect($(app, '.ru-dlg li:nth-child(2) mark')).toBeNull(); // belgisiz matnda taxmin yo'q
    $(app, '.ru-say').click();
    expect(app.run('said.at(-1)')).toBe('Я живу́ в Москве́.');
    for (const s of ALL.slice(0, 9)) { await go(app, s); expect([s, $(app, '.ru-lesson').outerHTML.match(/[{}]|\[[а-я]/i)]).toEqual([s, null]); }
  });

  it('qism oxirida dam olish: "Bugunga yetadi" bosh sahifaga, keyingi bosqichdan davom etadi', async () => {
    const app = await open('kirish');
    app.run("RuState.draft(6,'sozlar',{pos:200,v:{}})"); await go(app, 'sozlar');
    expect($(app, '.ru-rest').textContent).toContain('1-qism tugadi');
    expect($(app, '.ru-rest').textContent).toContain("8 ta yangi so'z");
    act(app, 'stopday'); await app.advance(300);
    expect(app.window.location.hash).toBe('#bosh');
    expect(state(app).step).toBe('mashq');
    app.run("location.hash='#dars-6'"); await app.advance(500);
    expect(step(app)).toBe('mashq');
  });
});

describe('buzilgan yoki eski qoralama', () => {
  const files = fs.readdirSync(new URL('../data/ru/', import.meta.url)).filter(f => /^lesson-.+\.json$/.test(f));
  /* Takrorlanadigan "tasodif": yiqilsa o'sha urug' bilan qayta chiqadi */
  const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const junk = r => {
    const some = [0, 1, 2, 7, 11, 25, 99, 100, 105, 206, 301, 999, -3, 1.5, 'x', '', null, true, [], {}, [99, 0], [[99, 0], [98, 1]], [[0, 0], [1, 1], [2, 0]], [0, 500, -1, null, 'a'], [null, { t: null }], { res: null }, { res: {} },
      { res: { ok: false, diff: { given: [null], right: 5 } }, given: 'а' }, { res: { ok: false, tip: 7 }, given: 3 }, { shown: 1 }, { 0: 99, 1: 1, 77: 0 }, { '0.0': 99, '9.9': 0, x: 1 }, { o0: 5, w7: null, n0: {} }];
    const any = () => some[Math.floor(r() * some.length)], d = {};
    for (const k of ['pos', 'v', 'cur', 'miss', 'pick', 'rep', 'quiz', 'set', 'open', 'c', 'let', 'ret', 'tries', 'said', 'good', 'help', 'uz', 'show', 'tick', 'over', 'write', 'a', 'n', 'score', 'f0', 'f1', 'seen']) if (r() < .7) d[k] = any();
    if (r() < .6) d.pos = Math.floor(r() * 60) + (r() < .3 ? 100 * Math.floor(r() * 5) : 0);
    return r() < .05 ? any() : d;
  };

  it('hamma darsning har bosqichi ochiladi va bosiladi', async () => {
    const app = await open('kirish'), bad = [];
    app.run("RuLesson.unmount();window.__try=(l,s,d,at)=>{const id=l.id;RuState.setStep(id,s,at);RuState.draft(id,s,d);RuState.draft(id,'_yol',d);if(s==='natija')RuState.draft(id,'test',d);RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),l,{step:s,onExit(){}});const el=document.querySelector('.ru-stage'),t=el.textContent;if(!t.trim()||/undefined|NaN|\\[object/.test(t))throw new Error('matn: '+t.slice(0,80));(el.querySelector('.ru-next')||el.querySelector('.option')||el.querySelector('[data-act]')).click()}");
    files.forEach((f, fi) => {
      app.window.__S = readFile(new URL('../data/ru/' + f, import.meta.url), 'utf8'); app.run('window.__l=JSON.parse(__S)');
      ALL.forEach((s, si) => { for (let k = 1; k <= 2; k++) {
        const r = dice(1 + fi * 1000 + si * 50 + k), d = junk(r);
        app.window.__D = JSON.stringify(d === '' ? 0 : d);
        try { app.run(`__try(__l,'${s}',JSON.parse(__D),${Math.floor(r() * 400)})`); } catch (e) { bad.push(`${f} ${s} ${k}: ${e.message} ${app.window.__D.slice(0, 200)}`); }
      } });
    });
    await app.advance(500);
    expect(files.length).toBeGreaterThan(5);
    expect(bad).toEqual([]);
    expect(app.errors).toEqual([]);
  }, 60000);

  it("savollar kamaysa joyi va yaroqli javoblari qoladi, yo'q savollar tashlanadi", async () => {
    const app = await open('kirish'), draft = (s, d) => app.run(`RuState.draft(6,'${s}',${JSON.stringify(d)})`), num = () => $(app, '.ru-meta .num').textContent;
    draft('mashq', { pos: 8, miss: [1, 99], v: {} }); await go(app, 'mashq');
    expect(num()).toBe(`${drills.length + 1} / ${drills.length + 1}`);
    draft('sozlar', { pos: 5, set: 0, rep: [1, 50], quiz: [[99, 0], [98, 0]], v: {} }); await go(app, 'sozlar');
    expect($(app, '.ru-stage h1').textContent).toBe("Ma'nosini tanlang");
    draft('test', { pos: 15, a: { 0: 1, 1: 1, 30: 0, 2: 9 }, v: {} }); await go(app, 'test');
    expect(num()).toBe('3 / 10');
    expect(state(app).done).toBeFalsy();
  });

  it("bir xil xabar ekran o'quvchiga qayta aytiladi: avval bo'shaydi", async () => {
    const app = await open('qoida'), said = [];
    app.run("RuState.draft(6,'qoida',{pos:3,v:{}})"); await go(app, 'kirish'); await go(app, 'qoida');
    for (let i = 0; i < 2; i++) { pick(app, 0); said.push($(app, '#ruLive').textContent); await app.advance(100); said.push($(app, '#ruLive').textContent); }
    expect(said).toEqual(['', "Xato, yana urinib ko'ring", '', "Xato, yana urinib ko'ring"]);
  });
});

describe('sabab va keyingi dars', () => {
  it("keyingi dars tayyor bo'lsa natijadan o'shanga o'tadi", async () => {
    ready = ['6', '7'];
    const app = await open('kirish');
    app.run("RuState.finish(6,90);RuState.draft(6,'test',{pos:0,v:{},score:90})"); await go(app, 'natija');
    expect($(app, '.ru-next').textContent).toContain('Keyingi dars');
    main(app); await app.advance(300);
    expect(app.window.location.hash).toContain('#dars-7');
  });

  it("bir nechta suhbat: oxirgi javobdan keyin keyingi suhbat, o'z sahnasi bilan", async () => {
    const app = await open('suhbat');
    for (const t of L.talk[0].turns) { type(app, plain(t.a)); main(app); if (t === L.talk[0].turns[1]) expect($(app, '.ru-next').textContent).toBe('Keyingi suhbat'); main(app); }
    expect($(app, '.ru-meta').textContent).toContain('2-suhbat, jami 2');
    expect($(app, '.ru-scene').textContent).toContain('Bozor.');
    expect($$(app, '.ru-dlg li')).toHaveLength(1);
  });

  it("rod belgisi 2-darsdan boshlab ko'rinadi", async () => {
    const app = await open('kirish'); app.window.__S = JSON.stringify(L);
    const badge = id => { app.run(`RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),{...JSON.parse(__S),id:${JSON.stringify(id)}},{step:'sozlar'})`); return $(app, '.ru-g')?.textContent || ''; };
    expect(['0a', '0b', 1, 2, 6].map(badge)).toEqual(['', '', '', 'erkak rod', 'erkak rod']);
  });


  it("tip bo'sh bo'lsa ham xato izohsiz qolmaydi", async () => {
    const app = await open('qoida'), tip = () => ($(app, '.ru-tip') || $(app, '.ru-why')).textContent;
    app.run("RuCheck.check=(o=>(...a)=>({...o(...a),tip:''}))(RuCheck.check)");
    app.run("RuState.draft(6,'qoida',{pos:5,v:{}})"); await go(app, 'zanjir'); await go(app, 'qoida');
    type(app, 'Я работаю банк'); main(app);
    expect(tip()).toBe('в va -е.');
    await go(app, 'zanjir'); type(app, 'Я работаю.'); main(app);
    expect(tip()).toContain("so'z");
    await go(app, 'suhbat'); type(app, 'кот'); main(app);
    expect(tip()).toContain('yordamni oching');
    for (const x of drills) {
      app.run(`RuState.draft(6,'mashq',{pos:${drills.indexOf(x)},v:{}})`); await go(app, 'zanjir'); await go(app, 'mashq');
      solve(app, x, false); expect([x.key, /[а-яa-z]/i.test(tip())]).toEqual([x.key, true]);
    }
    expect(app.errors).toEqual([]);
  });

  it("o'tilgan darsda asosiy tugma keyingi darsga, u bo'lmasa bosh sahifaga", async () => {
    const app = await open('kirish');
    app.window.__S = JSON.stringify(L);
    const show = (score, nx) => app.run(`RuLesson.unmount();RuState.draft(6,'test',{pos:0,v:{},score:${score}});window.__out=[];RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'natija',next:()=>(${nx}),onExit:x=>__out.push(x)})`);
    const nx = "{id:7,label:'7-dars',title:'Куда́?'}";
    show(90, nx);
    expect($(app, '.ru-next').textContent).toBe('Keyingi dars: Куда́?');
    expect($(app, '.btn-2').textContent).toBe('Bosh sahifaga');
    main(app); expect(app.run('__out.join()')).toBe('next');
    show(90, nx); act(app, 'exit'); expect(app.run('JSON.stringify(__out)')).toBe('[null]');
    show(90, 'null'); expect($(app, '.ru-next').textContent).toBe('Bosh sahifaga');
    show(50, nx); expect($(app, '.ru-next').textContent).toBe('Testni qayta topshirish');
  });
});

describe('ruscha klaviatura', () => {
  it('ekran tugmalari kursor joyiga yozadi, ochiqda fizik lotin tugmalari ham ruscha', async () => {
    const app = await open('zanjir');
    act(app, 'kb');
    expect($(app, '#ruKb').hidden).toBe(false);
    const key = c => $(app, `.ru-key[data-c="${c}"]`).click();
    key('я'); key(' '); key('ж');
    $(app, '.ru-in').setSelectionRange(1, 1); key('х');
    expect($(app, '.ru-in').value).toBe('ях ж');
    act(app, 'del');
    $(app, '.ru-in').setSelectionRange(3, 3);
    for (const [code, k] of [['KeyB', 'b'], ['KeyD', 'd'], ['KeyE', 'e']]) press(app, k, { code });
    expect($(app, '.ru-in').value).toBe('я живу');
    press(app, 'Enter');
    expect(fb(app).className).toContain('is-ok');
    act(app, 'next');
    expect($(app, '#ruKb').hidden).toBe(false);
  });

  it("-е va -и qo'shimchasi hamda в/на ajratiladi", async () => {
    const app = await open('nutq');
    $(app, '.ru-next').click(); await app.advance(61000);
    expect($$(app, '.ru-model .ru-prep').length).toBe($$(app, '.ru-model .ru-end').length);
    expect($$(app, '.ru-model .ru-end').map(e => plain(e.textContent))).toContain('и');
  });

  it('variant raqam bilan tanlanadi, Enter keyingisiga o\'tkazadi, Esc bosqichlarni yopadi', async () => {
    const app = await open('mashq');
    press(app, String(drills[0].it.a + 1));
    expect(fb(app).className).toContain('is-ok');
    expect(app.document.activeElement.dataset.act).toBe('next');
    $(app, '[data-act=track]').click();
    expect($(app, '#ruTrack').hidden).toBe(false);
    press(app, 'Escape');
    expect($(app, '#ruTrack').hidden).toBe(true);
    expect(app.document.activeElement.className).toBe('ru-line');
  });
});

describe('zanjir, o\'zim haqimda, suhbat', () => {
  it("zanjirda boshqa tartib (alt) va faqat yangi qism qabul, xatoda qadam o'tmaydi", async () => {
    const app = await open('zanjir'), c = L.chain[0].steps;
    type(app, plain(c[0].ru)); main(app); main(app);
    type(app, 'Я живу в Ташкент'); main(app);
    expect(fb(app).className).not.toContain('is-ok');
    expect($(app, '.ru-in').value).toBe('Я живу в Ташкент');
    type(app, 'в Ташкенте'); main(app);
    expect(fb(app).className).toContain('is-ok');
    expect(state(app).ans['zanjir.0.1']).toBe('3');
    main(app);
    type(app, plain(c[2].alt[0])); main(app);
    expect(fb(app).className).toContain('is-ok');
  });

  it("o'zi haqida qisqa javobga xato deyilmaydi, faqat maslahat", async () => {
    const app = await open('ozim');
    expect(plain($(app, '.ru-frame').textContent)).toBe(plain(L.own[0].frame));
    type(app, plain(L.own[0].ask)); main(app);
    expect($(app, '.ru-cmp')).toBeNull();
    expect($(app, '.ru-lat').textContent).toContain("savolning o'zi");
    type(app, 'В Самарканде.'); main(app);
    expect(fb(app)).toBeNull();
    expect($(app, '.ru-side').textContent).toContain("Qisqa javob ham to'g'ri");
    act(app, 'fix');
    expect($(app, '.ru-in').value).toBe('В Самарканде.');
  });

  it("suhbatda tushunarli javob qabul, eshitilmagan so'z aytiladi; yordam bosqichma-bosqich", async () => {
    const app = await open('suhbat', { voice: true }), T = L.talk[0].turns;
    expect(app.run('said.at(-1)')).toBe(T[0].bot);
    expect($$(app, '.ru-help-i')).toHaveLength(1);
    act(app, 'help'); act(app, 'help');
    expect(plain($(app, '.ru-help').textContent)).toContain(plain(T[0].a));
    act(app, 'told');
    // Ovoz bilan: natija maydonga tushadi
    act(app, 'mic');
    app.run("heardCb.onresult('я работаю банке',true);heardCb.onend('я работаю банке',{reason:'silence'})");
    expect($(app, '.ru-in').value).toBe('я работаю банке');
    main(app);
    expect(fb(app).className).toContain('is-near');
    expect($(app, '.ru-tip').textContent).toContain('«в» eshitilmadi');
    expect($(app, '.ru-fb .ru-say').dataset.text).toBe(T[1].a);
    main(app);
    type(app, 'нет'); main(app);
    expect(fb(app).className).toContain('is-bad');
    expect($(app, '.ru-in')).toBeTruthy();
    expect(Object.keys(state(app).ans)).toEqual(['suhbat.1']);
  });
});

describe('joy va tozalash', () => {
  it('sahifa yangilansa joy, yarim javob va ochiq izoh qaytadi', async () => {
    let app = await open('zanjir');
    type(app, plain(L.chain[0].steps[0].ru)); main(app); main(app);
    type(app, 'Я живу в');
    app = await app.reopen({ hash: '#bosh' }); sample(app); await go(app, 'zanjir'); await app.advance(3000);
    expect($(app, '.ru-in').value).toBe('Я живу в');
    await go(app, 'mashq'); pick(app, (drills[0].it.a + 1) % 2);
    app = await app.reopen({ hash: '#bosh' }); sample(app); await go(app, 'mashq'); await app.advance(3000);
    expect(fb(app).className).toContain('is-bad');
    main(app);
    expect($(app, '.ru-meta .num').textContent).toBe(`2 / ${drills.length + 1}`);
  });

  it('nutq: yozib olinadi, qayta eshitiladi; darsdan chiqilsa taymer va yozuv to\'xtaydi', async () => {
    const app = await open('nutq', { voice: true });
    main(app); await app.advance(2000);
    main(app); await app.advance(10);
    expect($(app, '.ru-audio').getAttribute('src')).toBe('blob:x1');
    expect($(app, '.ru-model').open).toBe(true);
    main(app);
    main(app); await app.advance(2000);
    app.run("calls.length=0;location.hash='#bosh'"); await app.advance(300);
    expect(app.run('recs[1].stopped')).toBe(true);
    expect(app.run('calls')).toContain('free');
    await app.advance(60000);
    expect(app.errors).toEqual([]);
  });

  it('ovoz kechikib topilsa tugmalar chiqadi, yozilgani va fokus qoladi', async () => {
    const app = await open('kirish');
    app.run('var changed;RuSpeech.on=fn=>{changed=fn;return()=>{}}');
    app.run("location.hash='#bosh'"); await app.advance(300);
    await go(app, 'zanjir');
    type(app, 'Я жи'); $(app, '.ru-in').setSelectionRange(2, 2);
    expect($(app, '.ru-mic')).toBeNull();
    app.run('RuSpeech.canListen=()=>true;changed()'); await app.advance(50);
    expect($(app, '.ru-mic')).toBeTruthy();
    expect($(app, '.ru-in').value).toBe('Я жи');
    expect(app.document.activeElement).toBe($(app, '.ru-in'));
    expect($(app, '.ru-in').selectionStart).toBe(2);
  });
});

describe('test va natija', () => {
  it('80% dan past bo\'lsa dars tugamaydi, qoidaga borib qaytiladi, qayta topshiriladi', async () => {
    const app = await open('test');
    pick(app, (L.quiz[0].a + 1) % L.quiz[0].opts.length);
    act(app, 'rule'); await app.advance(300);
    expect(step(app)).toBe('qoida');
    expect($(app, '.ru-meta .num').textContent).toBe(`${L.quiz[0].rule} / ${L.rules.length}`);
    expect($(app, '.ru-vs')).toBeTruthy();
    act(app, 'ret'); await app.advance(300);
    expect(fb(app).className).toContain('is-bad');
    main(app);
    L.quiz.slice(1).forEach((q, i) => { pick(app, i < 2 ? (q.a + 1) % q.opts.length : q.a); main(app); });
    expect($(app, '.ru-score').textContent).toBe('70%');
    expect(state(app).done).toBe(false);
    act(app, 'retry');
    expect(step(app)).toBe('test');
    for (let i = 0; i < L.quiz.length; i++) { const q = L.quiz[(i + 3) % L.quiz.length]; pick(app, q.a); main(app); }
    expect($(app, '.ru-score').textContent).toBe('100%');
    expect(state(app)).toMatchObject({ done: true, score: 100 });
  });

  it('test topshirilmagan bo\'lsa natija testga yuboradi; ruscha matn lang="ru" bilan', async () => {
    const app = await open('natija');
    expect(h1(app)).toContain('testdan keyin');
    act(app, 'test');
    expect(step(app)).toBe('test');
    for (const s of ['kirish', 'qoida', 'sozlar', 'mashq', 'zanjir', 'ozim', 'suhbat', 'nutq', 'test']) {
      await go(app, s);
      const w = app.document.createTreeWalker($(app, '.ru-stage'), 4), bad = [];
      while (w.nextNode()) if (/[а-яё]{2}/i.test(w.currentNode.data) && !w.currentNode.parentElement.closest('[lang=ru]')) bad.push(w.currentNode.data);
      expect([s, bad]).toEqual([s, []]);
      expect($$(app, '.ru-stage h1')).toHaveLength(1);
      expect($$(app, '.ru-stage .ru-next').length).toBeLessThanOrEqual(1);
      expect($$(app, '.ru-lesson button').filter(b => !b.textContent.trim() && !b.getAttribute('aria-label'))).toEqual([]);
    }
  });
});
