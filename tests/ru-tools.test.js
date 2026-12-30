// @vitest-environment node
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';
import { build } from '../scripts/ru-bolimlar.mjs';

/* Grammatika, Lug'at, Gapirish: haqiqiy sahifa va haqiqiy data. Ovoz va mikrofon yo'q (jsdom), yozma yo'l tekshiriladi */
const read = f => JSON.parse(fs.readFileSync(new URL('../data/ru/' + f, import.meta.url), 'utf8'));
const course = read('course.json'), lessons = course.stages.flatMap(s => s.lessons);
const server = () => Object.assign(fakeServer(), { intercept: c => (c.path === '/ru/progress' ? { body: c.method === 'GET' ? { data: {}, rev: 0 } : { rev: 1 } } : null) });
const open = async hash => { const app = await loadApp({ page: 'ru.html', server: server(), hash, storage: session(1) }); await app.advance(3000); return app; };
const $ = (app, s) => app.document.querySelector(s), $$ = (app, s) => [...app.document.querySelectorAll(s)];
const click = async (app, s) => { (typeof s === 'string' ? $(app, s) : s).click(); await app.advance(50); };
const text = (app, s) => $(app, s).textContent.replace(/\s+/g, ' ').trim();
const plain = s => s.replace(/[\u0301{}[\]]/g, '');
afterEach(closeAll);

describe('data', () => {
  it('lugat.json va suhbatlar.json darslar bilan bir xil (yangilash: node scripts/ru-bolimlar.mjs)', () => {
    for (const [f, now] of Object.entries(build())) expect(fs.readFileSync(new URL('../data/ru/' + f, import.meta.url), 'utf8') === now, f).toBe(true);
  });
  it('grammatika: havolalar haqiqiy darsga, jadval qatorlari teng, urg\'u bor', () => {
    const { sections } = read('grammatika.json'), bad = [];
    expect(new Set(sections.map(s => s.id)).size).toBe(sections.length);
    for (const s of sections) {
      for (const id of s.lessons) if (!lessons.some(l => l.id === id && l.ready)) bad.push(`${s.id}: ${id}`);
      for (const { table: t } of s.blocks.filter(b => b.table)) for (const row of t.rows) if (row.length !== t.head.length) bad.push(`${s.id}: ${row}`);
      for (const w of JSON.stringify(s.blocks).replace(/[{}[\]]/g, '').match(/[а-яё\u0301]+/gi) || []) if (!/[\u0301ё]/i.test(w) && (w.match(/[аеиоуыэюя]/gi) || []).length > 1) bad.push(`${s.id}: ${w} urg'usiz`);
    }
    expect(bad).toEqual([]);
  });
});

describe('sahifalar', () => {
  it('grammatika: hamma bo\'lim, kelishik nomlari va darsga havola', async () => {
    const app = await open('#grammatika');
    expect($$(app, '.ru-th-s')).toHaveLength(read('grammatika.json').sections.length);
    expect($(app, '[data-ru-nav=grammatika]').getAttribute('aria-current')).toBe('page');
    expect(plain(text(app, '#gr-kelishik'))).toMatch(/винительный.*творительный.*предложный/);
    expect($(app, '#gr-kelishik .rt-src a').getAttribute('href')).toBe('#dars-3.1/nazariya');
    expect(/[{}]|undefined|\[object/.test($(app, '#root').textContent)).toBe(false);
    await click(app, '[data-act=sect][data-v=kelishik]');
    expect(app.document.activeElement.textContent).toBe('Kelishiklar');
    expect(app.errors).toEqual([]);
  });

  it('lug\'at: bosqich, izlash (urg\'u va ё siz, o\'zbekcha), yana ko\'rsatish', async () => {
    const app = await open('#lugat'), W = read('lugat.json');
    const find = async v => { const f = $(app, '.rt-q'); f.value = v; f.dispatchEvent(new app.window.Event('input', { bubbles: true })); await app.advance(20); };
    expect(text(app, '.rt-count')).toBe(`${W.filter(w => w[0].startsWith('1.')).length} ta so'z`);
    await find('работать');
    expect($$(app, '.rt-w-h b').map(b => plain(b.textContent))).toContain('работать');
    await find('KITOB');
    expect($$(app, '.rt-w').length).toBeGreaterThan(0);
    await find('qqqq');
    expect(text(app, '.rt-count')).toMatch(/topilmadi/);
    await click(app, '[data-act=stage][data-v=hammasi]');
    expect([text(app, '.rt-count'), $$(app, '.rt-w').length, $(app, '.rt-q').value]).toEqual([`${W.length} ta so'z`, 60, '']);
    await click(app, '[data-act=more]');
    expect($$(app, '.rt-w')).toHaveLength(120);
    expect(app.errors).toEqual([]);
  });

  it('kartalar: bilmagani oxirida qaytadi, 10 tasi aytilgach tugaydi', async () => {
    const app = await open('#lugat');
    await click(app, '[data-act=cards]');
    const first = text(app, '.rt-word');
    await click(app, '[data-act=show]'); await click(app, '[data-act=no]');
    expect(text(app, '.rt-bar span')).toBe('0 / 10');
    for (let i = 0; i < 9; i++) { await click(app, '[data-act=show]'); await click(app, '[data-act=yes]'); }
    expect(text(app, '.rt-word')).toBe(first);
    await click(app, '[data-act=show]'); await click(app, '[data-act=yes]');
    expect(text(app, 'h1')).toBe("10 ta so'zni aytdingiz");
    await click(app, '[data-act=back]');
    expect($(app, '.rt-q')).toBeTruthy();
    expect(app.errors).toEqual([]);
  });

  it('gapirish: ro\'yxatdan suhbat ochiladi, xato, yordam, tushunarli javob, tugash', async () => {
    const app = await open('#gapirish'), T = read('lesson-3.1.json').talk[0];
    expect($$(app, '.rt-talks a')).toHaveLength(read('suhbatlar.json').length);
    app.run("location.hash='#gapirish/3.1.0'"); await app.advance(300);
    expect(plain(text(app, '.ru-dlg .is-now .ru-t'))).toBe(plain(T.turns[0].bot));
    const say = async v => { $(app, '.rt-in').value = v; await click(app, '[data-act=check]'); };
    await say('');
    expect(text(app, '.rt-bad')).toMatch(/Avval javob bering/);
    await say('Я люблю чай');
    expect(text(app, '.rt-bad')).toMatch(/Hali tushunarli emas/);
    expect($(app, '.rt-in').value).toBe('Я люблю чай');
    await say(plain(T.turns[0].a));
    expect(text(app, '.ru-fb')).toBe("To'g'ri");
    await click(app, '[data-act=next]');
    await click(app, '[data-act=help]'); await click(app, '[data-act=help]');
    expect(plain(text(app, '.ru-help'))).toContain(plain(T.turns[1].a));
    for (let i = 1; i < T.turns.length; i++) {
      if (i > 1) { await click(app, '[data-act=help]'); await click(app, '[data-act=help]'); }
      await click(app, '[data-act=told]');
    }
    expect([text(app, 'h1'), text(app, '.rt-ask')]).toEqual(['Suhbat tugadi', `${T.turns.length} ta javobdan 1 tasini yordamsiz aytdingiz.`]);
    await click(app, '[data-act=again]');
    expect(text(app, '.rt-bar span')).toBe(`1 / ${T.turns.length}`);
    expect(app.errors).toEqual([]);
  });

  it('hamma suhbat boshidan oxirigacha namunaviy javob bilan o\'tadi', async () => {
    const app = await open('#gapirish'), bad = [];
    for (const { id } of read('suhbatlar.json')) {
      const at = id.lastIndexOf('.'), T = [].concat(read(`lesson-${id.slice(0, at)}.json`).talk)[+id.slice(at + 1)];
      app.run(`location.hash='#gapirish/${id}'`); await app.advance(50);
      for (const t of T.turns) {
        $(app, '.rt-in').value = plain(t.a); $(app, '[data-act=check]').click();
        if ($(app, '.ru-fb')?.textContent !== "To'g'ri") { bad.push(`${id}: ${t.a}`); break; }
        $(app, '[data-act=next]').click();
      }
      if (/undefined|\[object|[{}]/.test($(app, '#root').textContent) || $(app, 'h1').textContent !== 'Suhbat tugadi') bad.push(id);
    }
    expect(bad).toEqual([]);
    expect(app.errors).toEqual([]);
  }, 30000);

  it('noma\'lum suhbat ro\'yxatga, boshqa bo\'limga o\'tilsa eski tugmalar ishlamaydi', async () => {
    const app = await open('#gapirish/3.1.9');
    expect(app.window.location.hash).toBe('#gapirish');
    app.run("location.hash='#lugat'"); await app.advance(300);
    app.run("location.hash='#bosh'"); await app.advance(300);
    expect($(app, '.ruh')).toBeTruthy();
    expect(app.run('RuApp.parse("#gapirish/x").redirect')).toBe('#bosh');
    expect(app.errors).toEqual([]);
  });
});
