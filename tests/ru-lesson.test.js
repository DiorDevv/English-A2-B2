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
    if (!String(file).endsWith('data/ru/course.json')) return readFile(file, ...rest);
    const course = JSON.parse(readFile(new URL('./helpers/ru-course-eski.json', import.meta.url), 'utf8')); // namuna darsi eski kursdagi 6-dars o'rnida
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
/* Har guruhda 4 tadan savol: asosiy va qo'shimcha */
const BIGGER = L => L.drills.map(g => ({ ...g, items: Array.from({ length: 4 }, (_, i) => g.items[i % g.items.length]) }));
const plain = s => s.replace(/[\u0301{}[\]]/g, '');
const drillsOf = L => L.drills.flatMap((g, gi) => g.items.map((it, i) => ({ type: g.type, it, key: `mashq.${gi}.${i}` })));
const drills = drillsOf(L);
/* Darsdagi (majburiy) savollar: har guruhdan 2 ta, tanlash va birinchi tarjimada 3 ta. Kutilgani shu yerda alohida yozilgan */
const coreOf = L => { const tr = L.drills.findIndex(g => g.type === 'translate'); return L.drills.flatMap((g, gi) => g.items.slice(0, g.type === 'choice' || gi === tr ? 3 : 2).map((it, i) => ({ type: g.type, it, key: `mashq.${gi}.${i}` }))); };
const nowOn = app => $(app, '.ru-line .is-now').textContent.replace(', tugagan', '');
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
const num = app => $(app, '.ru-line .num').textContent;
/* Qoidaning tekshiruv ekrani: k-savol, uning varianti va izohi */
const item = (app, k) => $$(app, '.ru-check')[k];
const tick = (app, k, i) => item(app, k).querySelector(`.option[data-i="${i}"]`).click();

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

/* So'zlar sahifasidagi joriy savol: so'zi va javobi */
function answerWord(app, L, ok = true) {
  const li = $(app, '.ru-check.is-now'), ask = li.querySelector('.ru-ask');
  const w = L.words.find(x => ask ? plain(x.ru) === plain(ask.textContent) : li.querySelector('.ru-check-q').textContent === 'Ruscha yozing' + x.uz);
  if (li.querySelector('.ru-in')) { type(app, ok ? plain(w.ru) : 'ы'); act(app, 'check'); } else [...li.querySelectorAll('.option')].find(o => (o.textContent === w.uz) === ok).click();
  return w;
}
/* Zanjirning hamma qadami shu sahifada: oxirgisidan keyin bitta "Davom etish" */
function chainSteps(app, c) {
  c.steps.forEach((s, i) => {
    if (i) expect($(app, '.ru-in').value).toBe(plain(c.steps[i - 1].ru).replace(/[.!?]$/, '') + ' ');
    type(app, plain(s.ru)); main(app); expect([s.ru, fb(app)?.className]).toEqual([s.ru, 'ru-fb is-ok']);
  });
  main(app);
}

/* Bir darsni boshidan natijagacha yozma o'tadi. fail: testda birinchi savol xato */
async function walk(app, L, fail) {
  const drills = coreOf(L), talks = [].concat(L.talk || []), seq = [], see = () => { if (seq.at(-1) !== step(app)) seq.push(step(app)); };
  const ok = where => expect([where, fb(app)?.className]).toEqual([where, 'ru-fb is-ok']);
  /* Alohida yakun sahifasi faqat Mashq va Gapirishda. Qoida va so'zlar oxirgi sahifaning tugmasi bilan tugaydi */
  const over = to => { expect($(app, '.ru-rest')).toBeNull(); expect($(app, '.ru-next').textContent).toBe('Davom etish: ' + to); expect($(app, '[data-act=stopday]')).toBeTruthy(); main(app); see(); };
  const leave = name => { see(); expect([name, !!$(app, '.ru-rest'), nowOn(app)]).toEqual([name, true, name]); expect($(app, '.ru-next').textContent).toMatch(/^Davom etish: /); main(app); see(); };
  const inside = () => { see(); expect($(app, '.ru-rest')).toBeNull(); };
  see();
  const rows = (list, where) => list.forEach((c, k) => { tick(app, k, c.a); expect([where, k, item(app, k).className, item(app, k).querySelector('.ru-fb').className]).toEqual([where, k, 'ru-check is-ok', 'ru-fb is-ok']); });
  if (L.theory) {
    const S = L.theory.sections, n = k => S.flatMap(s => s.blocks).filter(b => b[k] != null).length;
    expect([$$(app, '.ru-th-s h2').length, $$(app, '.ru-toc li').length, $$(app, '.ru-th-s .ru-tb').length, $$(app, '.ru-th-s .ru-ex').length, $$(app, '.ru-th-s .note').length, $$(app, '.ru-th-l').length]).toEqual([S.length, S.length, n('table'), n('ex') + n('dialog'), n('warn') + n('note'), n('list')]);
    expect([$$(app, '.ru-dl').length, $$(app, '.ru-daf').length, $$(app, '.ru-warm li').length]).toEqual([n('dialog'), n('daftar'), (L.theory.warm || []).length]);
    expect($$(app, '.ru-g-i')).toHaveLength(S.flatMap(s => s.blocks).flatMap(b => b.groups || []).flatMap(g => g.items).length);
    expect($(app, '.ru-stage').textContent).not.toMatch(/[{}[\]]|undefined/);
    expect([$$(app, '.ru-act button').length, $(app, '.ru-next').textContent]).toEqual([1, "So'zlarga o'tish"]);
    main(app); see();
  } else {
  expect($(app, '.ru-info').textContent).toContain("bo'lim");
  expect($$(app, '.ru-dlg li')).toHaveLength(L.intro.lines.length);
  rows(L.intro.find || [], 'kirish'); main(app);
  see();
  L.rules.forEach((r, i) => {
    expect([num(app), !!$(app, '.ru-vs'), $$(app, '.ru-tb tbody tr').length, $$(app, '.ru-ex li').length, !!$(app, '.note.is-warn')]).toEqual([`${i + 1} / ${L.rules.length}`, !!r.uzbek, r.table?.rows?.length || 0, r.examples?.length || 0, !!r.warn]);
    (r.letters || []).forEach((l, k) => { $(app, `.ru-let[data-i="${k}"]`).click(); expect(plain($(app, '.ru-let-b').textContent)).toContain(plain(l.ex.ru).slice(0, 1)); });
    expect($$(app, '.ru-check')).toHaveLength(r.checks.length + !!r.say);
    rows(r.checks, `qoida ${i}`);
    if (r.say) { expect($(app, '.ru-next')).toBeNull(); type(app, plain(r.say.a)); act(app, 'check'); expect([i, item(app, r.checks.length).className]).toEqual([i, 'ru-check is-ok is-say']); }
    if (i < L.rules.length - 1) main(app);
  });
  over("So'zlar");
  }
  const words = () => app.run(`Object.keys(RuState.lesson(${JSON.stringify(L.id)}).ans).filter(k=>/^sozlar/.test(k)).length`), sets = Object.values(Object.groupBy(L.words, w => w.set));
  let asked = 0;
  sets.forEach((set, k) => {
    expect($$(app, '.ru-words > li')).toHaveLength(set.length);
    if (!k) $$(app, '.ru-w-k')[1].click();
    main(app);
    expect($$(app, '.ru-check')).toHaveLength(4);
    for (let i = 0; i < 4; i++) { const w = answerWord(app, L); expect([w.ru, item(app, i).className.includes('is-ok')]).toEqual([w.ru, true]); expect(words()).toBe(++asked); } // har savol yangi so'z
    if (k < sets.length - 1) main(app);
  });
  over('Mashq');
  for (const x of drills) { solve(app, x); ok(x.key); main(app); }
  if (L.chain?.length) { inside(); chainSteps(app, L.chain[0]); }
  const spare = drillsOf(L).length - drills.length + (L.chain || []).slice(1).reduce((n, c) => n + c.steps.length, 0);
  expect($(app, '[data-act=more]')?.textContent).toBe(spare ? `Qo'shimcha mashq: ${spare} savol` : undefined);
  leave('Mashq');
  if (L.own?.length) { for (const o of L.own) { if ($(app, '.ru-hints button')) $(app, '.ru-hints button').click(); else type(app, 'Да, я.'); expect($(app, '.ru-in').value).not.toMatch(/_|(^| )в в /); main(app); expect($$(app, '.ru-cmp > div')).toHaveLength(2); main(app); } inside(); }
  if (talks.length) { for (const t of talks.flatMap(t => t.turns)) { type(app, plain(t.a)); main(app); ok('suhbat ' + t.a); main(app); } if (L.speech) inside(); }
  if (L.speech) {
    for (const s of L.speech.rounds) { main(app); await app.advance(s * 1000 + 500); expect($$(app, '.ru-tick')).toHaveLength(L.speech.watch.length); main(app); }
  }
  if (L.own?.length || talks.length || L.speech) leave('Gapirish');
  L.quiz.forEach((q, i) => { pick(app, fail && !i ? (q.a + 1) % q.opts.length : q.a); main(app); });
  see();
  return seq;
}
const ALL = ['kirish', 'qoida', 'sozlar', 'mashq', 'zanjir', 'ozim', 'suhbat', 'nutq', 'test', 'natija'];

describe('butun dars', () => {
  it('ovoz va mikrofonsiz boshidan natijagacha yozma o\'tiladi', async () => {
    const app = await open('kirish');
    expect($(app, '.ru-info').textContent).toBe("≈35 daqiqa, 5 bo'lim");
    expect($(app, '.ru-rule .note').textContent).toContain('ovoz');
    expect(await walk(app, L, true)).toEqual(ALL);
    expect($(app, '.ru-score').textContent).toBe('90%');
    expect($$(app, '.ru-can li')).toHaveLength(L.goals.length);
    expect($$(app, '.ru-miss li')).toHaveLength(1);
    expect(state(app)).toMatchObject({ step: 'natija', done: true, score: 90, talk: 100 });
    expect(state(app).ans).toMatchObject({ 'sozlar.0': '1', 'qoida.0.s': '1', 'suhbat.2': '1' });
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
    app.run("RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'test',topic:'<i>Mavzu</i>'})");
    expect([$(app, '.ru-name b').textContent, plain($(app, '.ru-name small[lang=ru]').textContent)]).toEqual(['Tayyorgarlik. <i>Mavzu</i>', 'Я живу в Ташкенте']);
    $(app, '[data-act="step"][data-step="kirish"]').click();
    expect($$(app, '.ru-line li button').map(b => b.textContent)).toEqual(['Qoida', "So'zlar", 'Mashq', 'Test']);
    expect(await walk(app, small)).toEqual(['kirish', 'qoida', 'sozlar', 'mashq', 'test', 'natija']);
    expect(JSON.parse(app.run("JSON.stringify(RuState.lesson('0a'))"))).toMatchObject({ done: true, score: 100 });
    expect(app.errors).toEqual([]);
  }, 20000);

  for (const f of fs.readdirSync(new URL('../data/ru/', import.meta.url)).filter(f => /^lesson-.+\.json$/.test(f))) it(`haqiqiy dars oxirigacha: ${f}`, async () => {
    const real = JSON.parse(fs.readFileSync(new URL('../data/ru/' + f, import.meta.url))), app = await open('kirish');
    app.window.__S = JSON.stringify(real);
    app.run("RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'kirish'})");
    const seq = await walk(app, real);
    expect(seq[0] + seq.at(-1)).toBe((real.theory ? 'nazariya' : 'kirish') + 'natija');
    expect($(app, '.ru-score').textContent).toBe('100%');
    expect(app.errors).toEqual([]);
  }, 20000);

  it('takrorlash ekrani har xato javob kalitini savolga aylantira oladi', async () => {
    const app = await open('test');
    pick(app, (L.quiz[0].a + 1) % L.quiz[0].opts.length);
    await go(app, 'zanjir'); act(app, 'show');
    await go(app, 'sozlar'); main(app); act(app, 'skip');
    await go(app, 'mashq'); act(app, 'skip');
    await go(app, 'kirish');
    const keys = Object.entries(state(app).ans).filter(([, v]) => v !== '1').map(([k]) => k);
    expect(keys.sort()).toEqual(['mashq.0.0', 'sozlar.2', 'test.0', 'zanjir.0.0']);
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
    main(app); expect(step(app)).toBe('zanjir'); // bo'lim ichida yakunsiz
    await go(app, 'mashq');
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

describe("qoida va so'zlar ekranlari", () => {
  it("qoida: bitta sahifa: tushuntirish, savollar va o'zi aytish; bitta savol faol, izoh o'z ostida", async () => {
    const app = await open('qoida', { voice: true }), states = () => $$(app, '.ru-check').map(x => x.className.match(/is-(ok|now|off)/)[1]).join();
    expect($$(app, '.ru-rule-a > .ru-vs, .ru-rule-a > .ru-text, .ru-rule-a > .note, .ru-rule-b > .table-wrap, .ru-rule-b > .ru-ex')).toHaveLength(5);
    expect(num(app)).toBe('1 / 2');
    expect(states()).toBe('now,off,off');
    expect($(app, '.ru-next').textContent).toBe("Savollarga o'tish");
    main(app); expect(app.document.activeElement).toBe(item(app, 0).querySelector('.ru-check-q'));
    expect(item(app, 1).querySelector('.option').disabled).toBe(true);
    expect(item(app, 2).querySelector('.ru-in')).toBeNull();
    tick(app, 0, 0);
    expect(states()).toBe('now,off,off');
    expect(item(app, 0).querySelector('.ru-check-r .ru-fb').className).toContain('is-bad');
    tick(app, 0, 1);
    expect(states()).toBe('ok,now,off');
    expect(app.document.activeElement).toBe(item(app, 1).querySelector('.ru-check-q'));
    // Boshqa bo'limga o'tib qaytilsa javoblar joyida
    await go(app, 'sozlar'); await go(app, 'qoida');
    expect(states()).toBe('ok,now,off');
    tick(app, 1, 0);
    expect(app.document.activeElement).toBe($(app, '.ru-in'));
    expect($(app, '.ru-next')).toBeNull();
    type(app, 'Я работаю банке'); act(app, 'check');
    expect($(app, '.is-say .ru-fb').className).toContain('is-bad');
    expect($(app, '.is-say .ru-tip').textContent).toContain('в');
    // Ovoz bilan ham tushib qolgan в kechirilmaydi: shu qoidaning o'zi
    act(app, 'mic'); app.run("heardCb.onresult('я работаю банке',true);heardCb.onend('я работаю банке',{reason:'silence'})"); act(app, 'check');
    expect($(app, '.is-say .ru-fb').className).toContain('is-bad');
    type(app, 'Я работаю в банке'); press(app, 'Enter'); // Enter "Tekshirish"ni bosadi
    expect(states()).toBe('ok,ok,ok');
    expect(app.document.activeElement).toBe($(app, '.ru-next'));
    expect(state(app).ans).toMatchObject({ 'qoida.0.0': '3', 'qoida.0.1': '1', 'qoida.0.s': '3' });
    main(app);
    expect(num(app)).toBe('2 / 2');
    $(app, '.ru-let').click();
    expect(app.run('said.at(-1)')).toBe('журна́л'); // harf nomi emas, misol so'z
    expect($(app, '.ru-let-b .ru-end').textContent).toBe('ж');
    expect($(app, '.ru-let-b').textContent).toContain('til orqada');
  });

  it('tekshiruvda 1-6 va Enter faqat joriy savolga ishlaydi', async () => {
    const app = await open('qoida');
    press(app, 'Enter'); expect(num(app)).toBe('1 / 2'); // Enter savollarga olib boradi, keyingi qoidaga emas
    press(app, '2'); press(app, '1');
    expect(state(app).ans).toEqual({ 'qoida.0.0': '1', 'qoida.0.1': '1' });
    app.document.activeElement.blur(); press(app, '1');
    expect(Object.keys(state(app).ans)).toHaveLength(2);
    act(app, 'show');
    expect(state(app).ans['qoida.0.s']).toBe('2');
    expect(plain(item(app, 2).textContent)).toContain('Я работаю в банке.');
    expect(app.document.activeElement).toBe($(app, '.ru-next'));
    app.document.activeElement.blur(); press(app, 'Enter');
    expect($(app, '.ru-lets')).toBeTruthy();
  });

  it("raqam bilan xato javob berilsa fokus joriy savolda qoladi, to'g'risida keyingisiga o'tadi", async () => {
    for (const s of ['kirish', 'qoida']) {
      const app = await open(s), q = k => item(app, k).querySelector('.ru-check-q'), right = s === 'kirish' ? L.intro.find[0].a : L.rules[0].checks[0].a, on = () => app.document.activeElement;
      for (const from of [() => on().blur(), () => $(app, '.ru-stage h1').focus(), () => q(0).focus()]) {
        from(); press(app, String((right ? 0 : 1) + 1));
        expect([s, item(app, 0).className, on() === q(0)]).toEqual([s, 'ru-check is-now', true]);
      }
      pick(app, right ? 0 : 1); expect(on() === app.document.body).toBe(false);
      press(app, String(right + 1)); expect([s, on() === q(1)]).toEqual([s, true]);
    }
    const app = await open('sozlar'); main(app);
    app.document.activeElement.blur();
    const w = L.words.find(x => plain(x.ru) === plain($(app, '.is-now .ru-ask').textContent)), k = $$(app, '.ru-check.is-now .option').findIndex(o => o.textContent !== w.uz);
    press(app, String(k + 1)); // bu yerda bitta urinish: fokus keyingi savolga
    expect([item(app, 0).className, app.document.activeElement === item(app, 1).querySelector('.ru-check-q')]).toEqual(['ru-check is-bad', true]);
  });

  it("so'zlar: ro'yxat hamma ma'lumot bilan, keyin bitta sahifada 4 savol; javob faqat savoldan yoziladi", async () => {
    const app = await open('sozlar', { voice: true }), asked = [];
    expect($$(app, '.ru-words > li')).toHaveLength(4);
    expect($(app, '.ru-stage h1').textContent).toBe('Joylar');
    expect(plain($(app, '.ru-words > li').textContent)).toMatch(/банк.*bank.*в банке.*Я в банке\..*Men bankdaman\..*Qiyin/s);
    $$(app, '.ru-w-k')[2].click();
    expect([$$(app, '.ru-w-k')[2].getAttribute('aria-pressed'), $$(app, '.ru-w')[2].className]).toEqual(['true', 'ru-w is-hard']);
    expect(state(app).ans).toEqual({});
    main(app);
    expect($$(app, '.ru-check')).toHaveLength(4);
    expect($(app, '.ru-check.is-off .ru-in')).toBeNull();
    for (let i = 0; i < 4; i++) { asked.push(plain($(app, '.is-now .ru-ask')?.textContent || $(app, '.is-now .ru-check-q').textContent)); if (i === 1) answerWord(app, L, false); else if (i === 3) act(app, 'skip'); else answerWord(app, L); }
    expect(asked).toEqual(['город', 'рынок', 'Ruscha yozingmaktab', 'Ruscha yozingbank']);
    expect($$(app, '.ru-check').map(x => x.className.match(/is-(ok|bad)/)[1])).toEqual(['ok', 'bad', 'ok', 'bad']);
    expect(state(app).ans).toEqual({ 'sozlar.1': '1', 'sozlar.3': '2', 'sozlar.2': '1', 'sozlar.0': '2' });
    expect(app.document.activeElement).toBe($(app, '.ru-next'));
    main(app);
    expect(Object.keys(state(app).ans).sort()).toEqual(['sozlar.0', 'sozlar.1', 'sozlar.2', 'sozlar.3']);
    expect($(app, '.ru-stage h1').textContent).toBe('Odamlar');
    expect($$(app, '.is-hard')).toHaveLength(0);
    expect(state(app).at).toBe(100);
  });

  it("belgilar rangga aylanadi, matn, ovoz va aria'da qolmaydi", async () => {
    const app = await open('kirish', { voice: true });
    expect($(app, '.ru-dlg .ru-end').textContent).toBe('е́');
    expect($(app, '.ru-dlg .ru-prep').textContent).toBe('в');
    expect($(app, '.ru-dlg li:nth-child(2) mark')).toBeNull(); // belgisiz matnda taxmin yo'q
    $(app, '.ru-say').click();
    expect(app.run('said.at(-1)')).toBe('Я живу́ в Москве́.');
    for (const s of ALL.slice(0, 9)) { await go(app, s); expect([s, $(app, '.ru-lesson').outerHTML.match(/[{}]|\[[а-я]/i)]).toEqual([s, null]); }
  });

  it('bo\'lim oxirida dam olish: "Bugunga yetadi" bosh sahifaga, keyingi bosqichdan davom etadi', async () => {
    const app = await open('kirish');
    app.run("RuState.draft(6,'sozlar',{pos:200,v:{}})"); await go(app, 'sozlar');
    expect($(app, '.ru-rest').textContent).toContain("2-bo'lim tugadi");
    expect($(app, '.ru-rest').textContent).toContain("8 ta yangi so'z");
    app.run("RuState.draft(6,'qoida',{z:3,pos:1,c:{'1.0':1},v:{}})"); await go(app, 'qoida'); act(app, 'stopday'); await app.advance(300);
    expect([app.window.location.hash, state(app).step]).toEqual(['#bosh', 'sozlar']);
    await go(app, 'sozlar');
    act(app, 'stopday'); await app.advance(300);
    expect(app.window.location.hash).toBe('#bosh');
    expect(state(app).step).toBe('mashq');
    app.run("location.hash='#dars-6'"); await app.advance(500);
    expect(step(app)).toBe('mashq');
  });

  it("bo'limni boshidan: birinchi bosqichga qaytadi, o'zi haqida yozgani qoladi; o'quvchiga \"bosqich\" deyilmaydi", async () => {
    const app = await open('nutq');
    app.run("RuState.draft(6,'ozim',{pos:2,v:{o0:'Я живу́ в Бухаре́.'}});RuState.draft(6,'nutq',{pos:3,v:{}})"); await go(app, 'test'); await go(app, 'nutq');
    expect($(app, '.ru-rest').textContent).toContain("4-bo'lim tugadi");
    expect($(app, '.ru-line .is-now').getAttribute('style')).toBe('--v:100%');
    act(app, 'over'); await app.advance(300);
    expect([step(app), $(app, '.ru-in').value]).toEqual(['ozim', 'Я живу́ в Бухаре́.']);
    for (const s of ALL) { await go(app, s); expect([s, /bosqich|\bqism\b/i.test($(app, '.ru-lesson').outerHTML)]).toEqual([s, false]); }
  });

  it("boshqa qurilmada davom ettirilsa o'tilgan bo'limlar bo'yaladi, sakrab o'tilgani bo'yalmaydi", async () => {
    const bars = app => $$(app, '.ru-line li').map(i => i.className);
    const app = await open('kirish');
    app.run("RuState.answer(6,'qoida.0.0','1');RuState.answer(6,'sozlar.0','1');RuState.setStep(6,'suhbat',1);RuLesson.unmount();RuState.draft(6,'_yol','');RuLesson.mount(document.querySelector('#root'),JSON.parse(__L),{})");
    expect([step(app), ...bars(app)]).toEqual(['suhbat', 'is-done', 'is-done', '', 'is-now', '']);
  });

  it("tugagan bosqichga menyudan qaytilsa yakuni ko'rinadi, davomi keyingi bosqich", async () => {
    const app = await open('mashq');
    app.run(`RuState.draft(6,'_yol',{seen:['mashq','zanjir']});RuState.draft(6,'mashq',{pos:${drills.length},v:{}})`); await go(app, 'test');
    $$(app, '.ru-line li button')[2].click(); await app.advance(300);
    expect([step(app), h1(app), $(app, '.ru-rest')]).toEqual(['mashq', 'Mashq tugadi', null]);
    main(app); expect(step(app)).toBe('zanjir');
  });
});

/* Yangi dars: qoida o'rnida bitta uzun nazariya sahifasi (docs/ru/NAZARIYA.md) */
describe('nazariya', () => {
  const { intro, rules, ...rest } = L;
  const T = { ...rest, theory: { lead: 'Joyni aytasiz: [в] ба́нк{е}.', sections: [
    { title: 'Nima uchun kerak', blocks: [{ p: '<img src=x onerror=1> “Bankda”: [в] ба́нк{е}.' }] },
    { title: 'Asosiy qoida: в', blocks: [{ list: ['Bir', 'Ikki'], num: true }, { list: ['Uch'] }, { table: { head: ['Nima?', 'Qayerda?'], rows: [['банк', '[в] ба́нк{е}']] } }, { ex: [{ ru: 'Я [в] ба́нк{е}.', uz: 'Men bankdaman.' }], title: 'Ishda' }] },
    { title: 'Xatolar', blocks: [{ warn: 'в ni unutmang.' }, { note: 'Shoshilmang.' }, { table: { head: ["Noto'g'ri", "To'g'ri"], rows: [['Я в рабо́те', 'Я [на] рабо́т{е}']] } }, { groups: [{ title: 'Uyda', items: [['[на] ку́хн{е}', 'oshxonada'], ['[в] ва́нн{ой}', 'hammomda']] }] }] }] },
    drills: BIGGER(L).map(g => ({ ...g, items: g.items.map(x => ({ ...x, th: 1 })) })), quiz: L.quiz.map(({ rule, ...q }, i) => ({ ...q, th: i % 3 })) };
  /* Soxta joylashuv: har bo'lim 1000 px, birinchisi 500 px pastda */
  const LAYOUT = `Object.defineProperty(window,'scrollY',{value:0,writable:true,configurable:true});
    Object.defineProperty(document.documentElement,'scrollHeight',{value:9000,configurable:true});
    window.scrollTo=o=>{window.scrollY=o.top};Element.prototype.scrollIntoView=function(){window.__seen=this.dataset.q};
    var rect=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(){const i=[...document.querySelectorAll('.ru-th-s')].indexOf(this);return i<0?rect.call(this):{top:500+i*1000-scrollY,height:1000,bottom:1500+i*1000-scrollY}}`;
  const put = (app, slug, id = 6) => app.run(`RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),{...JSON.parse(__S),id:${id}},{step:'${slug}',topic:'Qayerda?',onStep(s,x){(window.__steps=window.__steps||[]).push([s,!!x])},onExit(){window.__left=1}})`);
  const theory = async (slug = 'nazariya', o) => { const app = await open('kirish', o); app.window.__S = JSON.stringify(T); app.run(LAYOUT + ";RuState.draft(6,'_yol','')"); put(app, slug); return app; };
  const scroll = async (app, y) => { app.run(`scrollY=${y};window.dispatchEvent(new Event('scroll'))`); await app.advance(400); };
  const now = app => $(app, '.ru-toc [aria-current]').textContent;
  const wrong = (app, q) => pick(app, (q.a + 1) % q.opts.length);

  it("bitta sahifada hamma bo'lim, keyin so'zlar, oxirigacha; matn faqat matn bo'lib chiqadi", async () => {
    const app = await theory('kirish');
    expect([step(app), JSON.parse(app.run('JSON.stringify(__steps)'))]).toEqual(['nazariya', [['nazariya', true]]]);
    expect($$(app, '.ru-line li button').map(b => b.textContent)).toEqual(['Nazariya', "So'zlar", 'Mashq', 'Gapirish', 'Test']);
    expect([h1(app), $$(app, '.ru-stage img').length, $(app, '.ru-th-s p').textContent]).toEqual(['Qayerda?', 0, '<img src=x onerror=1> “Bankda”: в ба́нке.']);
    expect([$$(app, 'ol.ru-th-l li').length, $$(app, 'ul.ru-th-l li').length, $(app, '.ru-th-s h3').textContent, $(app, '.ru-th-s .ru-end').textContent]).toEqual([2, 1, 'Ishda', 'е']);
    expect(await walk(app, T, true)).toEqual(['nazariya', ...ALL.slice(2)]);
    expect([$(app, '.ru-score').textContent, $(app, '.ru-miss .ru-th-go').textContent]).toEqual(['90%', "Nazariyada ko'rish: Nima uchun kerak"]);
    expect(app.errors).toEqual([]);
  }, 20000);

  it('misol ovoz bilan, belgisiz aytiladi', async () => {
    const app = await open('kirish', { voice: true }); app.window.__S = JSON.stringify(T); app.run(LAYOUT); put(app, 'nazariya');
    $(app, '.ru-ex .ru-say').click();
    expect(app.run('said.at(-1)')).toBe('Я в ба́нке.');
    const w = $$(app, 'button.ru-g-i')[1]; w.click();
    expect([app.run('said.at(-1)'), w.classList.contains('is-on'), w.textContent]).toEqual(['в ва́нной', true, 'в ва́ннойhammomda']);
    /* Xato namuna ustuni ajratilgan va hech qayerda ovozga berilmaydi */
    expect([$$(app, '.ru-tb .is-bad').map(x => x.textContent), $$(app, '.ru-tb .is-bad button').length]).toEqual([["Noto'g'ri", 'Я в рабо́те'], 0]);
  });

  it("mundarija: bo'limga olib boradi, fokus sarlavhada; telefonda ochilib yopiladi, Esc tugmaga qaytaradi", async () => {
    const app = await theory(), b = $(app, '.ru-toc-b');
    b.click(); expect([b.getAttribute('aria-expanded'), $(app, '.ru-toc').className]).toEqual(['true', 'ru-toc is-open']);
    press(app, 'Escape'); expect([b.getAttribute('aria-expanded'), app.document.activeElement === b]).toEqual(['false', true]);
    b.click(); $$(app, '.ru-toc li button')[2].click();
    expect([b.getAttribute('aria-expanded'), app.document.activeElement.textContent, app.window.scrollY]).toEqual(['false', 'Xatolar', 2476]);
    await scroll(app, 2476);
    expect([now(app), $(app, '.ru-toc-now').textContent, $(app, '.ru-line .is-now').getAttribute('style')]).toEqual(['Xatolar', 'Xatolar', '--v: 100%;']);
  });

  it("o'qish joyi saqlanadi: sahifa yangilansa yoki chiqib kirilsa o'sha yerdan, boshqa qurilmada shu bo'limdan", async () => {
    let app = await theory();
    await scroll(app, 1900);
    expect(state(app)).toMatchObject({ step: 'nazariya', at: 1 });
    app.run('scrollY=0'); put(app, 'nazariya');
    expect([app.window.scrollY, now(app), app.document.activeElement.textContent]).toEqual([1900, 'Asosiy qoida: в', 'Asosiy qoida: в']);
    app.run("scrollY=2000;window.dispatchEvent(new Event('scroll'))"); await app.advance(20); // saqlashga ulgurmay chiqildi
    $(app, '[data-act=exit]').click(); app.run('scrollY=0'); put(app, 'nazariya');
    expect(app.window.scrollY).toBe(2000);
    app.run("RuLesson.unmount();RuState.draft(6,'nazariya','');scrollY=0"); put(app, 'nazariya');
    expect([app.window.scrollY, now(app)]).toEqual([1476, 'Asosiy qoida: в']);
    expect(app.errors).toEqual([]);
  });

  it("tugatib o'tilganda kechikkan saqlash joyni qaytarib yubormaydi; tasodifiy Enter sahifani tugatmaydi", async () => {
    const app = await theory();
    press(app, 'Enter'); expect(step(app)).toBe('nazariya');
    app.run("scrollY=2600;window.dispatchEvent(new Event('scroll'))"); await app.advance(20);
    main(app); await app.advance(1000);
    expect([step(app), state(app).step]).toEqual(['sozlar', 'sozlar']);
    expect($(app, '.ru-line li').className).toBe('is-done');
  });

  it("mashqda xato: tugma kerakli bo'limni ochadi, qaytganda savol va izohi joyida; to'g'ri javobda tugma yo'q", async () => {
    const app = await theory('mashq'), q = T.drills[0].items;
    pick(app, q[0].a); expect($(app, '.ru-th-go')).toBeNull(); main(app);
    wrong(app, q[1]);
    expect($(app, '.ru-th-go').textContent).toBe("Nazariyada ko'rish: Asosiy qoida: в");
    $(app, '.ru-th-go').click(); await app.advance(300);
    expect([step(app), app.window.scrollY, app.document.activeElement.textContent, $$(app, '.ru-act button').map(b => b.textContent).join()]).toEqual(['nazariya', 1476, 'Asosiy qoida: в', 'Mashqqa qaytish']);
    await scroll(app, 600);
    main(app);
    expect([step(app), num(app).slice(0, 1), fb(app).className]).toEqual(['mashq', '2', 'ru-fb is-bad']);
    await app.advance(1000); expect(state(app).step).toBe('mashq');
  });

  it("istalgan bo'limdan Nazariyaga va joyiga; boshqa bo'lim tanlansa qaytish tugmasi qolmaydi", async () => {
    const app = await theory('nazariya'), nav = i => $$(app, '.ru-line li button')[i].click();
    const names = { sozlar: "So'zlarga", mashq: 'Mashqqa', zanjir: 'Mashqqa', ozim: 'Gapirishga', suhbat: 'Gapirishga', nutq: 'Gapirishga', test: 'Testga', natija: 'Natijaga' };
    for (const [s, to] of Object.entries(names)) {
      put(app, s); nav(0);
      expect([s, step(app), $(app, '.ru-next').textContent]).toEqual([s, 'nazariya', to + ' qaytish']);
      main(app); expect(step(app)).toBe(s);
    }
    nav(0); nav(1); put(app, 'nazariya');
    expect($(app, '.ru-next').textContent).toBe("So'zlarga o'tish");
    expect(app.errors).toEqual([]);
  });

  it('testda va natijada: xato savolning tugmasi, qaytganda fokus o\'sha savolda', async () => {
    const app = await theory('test');
    wrong(app, T.quiz[0]); $(app, '.ru-th-go').click();
    expect([step(app), $(app, '.ru-next').textContent]).toEqual(['nazariya', 'Testga qaytish']);
    main(app); expect([step(app), fb(app).className]).toEqual(['test', 'ru-fb is-bad']);
    main(app); T.quiz.slice(1).forEach((q, i) => { i === 3 ? wrong(app, q) : pick(app, q.a); main(app); });
    expect([step(app), $$(app, '.ru-th-go').length]).toEqual(['natija', 2]);
    $$(app, '.ru-th-go')[1].click(); expect(app.document.activeElement.textContent).toBe('Asosiy qoida: в');
    main(app); expect([step(app), app.run('__seen'), app.document.activeElement.dataset.q]).toEqual(['natija', '4', '4']);
  });

  it("qo'shimcha mashq: nazariyaga qarab qaytish uni tugatmaydi, sahifa yangilansa ham", async () => {
    let app = await theory('natija');
    app.run("RuState.draft(6,'test',{pos:0,v:{},score:90});RuState.finish(6,90)"); put(app, 'natija');
    act(app, 'more'); act(app, 'skip'); const at = $(app, '.ru-line-t').textContent;
    expect(at).toContain("Qo'shimcha mashq");
    $(app, '.ru-th-go').click();
    expect(step(app)).toBe('nazariya');
    main(app); expect([step(app), $(app, '.ru-line-t').textContent, fb(app).className]).toEqual(['mashq', at, 'ru-fb is-bad']);
    $(app, '.ru-th-go').click(); await app.advance(3000);
    app = await app.reopen({ hash: '#bosh' }); await app.advance(3000); app.window.__S = JSON.stringify(T); app.run(LAYOUT); put(app, 'nazariya');
    main(app); expect([step(app), $(app, '.ru-line-t').textContent]).toEqual(['mashq', at]);
    $(app, '.ru-th-go').click(); $$(app, '.ru-line li button')[4].click(); // boshqa bo'lim: qo'shimcha mashq tashlab ketildi
    expect([step(app), app.run("RuState.draft(6,'_yol').more")]).toEqual(['test', undefined]);
  });

  it('buzilgan qoralama va mazmuni qisqargan nazariya yiqitmaydi', async () => {
    const app = await theory();
    for (const bad of [{ pos: 99, y: 7, ret: 'yoq', q: 'x' }, { pos: -1, y: 'a', ret: 'nazariya' }, 'x', { pos: 1.5, y: null, ret: 'kirish' }]) {
      app.window.__B = JSON.stringify(bad); app.run("RuLesson.unmount();RuState.draft(6,'nazariya',JSON.parse(__B))"); put(app, 'nazariya');
      expect([step(app), $(app, '.ru-next').textContent]).toEqual(['nazariya', "So'zlarga o'tish"]);
    }
    expect(app.errors).toEqual([]);
  });

  it("theory yo'q dars: nazariya manzili qoidani ochadi, th bo'lsa ham tugma va bo'lim yo'q", async () => {
    const app = await open('nazariya');
    expect([step(app), app.window.location.hash, $(app, '.ru-line').textContent.includes('Nazariya')]).toEqual(['qoida', '#dars-6/qoida', false]);
    app.window.__S = JSON.stringify({ ...L, quiz: L.quiz.map(q => ({ ...q, th: 0 })) }); put(app, 'test');
    wrong(app, L.quiz[0]);
    expect([$(app, '.ru-th-go'), $(app, '[data-act=rule]').textContent]).toEqual([null, '1-qoidani ochish']);
  });
});

/* Yangi kurs darsi (docs/ru/YANGI-DARS.md): takror gaplar, daftar, suhbat, o'qilishi, 17/20 */
describe('yangi kurs darsi', () => {
  const { intro, rules, ...rest } = L;
  const N = { ...rest, id: '1.2', level: '1-bosqich', quiz: Array.from({ length: 20 }, (_, i) => ({ ...choice(`${i + 1}. Я ___ ба́нке.`, ['на', 'в', 'из', 'у'], 1), th: 0 })),
    theory: { lead: 'x', warm: [{ uz: '<b>Ha</b>, rahmat.', ru: 'Да, спаси́бо.' }, { uz: "Yo'q.", ru: 'Нет.' }], sections: [
      { title: 'Asosiy', blocks: [{ ex: [{ ru: 'Я [в] ба́нк{е}.', uz: 'Men bankdaman.' }, { ru: 'Его́ нет.', uz: "U yo'q.", oq: "qo'lda" }] }, { table: { head: ['Ruscha', "Ma'nosi", 'Oxiri'], rows: [['[в] ба́нк{е}', 'bankda', '-е']] } }, { daftar: 'банк → [в] ба́нк{е}' }] },
      { title: 'Suhbatlar', blocks: [{ title: 'Ofisda', dialog: [{ who: 'А́нна', ru: 'Приве́т!', uz: 'Salom!' }, { who: 'Siz', ru: 'Приве́т! Как дела́?', uz: 'Salom! Ishlar qalay?' }] }] },
      { title: 'Xatolar', blocks: [{ table: { head: ["Noto'g'ri", "To'g'ri", 'Sababi'], rows: [['Я банк', 'Я [в] ба́нк{е}', '-da kerak']] } }] }] } };
  const make = async (o, slug = 'nazariya') => { const app = await open('kirish', o); app.window.__S = JSON.stringify(N); put(app, slug); return app; };
  const put = (app, slug, more = '') => app.run(`RuLesson.unmount();window.scrollBy=o=>{window.__by=o};RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'${slug}',topic:'Men kimman',onStep(){}${more}})`);

  it("oldingi gaplar bosilganda ochiladi, daftar va xatolar ajraladi, dars nomi 1.2-dars", async () => {
    const app = await make(), q = $$(app, '.ru-warm-q');
    expect([$(app, '.ru-warm h2').textContent, q[0].textContent, $$(app, '.ru-warm b').length, $(app, '.ru-warm-a').hidden, q[0].getAttribute('aria-expanded')]).toEqual(['Oldingi darsdan', '<b>Ha</b>, rahmat.', 0, true, 'false']);
    q[0].click(); expect($$(app, '.ru-warm-a').map(x => x.hidden)).toEqual([false, true]);
    q[0].click(); expect([$(app, '.ru-warm-a').hidden, q[0].getAttribute('aria-expanded')]).toEqual([true, 'false']);
    expect([$(app, '.ru-daf').textContent, $$(app, '.is-err .is-bad').length, $(app, '.is-err .is-good').textContent]).toEqual(['Daftarбанк → в ба́нке', 2, 'Я в ба́нке']);
    expect([$(app, '.ru-name b').textContent, app.errors]).toEqual(['1.2-dars. Men kimman', []]);
  });
  it("suhbat ketma-ket aytiladi, to'xtatiladi, boshqa ovoz uni to'xtatadi", async () => {
    const app = await make({ voice: true }), b = $(app, '[data-act=dialog]'), now = () => $$(app, '.ru-dl li').map(x => x.classList.contains('is-now'));
    expect([b.textContent, $$(app, '.ru-dl li.is-me').length, $$(app, '.ru-dl .ru-say').length]).toEqual(['Tinglash: Ofisda', 1, 2]);
    b.click(); expect([app.run('said.at(-1)'), now(), b.textContent]).toEqual(['Приве́т!', [true, false], "To'xtatish: Ofisda"]);
    app.run('__end({ok:true})'); expect([app.run('said.at(-1)'), now()]).toEqual(['Приве́т! Как дела́?', [false, true]]);
    app.run('__end({ok:true})'); expect([app.run('said.length'), now(), b.textContent]).toEqual([2, [false, false], 'Tinglash: Ofisda']);
    b.click(); b.click(); expect([app.run('said.length'), now(), b.textContent]).toEqual([3, [false, false], 'Tinglash: Ofisda']);
    b.click(); $(app, '.ru-ex .ru-say').click(); app.run('__end({ok:true})');
    expect([app.run('said.at(-1)'), app.run('said.length'), now()]).toEqual(['Я в ба́нке.', 5, [false, false]]);
    b.click(); main(app); app.run('__end({ok:true})'); expect([step(app), app.run('said.length'), app.errors]).toEqual(['sozlar', 6, []]);
  });
  it("jadvalda ruscha katak bosib eshitiladi; xato namuna, oxir, bitta harf va o'zbekcha katak tugma emas; ovoz yo'q bo'lsa oddiy matn", async () => {
    const rows = [['[в] ба́нк{е} · [на] рабо́т{е}', 'bankda', '-е'], ['но́вый / -ая', 'он (erkak)', 'я'], ['А вы? / А ты?', '-а, -я', 'undosh']], S = structuredClone(N);
    S.theory.sections[0].blocks[1].table.rows = rows;
    const show = async o => { const app = await make(o); app.window.__S = JSON.stringify(S); put(app, 'nazariya'); return app; };
    const app = await show({ voice: true }), b = $$(app, '.ru-tb button');
    expect(b.map(x => x.dataset.text)).toEqual(['в ба́нке. на рабо́те', 'но́вый', 'А вы? А ты?', 'Я в ба́нке']);
    expect([b[0].textContent.replace('\u2060', ''), b.every(x => x.type === 'button' && x.querySelector('.ic')), b[3].closest('td').className]).toEqual(['в ба́нке · на рабо́те', true, 'is-good']);
    b[0].click(); expect([app.run('said.at(-1)'), b[0].classList.contains('is-on')]).toEqual(['в ба́нке. на рабо́те', true]);
    b[0].click(); expect([app.run('said.length'), b[0].classList.contains('is-on')]).toEqual([1, false]);
    const mute = await show();
    expect([$$(mute, '.ru-tb button').length, $(mute, '.ru-tb td').textContent, app.errors, mute.errors]).toEqual([0, 'в ба́нке · на рабо́те', [], []]);
  });
  it("o'qilishi: odatda o'chiq, yoqilsa misol, jadval, suhbat va so'z ostida; tanlov saqlanadi; RuRead yo'q bo'lsa tugma yo'q", async () => {
    let app = await make();
    const b = () => $(app, '.ru-oq-b'), oq = s => $$(app, s + ' .ru-oq').map(x => x.textContent);
    expect([b().textContent, b().getAttribute('aria-pressed'), $$(app, '.ru-oq').length]).toEqual(["O'qilishi", 'false', 0]);
    $(app, '.ru-warm-q').click(); b().click();
    expect([b().getAttribute('aria-pressed'), oq('.ru-th-s > .ru-ex'), oq('.ru-tb'), oq('.ru-dl'), oq('.ru-warm'), $(app, '.ru-warm-a').hidden]).toEqual(['true', ['ya v bánke.', "qo'lda"], ['v bánke', 'ya v bánke'], ['privét!', 'privét! kak dilá?'], ['da, spasíba.', 'nyet.'], false]);
    main(app); expect([step(app), oq('.ru-w-h')[0], oq('.ru-w-x')[0]]).toEqual(['sozlar', 'bank', 'ya v bánke.']);
    await app.advance(3000);
    app = await app.reopen({ hash: '#bosh' }); await app.advance(3000); app.window.__S = JSON.stringify(N); put(app, 'nazariya');
    expect(b().getAttribute('aria-pressed')).toBe('true');
    b().click(); expect([$$(app, '.ru-oq').length, b().getAttribute('aria-pressed')]).toEqual([0, 'false']);
    b().click(); app.run('window.RuRead=undefined'); put(app, 'nazariya');
    expect([b(), $$(app, '.ru-oq').length, app.errors]).toEqual([null, 0, []]);
  });
  it("20 savolli testda 17 ta to'g'ri javob kerak: 16 ta yetmaydi, dars tugamaydi", async () => {
    const app = await make({}, 'test'), rec = () => JSON.parse(app.run("JSON.stringify(RuState.lesson('1.2'))"));
    const run = right => { for (let i = 0; i < 20; i++) { pick(app, i < right ? 1 : 0); main(app); } };
    expect($(app, '.ru-stage').textContent).toContain("O'tish uchun 20 tadan 17 ta to'g'ri javob kerak.");
    run(16); expect([step(app), $(app, '.ru-score').textContent, h1(app), $(app, '.ru-res .ru-sub').textContent, !!rec().done]).toEqual(['natija', '80%', "O'tish uchun 20 tadan 17 ta to'g'ri javob kerak", "20 tadan 16 ta to'g'ri", false]);
    act(app, 'retry'); run(17); expect([$(app, '.ru-score').textContent, h1(app), rec().done, rec().score]).toEqual(['85%', 'Dars tugadi', true, 85]);
    put(app, 'natija', ",last:true,next(){return{id:'2.1',title:'Дом',topic:'Uy',level:'2-bosqich'}}");
    expect([h1(app), $(app, '.ru-next').textContent]).toEqual(['1-bosqichning oxirgi darsi tugadi', 'Endi 2-bosqich: Uy']);
    /* 20 savol bo'lsa ham nazariyasiz eski darsda chegara 80% */
    app.window.__S = JSON.stringify({ ...L, quiz: N.quiz }); app.run("RuState.draft(6,'test',{pos:20,v:{},score:80})"); put(app, 'natija');
    expect(h1(app)).toBe('Dars tugadi');
  });
  it("jins belgisi 1.4-darsgacha ko'rinmaydi", async () => {
    const app = await make({}, 'sozlar'); expect($$(app, '.ru-g').length).toBe(0);
    app.window.__S = JSON.stringify({ ...N, id: '1.4' }); put(app, 'sozlar'); expect($$(app, '.ru-g').length).toBeGreaterThan(0);
  });
});

/* Ko'p savolli dars: asosiy va qo'shimcha savollar ajraladi */
const rep = (x, n) => Array.from({ length: n }, () => x);
const BIG = { ...L, drills: L.drills.map(g => ({ ...g, items: rep(g.items[0], 4) })), chain: rep(L.chain[0], 3) };
const bigAll = drillsOf(BIG), bigCore = coreOf(BIG), CORE = [0, 1, 2, 4, 5, 8, 9, 12, 13, 16, 17, 20, 21, 22]; // 24 savoldan asosiylari
async function big(slug, set = '') {
  const app = await open('kirish');
  app.window.__S = JSON.stringify(BIG);
  app.run(`RuLesson.unmount();${set};RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'${slug}',onExit(){window.__left=1}})`);
  return app;
}
const remount = (app, slug) => app.run(`RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'${slug}',onExit(){window.__left=1}})`);
/* Sahifa yangilandi: RuLesson.unmount bo'lmaydi, faqat localStorage qoladi */
async function refresh(app, slug) {
  app = await app.reopen({ hash: '#bosh' }); await app.advance(3000);
  app.window.__S = JSON.stringify(BIG); remount(app, slug);
  return app;
}
const DRILLED = Object.fromEntries(CORE.map(k => [bigAll[k].key, '1']));
const answers = o => Object.entries(o).map(([k, v]) => `RuState.answer(6,'${k}','${v}')`).join(';');

describe("qo'shimcha mashq", () => {
  it("majburiysi har guruhdan 2 (tanlash va tarjimada 3) savol va 1-zanjir; qolgani taklif qilinadi, o'tkazib yuborsa dars tugaydi", async () => {
    const app = await big('mashq');
    expect(bigCore.map(x => bigAll.findIndex(y => y.key === x.key))).toEqual(CORE);
    expect(num(app)).toBe('1 / 14');
    for (const x of bigCore) { solve(app, x); main(app); }
    expect(step(app)).toBe('zanjir'); chainSteps(app, BIG.chain[0]);
    expect([nowOn(app), $(app, '.ru-next').textContent, $(app, '[data-act=more]').textContent]).toEqual(['Mashq', 'Davom etish: Gapirish', "Qo'shimcha mashq: 16 savol"]);
    main(app); expect(step(app)).toBe('ozim');
    app.run("RuState.draft(6,'test',{pos:0,v:{},score:90});RuState.finish(6,90)"); remount(app, 'natija');
    expect(state(app).done).toBe(true);
    expect($(app, '[data-act=more]').textContent).toBe("Qo'shimcha mashq: 16 savol");
  });

  it("yakun va natijada panelda ko'pi bilan 2 tugma, qolgani alohida blokda", async () => {
    const acts = (app, s) => $$(app, s + ' button').map(b => b.dataset.act).join();
    const app = await big('mashq', "RuState.draft(6,'zanjir',{z:3,pos:3,v:{}});RuState.draft(6,'nutq',{pos:3,v:{}})"), show = (slug, more = '') => { app.run(`RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'${slug}'${more}})`); return [acts(app, '.ru-act'), acts(app, '.ru-more')]; };
    expect(show('zanjir')).toEqual(['next,stopday', 'more,over']);
    expect($(app, '.ru-more').textContent).toContain('ixtiyoriy');
    expect(show('nutq')).toEqual(['next,stopday', 'over']);
    const result = n => app.run(`RuState.draft(6,'test',{pos:0,v:{},score:${n}})`);
    result(90);
    expect(show('natija', ",next:()=>({id:7,label:'7-dars',title:'Куда́?',topic:'<i>Qayerga?</i>'})")).toEqual(['nextlesson,exit', 'more,retry']);
    expect([$(app, '.ru-next').textContent, $(app, '.ru-nx-t').textContent]).toEqual(['Keyingi dars: <i>Qayerga?</i>', '<i>Qayerga?</i>']);
    expect(show('natija')).toEqual(['exit', 'more,retry']);
    result(50);
    expect(show('natija')).toEqual(['retry', 'more']);
  });

  it("qolgan savollar o'z kaliti bilan yoziladi, darsdagi joy o'zgarmaydi, sahifa yangilansa davom etadi", async () => {
    let app = await big('mashq', answers(DRILLED) + ";RuState.draft(6,'mashq',{z:3,pos:14,v:{},miss:[]});RuState.draft(6,'zanjir',{z:3,pos:3,v:{}});RuState.setStep(6,'zanjir',3)");
    remount(app, 'zanjir'); act(app, 'more'); await app.advance(300);
    expect([step(app), num(app), state(app).step]).toEqual(['mashq', '1 / 10', 'ozim']);
    const rest = bigAll.filter((_, k) => !CORE.includes(k));
    solve(app, rest[0], false); main(app);
    expect(state(app).ans[rest[0].key]).toBe('2');
    app = await refresh(app, 'mashq'); expect(num(app)).toBe('2 / 11'); // xatosi oxirida qaytadi
    for (const x of [...rest.slice(1), rest[0]]) { solve(app, x); main(app); }
    expect(step(app)).toBe('zanjir');
    chainSteps(app, BIG.chain[1]); chainSteps(app, BIG.chain[2]);
    expect(h1(app)).toBe("Qo'shimcha mashq tugadi");
    expect(Object.keys(state(app).ans).filter(k => /^(mashq|zanjir)/.test(k))).toHaveLength(24 + 6);
    expect(state(app).step).toBe('ozim');
    main(app); expect(step(app)).toBe('ozim');
    remount(app, 'zanjir'); expect([$(app, '[data-act=more]'), $(app, '.ru-more').textContent]).toEqual([null, "Bo'limni boshidan"]); // hammasi javoblangan
    expect(app.errors).toEqual([]);
  });

  it("yarmida tashlab boshqa bo'limga o'tilsa, dars o'z joyida; tugagan darsda natijaga qaytadi", async () => {
    const app = await big('natija', answers(DRILLED) + ";RuState.draft(6,'test',{pos:0,v:{},score:90});RuState.finish(6,90)");
    act(app, 'more'); await app.advance(300);
    expect([step(app), num(app)]).toEqual(['mashq', '1 / 10']);
    $$(app, '.ru-line li button')[4].click(); await app.advance(300);
    expect([nowOn(app), state(app).done]).toEqual(['Test', true]);
    remount(app, 'mashq'); expect(num(app)).toBe('1 / 14'); // oddiy mashq, qo'shimcha emas
  });

  it("Orqaga yoki boshqa manzil bilan tashlab ketilsa, keyin oddiy mashq yangilanganda ham oddiyligicha", async () => {
    const seen = app => JSON.parse(app.run("JSON.stringify(RuState.draft(6,'_yol'))"));
    let app = await big('natija', answers(DRILLED) + ";RuState.draft(6,'test',{pos:0,v:{},score:90});RuState.finish(6,90)");
    act(app, 'more'); await app.advance(300);
    expect(seen(app).more).toBe(1);
    app.run('RuLesson.unmount()'); expect(seen(app).more).toBeUndefined(); // Orqaga: router darsni yopadi
    remount(app, 'mashq'); expect(num(app)).toBe('1 / 14');
    app = await refresh(app, 'mashq'); expect(num(app)).toBe('1 / 14');
    // Sahifa qo'shimcha mashq o'rtasida yopilgan, keyin boshqa bosqich ochilgan
    remount(app, 'natija'); act(app, 'more'); await app.advance(300);
    app = await refresh(app, 'natija'); expect(seen(app).more).toBeUndefined();
    app = await refresh(app, 'mashq'); expect(num(app)).toBe('1 / 14');
    expect(app.errors).toEqual([]);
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
    if (r() < .7) d.z = 2 + (r() < .5);
    for (const k of ['pos', 'hard', 's', 'r', 'q', 'more', 'v', 'cur', 'miss', 'pick', 'rep', 'quiz', 'set', 'open', 'c', 'let', 'ret', 'tries', 'said', 'good', 'help', 'uz', 'show', 'tick', 'over', 'write', 'a', 'n', 'score', 'f0', 'f1', 'seen']) if (r() < .7) d[k] = any();
    if (r() < .6) d.pos = Math.floor(r() * 60) + (r() < .3 ? 100 * Math.floor(r() * 5) : 0);
    return r() < .05 ? any() : d;
  };

  /* 30 tadan: hammasi bitta oynada ochilsa xotira tugaydi */
  it.each(Array.from({ length: Math.ceil(files.length / 30) }, (_, i) => [i * 30]))('hamma darsning har bosqichi ochiladi va bosiladi: %i dan', async from => {
    const app = await open('kirish'), bad = [];
    app.run("RuLesson.unmount();window.__try=(l,s,d,at)=>{const id=l.id;RuState.setStep(id,s,at);RuState.draft(id,s,d);RuState.draft(id,'_yol',d);if(s==='natija')RuState.draft(id,'test',d);RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),l,{step:s,onExit(){}});const el=document.querySelector('.ru-stage'),t=el.textContent;if(!t.trim()||/undefined|NaN|\\[object/.test(t))throw new Error('matn: '+t.slice(0,80));(el.querySelector('.ru-next')||el.querySelector('.option')||el.querySelector('[data-act]')).click()}");
    files.slice(from, from + 30).forEach((f, i) => {
      const fi = from + i;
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

  /* v34 (10 bosqichli) ekran shu L darsida yozgan haqiqiy qoralamalar: [joy, server at, javoblar, qoralama, yangi joy] */
  const ANS = { 'qoida.0.0': '3', 'qoida.0.1': '1', 'qoida.0.s': '2', 'qoida.1.0': '1' }, first = (o, n) => Object.fromEntries(Object.entries(o).slice(0, n));
  const bad = { res: { ok: false, near: false, diff: { given: [{ t: 'Я', off: false }, { t: 'банке', off: true }], right: [{ t: 'в', off: true }, { t: 'ба́нке.', off: false }] }, tip: '«в» tushib qolgan.' }, given: 'Я работаю банке' };
  const Q = (pos, c, cur = null, v = {}) => ({ pos, v, tries: cur ? 1 : 0, c, let: {}, cur });
  const QUIZ = [[1, 0], [0, 0], [2, 0], [3, 0], [1, 1], [0, 1]], K = (pos, rep, quiz = null, cur = null, more = {}) => ({ pos, v: {}, tries: 0, set: 0, rep, quiz, cur, open: false, ...more });
  const place = app => ({ num: num(app), at: state(app).at, list: $$(app, '.ru-words > li').length, checks: $$(app, '.ru-check').map(x => x.className.match(/is-(ok|now|off|bad)/)[1]).join() });
  const old = async (app, s, ans, draft, at = draft?.pos || 0) => {
    app.run(`for(const[k,v]of Object.entries(${JSON.stringify(ans)}))RuState.answer(6,k,v)`);
    await go(app, 'test');
    app.run(`RuState.draft(6,'${s}',${JSON.stringify(draft)});RuState.setStep(6,'${s}',${at})`); await go(app, s);
  };
  for (const [name, s, ans, draft, want] of [
    ['jadval', 'qoida', {}, Q(1, {}), { num: '1 / 2', at: 0, checks: 'now,off,off' }],
    ["1-savolda xato qilgan", 'qoida', { 'qoida.0.0': '2' }, Q(3, { '0.0': 0 }), { num: '1 / 2', at: 0, checks: 'now,off,off' }],
    ["o'zi aytishda", 'qoida', first(ANS, 2), Q(5, { '0.0': 1, '0.1': 0 }), { num: '1 / 2', at: 0, checks: 'ok,ok,now' }],
    ["o'zi aytishda xato", 'qoida', first(ANS, 3), Q(5, { '0.0': 1, '0.1': 0 }, bad, { '0.s': 'Я работаю банке' }), { num: '1 / 2', at: 0, checks: 'ok,ok,now' }],
    ['javobni ochgan', 'qoida', first(ANS, 3), Q(5, { '0.0': 1, '0.1': 0 }, { shown: 1 }), { num: '1 / 2', at: 0, checks: 'ok,ok,ok' }],
    ['2-karta boshida', 'qoida', first(ANS, 3), Q(6, { '0.0': 1, '0.1': 0 }), { num: '2 / 2', at: 1, checks: 'now' }],
    ['hammasini tugatgan', 'qoida', ANS, Q(8, { '0.0': 1, '0.1': 0, '1.0': 1 }), { num: '2 / 2', at: 1, checks: 'ok' }],
    ['z=2, 2-karta savollari', 'qoida', first(ANS, 3), { z: 2, pos: 3, v: {}, c: { '0.0': 1, '0.1': 0 }, s: { 0: { shown: 1 } }, let: {} }, { num: '2 / 2', at: 1, checks: 'now' }],
    ["ochiq so'z", 'sozlar', {}, K(0, [], null, null, { open: true }), { num: '1 / 2', at: 0, list: 4 }],
    ["kartalar o'rtasi", 'sozlar', { 'sozlar.0': '1', 'sozlar.1': '2' }, K(2, [1]), { num: '1 / 2', at: 0, list: 4 }],
    ['mashqning 2-savoli', 'sozlar', { 'sozlar.1': '2' }, K(6, [1], QUIZ), { num: '1 / 2', at: 1, checks: 'now,off,off,off' }],
    ['mashqda ochiq javob', 'sozlar', { 'sozlar.0': '2' }, K(6, [1], QUIZ, { given: '', res: { ok: false } }), { num: '1 / 2', at: 1, checks: 'now,off,off,off' }],
    ['mashqning 5-savoli', 'sozlar', { 'sozlar.0': '2' }, K(9, [1], QUIZ), { num: '2 / 2', at: 100, list: 4 }],
    ["2-to'plam boshi", 'sozlar', { 'sozlar.0': '2' }, K(100, [1], QUIZ), { num: '2 / 2', at: 100, list: 4 }],
    ['z=2, mashqda ochiq javob', 'sozlar', { 'sozlar.1': '1', 'sozlar.2': '2' }, { z: 2, pos: 102, v: {}, set: 1, hard: [5], quiz: [[6, 0], [7, 0], [5, 1], [4, 1]], cur: { given: '', res: { ok: false } } }, { num: '2 / 2', at: 101, checks: 'now,off,off,off' }],
  ]) it(`eski qoralama: ${s}, ${name}`, async () => {
    const app = await open('test');
    await old(app, s, ans, draft);
    expect(place(app)).toMatchObject(want);
    expect(state(app).ans).toEqual(ans); // javoblar yo'qolmaydi
    if (name === "o'zi aytishda xato") expect([$(app, '.ru-in').value, !!$(app, '.is-say .ru-fb.is-bad')]).toEqual(['Я работаю банке', true]);
    if (/ochiq javob/.test(name)) expect(fb(app)).toBeNull(); // eski izoh boshqa savolga chiqmaydi
    if (name === "kartalar o'rtasi") expect($(app, '.is-hard').textContent).toContain('shahar');
    // Ikkinchi ochilishda joy siljimaydi
    await go(app, 'test'); await go(app, s);
    expect(place(app)).toMatchObject(want);
    expect(app.errors).toEqual([]);
  });

  /* v34: hamma savol ketma-ket (24 ta), keyin xatolari (miss). Yangi ekranda faqat asosiylari */
  const open34 = async (slug, ans, draft) => big(slug, `${answers(ans)};RuState.draft(6,'${slug}',${JSON.stringify(draft)});RuState.setStep(6,'${slug}',${draft.pos})`);
  const wrong = { given: '', res: { ok: false } }, M = (pos, miss = [], cur = null, pick = []) => ({ pos, v: {}, tries: cur ? 1 : 0, miss, cur, pick });
  for (const [name, draft, want, open] of [
    ['asosiy savolda', M(4), '4 / 14', false],
    ['asosiy savolda ochiq javob', M(5, [5], wrong), '5 / 15', true],
    ["endi qo'shimcha bo'lgan savolda ochiq javob", M(6, [6], wrong), '6 / 15', false],
    ['xatolarni qaytarishda', M(25, [2, 6], wrong), '16 / 16', true],
    ['xatolar takrorlangan', M(27, [2, 6, 2, 9], wrong), '17 / 17', true],
    ['hammasi tugagan', M(26, [2, 6]), '', false],
  ]) it(`eski qoralama: mashq, ${name}`, async () => {
    const app = await open34('mashq', { 'mashq.0.0': '1' }, draft);
    expect([num(app), !!fb(app)]).toEqual([want, open]);
    if (!want) expect(h1(app)).toBe('Mashq tugadi');
    remount(app, 'mashq'); expect(num(app)).toBe(want);
    expect(app.errors).toEqual([]);
  });

  it("eski qoralama: zanjir 1-zanjirda o'z qadamida, 2-zanjirda bo'lsa yakunda; kirish javoblari joyida", async () => {
    let app = await open34('zanjir', {}, { pos: 1, v: {}, tries: 1, cur: wrong });
    expect([num(app), !!$(app, '.is-bad')]).toEqual(['2 / 3', true]);
    app = await open34('zanjir', {}, { pos: 4, v: {}, tries: 1, cur: wrong });
    expect([h1(app), $(app, '.is-bad')]).toEqual(['Uzun gap tuza oldingiz', null]);
    app = await open34('kirish', { 'kirish.0': '1' }, { pos: 3, v: {}, f0: 1 });
    expect($$(app, '.ru-check').map(x => x.className)).toEqual(['ru-check is-ok', 'ru-check is-now']);
    expect(app.errors).toEqual([]);
  });

  it("boshqa qurilmaning eski yoki yangi joyi: birinchi javobsiz kartadan, to'plam boshidan nariga o'tmaydi", async () => {
    let app = await open('test');
    await old(app, 'qoida', { ...first(ANS, 2), 'qoida.0.s': '1' }, '', 7);
    expect(place(app)).toMatchObject({ num: '2 / 2', checks: 'now' });
    app = await open('test'); await old(app, 'qoida', {}, '', 7);
    expect(place(app)).toMatchObject({ num: '1 / 2', checks: 'now,off,off' });
    app = await open('test'); await old(app, 'sozlar', { 'sozlar.0': '1' }, '', 107);
    expect(place(app)).toMatchObject({ num: '2 / 2', list: 4 });
    app = await open('test'); await old(app, 'sozlar', {}, '', 5);
    expect(place(app)).toMatchObject({ num: '1 / 2', list: 4 });
    app = await open('test'); await old(app, 'mashq', { 'mashq.0.0': '1', 'mashq.0.1': '2' }, '', 6);
    expect(num(app)).toBe(`3 / ${drills.length + 1}`);
    expect(app.errors).toEqual([]);
  });

  it("tugagan dars qayta ochilsa boshidan; qayta o'qish o'rtasidagi eski qoralama oxiriga sakramaydi", async () => {
    const app = await open('test');
    app.run('RuState.finish(6,90)');
    await old(app, 'qoida', ANS, '', 8);
    expect(place(app)).toMatchObject({ num: '1 / 2', checks: 'now,off,off' });
    await old(app, 'qoida', ANS, Q(4, { '0.0': 1 }));
    expect(place(app)).toMatchObject({ num: '1 / 2', at: 0, checks: 'ok,now,off' });
  });

  it("savollar kamaysa joyi va yaroqli javoblari qoladi, yo'q savollar tashlanadi", async () => {
    const app = await open('kirish'), draft = (s, d) => app.run(`RuState.draft(6,'${s}',${JSON.stringify(d)})`), at = () => num(app);
    draft('mashq', { pos: 8, miss: [1, 99], v: {} }); await go(app, 'mashq');
    expect(at()).toBe(`${drills.length + 1} / ${drills.length + 1}`);
    draft('sozlar', { pos: 5, set: 0, rep: [1, 50], quiz: [[99, 0], [98, 0]], v: {} }); await go(app, 'sozlar');
    expect($(app, '.ru-stage h1').textContent).toBe("Tekshirib ko'ring");
    draft('test', { pos: 15, a: { 0: 1, 1: 1, 30: 0, 2: 9 }, v: {} }); await go(app, 'test');
    expect(at()).toBe('3 / 10');
    expect(state(app).done).toBeFalsy();
  });

  it("bir xil xabar ekran o'quvchiga qayta aytiladi: avval bo'shaydi", async () => {
    const app = await open('qoida'), said = [];
    app.run("RuState.draft(6,'qoida',{z:3,pos:0,v:{}})"); await go(app, 'kirish'); await go(app, 'qoida');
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
    expect($(app, '.ru-line-t').textContent).toContain('2-suhbat, gap 1 / ' + L.talk[1].turns.length);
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
    app.run("RuState.draft(6,'qoida',{z:3,pos:0,c:{'0.0':1,'0.1':0},v:{}})"); await go(app, 'zanjir'); await go(app, 'qoida');
    type(app, 'Я работаю банк'); act(app, 'check');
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
    const show = (score, nx, more = '') => app.run(`RuLesson.unmount();RuState.draft(6,'test',{pos:0,v:{},score:${score}});window.__out=[];RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'natija',next:()=>(${nx}),onExit:x=>__out.push(x)${more}})`);
    const nx = "{id:7,label:'7-dars',title:'Куда́?'}";
    show(90, nx);
    expect($(app, '.ru-next').textContent).toBe('Keyingi dars: Куда́?');
    expect($(app, '.btn-2').textContent).toBe('Bosh sahifaga');
    main(app); expect(app.run('__out.join()')).toBe('next');
    show(90, nx); act(app, 'exit'); expect(app.run('JSON.stringify(__out)')).toBe('[null]');
    show(90, 'null'); expect($(app, '.ru-next').textContent).toBe('Bosh sahifaga');
    show(50, nx); expect($(app, '.ru-next').textContent).toBe('Testni qayta topshirish');
    show(90, nx); expect(h1(app)).toBe('Dars tugadi');
    // Keyingi dars boshqa darajada: nomlar data'dan
    const up = "{id:25,label:'25-dars',title:'Но́вый го́род',level:'B7'}";
    show(90, up);
    expect([h1(app), $(app, '.ru-next').textContent]).toEqual(['A1 darajasining oxirgi darsi tugadi', 'Endi B7: Но́вый го́род']);
    main(app); expect(app.run('__out.join()')).toBe('next');
    // Keyingi daraja hali yo'q: daraja tugagani baribir aytiladi
    show(90, 'null', ',last:true');
    expect([h1(app), $(app, '.ru-next').textContent]).toEqual(['A1 darajasining oxirgi darsi tugadi', 'Bosh sahifaga']);
    show(50, up); expect([h1(app), $(app, '.ru-next').textContent]).toEqual(["O'tish uchun 80% kerak", 'Testni qayta topshirish']);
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
    // Qadam o'tdi: keyingisi shu sahifada, maydon oldingi gap bilan, klaviatura ochiqligicha
    expect([fb(app).className, $(app, '.ru-in').value, num(app)]).toEqual(['ru-fb is-ok', 'Я живу ', '2 / 3']);
    expect($(app, '#ruKb').hidden).toBe(false);
  });

  it("-е va -и qo'shimchasi hamda в/на ajratiladi", async () => {
    const app = await open('nutq');
    $(app, '.ru-next').click(); await app.advance(61000);
    expect($$(app, '.ru-model .ru-prep').length).toBe($$(app, '.ru-model .ru-end').length);
    expect($$(app, '.ru-model .ru-end').map(e => plain(e.textContent))).toContain('и');
  });

  it('variant raqam bilan tanlanadi, Enter keyingisiga o\'tkazadi; bo\'limlar tepada doim ochiq', async () => {
    const app = await open('mashq');
    press(app, String(drills[0].it.a + 1));
    expect(fb(app).className).toContain('is-ok');
    expect(app.document.activeElement.dataset.act).toBe('next');
    app.document.activeElement.blur(); press(app, 'Enter');
    expect(num(app)).toMatch(/^2 \//);
    expect($$(app, '.ru-line li button').map(b => b.textContent)).toEqual(['Qoida', "So'zlar", 'Mashq', 'Gapirish', 'Test']);
    expect($$(app, '.ru-line [aria-current=step]').map(b => b.textContent)).toEqual(['Mashq']);
    $$(app, '.ru-line li button')[3].click(); await app.advance(300);
    expect([step(app), nowOn(app)]).toEqual(['ozim', 'Gapirish']);
  });
});

describe('zanjir, o\'zim haqimda, suhbat', () => {
  it("zanjirda boshqa tartib (alt) va faqat yangi qism qabul, xatoda qadam o'tmaydi", async () => {
    const app = await open('zanjir'), c = L.chain[0].steps;
    type(app, plain(c[0].ru)); main(app);
    type(app, 'Я живу в Ташкент'); main(app);
    expect(fb(app).className).not.toContain('is-ok');
    expect($(app, '.ru-in').value).toBe('Я живу в Ташкент');
    type(app, 'в Ташкенте'); main(app);
    expect(fb(app).className).toContain('is-ok');
    expect(state(app).ans['zanjir.0.1']).toBe('3');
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

  it("suhbatda tushunarli, lekin xato javobga sabab aytiladi; ekrandagi gapda yo'q so'z tilga olinmaydi", async () => {
    const app = await open('kirish');
    app.window.__S = readFile(new URL('../data/ru/lesson-45.json', import.meta.url), 'utf8');
    app.run("RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'suhbat'})");
    type(app, 'Здравствуйте! Я живу на Ташкенте и работаю в компании.'); main(app);
    expect(fb(app).className).toContain('is-near');
    const tip = plain($(app, '.ru-tip').textContent);
    expect(tip).toContain('Bu yerda «в» kerak');
    expect(tip).not.toMatch(/«из»|Ташкента/);
  });
  it('suhbat navbatidagi son: true tekshiruvga yetib boradi', async () => {
    for (const son of [true, undefined]) {
      const app = await open('kirish'), data = JSON.parse(readFile(new URL('../data/ru/lesson-45.json', import.meta.url), 'utf8'));
      [].concat(data.talk)[0].turns[0] = { bot: 'Когда́?', botUz: 'Qachon?', task: 'Ayting.', a: 'Уже́ три дня.', alt: [], keys: ['уже'], ...(son ? { son } : {}) };
      app.window.__S = JSON.stringify(data);
      app.run("RuLesson.unmount();RuLesson.mount(document.querySelector('#root'),JSON.parse(__S),{step:'suhbat'})");
      type(app, 'уже пять дней'); main(app);
      expect([son, fb(app).className.includes('is-ok')]).toEqual([son, !!son]);
    }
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
    expect($(app, '.ru-tip').textContent).toContain('«в» tushib qolgan');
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
    expect(num(app)).toBe(`2 / ${drills.length + 1}`);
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
    expect(num(app)).toBe(`${L.quiz[0].rule} / ${L.rules.length}`);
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
