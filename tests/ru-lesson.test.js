// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import { loadApp, fakeServer, session, closeAll, settle } from './helpers/load-app.js';

/* Dars ekrani haqiqiy sahifada: ru.html, haqiqiy RuCheck, RuState, RuSpeech va data/ru/lesson-6.json.
   jsdom'da ovoz va mikrofon yo'q, shuning uchun asosiy yo'l to'liq yozma. voice: RuSpeech soxta ovoz bilan */
const L = JSON.parse(fs.readFileSync(new URL('../data/ru/lesson-6.json', import.meta.url)));
const plain = s => s.replace(/\u0301/g, '');
const drills = L.drills.flatMap((g, gi) => g.items.map((it, i) => ({ type: g.type, it, key: `mashq.${gi}.${i}` })));
const server = () => Object.assign(fakeServer(), { intercept: c => (c.path === '/ru/progress' ? { body: c.method === 'GET' ? { data: {}, rev: 0 } : { rev: 1 } } : null) });
const VOICE = `var said=[],calls=[],heardCb=null,recs=[];Object.assign(RuSpeech,{canSpeak:()=>true,canListen:()=>true,
  say(t,o){said.push(t);window.__end=o.onend},stop(){calls.push('stop')},free(){calls.push('free')},
  listen(o){heardCb=o;return{stop(){o.onend('',{reason:'stop'})}}},
  async record(){const h={url:null,error:null,free(){},async stop(){h.stopped=true;h.url='blob:x'+recs.length;return h.url}};recs.push(h);return h}})`;

async function open(step, { voice = false, storage = session(1) } = {}) {
  const app = await loadApp({ page: 'ru.html', server: server(), hash: '#bosh', storage });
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
    else for (const w of plain(it.a).replace(/[.!?]$/, '').split(' ')) {
      const n = s => plain(s).toLowerCase().replace(/[.,!?]/g, '');
      free().find(b => n(b.textContent) === n(w)).click();
    }
    return main(app);
  }
  type(app, ok ? plain(it.a) : 'ы');
  main(app);
}

afterEach(async () => { await settle(); closeAll(); });

describe('butun dars', () => {
  it('ovoz va mikrofonsiz boshidan natijagacha yozma o\'tiladi', async () => {
    const app = await open('kirish');
    // Kirish
    expect($$(app, '.ru-ln')).toHaveLength(1);
    expect($(app, '.ru-side .note').textContent).toContain('ovoz');
    for (let i = 0; i < L.intro.lines.length; i++) main(app);
    for (const f of L.intro.find) { pick(app, f.a); main(app); }
    expect(step(app)).toBe('qoida');
    expect(app.window.location.hash).toBe('#dars-6/qoida');
    // Qoida
    for (const r of L.rules) { r.checks.forEach((c, k) => $(app, `.option[data-k="${k}"][data-i="${c.a}"]`).click()); expect($$(app, '.ru-why.is-ok')).toHaveLength(r.checks.length); main(app); }
    // So'zlar: birinchisi takrorlashga
    L.words.forEach((_, i) => { act(app, 'show'); act(app, i ? 'know' : 'repeat'); });
    act(app, 'show'); act(app, 'know');
    expect(state(app).ans['sozlar.0']).toBe('3');
    for (let i = 0; i < 10; i++) {
      const w = L.words.find(x => $(app, '.ru-card-w') ? plain(x.ru) === plain($(app, '.ru-card-w').textContent) : x.uz === $(app, '.ru-q').textContent);
      if ($(app, '.ru-in')) { type(app, plain(w.ru)); main(app); } else $$(app, '.option').find(o => o.textContent === w.uz).click();
      expect(fb(app).className).toContain('is-ok');
      main(app);
    }
    expect(h1(app)).toBe("So'zlar tayyor");
    main(app);
    // Mashq
    for (const x of drills) { solve(app, x); expect([x.key, fb(app).className]).toEqual([x.key, 'ru-fb is-ok']); main(app); }
    expect($(app, '.ru-main').textContent).toContain(`${drills.length} / ${drills.length}`);
    main(app);
    // Zanjir
    for (const c of L.chain) c.steps.forEach((s, i) => {
      if (i) expect($(app, '.ru-in').value).toBe(plain(c.steps[i - 1].ru).replace(/[.!?]$/, '') + ' ');
      type(app, plain(s.ru)); main(app); expect(fb(app).className).toContain('is-ok'); main(app);
    });
    main(app);
    // O'zim haqimda
    for (const o of L.own) { $(app, '.ru-hints button').click(); expect($(app, '.ru-in').value).not.toMatch(/_|в в/); main(app); expect($$(app, '.ru-cmp > div')).toHaveLength(2); main(app); }
    main(app);
    // Suhbat
    for (const t of L.talk.turns) { type(app, plain(t.a)); main(app); expect(fb(app).className).toContain('is-ok'); main(app); }
    expect(state(app).talk).toBe(100);
    main(app);
    // 3 marta gapirish: mikrofonsiz ham taymer ishlaydi
    for (const s of L.speech.rounds) {
      main(app); await app.advance(1000);
      expect($(app, '.ru-clock').classList.contains('is-on')).toBe(true);
      await app.advance(s * 1000);
      expect($$(app, '.ru-tick')).toHaveLength(L.speech.watch.length);
      main(app);
    }
    main(app);
    // Test: bitta xato
    L.quiz.forEach((q, i) => { pick(app, i ? q.a : (q.a + 1) % q.opts.length); main(app); });
    expect(step(app)).toBe('natija');
    expect($(app, '.ru-score').textContent).toBe('90%');
    expect($$(app, '.ru-can li')).toHaveLength(L.goals.length);
    expect($$(app, '.ru-miss li')).toHaveLength(1);
    expect(state(app)).toMatchObject({ step: 'natija', done: true, score: 90 });
    main(app); await app.advance(300);
    expect(app.window.location.hash).toBe('#bosh');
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
    const app = await open('suhbat', { voice: true }), T = L.talk.turns;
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
    app = await app.reopen({ hash: '#dars-6/zanjir' }); await app.advance(3000);
    expect($(app, '.ru-in').value).toBe('Я живу в');
    await go(app, 'mashq'); pick(app, (drills[0].it.a + 1) % 2);
    app = await app.reopen({ hash: '#dars-6/mashq' }); await app.advance(3000);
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
