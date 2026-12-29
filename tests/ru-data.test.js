// @vitest-environment node
/* data/ru/*.json kelishuv qolipiga mosmi. Fayl hali yo'q bo'lsa testlar o'tkazib yuboriladi */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const DIR = new URL('../data/ru/', import.meta.url);
const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('../js/ru/ru-check.js', import.meta.url), 'utf8'), box);
const R = box.window.RuCheck;
const read = name => JSON.parse(readFileSync(new URL(name, DIR), 'utf8'));
const files = existsSync(DIR) ? readdirSync(DIR).filter(f => /^lesson-.+\.json$/.test(f)).sort() : [];
const hasCourse = existsSync(new URL('course.json', DIR));

/* Hamma satr, joyi bilan: [['drills.0.items.2.a', 'matn']] */
const strings = (v, at = '') => typeof v === 'string' ? [[at, v]] : v && typeof v === 'object'
  ? Object.entries(v).flatMap(([k, x]) => strings(x, at ? `${at}.${k}` : k)) : [];
const text = s => typeof s === 'string' && s.trim().length > 0;
const between = (n, a, b) => n >= a && n <= b;
const VOWEL = /[аеёиоуыэюя]/gi;

/* Urg'u xatosi: '' — to'g'ri. O'zak va qo'shimcha bo'laklari (-ии, ба́нк___) tekshirilmaydi */
function stressErrors(s) {
  const out = [];
  for (const m of s.normalize('NFC').matchAll(/[\u0400-\u04FF\u0301]+/g)) {
    const w = m[0], before = s.normalize('NFC')[m.index - 1], after = s.normalize('NFC')[m.index + w.length];
    if (before === '_' || after === '_' || (/[-–]/.test(before || '') && !/[\u0400-\u04FF]/.test(s.normalize('NFC')[m.index - 2] || ''))) continue;
    if (after === '-' && !/[\u0400-\u04FF]/.test(s.normalize('NFC')[m.index + w.length + 1] || '')) continue;
    const vowels = (w.match(VOWEL) || []).length, marks = (w.match(/\u0301/g) || []).length;
    if (/(^|[^аеёиоуыэюя])\u0301/i.test(w)) out.push(`${w}: urg'u unlida emas`);
    else if (vowels > 1 && marks !== 1 && !(marks === 0 && /ё/i.test(w))) out.push(`${w}: urg'u ${marks} ta`);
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

describe.skipIf(!hasCourse)('data/ru/course.json', () => {
  const course = hasCourse ? read('course.json') : { stages: [] };
  const stage = id => course.stages.find(s => s.id === id);
  it('A1: 0a, 0b va 1-24 dars tartib bilan; A2 va B1 hali bo\'sh', () => {
    expect(course.stages.map(s => s.id)).toEqual(['A1', 'A2', 'B1']);
    expect(stage('A1').lessons.map(l => String(l.id))).toEqual(['0a', '0b', ...Array.from({ length: 24 }, (_, i) => String(i + 1))]);
    expect([stage('A2').lessons, stage('B1').lessons]).toEqual([[], []]);
  });
  it('har darsning nomi, o\'zbekchasi va qoidasi bor, urg\'usi to\'g\'ri', () => {
    expect(stage('A1').lessons.filter(l => !text(l.title) || !text(l.uz) || !text(l.rule) || typeof l.ready !== 'boolean').map(l => l.id)).toEqual([]);
    expect(strings(course).flatMap(([at, s]) => stressErrors(s).map(e => `${at} ${e}`))).toEqual([]);
  });
  it('tayyor (ready) darslarning fayli bor va nomi bir xil', () => {
    const ready = stage('A1').lessons.filter(l => l.ready);
    expect(ready.map(l => `lesson-${l.id}.json`).sort()).toEqual(files);
    for (const l of ready) expect(R.norm(read(`lesson-${l.id}.json`).title)).toBe(R.norm(l.title));
  });
});

describe.skipIf(!files.length)('data/ru/lesson-*.json', () => {
  if (!files.length) { it('dars fayli hali yo\'q', () => {}); return; }
  describe.each(files)('%s', name => {
    const L = read(name);
    const drill = type => (L.drills || []).flatMap((d, di) => d.type === type ? d.items.map((q, i) => ({ id: `drills.${di}.${i}`, group: d.items, ...q, item: q })) : []);
    const written = [...drill('change'), ...drill('order'), ...drill('listen'), ...drill('translate')];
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
      const count = {
        goals: [L.goals.length, 3, 3], lines: [L.intro.lines.length, 6, 8], find: [L.intro.find.length, 2, 2], rules: [L.rules.length, 3, 4],
        words: [L.words.length, 20, 24], drills: [L.drills.length, 5, 6], items: [L.drills.flatMap(d => d.items).length, 26, 30], chain: [L.chain.length, 3, 3],
        own: [L.own.length, 5, 5], turns: [L.talk.turns.length, 6, 6], plan: [L.speech.plan.length, 4, 5], watch: [L.speech.watch.length, 3, 3], quiz: [L.quiz.length, 10, 10],
      };
      expect(Object.entries(count).filter(([, [n, a, b]]) => !between(n, a, b))).toEqual([]);
      expect(L.rules.filter(r => r.checks.length !== 2).map(r => r.title)).toEqual([]);
      expect(L.drills.map(d => d.type).filter(t => !['choice', 'ending', 'change', 'order', 'listen', 'translate'].includes(t))).toEqual([]);
    });

    it('majburiy matnlar bo\'sh emas', () => {
      const need = (list, keys, at) => list.flatMap((x, i) => keys.filter(k => !text(x[k])).map(k => `${at}.${i}.${k}`));
      expect([
        ...need(L.intro.lines, ['who', 'name', 'ru', 'uz'], 'lines'), ...need(L.rules, ['title', 'text', 'warn'], 'rules'),
        ...need(L.rules.map(r => r.uzbek || {}), ['uz', 'ru'], 'rules.uzbek'), ...need(L.rules.flatMap(r => r.examples), ['ru', 'uz'], 'examples'),
        ...need(L.words, ['ru', 'uz', 'g'], 'words'), ...need(L.words.map(w => w.ex || {}), ['ru', 'uz'], 'words.ex'),
        ...need(L.drills, ['title', 'desc'], 'drills'), ...need(indexed, ['why'], 'opts'), ...need([...drill('ending'), ...drill('change'), ...drill('order'), ...drill('translate')], ['a', 'why'], 'items'),
        ...need([...drill('order'), ...drill('listen'), ...drill('translate')], ['a', 'uz'], 'items'), ...need(L.chain.flatMap(c => c.steps), ['ru', 'uz', 'add'], 'chain'),
        ...need(L.own, ['ask', 'uz', 'frame'], 'own'), ...need(L.talk.turns, ['bot', 'botUz', 'task', 'a'], 'turns'), ...need([L.talk], ['scene', 'you', 'bot'], 'talk'),
        ...need([L.speech], ['task', 'model', 'modelUz'], 'speech'),
      ]).toEqual([]);
      expect(L.speech.rounds).toEqual([60, 45, 30]);
    });

    it('variantli savollar: a indeksi ichkarida, variantlar har xil, test qoidasi mavjud', () => {
      expect(bad(indexed, q => Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length && q.opts.length >= 2 && new Set(q.opts.map(R.plain)).size === q.opts.length)).toEqual([]);
      expect(bad(L.quiz.map((q, id) => ({ id, ...q })), q => Number.isInteger(q.rule) && q.rule >= 1 && q.rule <= L.rules.length)).toEqual([]);
      expect(new Set(L.quiz.map(q => q.a)).size).toBeGreaterThan(1); // to'g'ri javob doim bir joyda turmaydi
    });

    it('jadval qatorlari sarlavha bilan teng, so\'z turi ma\'lum, so\'z takrorlanmaydi', () => {
      expect(L.rules.filter(r => r.table && r.table.rows.some(x => x.length !== r.table.head.length)).map(r => r.title)).toEqual([]);
      expect(L.words.filter(w => !['m', 'f', 'n', 'pl', 'v', '-'].includes(w.g)).map(w => w.ru)).toEqual([]);
      expect(new Set(L.words.map(w => R.norm(w.ru))).size).toBe(L.words.length);
    });

    it('urg\'u: ko\'p bo\'g\'inli so\'zda bitta, bir bo\'g\'inlida yo\'q', () => {
      const skip = /(^|\.)(must|keys|id|level)(\.|$)/;
      const ends = new Set(drill('ending').map(q => `${q.id.replace(/(\d+)\.(\d+)$/, '$1.items.$2')}.a`));
      expect(strings(L).filter(([at]) => !skip.test(at) && !ends.has(at)).flatMap(([at, s]) => stressErrors(s).map(e => `${at} ${e}`))).toEqual([]);
    });

    it('lotin harfi ruscha so\'z ichiga aralashmagan', () => {
      expect(strings(L).filter(([, s]) => /[\u0400-\u04FF][a-z]|[a-z][\u0400-\u04FF]/i.test(R.plain(s))).map(([at, s]) => `${at}: ${s}`)).toEqual([]);
    });

    it('to\'g\'ri javob va hamma alt qabul qilinadi', () => {
      const all = [...written, ...L.talk.turns.map((t, i) => ({ id: `turns.${i}`, ...t })), ...L.chain.flatMap((c, i) => c.steps.map((s, k) => ({ id: `chain.${i}.${k}`, a: s.ru, alt: s.alt })))];
      expect(bad(all, q => [q.a, ...(q.alt || [])].every(x => ok(x, q) && ok(R.plain(x).toLowerCase(), q)))).toEqual([]);
      expect(bad(drill('ending'), q => ok(q.a, q) && ok('-' + q.a, q) && /_{2,}/.test(q.q) && R.norm(fill(q.q, q.a)) === R.norm(q.full))).toEqual([]);
      expect(bad(drill('choice'), q => /_{2,}/.test(q.q))).toEqual([]);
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
        const words = R.order(q.a, q.extra || []), n = R.norm(q.a).split(' ').length;
        return words.length > 1 && !ok(words.join(' '), q) && !ok(words.slice(0, words.length - (q.extra || []).length).join(' '), q)
          && R.norm(words.join(' ')).split(' ').length === n + R.norm((q.extra || []).join(' ')).split(' ').filter(Boolean).length;
      })).toEqual([]);
      expect(bad(drill('order'), q => (q.extra || []).every(x => !R.norm(q.a).split(' ').includes(R.norm(x))))).toEqual([]);
    });

    it('ovoz: listen va suhbat javobi tanilsa o\'tadi, boshqasi o\'tmaydi', () => {
      expect(bad(drill('listen'), q => R.heard(R.plain(q.a), q).ok && !R.heard('', q).ok)).toEqual([]);
      const turns = L.talk.turns.map((t, i) => ({ id: `turns.${i}`, ...t }));
      expect(bad(turns, t => Array.isArray(t.keys) && t.keys.every(text))).toEqual([]);
      expect(bad(turns, t => [t.a, ...(t.alt || [])].every(x => R.heard(R.plain(x).toLowerCase(), t).ok))).toEqual([]);
      /* Suhbatdosh gapini (butun yoki bo'lagini) takrorlash javob emas; bot berilmasa ham */
      expect(turns.flatMap(t => [t.bot, ...t.bot.split(/[.!?]+/)].filter(x => R.norm(x) && (R.heard(R.plain(x), t).ok || R.heard(R.plain(x), { a: t.a, alt: t.alt, keys: t.keys }).ok)).map(x => `${t.id}: ${x}`))).toEqual([]);
      expect(turns.flatMap(t => turns.filter(o => o !== t && R.norm(o.a) !== R.norm(t.a) && R.heard(R.plain(o.a), t).ok).map(o => `${t.id}: ${o.a}`))).toEqual([]);
    });

    it('zanjir: 4 qadam, har qadamda oldingi so\'zlar qoladi va yangisi qo\'shiladi', () => {
      const stem = w => w.slice(0, Math.max(2, w.length - 2));
      expect(L.chain.map(c => c.steps.length)).toEqual([4, 4, 4]);
      expect(L.chain.flatMap((c, i) => c.steps.slice(1).filter((s, k) => {
        const prev = R.norm(c.steps[k].ru).split(' '), now = R.norm(s.ru).split(' ');
        return now.length <= prev.length || !prev.every(w => now.some(x => x.startsWith(stem(w))));
      }).map(s => `chain.${i}: ${s.ru}`))).toEqual([]);
    });

    it('o\'zim haqimda: must o\'zagi qolipda yoki namunada bor', () => {
      expect(L.own.filter(o => !(o.hints || []).length || !(o.must || []).length || !o.must.every(m => R.norm([o.frame, ...o.hints].join(' ')).split(' ').some(w => w.startsWith(R.norm(m))))).map(o => o.ask)).toEqual([]);
    });
  });
});
