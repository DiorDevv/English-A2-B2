// @vitest-environment node
/* data/ru/*.json kelishuv qolipiga (2-nashr) mosmi. Fayl hali yo'q bo'lsa testlar o'tkazib yuboriladi.
   Bitta dars: npx vitest run tests/ru-data.test.js -t lesson-4.json */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';

const DIR = process.env.RU_DATA ? pathToFileURL(process.env.RU_DATA + '/') : new URL('../data/ru/', import.meta.url);
const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('../js/ru/ru-check.js', import.meta.url), 'utf8'), box);
const R = box.window.RuCheck;
const read = name => JSON.parse(readFileSync(new URL(name, DIR), 'utf8'));
const files = existsSync(DIR) ? readdirSync(DIR).filter(f => /^lesson-.+\.json$/.test(f)).sort() : [];

/* Hamma satr, joyi bilan: [['drills.0.items.2.a', 'matn']] */
const strings = (v, at = '') => typeof v === 'string' ? [[at, v]] : v && typeof v === 'object'
  ? Object.entries(v).flatMap(([k, x]) => strings(x, at ? `${at}.${k}` : k)) : [];
const text = s => typeof s === 'string' && s.trim().length > 0;
const between = (n, a, b) => n >= a && n <= b;
const VOWEL = /[аеёиоуыэюя]/gi;

/* Urg'u xatosi: '' — to'g'ri. O'zak va qo'shimcha bo'laklari (-ии, ба́нк___) tekshirilmaydi */
function stressErrors(raw) {
  /* Istisno: "не́ за что" (arzimaydi) va "не́ был, не́ было, не́ были" da urg'u не ga o'tadi ("не была́" da esa yo'q) */
  const s = R.clean(raw).normalize('NFC').replace(/(?<![\u0400-\u04FF\u0301])(н)е\u0301(\s+)бы(л[ои]?)(?![\u0400-\u04FF\u0301])/gi, '$1е$2б$3')
    .replace(/(?<![\u0400-\u04FF\u0301])(н)е\u0301(\s+за\s+что)(?![\u0400-\u04FF\u0301])/gi, '$1е$2');
  const out = [];
  /* Chiziqchali so'z bitta so'z: кто́-то, како́й-нибудь, чуть-чу́ть */
  for (const m of s.normalize('NFC').matchAll(/[\u0400-\u04FF\u0301]+(?:-[\u0400-\u04FF\u0301]+)*/g)) {
    const w = m[0], bits = w.split('-'), parts = bits.length, before = s.normalize('NFC')[m.index - 1], after = s.normalize('NFC')[m.index + w.length];
    if (before === '_' || after === '_' || (/[-–]/.test(before || '') && !/[\u0400-\u04FF]/.test(s.normalize('NFC')[m.index - 2] || ''))) continue;
    if (after === '-' && !/[\u0400-\u04FF]/.test(s.normalize('NFC')[m.index + w.length + 1] || '')) continue;
    if (/^обо$/i.test(w)) continue; // "обо мне": predlog urg'usiz
    if (parts > 1 && !/\u0301/.test(w) && bits.every(b => (b.match(VOWEL) || []).length < 2) && !/^[кч]то-/i.test(w)) continue; // А-Т-О-М, чуть-чуть: belgi ixtiyoriy
    const vowels = (w.match(VOWEL) || []).length, marks = (w.match(/\u0301/g) || []).length;
    if (/(^|[^аеёиоуыэюя])\u0301/i.test(w)) out.push(`${w}: urg'u unlida emas`);
    else if (vowels > 1 && (marks < 1 || marks > parts) && !(marks === 0 && /ё/i.test(w))) out.push(`${w}: urg'u ${marks} ta`);
    else if (vowels < 2 && marks) out.push(`${w}: bir bo'g'inli so'zda urg'u`);
  }
  return out;
}
const ok = (given, item) => R.check(given, item).ok;
const fill = (q, x) => q.replace(/_{2,}/, x);

/* O'quvchi qiladigan tipik xatolar: hech biri qabul qilinmasligi kerak */
function wrongs(a) {
  const w = R.norm(a).split(' '), at = (i, x) => [...w.slice(0, i), ...x, ...w.slice(i + 1)].join(' ');
  return w.flatMap((x, i) => {
    const out = w.length > 1 ? [at(i, [])] : [];
    if (x === 'в') out.push(at(i, ['на']));
    if (x === 'на') out.push(at(i, ['в']));
    if (x.length > 3 && /е$/.test(x)) out.push(at(i, [x.slice(0, -1) + 'и']));
    if (x.length > 3 && /и$/.test(x)) out.push(at(i, [x.slice(0, -1) + 'е']));
    return out;
  });
}

/* {..} va [..] faqat shu maydonlarda bo'ladi */
const MARKED = /^(intro\.lines\.\d+\.ru|rules\.\d+\.(uzbek\.(uz|ru)|table\.rows\.\d+\.\d+|examples\.\d+\.ru)|words\.\d+\.(form|ex\.ru)|chain\.\d+\.steps\.\d+\.ru|speech\.model|theory\.(?!warm\.\d+\.uz$)(?!.*\.oq$).+)$/;
function markErrors(at, s) {
  if (!/[{}[\]]/.test(s)) return [];
  if (!MARKED.test(at)) return [`${at}: bu maydonda belgi bo'lmaydi: ${s}`];
  const rest = s.replace(/\{[^{}[\]]+\}|\[[^{}[\]]+\]/g, '');
  if (/[{}[\]]/.test(rest)) return [`${at}: belgi juft yopilmagan yoki bo'sh: ${s}`];
  return /[{}[\]]\u0301/.test(s) ? [`${at}: urg'u belgidan ajralib qolgan: ${s}`] : [];
}
/* Yangi dars (theory): docs/ru/NAZARIYA.md. Ekran chiza olmaydigan yoki bo'sh blok, begona kalit, yo'q bo'limga ko'rsatgan th ushlanadi */
const cyr = s => /[а-яё]/i.test(s), oqOk = x => !('oq' in x) || (text(x.oq) && !cyr(x.oq)); // oq: qo'lda yozilgan o'qilishi, lotincha
const BLOCKS = {
  daftar: x => text(x) && !x.includes('\n'),
  dialog: x => Array.isArray(x) && between(x.length, 4, 8) && x.every(e => text(e.who) && text(e.ru) && text(e.uz) && cyr(e.ru) && !cyr(e.uz) && oqOk(e)),
  p: text, warn: text, note: text,
  list: x => Array.isArray(x) && x.length > 0 && x.every(text),
  table: x => !!x && Array.isArray(x.head) && x.head.length > 1 && x.head.every(text) && x.rows?.length > 0 && x.rows.every(r => r.length === x.head.length && r.every(text)),
  groups: x => Array.isArray(x) && x.length > 0 && x.every(g => text(g.title) && g.items?.length > 0 && g.items.every(v => v.length === 2 && v.every(text) && /[а-яё]/i.test(v[0]) && !/[а-яё]/i.test(v[1]))),
  ex: x => Array.isArray(x) && x.length > 0 && x.every(e => text(e.ru) && text(e.uz) && cyr(e.ru) && oqOk(e)),
};
const EXTRA = { list: ['num'], ex: ['title'], dialog: ['title'] };
function theoryErrors(L) {
  const S = L.theory.sections || [], out = [];
  if (!text(L.theory.lead)) out.push("lead yo'q");
  if (L.intro || L.rules) out.push('intro yoki rules qolgan');
  if (S.length < 3 || new Set(S.map(s => s.title)).size !== S.length) out.push("bo'limlar kam yoki nomi takror");
  S.forEach((s, i) => {
    if (!text(s.title) || !s.blocks?.length) out.push(`${i}: nomi yoki bloki yo'q`);
    (s.blocks || []).forEach((b, k) => {
      const kind = Object.keys(b).filter(x => x in BLOCKS), extra = Object.keys(b).filter(x => !(x in BLOCKS) && !(EXTRA[kind[0]] || []).includes(x));
      if (kind.length !== 1 || extra.length || !BLOCKS[kind[0]](b[kind[0]]) || ('title' in b && !text(b.title))) out.push(`${i}.${k}: ${Object.keys(b)}`);
    });
  });
  const has = q => Number.isInteger(q.th) && q.th >= 0 && q.th < S.length;
  (L.quiz || []).forEach((q, i) => { if (!has(q)) out.push(`quiz.${i}: th ${q.th}`); });
  (L.drills || []).forEach((d, di) => d.items.forEach((q, i) => { if ('th' in q && !has(q)) out.push(`drills.${di}.${i}: th ${q.th}`); }));
  return out;
}
/* Yangi kurs darsi (id "1.1"): hajmi docs/ru/YANGI-DARS.md dan */
const TYPES = ['choice', 'ending', 'change', 'order', 'listen', 'translate'];
const isNew = id => /^[1-8]\.[1-6]$/.test(id);
const countWords = s => R.plain(s).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
function sizeErrors(L) {
  const S = L.theory?.sections || [], all = S.flatMap(s => s.blocks || []), warm = L.theory?.warm, out = [];
  const need = (what, n, a, b) => { if (!between(n, a, b)) out.push(`${what}: ${n} (kerak ${a}-${b})`); };
  const wrongTable = b => /^noto'g'ri/i.test(b.table?.head?.[0] || '');
  if (L.id === '1.1') { if (warm) out.push("warm 1.1 da bo'lmaydi"); }
  else if (!(Array.isArray(warm) && warm.length === 5 && warm.every(x => text(x.uz) && text(x.ru) && cyr(x.ru) && !cyr(x.uz) && oqOk(x)))) out.push("warm: 5 ta {uz, ru} kerak");
  need("tushuntirish so'zi", countWords([L.theory?.lead, ...all.flatMap(b => [b.p, b.warn, b.note, ...(b.list || [])])].filter(Boolean).join(' ')), 1, 600);
  S.forEach((s, i) => { const b = s.blocks || []; if (!b.some(x => x.dialog || wrongTable(x)) && !b.at(-1)?.daftar) out.push(`${i + 1}-bo'lim oxirida daftar yo'q: ${s.title}`); });
  need('suhbat', all.filter(b => b.dialog).length, 2, 3);
  need('xatolar jadvali', all.filter(wrongTable).length, 1, 1);
  need('xatolar', all.filter(wrongTable).flatMap(b => b.table.rows).length, 4, 6);
  need("so'z", L.words.length, 12, 20); need("to'plam", (L.sets || []).length, 2, 3);
  need('mashq guruhi', L.drills.length, 4, 5); need('mashq', L.drills.flatMap(d => d.items).length, 20, 28);
  need('zanjir', (L.chain || []).length, 2, 3); need('ozim', (L.own || []).length, 4, 5);
  const talks = [].concat(L.talk || []); need('gapirish suhbati', talks.length, 1, 2); talks.forEach((t, i) => need(`${i + 1}-suhbat navbati`, t.turns.length, 5, 6));
  need('test', L.quiz.length, 20, 20); L.quiz.forEach((q, i) => { if (q.opts?.length !== 4) out.push(`test.${i + 1}: 4 variant kerak`); });
  L.words.forEach(w => { if (!oqOk(w) || !oqOk(w.ex || {})) out.push(`${w.ru}: oq`); });
  return out;
}
/* Daraja → darslari tartib bilan. A2 va B1 yo butunlay bo'sh, yo to'liq ro'yxat (yozilmagani ready:false) */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const LEVELS = { A1: ['0a', '0b', ...range(1, 24)], A2: range(25, 48), B1: range(49, 68) };
/* Yakuniy suhbat darslari: raqami → so'zlar soni [eng kam, eng ko'p] */
const REVIEW = { 12: [10, 14], 24: [12, 16], 36: [10, 14], 48: [12, 16], 56: [10, 14], 68: [12, 16] };
/* Yangi kurs: 8 bosqich, 39 dars (docs/ru/YANGI-REJA.md) */
const STAGES = [5, 4, 5, 5, 4, 5, 6, 5];
const newCourse = c => c.stages?.[0]?.id === '1';
const infoErrors = l => (![l.title, l.uz, l.rule, l.can].every(text) || typeof l.ready !== 'boolean' ? [`${l.id}: nomi, uz, rule, can yoki ready yo'q`] : []);
function courseErrors(course) {
  const out = [], ids = list => (list || []).map(x => String(x.id ?? x));
  if (newCourse(course)) {
    const want = STAGES.map((n, i) => [`${i + 1}`, n, ...range(1, n).map(k => `${i + 1}.${k}`)].join());
    course.stages.forEach((s, i) => { if ([s.id, s.count, ...ids(s.lessons)].join() !== want[i] || !text(s.title)) out.push(`${s.id}-bosqich: nomi, count yoki darslari`); });
    if (course.stages.length !== 8) out.push(`bosqichlar: ${course.stages.length}`);
    return [...out, ...course.stages.flatMap(s => s.lessons.flatMap(infoErrors))];
  }
  if (ids(course.stages).join() !== Object.keys(LEVELS).join()) return [`darajalar: ${ids(course.stages)}`];
  for (const s of course.stages) {
    const want = LEVELS[s.id], got = ids(s.lessons);
    if (s.count !== want.filter(id => !/^0/.test(id)).length) out.push(`${s.id}: count ${s.count}`);
    if (s.id !== 'A1' && !got.length) continue;
    if (got.join() !== want.join()) out.push(`${s.id}: darslar ${got}`);
    if (s.blocks && ids(s.blocks.flatMap(b => b.ids)).join() !== got.join()) out.push(`${s.id}: bloklar darslar bilan bir xil emas`); // blokka tushmagan dars bosh sahifada ko'rinmaydi
    out.push(...s.lessons.flatMap(infoErrors));
  }
  return out;
}
const parsed = files.map(name => { try { return [name, read(name)]; } catch (e) { return [name, null, e.message]; } });

describe('urg\'u tekshiruvi', () => {
  it('не́ faqat был/было/были oldidan', () => {
    expect(['Я не́ был до́ма.', 'Его́ не́ было.', 'Не́ были', 'Она́ не была́ до́ма.', 'Я не́ бы{ли}', 'Не́ за что!'].flatMap(stressErrors)).toEqual([]);
    expect(['Кто́-то', 'како́й-нибудь', 'чуть-чу́ть', 'по-ру́сски', 'всё-таки'].flatMap(stressErrors)).toEqual([]);
    for (const s of ['кто-то', 'какой-нибудь', 'Она́ не́ была́', 'Она́ не́ была', 'Я не́ врач', 'До́м', 'было', 'не было']) expect([s, stressErrors(s).length > 0]).toEqual([s, true]);
  });
});

describe('nazariya shakli', () => {
  const lesson = fn => {
    const L = { theory: { lead: 'x', sections: ['A', 'B', 'C'].map(title => ({ title, blocks: [{ p: 'x' }, { list: ['x'], num: true }, { table: { head: ['a', 'b'], rows: [['в', 'x']] } }, { ex: [{ ru: '[в] до́м{е}', uz: 'uyda' }], title: 'Uyda' }, { warn: 'x' }, { note: 'x' }, { groups: [{ title: 'Uyda', items: [['[на] ку́хн{е}', 'oshxonada']] }] }, { dialog: Array.from({ length: 4 }, () => ({ who: 'Siz', ru: 'Да', uz: 'Ha', oq: 'da' })), title: 'Ofisda' }, { daftar: 'x' }] })) }, quiz: [{ th: 1 }], drills: [{ items: [{ th: 0 }, {}] }] };
    fn?.(L, L.theory.sections[1].blocks);
    return theoryErrors(L);
  };
  it("to'g'risi o'tadi, buzilgani ushlanadi", () => {
    expect(lesson()).toEqual([]);
    for (const broken of [L => { delete L.theory.lead; }, L => { L.rules = []; }, L => L.theory.sections.pop(), L => { L.theory.sections[0].title = 'B'; }, L => { L.theory.sections[2].blocks = []; }, (L, b) => { b[0].warn = 'x'; }, (L, b) => { b[0] = { matn: 'x' }; },
      (L, b) => { b[1].list = []; }, (L, b) => { b[2].table.rows[0].pop(); }, (L, b) => { delete b[3].ex[0].uz; }, (L, b) => { b[4].title = 'x'; }, (L, b) => { b[6].groups[0].items[0].reverse(); }, (L, b) => { b[6].groups[0].items[0].pop(); }, (L, b) => { b[6].groups[0].items = []; }, (L, b) => { delete b[6].groups[0].title; }, (L, b) => { b[7].dialog.pop(); }, (L, b) => { delete b[7].dialog[0].who; }, (L, b) => { b[7].dialog[0].oq = 'да'; }, (L, b) => { b[8].daftar = ''; }, (L, b) => { b[8].title = 'x'; }, L => { L.quiz[0].th = 3; }, L => { delete L.quiz[0].th; }, L => { L.drills[0].items[0].th = '1'; }]) expect([String(broken), lesson(broken).length]).toEqual([String(broken), 1]);
  });
});

describe("yangi dars o'lchovi", () => {
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const lesson = fn => {
    const L = { id: '1.2', words: rep(12, () => ({ ru: 'да', ex: {} })), sets: ['a', 'b'], drills: rep(4, () => ({ items: rep(5, () => ({})) })), chain: [1, 2], own: rep(4, () => 1), talk: { turns: rep(5, () => 1) }, quiz: rep(20, () => ({ opts: ['a', 'b', 'c', 'd'] })),
      theory: { lead: 'x', warm: rep(5, () => ({ uz: 'ha', ru: 'да' })), sections: [{ title: 'A', blocks: [{ p: 'x' }, { daftar: 'x' }] }, { title: 'Suhbatlar', blocks: [{ dialog: [] }, { dialog: [] }] }, { title: 'Xatolar', blocks: [{ table: { head: ["Noto'g'ri", "To'g'ri", 'Sababi'], rows: rep(4, () => []) } }] }] } };
    fn?.(L, L.theory);
    return sizeErrors(L);
  };
  it("to'g'risi o'tadi, chegaradan chiqqani ushlanadi", () => {
    expect(lesson()).toEqual([]);
    expect(lesson((L, t) => { L.id = '1.1'; delete t.warm; })).toEqual([]);
    for (const broken of [L => { L.id = '1.1'; }, (L, t) => { delete t.warm; }, (L, t) => t.warm.pop(), (L, t) => { t.warm[0].uz = 'да'; }, (L, t) => { t.sections[0].blocks[0].p = "so'z ".repeat(600); }, (L, t) => t.sections[0].blocks.pop(), (L, t) => t.sections[1].blocks.pop(), (L, t) => t.sections[2].blocks[0].table.rows.pop(),
      L => L.words.pop(), L => { L.words = rep(21, () => ({ ru: 'да' })); }, L => { L.words[0].oq = 'да'; }, L => L.sets.pop(), L => L.drills[0].items.pop(), L => L.chain.pop(), L => L.own.pop(), L => L.talk.turns.pop(), L => L.quiz.pop(), L => L.quiz[3].opts.pop()]) expect([String(broken), lesson(broken).length]).toEqual([String(broken), 1]);
  });
});

describe.each(['course.json', 'kurs-yangi.json'].filter(f => existsSync(new URL(f, DIR))))('data/ru/%s', file => {
  const course = read(file);
  it('darajalar, darslar tartibi, bloklar va majburiy matnlar joyida', () => { expect(courseErrors(course)).toEqual([]); });
  if (newCourse(course)) it('chala, tartibsiz yoki matnsiz yangi kurs ushlanadi', () => {
    for (const broken of [c => c.stages.pop(), c => c.stages[2].lessons.pop(), c => c.stages[1].lessons.reverse(), c => { c.stages[0].count++; }, c => { delete c.stages[4].lessons[1].can; }]) { const c = structuredClone(course); broken(c); expect(courseErrors(c)).toHaveLength(1); }
  });
  else it.each(['A2', 'B1'])('%s: to\'liq yoki bo\'sh ro\'yxat o\'tadi, chala, tartibsiz yoki bloksiz dars ushlanadi', level => {
    const a2 = fn => {
      const c = structuredClone(course), s = c.stages.find(x => x.id === level);
      s.lessons = LEVELS[level].map(id => ({ id: +id, title: 'Дом', uz: 'x', rule: 'x', can: 'x', ready: false }));
      s.blocks = [{ title: 'x', ids: s.lessons.slice(0, 12).map(l => l.id) }, { title: 'y', ids: s.lessons.slice(12).map(l => l.id) }];
      fn?.(s);
      return courseErrors(c);
    };
    expect(a2()).toEqual([]);
    expect(a2(s => { s.lessons = []; delete s.blocks; })).toEqual([]);
    for (const broken of [s => s.lessons.pop(), s => s.lessons.reverse(), s => s.blocks[1].ids.pop(), s => { s.count++; }, s => { delete s.lessons[3].can; }]) expect(a2(broken)).not.toEqual([]);
  });
  it('urg\'usi to\'g\'ri', () => {
    expect(strings(course).flatMap(([at, s]) => stressErrors(s).map(e => `${at} ${e}`))).toEqual([]);
  });
  it('tayyor darsning o\'zbekcha mavzusi (topic) bor, 40 belgigacha, takrorlanmaydi', () => {
    const ready = course.stages.flatMap(s => s.lessons).filter(l => l.ready || newCourse(course)), topics = ready.map(l => String(l.topic).trim().toLowerCase());
    expect(ready.filter(l => !text(l.topic) || l.topic !== l.topic.trim() || l.topic.length > 40).map(l => `${l.id}: ${l.topic}`)).toEqual([]);
    expect(ready.filter((l, i) => topics.indexOf(topics[i]) !== i).map(l => `${l.id}: ${l.topic}`)).toEqual([]);
  });
  it('tayyor (ready) darslarning fayli bor va nomi bir xil', () => {
    const ready = course.stages.flatMap(s => s.lessons).filter(l => l.ready);
    expect(ready.map(l => `lesson-${l.id}.json`).filter(f => !files.includes(f))).toEqual([]);
    for (const l of ready) expect(R.norm(read(`lesson-${l.id}.json`).title)).toBe(R.norm(l.title));
  });
});

describe.skipIf(!files.length)('data/ru/lesson-*.json', () => {
  if (!files.length) { it('dars fayli hali yo\'q', () => {}); return; }
  describe.each(parsed)('%s', (name, L, broken) => {
    if (!L) { it('JSON o\'qiladi', () => { throw new Error(broken); }); return; }
    const intro0 = L.id === '0a' || L.id === '0b', review = L.id in REVIEW; // tayyorgarlik va yakuniy suhbat darslari
    const full = !!L.theory, rules = L.rules || []; // full: yangi dars, qoida o'rnida nazariya
    const chain = L.chain || [], own = L.own || [], talks = [].concat(L.talk || []);
    const turns = talks.flatMap((t, k) => t.turns.map((x, i) => ({ id: `talk.${k}.turns.${i}`, talk: k, ...x })));
    const says = (L.rules || []).map((x, i) => ({ id: `rules.${i}.say`, ...x.say }));
    const said = says.filter(q => text(q.a)); // say yo'qligi alohida testda aytiladi
    const drill = type => (L.drills || []).flatMap((d, di) => d.type === type ? d.items.map((q, i) => ({ id: `drills.${di}.${i}`, group: d.items, ...q, item: q })) : []);
    const written = [...said.map(q => ({ ...q, group: [], item: q })), ...drill('change'), ...drill('order'), ...drill('listen'), ...drill('translate')];
    const bad = (list, test) => list.filter(x => !test(x)).map(x => `${x.id}: ${x.a}`);
    const indexed = [
      ...(L.intro?.find || []).map((q, i) => ({ id: `find.${i}`, ...q })),
      ...(L.rules || []).flatMap((r, ri) => (r.checks || []).map((q, i) => ({ id: `rules.${ri}.checks.${i}`, ...q }))),
      ...drill('choice'),
      ...(L.quiz || []).map((q, i) => ({ id: `quiz.${i}`, ...q })),
    ];

    it('bo\'limlar soni kelishuvdagidek', () => {
      expect(`lesson-${L.id}.json`).toBe(name);
      expect([L.level, L.title, L.uz].every(text) && L.minutes > 0).toBe(true);
      expect(L.drills.map(d => d.type).filter(t => !TYPES.includes(t))).toEqual([]);
      if (full) { expect(isNew(L.id)).toBe(true); expect(sizeErrors(L)).toEqual([]); return; }
      const items = L.drills.flatMap(d => d.items).length;
      const count = {
        goals: [L.goals.length, 3, 3], lines: [L.intro.lines.length, intro0 ? 4 : 6, 8], find: [L.intro.find.length, 2, 2], rules: [L.rules.length, 4, 7],
        words: [L.words.length, ...(REVIEW[L.id] || (L.id === '0a' ? [20, 30] : [26, 30]))],
        drills: [L.drills.length, 5, 8], items: [items, ...(L.id === '0a' ? [20, 24] : [26, 32])], quiz: [L.quiz.length, 10, 10],
      };
      const some = intro0 ? 1 : 0; // 0a va 0b da bo'lim qisqa bo'lishi yoki umuman bo'lmasligi mumkin
      if (!some || L.chain) count.chain = [chain.length, some ? 1 : 3, 3];
      if (!some || L.own) count.own = [own.length, some ? 2 : 5, 5];
      if (!some || L.talk) { count.talks = [talks.length, ...(review ? [3, 4] : [1, 1])]; talks.forEach((t, i) => { count[`turns.${i}`] = [t.turns.length, some ? 3 : review ? 5 : 6, 6]; }); }
      if (!some || L.speech) { count.plan = [L.speech.plan.length, 4, 5]; count.watch = [L.speech.watch.length, 3, 3]; }
      expect(Object.entries(count).filter(([, [n, a, b]]) => !between(n, a, b)).map(([k, [n, a, b]]) => `${k}: ${n} (kerak ${a}-${b})`)).toEqual([]);
      expect(rules.filter(r => r.checks.length !== 2).map(r => r.title)).toEqual([]);
    });

    if (full) it('nazariya: blok turlari, jadval, misollar va savollardagi th', () => { expect(theoryErrors(L)).toEqual([]); });

    it('"Oldingi darslardan" guruhi: 4 ta tarjima', () => {
      if (L.id === '0a' || L.id === 1 || full) return;
      expect(L.drills.filter(d => /oldingi dars/i.test(d.title) && d.type === 'translate').map(d => d.items.length)).toEqual([4]);
    });

    it('so\'zlar kichik to\'plamlarga bo\'lingan (6-8 tadan, yangi darsda 4-10), har to\'plamning nomi bor', () => {
      const sets = L.sets || [], size = sets.map((_, i) => L.words.filter(w => w.set === i + 1).length);
      expect(between(sets.length, review ? 1 : full ? 2 : 3, full ? 3 : 4) && sets.every(text)).toBe(true);
      expect(L.words.filter(w => !(Number.isInteger(w.set) && w.set >= 1 && w.set <= sets.length)).map(w => w.ru)).toEqual([]);
      expect(size.filter(n => !between(n, full ? 4 : review ? 5 : 6, full ? 10 : 8)).length, `to'plamlar: ${size}`).toBe(0);
    });

    it('har qoida kartasida say bor; harf kartasi faqat 0a va 0b da', () => {
      expect(says.filter(q => !text(q.uz) || !text(q.a) || !text(q.why)).map(q => q.id)).toEqual([]);
      const letters = rules.flatMap((x, i) => (x.letters || []).map((l, k) => ({ id: `rules.${i}.letters.${k}`, ...l })));
      if (L.id === '0a') expect(letters.length).toBeGreaterThan(0);
      if (!intro0) expect(letters).toEqual([]);
      expect(letters.filter(l => ![l.l, l.uz, l.tip, l.ex?.ru, l.ex?.uz].every(text)).map(l => l.id)).toEqual([]);
    });

    it('belgilar {..} va [..] faqat ruxsat etilgan maydonda, juft va bo\'sh emas', () => {
      expect(strings(L).flatMap(([at, s]) => markErrors(at, s))).toEqual([]);
      if (L.id !== '0a') expect(strings(L).some(([at, s]) => MARKED.test(at) && /[{[]/.test(s))).toBe(true);
    });

    it('majburiy matnlar bo\'sh emas', () => {
      const need = (list, keys, at) => list.flatMap((x, i) => keys.filter(k => !text(x[k])).map(k => `${at}.${i}.${k}`));
      expect([
        ...need(L.intro?.lines || [], ['who', 'name', 'ru', 'uz'], 'lines'), ...need(rules, ['title', 'text', 'warn'], 'rules'),
        ...need(rules.map(r => r.uzbek || {}), ['uz', 'ru'], 'rules.uzbek'), ...need(rules.flatMap(r => r.examples), ['ru', 'uz'], 'examples'),
        ...need(L.words, ['ru', 'uz', 'g'], 'words'), ...need(L.words.map(w => w.ex || {}), ['ru', 'uz'], 'words.ex'),
        ...need(L.drills, ['title', 'desc'], 'drills'), ...need(indexed, ['why'], 'opts'), ...need([...drill('ending'), ...drill('change'), ...drill('order'), ...drill('translate')], ['a', 'why'], 'items'),
        ...need([...drill('order'), ...drill('listen'), ...drill('translate')], ['a', 'uz'], 'items'), ...need(chain.flatMap(c => c.steps), ['ru', 'uz', 'add'], 'chain'),
        ...need(own, ['ask', 'uz', 'frame'], 'own'), ...need(turns, ['bot', 'botUz', 'task', 'a'], 'turns'), ...need(talks, ['scene', 'you', 'bot'], 'talk'),
        ...need(L.speech ? [L.speech] : [], ['task', 'model', 'modelUz'], 'speech'),
      ]).toEqual([]);
      if (L.speech) expect(L.speech.rounds).toEqual(review || L.id === '8.5' ? [90, 75, 60] : [60, 45, 30]);
    });

    it('variantli savollar: a indeksi ichkarida, variantlar har xil, test qoidasi mavjud', () => {
      expect(bad(indexed, q => Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length && q.opts.length >= 2 && new Set(q.opts.map(x => x.normalize('NFC'))).size === q.opts.length)).toEqual([]);
      if (!full) expect(bad(L.quiz.map((q, id) => ({ id, ...q })), q => Number.isInteger(q.rule) && q.rule >= 1 && q.rule <= L.rules.length)).toEqual([]);
      expect(new Set(L.quiz.map(q => q.a)).size).toBeGreaterThan(1); // to'g'ri javob doim bir joyda turmaydi
    });

    it('jadval qatorlari sarlavha bilan teng, so\'z turi ma\'lum, so\'z takrorlanmaydi', () => {
      expect(rules.filter(r => r.table && r.table.rows.some(x => x.length !== r.table.head.length)).map(r => r.title)).toEqual([]);
      expect(L.words.filter(w => !['m', 'f', 'n', 'pl', 'v', '-'].includes(w.g)).map(w => w.ru)).toEqual([]);
      expect(new Set(L.words.map(w => R.norm(w.ru))).size).toBe(L.words.length);
    });

    it('urg\'u: ko\'p bo\'g\'inli so\'zda bitta, bir bo\'g\'inlida yo\'q', () => {
      const skip = /(^|\.)(must|keys|id|level|l)(\.|$)/;
      const ends = new Set(drill('ending').map(q => `${q.id.replace(/(\d+)\.(\d+)$/, '$1.items.$2')}.a`));
      expect(strings(L).filter(([at]) => !skip.test(at) && !ends.has(at)).flatMap(([at, s]) => stressErrors(s).map(e => `${at} ${e}`))).toEqual([]);
    });

    it('lotin harfi ruscha so\'z ichiga aralashmagan', () => {
      expect(strings(L).filter(([, s]) => /[\u0400-\u04FF][a-z]|[a-z][\u0400-\u04FF]/i.test(R.plain(s))).map(([at, s]) => `${at}: ${s}`)).toEqual([]);
    });

    it('to\'g\'ri javob va hamma alt qabul qilinadi', () => {
      const all = [...written, ...turns, ...chain.flatMap((c, i) => c.steps.map((s, k) => ({ id: `chain.${i}.${k}`, a: s.ru, alt: s.alt })))];
      expect(bad(all, q => [q.a, ...(q.alt || [])].every(x => ok(x, q) && ok(R.plain(x).toLowerCase(), q)))).toEqual([]);
      expect(bad(drill('ending'), q => ok(q.a, q) && ok('-' + q.a, q) && /_{2,}/.test(q.q) && R.norm(fill(q.q, q.a)) === R.norm(q.full))).toEqual([]);
      expect(bad(drill('choice'), q => /_{2,}/.test(q.q) || (full && /\?$/.test(q.q)))).toEqual([]); // yangi darsda butun savol ham bo'ladi ("Xatoni toping")
    });

    it('tipik xato va qo\'shni savol javobi rad etiladi', () => {
      const accepted = q => new Set([q.a, ...(q.alt || [])].map(R.norm));
      const let_ = written.flatMap(q => wrongs(q.a).filter(x => !accepted(q).has(R.norm(x)) && ok(x, q)).map(x => `${q.id}: ${x}`));
      expect(let_).toEqual([]);
      expect(written.flatMap(q => q.group.filter(o => o !== q.item && ok(o.a, q)).map(o => `${q.id}: ${o.a}`))).toEqual([]);
      expect(bad(drill('ending'), q => ['а', 'у', 'е', 'и', 'ы', 'ю', 'ии'].filter(x => R.norm(x) !== R.norm(q.a)).every(x => !ok(x, q)))).toEqual([]);
    });

    it('gap tuzish: so\'zlar boshida to\'g\'ri tartibda emas, ortiqcha so\'z javobda yo\'q', () => {
      expect(bad(drill('order'), q => {
        const words = R.order(q.a, q.extra || [], q.alt), n = R.norm(q.a).split(' ').length;
        return words.length > 1 && !ok(words.join(' '), q) && !ok(words.slice(0, words.length - (q.extra || []).length).join(' '), q)
          && R.norm(words.join(' ')).split(' ').length === n + R.norm((q.extra || []).join(' ')).split(' ').filter(Boolean).length;
      })).toEqual([]);
      expect(bad(drill('order'), q => (q.extra || []).every(x => !R.norm(q.a).split(' ').includes(R.norm(x))))).toEqual([]);
    });

    it('ovoz: listen va suhbat javobi tanilsa o\'tadi, boshqasi o\'tmaydi', () => {
      expect(bad(drill('listen'), q => R.heard(R.plain(q.a), q).ok && !R.heard('', q).ok)).toEqual([]);
      expect(bad(turns, t => Array.isArray(t.keys) && t.keys.every(text))).toEqual([]);
      expect(bad(turns, t => !('son' in t) || t.son === true)).toEqual([]);
      expect(bad(turns, t => [t.a, ...(t.alt || [])].every(x => R.heard(R.plain(x).toLowerCase(), t).ok))).toEqual([]);
      /* Suhbatdosh gapini (butun yoki bo'lagini) takrorlash javob emas (ekran navbat obyektini bot bilan to'liq beradi) */
      /* Yangi darsda savol bo'lmagan bo'lak javobning o'zi bo'lishi mumkin: "До за́втра!" ga "До за́втра!" */
      const same = (t, x) => full && !/\?\s*$/.test(x) && [t.a, ...(t.alt || [])].some(y => R.norm(y) === R.norm(x).replace(/^ну /, ''));
      expect(turns.flatMap(t => [t.bot, ...(t.bot.match(/[^.!?]+[.!?]*/g) || [])].filter(x => R.norm(x) && !same(t, x) && R.heard(R.plain(x), t).ok).map(x => `${t.id}: ${x}`))).toEqual([]);
      /* Yangi darsda boshqa navbatning javobi ichida shu navbatning to'liq qisqa javobi bo'lsa ("Нет", "Да, могу́"), o'tishi tabiiy */
      const inside = (t, x) => full && (t.son && /\d|сум|миллион|процент|час|девят/.test(R.norm(x)) || [t.a, ...(t.alt || [])].some(y => R.norm(y).split(' ').every(w => R.norm(x).split(' ').includes(w))));
      expect(turns.flatMap(t => turns.filter(o => o !== t && o.talk === t.talk && R.norm(o.a) !== R.norm(t.a) && !inside(t, o.a) && R.heard(R.plain(o.a), t).ok).map(o => `${t.id}: ${o.a}`))).toEqual([]);
    });

    it('zanjir: 4 qadam, har qadamda oldingi so\'zlar qoladi va yangisi qo\'shiladi', () => {
      const stem = w => w.slice(0, Math.max(2, w.length - 2));
      expect(chain.filter(c => c.steps.length !== 4).map(c => c.steps[0]?.ru)).toEqual([]);
      expect(chain.flatMap((c, i) => c.steps.slice(1).filter((s, k) => {
        const prev = R.norm(c.steps[k].ru).split(' '), now = R.norm(s.ru).split(' ');
        return now.length <= prev.length || !prev.every(w => now.some(x => x.startsWith(stem(w))));
      }).map(s => `chain.${i}: ${s.ru}`))).toEqual([]);
    });

    /* Yordam so'zi bosilganda bitta bo'sh joy to'ladi: ikkinchisi javobda ochiq qolib ketardi */
    it('o\'zim haqimda: qolipda bitta bo\'sh joy', () => {
      expect(own.filter(o => (o.frame.match(/_{2,}/g) || []).length !== 1).map(o => o.frame)).toEqual([]);
    });

    it('o\'zim haqimda: must o\'zagi qolipda yoki namunada bor', () => {
      expect(own.filter(o => !(o.hints || []).length || !(o.must || []).length || !o.must.every(m => R.norm([o.frame, ...o.hints].join(' ')).split(' ').some(w => w.startsWith(R.norm(m))))).map(o => o.ask)).toEqual([]);
    });
  });
});

/* Saytga chiqqan darslar: o'quvchining joyi, xatolari va javoblari raqam bo'yicha saqlanadi. Mashq, zanjir, savol soni o'zgarmaydi, so'z faqat oxiriga qo'shiladi.
   Yangi daraja saytga chiqqach tests/ru-chiqqan.json ga qo'shiladi */
describe('saytga chiqqan darslar joyi siljimaydi', () => {
  const out = JSON.parse(readFileSync(new URL('./ru-chiqqan.json', import.meta.url), 'utf8'));
  it.each(Object.keys(out))('%s', id => {
    const l = read(`lesson-${id}.json`), { sozlar, ...was } = out[id];
    expect({
      mashq: (l.drills || []).map(g => g.items.length), zanjir: (l.chain || []).map(c => c.steps.length),
      qoida: (l.rules || []).map(r => (r.checks || []).length), test: (l.quiz || []).length,
      ozim: (l.own || []).length, suhbat: [].concat(l.talk || []).map(t => t.turns.length)
    }).toEqual(was);
    expect((l.words || []).length).toBeGreaterThanOrEqual(sozlar);
  });
});
