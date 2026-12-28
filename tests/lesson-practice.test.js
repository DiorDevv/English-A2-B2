// @vitest-environment node
/* Qoida kartasidagi vaqt o'qi va tekshiruv, to'liq gapli mashqlar, so'z mashqi. Namuna dars data'ga bog'liq emas:
   1-dars mazmuni ustiga shu yerdagi maydonlar qo'yiladi */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { closeAll, fakeServer, loadApp, session } from './helpers/load-app.js';

const base = JSON.parse(readFileSync(new URL('../data/lessons-month-1.json', import.meta.url)))[0];
const EXTRA = {
  practice: true,
  checks: [{ rule: 1, q: 'Qaysi biri <to\'g\'ri>?', opts: ['He go', 'He goes', 'He going'], a: 1, why: 'Uchinchi shaxsda -es.' }],
  timelines: [{ rule: 1, title: 'Voqea', now: 80, rows: [{ en: 'I woke up.', uz: 'Uyg\'ondim.', marks: [
    { type: 'point', at: 12, label: 'woke up' }, { type: 'point', at: 40, label: 'had breakfast' }, { type: 'point', at: 68, label: 'went to work' },
    { type: 'span', from: 10, to: 90 }, { type: 'repeat', from: 10, to: 50, n: 5 }] }] }],
  exercises: [
    { title: 'Bo\'shliq', desc: '', rule: 1, questions: [{ q: 'She ___ home.', a: 'went', why: 'Izoh.' }] },
    { type: 'order', title: 'Gap tuzing', desc: '', rule: 1, questions: [{ q: 'U maktabga bormadi.', a: "She didn't go to school.", extra: ['went'], why: 'Asl shakl.' }] },
    { type: 'listen', title: 'Eshiting', desc: '', rule: 1, questions: [{ q: 'Biz uyga ketdik.', a: 'We went home.', alt: ['We left for home'], why: 'went.' }] },
    { type: 'translate', title: 'Tarjima', desc: '', rule: 1, questions: [{ q: 'Men bormadim. (go)', a: "I didn't go.", why: 'didn\'t + go.' }] },
  ],
};
const VOICE = `window.spoken=[];window.SpeechSynthesisUtterance=function(t){this.text=t};
  window.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'x'}],speak:u=>spoken.push([u.text,u.rate]),cancel(){}};`;

afterEach(closeAll);

/* step ochilishidan oldin 1-dars namunaga almashtiriladi */
async function open(step, { storage = {}, lesson = EXTRA, voice = false, app: old } = {}) {
  const app = old ? await old.reopen({ hash: '#dashboard' })
    : await loadApp({ server: fakeServer({ 1: { startLesson: 5, achievements: ['first_lesson'] } }), storage: session(1, storage), hash: '#dashboard' });
  await app.advance(500);
  app.run(`var sample=${JSON.stringify({ ...base, ...lesson })},load=getLesson;getLesson=async id=>id===1?sample:load(id)`);
  if (voice) voiceOn(app);
  app.run(`openLesson(1,'${step}')`);
  await app.advance(500);
  return app;
}
/* Ovoz bor-yo'qligi skript yuklanganda aniqlanadi, shuning uchun soxta ovoz bilan qayta yuklanadi */
function voiceOn(app) {
  app.run(VOICE + readFileSync(new URL('../js/lesson-practice.js', import.meta.url), 'utf8'));
}
const $ = (app, sel) => app.document.querySelector('#lpStage ' + sel);
const $$ = (app, sel) => [...app.document.querySelectorAll('#lpStage ' + sel)];
const main = app => $(app, '.lp-main').click();
const act = (app, name) => $(app, `[data-act=${name}]`);
const ex = app => app.run('LessonState.get(1).ex');
const toQuestion = (app, i) => app.run(`LessonState.setAt(1,'mashq',${i});LessonPlayer.redraw()`);
const word = (app, text, box = '.ord-bank') => $$(app, `${box} button`).find(b => b.textContent === text && !b.disabled);
const put = (app, text) => text.split(' ').forEach(w => word(app, w).click());
const write = (app, text) => { $(app, '[data-n]').value = text; main(app); };
const verdict = app => $(app, '.verdict').textContent;
const off = (app, box) => $$(app, box + ' .w-off').map(x => x.textContent.replace(' (xato)', ''));

describe('qoida kartasi', () => {
  it('vaqt o\'qi: matnli tavsif bor, yorliqlar ustma-ust tushmaydi', async () => {
    const app = await open('qoida'), svg = $(app, '.tl');
    expect(svg.getAttribute('aria-label')).toContain('had breakfast: bir martalik ish, hozirdan oldin');
    expect(svg.getAttribute('aria-label')).toContain('davomli holat, hozir ham davom etadi');
    expect(svg.getAttribute('aria-label')).toContain('5 marta takrorlangan ish, hozirdan oldin');
    expect($$(app, '.tl-dot')).toHaveLength(8);
    /* 360 px ekranda o'q 292 px, 14 px harf ko'pi bilan 8 px */
    const boxes = $$(app, '.tl text[lang]').map(t => { const c = parseFloat(t.getAttribute('x')) * 2.92, w = t.textContent.length * 4; return [t.getAttribute('y'), c - w, c + w]; });
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => expect(a[0] !== b[0] || a[2] <= b[1] || b[2] <= a[1]).toBe(true)));
  });

  it('tekshiruv: xatodan keyin qayta tanlanadi, tanlov yangilangandan keyin qoladi, XP va joy o\'zgarmaydi', async () => {
    let app = await open('qoida');
    const xp = app.get('eng_xp'), option = i => $(app, `.check [data-i="${i}"]`);
    expect($(app, '.check-q').textContent).toBe('Qaysi biri <to\'g\'ri>?');
    option(0).focus(); option(0).click();
    expect($(app, '.check-why').textContent).toContain('Xato');
    expect(app.document.activeElement).toBe(option(0));
    expect(option(1).disabled).toBe(false);
    option(1).click();
    expect($(app, '.check-why').textContent).toContain("To'g'ri. Uchinchi shaxsda -es.");
    expect(app.document.activeElement).toBe($(app, '.check-why'));
    expect(app.get('eng_xp')).toBe(xp);
    app = await open('qoida', { app });
    expect(option(1).classList.contains('is-ok')).toBe(true);
    main(app);
    expect($(app, '.q-meta').textContent).toContain('Qoida 2');
    expect($(app, '.check')).toBeNull();
  });

  it('savoldan ochilgan qoida oynasida ham vaqt o\'qi bor', async () => {
    const app = await open('mashq');
    act(app, 'rule').click();
    expect(app.document.querySelector('#lessonRuleModal .tl')).not.toBeNull();
    expect(app.document.querySelector('#lessonRuleModal .check')).toBeNull();
  });
});

describe('to\'liq gapli mashqlar', () => {
  it('order: so\'zlar qo\'yiladi va qaytariladi, fokus yo\'qolmaydi, yangilansa joyida turadi', async () => {
    let app = await open('mashq');
    toQuestion(app, 1);
    main(app);
    expect(app.document.getElementById('qNeed').hidden).toBe(false);
    put(app, "She didn't went");
    expect(app.document.activeElement.dataset.act).toBe('put');
    word(app, 'went', '.ord-line').click();
    expect(app.document.activeElement).toBe(word(app, 'went'));
    app = await open('mashq', { app });
    expect($$(app, '.ord-line button').map(b => b.textContent)).toEqual(['She', "didn't"]);
    put(app, 'go to school');
    main(app);
    expect(verdict(app)).toContain("To'g'ri");
    expect(ex(app)).toBe('0100');
  });

  it('order: xatoda farq qilgan so\'z ajratiladi', async () => {
    const app = await open('mashq');
    toQuestion(app, 1);
    put(app, "She didn't went to school");
    main(app);
    expect([off(app, '.sent'), off(app, '.pan')]).toEqual([['went'], ['go']]);
    expect(ex(app)).toBe('0200');
  });

  it('listen: ovoz faqat bosilganda, sekin tugmasi sekinroq, gap oldindan ko\'rinmaydi, alt o\'tmaydi', async () => {
    const app = await open('mashq', { voice: true });
    toQuestion(app, 2);
    expect(app.run('spoken.length')).toBe(0);
    expect($(app, '.sp').outerHTML).not.toContain('We went home');
    $$(app, '[data-act=hear]').forEach(b => b.click());
    const [normal, slow] = JSON.parse(app.run('JSON.stringify(spoken)'));
    expect([normal[0], slow[0]]).toEqual(['We went home.', 'We went home.']);
    expect(slow[1]).toBeLessThan(normal[1]);
    write(app, 'We left for home');
    expect(verdict(app)).toContain('Xato');
  });

  it('listen: tinglay olmasa yoki ovoz bo\'lmasa tarjima savoliga aylanadi va alt qabul qilinadi', async () => {
    const app = await open('mashq', { voice: true });
    toQuestion(app, 2);
    act(app, 'mute').click();
    expect($(app, '.q-text').textContent).toBe('Biz uyga ketdik.');
    write(app, 'we left for home');
    expect(verdict(app)).toContain("To'g'ri");
    const silent = await open('mashq');
    toQuestion(silent, 2);
    expect(act(silent, 'hear')).toBeNull();
    expect($(silent, '.q-text').textContent).toBe('Biz uyga ketdik.');
  });

  it('xato gap savoli qaytariqda yana keladi, keyin Takrorlashda ham shu ko\'rinishda chiqadi', async () => {
    const app = await open('mashq'), next = () => main(app);
    write(app, 'went'); next();
    put(app, "didn't She"); main(app); next();
    write(app, 'We went home'); next();
    write(app, 'I did not go'); next();
    expect($(app, '.q-meta').textContent).toContain('2-savol');
    expect($$(app, '.ord-line button')).toHaveLength(0);
    put(app, 'school'); main(app); next();
    expect($(app, '.q-list').textContent).toContain("She didn't go to school.");
    expect(app.run('JSON.stringify(Object.keys(qzLoad()))')).toBe('["1_e1_0"]');
    app.run("openReview('errors')");
    await app.advance(500);
    const rv = sel => app.document.querySelector('#rv ' + sel);
    expect(rv('.q-text').textContent).toBe('U maktabga bormadi.');
    for (const w of "She didn't go to school".split(' ')) [...app.document.querySelectorAll('#rv .ord-bank button')].find(b => b.textContent === w).click();
    rv('.lp-main').click();
    expect(rv('.verdict').textContent).toContain("To'g'ri");
  });
});

describe('savollar soni oshgan dars', () => {
  const lessons = more => ({ eng_appStats: { lessons: { 1: { r: 1, t: 1000, step: 'mashq', at: {}, seen: [], qs: 0, ...more } } } });

  it('yarim yo\'lda qolgan o\'quvchi o\'z joyidan davom etadi', async () => {
    const lesson = { ...EXTRA, exercises: [{ ...EXTRA.exercises[0], questions: Array(3).fill(EXTRA.exercises[0].questions[0]) }, ...EXTRA.exercises.slice(1)] };
    const app = await open('mashq', { lesson, storage: lessons({ ex: '120', at: { mashq: 2 } }) });
    expect($(app, '.q-meta').textContent).toContain('Savol 3 / 6');
    write(app, 'went');
    expect(ex(app)).toBe('121000');
  });

  it('boshqa qurilmada tugagan mashqqa yangi savol qo\'shilsa: bosqich tugagan, mashq XP\'si takror berilmaydi', async () => {
    const app = await open('mashq', { storage: lessons({ ex: '1', at: { mashq: 1 } }) });
    const done = () => app.run("LessonPlayer.trackItems().find(s=>s.slug==='mashq').done");
    expect([done(), $(app, '.q-meta').textContent.includes('Savol 2 / 4')]).toEqual([true, true]);
    put(app, "She didn't go to school"); main(app); main(app);
    write(app, 'We went home'); main(app);
    write(app, "I didn't go"); main(app);
    expect(ex(app)).toBe('1111');
    expect(done()).toBe(true);
    const claims = app.getJson('eng_xpClaims');
    expect(claims['1_exercise']).toBeUndefined();
    expect(claims['1_exercise_bonus_0']).toBeUndefined();
    expect(claims['1_exercise_bonus_1']).toBe(1); // yangi guruh shu yerda ishlangan
  });
});

describe('mashq mukofoti qurilmalar orasida takrorlanmaydi', () => {
  const Q = EXTRA.exercises[0].questions[0], two = { ...EXTRA, exercises: [1, 2].map(n => ({ title: 'Guruh ' + n, desc: '', rule: 1, questions: [Q, Q] })) };
  const KEYS = ['1_exercise', '1_exercise_bonus_0', '1_exercise_bonus_1'];
  const claims = app => KEYS.map(k => app.getJson('eng_xpClaims')?.[k] || 0);
  const summary = app => app.run("LessonState.setAt(1,'mashq',4);LessonPlayer.redraw()");
  /* order: har savolga qaysi qurilma javob beradi (0 yoki 1). typed: shu savolni ikkinchi qurilma oldin yozib, tekshirmagan */
  async function split(order, typed = []) {
    const apps = [await open('mashq', { lesson: two }), await open('mashq', { lesson: two })];
    for (const i of typed) {
      toQuestion(apps[1 - order[i]], i);
      const el = $(apps[1 - order[i]], '[data-n]');
      el.value = 'wen'; el.dispatchEvent(new (apps[1 - order[i]].window.Event)('input'));
    }
    for (const [i, who] of order.entries()) {
      toQuestion(apps[who], i); write(apps[who], 'went');
      apps[1 - who].run(`LessonState.markEx(1,${i},true,4)`); // sinxron belgini olib keldi
    }
    apps.forEach(summary);
    const all = apps.map(claims), sum = all[0].map((v, k) => v + all[1][k]);
    closeAll();
    return sum;
  }

  it('savollar ikki qurilmaga qanday bo\'linmasin, har mukofot aynan bir marta', async () => {
    for (let n = 0; n < 16; n++) {
      const order = [0, 1, 2, 3].map(b => n >> b & 1);
      expect(await split(order), order.join('')).toEqual([1, 1, 1]);
    }
  });

  it('boshqa qurilmada yozilib, tekshirilmagan javob mukofot bermaydi', async () => {
    expect(await split([0, 1, 0, 0], [1])).toEqual([1, 1, 1]);
    expect(await split([0, 0, 0, 1], [3])).toEqual([1, 1, 1]);
  });

  it('eski versiyada boshlangan qoralama: yopilgan guruh bonusi yo\'qolmaydi', async () => {
    const app = await open('mashq', { lesson: two, storage: {
      eng_appStats: { lessons: { 1: { r: 1, t: 1000, step: 'mashq', at: { mashq: 2 }, seen: [], qs: 0, ex: '1100' } } },
      eng_lessonDraft_1: { r: 1, ans: { '0_0': ['went'], '0_1': ['went'] }, left: null } } });
    write(app, 'went'); main(app); write(app, 'went');
    expect(claims(app)).toEqual([1, 1, 1]);
  });
});

describe('so\'z mashqi', () => {
  const vocab = base.vocabulary, byWord = w => vocab.find(v => v.word === w), byDef = d => vocab.find(v => v.def === d);
  const meta = app => $(app, '.q-meta')?.textContent || '';
  async function look(app, count) {
    for (let i = 0; i < count; i++) { main(app); await app.advance(400); main(app); }
  }
  /* Ochiq vazifani bajaradi; wrong: shu so'zlarda xato javob */
  function solve(app, wrong = [], paired = []) {
    if ($(app, '.pairs')) {
      for (const k of $$(app, '[data-act=pairWord]').map(b => b.dataset.k)) { paired.push(vocab[k].word); $(app, `[data-act=pairWord][data-k="${k}"]`).click(); $(app, `[data-act=pairMeaning][data-k="${k}"]`).click(); }
      return 'juft';
    }
    const text = $(app, '#qText').textContent, input = $(app, 'input[data-n]');
    if (input) {
      const w = byDef($(app, '#qText').firstChild.data.trim());
      write(app, wrong.includes(w.word) ? 'zzz' : w.word.toUpperCase());
      return 'yozish:' + w.word;
    }
    const options = $$(app, '.option'), right = options.findIndex(o => o.querySelector('[lang=uz]').textContent === byWord(text).def);
    options[wrong.includes(text) ? (right + 1) % 4 : right].click();
    return 'tanlash:' + text;
  }

  it('10 so\'zdan keyin: tanlash, juft, yozish; xato so\'z oxirida yana keladi va SRS navbatiga tushadi', async () => {
    const app = await open('sozlar'), first = vocab.slice(0, 10).map(v => v.word), again = first[9];
    await look(app, 10);
    app.run(`toggleVocabWord(1,${JSON.stringify(again)})`);
    const xp = app.get('eng_xp'), seen = [], paired = [], missed = $(app, '#qText').textContent;
    while (/So'z mashqi/.test(meta(app))) {
      seen.push(solve(app, seen.length < 6 ? [missed] : [], paired));
      main(app);
    }
    const chosen = seen.slice(0, 6).map(s => s.replace('tanlash:', ''));
    expect(chosen).toContain(missed);
    expect([...chosen, ...paired].sort(), 'har so\'z bir marta taniladi').toEqual([...first].sort());
    expect(seen[6]).toBe('juft');
    expect(seen.slice(7, 9), 'avval xato, keyin "Takrorlayman" so\'zi').toEqual(['yozish:' + missed, 'yozish:' + again]);
    expect(new Set(seen.slice(7, 11)).size).toBe(4);
    expect(seen.slice(11)).toEqual(['yozish:' + missed]);
    expect(app.run(`getVocabState(1,${JSON.stringify(missed)})`)).toBe('review');
    expect(app.run(`srsGet(1,${JSON.stringify(missed)}).lastRating`)).toBe(2);
    expect(app.run(`srsGet(1,${JSON.stringify(first[0])}).rep`), 'mashq SRS oralig\'ini uzaytirmaydi').toBe(1);
    expect(app.get('eng_xp')).toBe(xp);
    expect($(app, 'h1').textContent).toContain("To'plam tugadi");
    main(app);
    expect($(app, 'h1').textContent).toBe(vocab[10].word);
  });

  it('juft: mos kelmasa qayta tanlanadi va so\'z xato hisoblanadi', async () => {
    const app = await open('sozlar');
    act(app, 'drill').click();
    while (!$(app, '.pairs')) { solve(app); main(app); }
    const [a, b] = $$(app, '[data-act=pairWord]').map(x => x.dataset.k), left = k => $(app, `[data-act=pairWord][data-k="${k}"]`), right = k => $(app, `[data-act=pairMeaning][data-k="${k}"]`);
    left(a).focus(); left(a).click();
    expect(app.document.activeElement).toBe(left(a));
    right(b).click();
    expect([left(a).className, right(b).className].every(c => c.includes('is-bad'))).toBe(true);
    expect(app.run(`getVocabState(1,${JSON.stringify(vocab[a].word)})`)).toBe('review');
    solve(app);
    expect(verdict(app)).toContain('Hammasi topildi');
  });

  it('joyi yangilangandan keyin saqlanadi, o\'tkazib yuborilsa keyingi to\'plamga o\'tadi', async () => {
    let app = await open('sozlar');
    act(app, 'drill').click();
    solve(app, [$(app, '#qText').textContent]); main(app);
    for (let i = 0; i < 6; i++) { solve(app); main(app); }
    solve(app, vocab.map(v => v.word)); main(app); // yozishdagi xato ro'yxatni o'zgartirmaydi
    const shown = $(app, '#qText').textContent;
    app = await open('sozlar', { app });
    expect(meta(app)).toMatch(/9 \/ 1[23]/);
    expect($(app, '#qText').textContent).toBe(shown);
    act(app, 'skip').click();
    expect($(app, 'h1').textContent).toContain("To'plam tugadi");
    main(app);
    expect($(app, 'h1').textContent).toBe(vocab[10].word);
  });
});

it('yangi maydonsiz darsda vaqt o\'qi, tekshiruv va so\'z mashqi chiqmaydi', async () => {
  const app = await open('qoida', { lesson: {} });
  expect($(app, '.tl,.check')).toBeNull();
  app.run("openLesson(1,'sozlar')");
  await app.advance(300);
  expect(act(app, 'drill')).toBeNull();
  app.run("LessonState.setAt(1,'sozlar',9);LessonPlayer.redraw()");
  main(app); await app.advance(400); main(app);
  expect($(app, 'h1').textContent).toContain("To'plam tugadi");
});
