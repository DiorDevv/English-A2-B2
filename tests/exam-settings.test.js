/* IELTS, Writing va Sozlamalar: tekshiruvda topilgan nuqsonlar qaytmasin (jamoa/review-2.md: 1, 2, 3, 10, 14) */
import { describe, it, expect, afterEach } from 'vitest';
import { loadApp, fakeServer, session, user, settle, closeAll } from './helpers/load-app.js';
afterEach(closeAll);
const open = (st = {}, acc = {}) => loadApp({ server: fakeServer({ 1: { startLesson: 5, ...acc } }), hash: '#dashboard', storage: session(1, st) });
const $ = (a, s) => a.document.querySelector(s);
const click = (a, s) => { $(a, s).click(); return settle() };
const type = (a, s, v) => { const t = $(a, s); t.value = v; t.dispatchEvent(new a.window.Event('input', { bubbles: true })) };
const essay = async (a, i = 0) => { a.run('openIELTS()'); await click(a, '[data-ex=open][data-sec=writing]'); await click(a, `[data-ex=task][data-i="${i}"]`) };
const other = { id: 'zz', date: '2026-01-15', sec: 'reading', ans: {}, parts: [0, 0, 0], score: 0, total: 15, band: 1, used: 1 };

describe('boshqa odam kirganda', () => {
  it('ochiq IELTS inshosi va Writing qoralamasi unga o\'tmaydi', async () => {
    const a = await open(); await essay(a); type(a, '#ieltsWritingAnswer', 'MAXFIY'); await a.advance(1000);
    a.run("switchOwner('2')"); await a.otherTabWrites({ eng_user: user(2), eng_token: 'tok2' }); await a.closeTab();
    expect(a.get('eng_ielts')).toBe(null);
    const b = await open(); b.run('loadWriting()'); await click(b, '[data-wr=edit]'); type(b, '#writingText', 'MAXFIY');
    b.run("switchOwner('2')"); await b.closeTab();
    expect(b.get('eng_writingDrafts')).toBe(null);
    expect(b.run("addWritingEntry({prompt:'x',level:'A2',text:'MAXFIY'})")).toBe(null);
    expect(b.get('eng_writingJournal')).toBe(null);
  });
});

describe('IELTS ikki tabda', () => {
  it('boshqa tabdagi insho, javob va natija saqlanadi, o\'ziniki ham yoziladi', async () => {
    const a = await open({ eng_ielts: { cur: { reading: { ans: { '0_0': 1 }, left: 900000, part: 0 } } } });
    a.run('openIELTS()'); await click(a, '[data-ex=open][data-sec=reading]');
    await a.otherTabWrites({ eng_ielts: { cur: { reading: { ans: { '0_0': 1, '1_1': 2 }, left: 900000, part: 0 } }, essays: { 0: { text: 'B tab', left: 1000 } }, talk: {}, history: [other] } });
    await click(a, '[data-k="0_2"][data-v="3"]'); await click(a, '#ieltsModal .icon-btn');
    const s = a.getJson('eng_ielts');
    expect(s.cur.reading.ans).toEqual({ '0_0': 1, '1_1': 2, '0_2': 3 });
    expect(s.essays[0].text).toBe('B tab');
    expect(s.history.map(h => h.id)).toEqual(['zz']);
  });
  it('bir insho ikki tabda ochiq: taymer boshqa tab matnini o\'chirmaydi', async () => {
    const a = await open(); await essay(a); await a.advance(5000);
    const s = a.getJson('eng_ielts'); s.essays[0].text = 'B yozdi'; await a.otherTabWrites({ eng_ielts: s });
    await a.advance(10000);
    expect(a.getJson('eng_ielts').essays[0]).toEqual({ text: 'B yozdi', left: 1185000 });
  });
  it('test topshirilganda ikkala tabning natijasi qoladi, boshqa tab o\'chirgani qaytmaydi', async () => {
    const a = await open({ eng_ielts: { history: [{ ...other, id: 'eski' }], essays: { 1: { text: 'eski', left: 5 } } } });
    a.run('openIELTS()'); await click(a, '[data-ex=open][data-sec=reading]');
    await a.otherTabWrites({ eng_ielts: { cur: {}, essays: {}, talk: {}, history: [other] } });
    await click(a, '[data-p="2"]'); await click(a, '[data-ex=finish]'); await click(a, '#askModal .btn');
    const s = a.getJson('eng_ielts');
    expect(s.history).toHaveLength(2); expect(s.history[1].id).toBe('zz');
    expect(s.cur).toEqual({}); expect(s.essays).toEqual({});
  });
});

it('vaqti tugagan test ochilganda darhol topshiriladi', async () => {
  const a = await open({ eng_ielts: { cur: { reading: { ans: { '0_0': 1 }, left: 0, part: 0 } } } });
  a.run('openIELTS()'); await click(a, '[data-ex=open][data-sec=reading]');
  expect($(a, '.ex-qs')).toBe(null);
  expect($(a, '.ex-band').textContent).toContain('vaqt tugadi');
  expect(a.getJson('eng_ielts')).toMatchObject({ cur: {}, history: [{ score: 1, timeout: true }] });
});

it('tozalash XP cheklovi va admin tozalashi belgilarini qoldiradi, qolganini o\'chiradi', async () => {
  const keep = { eng_xpClaims: { '1_quiz': 1 }, eng_xpDaily: { date: '2026-01-15', total: 150, sources: {} }, eng_dailyLog: { '2026-01-15': { score: 5, total: 5 } }, eng_resetAck: '1700000000000', eng_since: { d: { 1: 1700000000001 }, s: [], a: [] } };
  const a = await open({ ...keep, eng_done: [1], eng_xp: '100', eng_settings: { ttsRate: 1.2 }, eng_ielts: { history: [other] } }, { done: [1], xp: 100, achievements: ['first_lesson'] });
  await a.advance(1000);
  const before = Object.keys(keep).map(k => a.get(k));
  a.run('showSettingsPanel()'); await click(a, '[data-set=data]'); await click(a, '#sClear'); await click(a, '#askModal .btn-danger');
  expect(Object.keys(keep).map(k => a.get(k))).toEqual(before);
  ['eng_done', 'eng_settings', 'eng_ielts', 'eng_syncDirty'].forEach(k => expect(a.get(k), k).toBe(null));
  const b = await a.reopen(); await b.advance(1000);
  expect(b.run("xpEngine.awardOnce(1,'quiz','quiz',15,'t')")).toBeFalsy();
  expect(b.get('eng_xp')).toBe('100');
});

it('xotira to\'la va eski writing kaliti ko\'chmagan bo\'lsa ham yangi matn saqlanadi', async () => {
  const a = await open(); await a.advance(500);
  a.window.localStorage.setItem('eng_eng_writingJournal', JSON.stringify([{ id: '1700000000001', prompt: 'p', level: 'A2', text: 'a'.repeat(3000) }]));
  a.run(`{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='eng_writingJournal')throw new DOMException('q','QuotaExceededError');return set.call(this,k,v)}}`);
  expect(a.run("addWritingEntry({prompt:'x',level:'A2',text:'new text'}).words")).toBe(2);
  expect(a.run('getWritingHistory().map(e=>e.text.slice(0,3))')).toEqual(['new', 'aaa']);
});

it('dalil jumlalari matnda bor, namunalar yetarlicha uzun, imlo Britaniya uslubida', async () => {
  const a = await open();
  expect(a.run("['listening','reading'].flatMap(s=>IELTS[s].flatMap(x=>{const t=x.lines?x.lines.map(l=>l[1]).join('\\n'):x.text;return x.questions.filter(q=>!t.includes(q.ev)).map(q=>q.q)}))")).toEqual([]);
  expect(a.run('WRITING_PROMPTS.filter(p=>countWords(p.model)<WRITING_MIN[p.level]).map(p=>p.title)')).toEqual([]);
  expect(a.run('JSON.stringify([IELTS,WRITING_PROMPTS])')).not.toMatch(/favorite|flavor|centers?\b|realize|summarize|personalize|color/i);
});
