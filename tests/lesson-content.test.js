// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';

const data = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const lessons = [1, 2, 3, 4].flatMap(m => data(`lessons-month-${m}`));
/* Hamma mashq savoli, xato xabarida topish oson bo'lsin uchun 'dars.blok.savol' raqami bilan */
const allQuestions = lessons.flatMap(l => l.exercises.flatMap((e, ei) =>
  e.questions.map((q, qi) => ({ id: `${l.id}.${ei + 1}.${qi + 1}`, lesson: l, exercise: e, q }))));
const questions = allQuestions.filter(({ exercise }) => !exercise.type); // bo'shliqli savollar
const sentences = allQuestions.filter(({ exercise }) => exercise.type); // to'liq gap: order, listen, translate
const quiz = lessons.flatMap(l => l.quiz.map((q, i) => ({ id: `${l.id}-test.${i + 1}`, lesson: l, q })));
const split = a => a.split('/').map(s => s.trim());

let W;
const plain = v => JSON.parse(JSON.stringify(v)); // jsdom muhitidagi obyekt → oddiy obyekt
beforeAll(async () => { W = (await loadApp({ server: fakeServer(), storage: session(1) })).window; });
afterAll(closeAll);

const isMulti = q => q.q.split(/_{2,}/).length > 2;
/* Savol qabul qilishi shart bo'lgan javoblar: har biri bo'shliqlar bo'yicha massiv */
const rightAnswers = q => isMulti(q) ? [split(q.a)] : [...split(q.a), ...(q.alt || [])].map(a => [a]);
const check = (q, values) => plain(W.checkAnswer(q, values));
/* Shartga to'g'ri kelmagan elementlar ro'yxati: test yiqilsa hammasi birdan ko'rinadi */
const failing = (list, ok) => list.filter(x => !ok(x)).map(x => x.id);

describe('dars datasi yaxlit', () => {
  it('22 dars, 176 test savoli; har darsda kamida 10 bo\'shliqli savol, to\'liq gap 15 ta (5 tadan) yoki yo\'q', () => {
    expect([lessons.length, questions.length, quiz.length]).toEqual([22, 290, 176]);
    for (const l of lessons) {
      const typed = l.exercises.filter(e => e.type), blanks = questions.filter(x => x.lesson === l).length;
      expect(blanks, `${l.id}-dars`).toBeGreaterThanOrEqual(10);
      expect(typed.map(e => `${e.type} ${e.questions.length}`), `${l.id}-dars`).toEqual(typed.length ? ['order 5', 'listen 5', 'translate 5'] : []);
    }
    expect(lessons.map(l => l.id)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
  });

  it('lessons.json oy fayllari bilan bir xil', () => {
    expect(data('lessons')).toEqual(lessons);
  });

  it('har mashq va test savolida izoh (why) bor', () => {
    expect(failing([...allQuestions, ...quiz], ({ q }) => typeof q.why === 'string' && q.why.trim().length > 10)).toEqual([]);
  });

  it('har savolning rule raqami shu darsdagi nazariya bo\'lagiga tushadi', () => {
    const sections = Object.fromEntries(lessons.map(l => [l.id, W.splitTheory(l.theory).length]));
    const inRange = (rule, l) => Number.isInteger(rule) && rule >= 1 && rule <= sections[l.id];
    expect(failing(allQuestions, ({ q, exercise, lesson }) => inRange(exercise.rule, lesson) && inRange(q.rule ?? exercise.rule, lesson))).toEqual([]);
    expect(failing(quiz, ({ q, lesson }) => inRange(q.rule, lesson))).toEqual([]);
  });

  it('test javobi indeksi variantlar ichida, variantlar takrorlanmaydi', () => {
    expect(failing(quiz, ({ q }) => Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length && q.opts.length <= 4)).toEqual([]);
    expect(failing(quiz, ({ q }) => new Set(q.opts.map(o => o.trim())).size === q.opts.length)).toEqual([]);
  });

  it('bo\'shliqlar soni javob qismlari soniga teng', () => {
    expect(failing(questions, ({ q }) => /_{3}/.test(q.q) && (!isMulti(q) || split(q.a).length === q.q.split(/_{2,}/).length - 1))).toEqual([]);
  });
});

describe('to\'liq gapli mashqlar, vaqt o\'qi va tekshiruv savollari datasi', () => {
  const ok = (x, text) => check3(x, text).ok, check3 = ({ q, exercise }, text) => plain(W.checkAnswer(q, [text], exercise));

  it('turi tanish, `a` to\'liq gap, yangi guruhlar eskilaridan keyin turadi', () => {
    expect(failing(sentences, ({ q, exercise }) => ['order', 'listen', 'translate'].includes(exercise.type)
      && /^[A-Z].*\s.*[.!?]$/.test(q.a) && !/_{2,}/.test(q.q + q.a))).toEqual([]);
    for (const l of lessons) {
      const types = l.exercises.map(e => !!e.type);
      expect(types, `${l.id}-dars`).toEqual([...types].sort((a, b) => a - b)); // xato savollar navbati ei_qi raqamiga bog'langan
    }
  });

  it('javobning o\'zi va alt qabul qilinadi, bo\'sh va qo\'shni savol javobi rad etiladi', () => {
    expect(failing(sentences, x => [x.q.a, ...(x.q.alt || [])].every(a => ok(x, a) && ok(x, a.toLowerCase().replace(/[.?!]$/, ''))))).toEqual([]);
    expect(failing(sentences, x => ok(x, '') || sentences.some(y => y !== x && y.lesson === x.lesson && ok(x, y.q.a)))).toEqual(sentences.map(x => x.id));
  });

  it('order: so\'zlardan javob tuziladi, boshida tartib to\'g\'ri emas, extra so\'z javobda yo\'q', () => {
    expect(failing(sentences.filter(x => x.exercise.type === 'order'), x => {
      const words = plain(W.orderWords(x.q)), left = [...words];
      const built = x.q.a.replace(/[.?!]$/, '').split(' ').every(w => { const i = left.indexOf(w); if (i >= 0) left.splice(i, 1); return i >= 0; });
      return built && left.sort().join() === [...(x.q.extra || [])].sort().join() && !ok(x, words.join(' ')) && left.every(w => !x.q.a.split(' ').includes(w));
    })).toEqual([]);
  });

  it('checks va timelines mavjud kartaga bog\'langan va chegaralar ichida', () => {
    for (const l of lessons) {
      const cards = plain(W.buildRuleCards(l)).length, card = r => Number.isInteger(r) && r >= 1 && r <= cards, at = n => n >= 0 && n <= 100;
      expect((l.checks || []).filter(c => !(card(c.rule) && c.opts.length >= 2 && c.opts.length <= 4 && c.opts[c.a] && c.why))).toEqual([]);
      expect((l.timelines || []).filter(t => !(card(t.rule) && at(t.now) && t.rows.every(r => r.en && r.uz && r.marks.every(m =>
        m.type === 'point' ? at(m.at) : ['span', 'repeat'].includes(m.type) && at(m.from) && at(m.to) && m.from < m.to))))).toEqual([]);
    }
  });
});

describe('to\'liq gapni tekshirish', () => {
  const sentence = (a, text, more = {}, type = 'translate') => plain(W.checkAnswer({ q: 'x', a, ...more }, [].concat(text), { type }));
  // [kutilgan gap, yozilgan gap, to'g'rimi]
  it.each([
    ["She didn't go to school.", 'she did not go to school', true],
    ['She did not go to school.', 'She didn’t go to school!', true],
    ["She didn't go to school.", "She didn't went to school.", false],
    ["He can't swim.", 'He can not swim', true],
    ["I won't do it.", 'I will not do it', true],
    ['I am tired.', "I'm tired", true],
    ["I'm tired.", 'I am tired', true],
    ["She's happy.", 'She is happy', true],
    ["She's happy.", 'She has happy', false],
    ["She's been ill.", 'She has been ill', true],
    ["She's been ill.", 'She is been ill', false],
    ['She has a car.', "She's a car", false],
    ['He has just left.', "He's just left", true],
    ['I had finished it.', "I'd finished it", true],
    ["I'd go.", 'I would go', true],
    ["I'd go.", 'I had go', false],
    ['Yes, I am.', "Yes, I'm", false],
    ['You are not late.', "You aren't late", true],
    ['You are not late.', "You're not late", true],
    ["My sister's car is red.", 'My sister is car is red', false],
    ["Let's go home.", 'Let us go home', true],
    ['It was cold, so we stayed.', 'it was cold so we stayed', true],
    ['We went home.', 'We home went', false],
    ['We went home.', 'We went home home', false],
  ])('%s <- %s: %s', (a, text, ok) => expect(sentence(a, text).ok).toBe(ok));

  it('gotten va darslardagi boshqa V3 lar: had qisqaradi, would + V1 bilan adashmaydi', () => {
    const verbs = { get: 'gotten', take: 'taken', wake: 'woken', eat: 'eaten', drive: 'driven', see: 'seen', forget: 'forgotten', know: 'known', tell: 'told', lose: 'lost', sleep: 'slept', buy: 'bought', write: 'written' };
    for (const [v1, v3] of Object.entries(verbs)) {
      const had = `I had ${v3} it.`, would = `I would ${v1} it.`;
      expect([[had, v3], [would, v1], [had, v1], [would, v3]].map(([right, v]) => sentence(right, `I'd ${v} it`).ok), v3).toEqual([true, true, false, false]);
    }
    expect(sentence('They might have gotten lost.', "They might've gotten lost").ok).toBe(true);
    expect(sentence('She has gotten up.', "She's gotten up").ok).toBe(true);
    expect(sentence('If I had gotten up earlier, I would go.', "If I'd get up earlier, I'd go").ok).toBe(false);
  });

  it('xatoda farq qilgan so\'zlar ikki tomonda ham belgilanadi, qisqartma belgilanmaydi', () => {
    const r = sentence("She didn't go to school.", 'She did not went to school'), off = list => list.filter(w => w.off).map(w => w.t);
    expect([off(r.diff.given), off(r.diff.right)]).toEqual([['went'], ['go']]);
    expect(r.diff.right.map(w => w.t).join(' ')).toBe("She didn't go to school.");
  });

  it('xatoda o\'quvchi javobiga eng yaqin variant ko\'rsatiladi', () => {
    const more = { alt: ['Yesterday I went home.'] };
    expect(sentence('I went home yesterday.', 'Yesterday I goed home', more).expected).toBe('Yesterday I went home.');
    expect(sentence('I went home yesterday.', '', more)).toEqual({ ok: false, parts: [false], expected: 'I went home yesterday.' });
  });

  it('faqat apostrof tushib qolgani aytiladi', () => {
    expect(sentence("I didn't go.", 'I didnt go')).toMatchObject({ ok: false, near: 'apostrophe' });
    expect(sentence("I didn't go.", 'I didnt went').near).toBeUndefined();
  });

  it('eshitib yozilganda faqat aytilgan gap, ovozsiz rejimda alt ham to\'g\'ri', () => {
    const more = { alt: ['We took the bus home'] }, listen = text => sentence("We didn't walk.", text, more, 'listen').ok;
    expect([listen(['We took the bus home']), listen(['We took the bus home', W.HEARD_ANSWER]), listen(['We did not walk', W.HEARD_ANSWER])]).toEqual([true, false, true]);
  });
});

describe('splitTheory va buildRuleCards', () => {
  const textOf = html => { const el = W.document.createElement('div'); el.innerHTML = html; return el.textContent; };
  /* Bo'laklar tartibi va sarlavha belgisi o'zgarishi mumkin, matnning o'zi yo'qolmasligi kerak */
  const letters = s => [...s.replace(/[^\p{L}\p{N}]/gu, '')].sort().join('');

  it('22 darsda matn yo\'qolmaydi va takrorlanmaydi, bo\'sh bo\'lak yo\'q', () => {
    for (const l of lessons) {
      const el = W.document.createElement('div');
      el.innerHTML = l.theory;
      const labels = new Set([...el.querySelectorAll('.section-label')].map(x => letters(x.textContent)));
      const sections = plain(W.splitTheory(l.theory));
      const own = s => (labels.has(letters(s.title)) ? s.title : ''); // datada yo'q, kod qo'ygan sarlavha hisobga kirmaydi
      expect(letters(sections.map(s => own(s) + textOf(s.html)).join('')), `${l.id}-dars matni`).toBe(letters(el.textContent));
      expect(sections.filter(s => !s.title.trim() || !s.html.trim()), `${l.id}-dars bo'sh bo'lak`).toEqual([]);
      expect(sections.length, `${l.id}-dars bo'laklari`).toBeGreaterThanOrEqual(labels.size);
    }
  });

  it('kirish qismi birinchi bo\'lakka qo\'shiladi, sarlavha boshidagi belgi olinadi', () => {
    const html = '<div class="theory-intro">Kirish</div><div class="section-label">📌 Birinchi</div><p>a ✅</p><div class="section-label">Ikkinchi</div><p>b</p>';
    expect(plain(W.splitTheory(html))).toEqual([
      { title: 'Birinchi', html: '<div class="theory-intro">Kirish</div><p>a ✅</p>' },
      { title: 'Ikkinchi', html: '<p>b</p>' },
    ]);
  });

  it('chegara holatlari: bo\'sh, sarlavhasiz, faqat kirish, ochiq matn', () => {
    for (const empty of ['', null, undefined, '  \n ']) expect(plain(W.splitTheory(empty))).toEqual([]);
    expect(plain(W.splitTheory('<p>a</p>b &lt;i&gt;')).map(s => s.html)).toEqual(['<p>a</p>b &lt;i&gt;']);
    expect(plain(W.splitTheory('<div class="theory-intro">x</div>')).map(s => textOf(s.html))).toEqual(['x']);
  });

  it('kartalar: nazariya bo\'laklari rule=1..N, keyin formulalar, oxirida xatolar', () => {
    for (const l of lessons) {
      const cards = plain(W.buildRuleCards(l)), theory = cards.filter(c => c.kind === 'theory');
      expect(theory.map(({ title, html }) => ({ title, html }))).toEqual(plain(W.splitTheory(l.theory)));
      expect(theory.map(c => c.rule)).toEqual(theory.map((_, i) => i + 1));
      const rest = cards.slice(theory.length);
      expect(rest.map(c => c.kind), `${l.id}-dars`).toEqual(['formulas', 'mistakes']);
      expect([rest[0].formulas, rest[0].tips, rest[1].mistakes]).toEqual([l.formulas, l.tips, l.commonMistakes]);
    }
  });

  it('formula, maslahat va xato bo\'lmasa ularning kartasi chiqmaydi', () => {
    const kinds = l => plain(W.buildRuleCards(l)).map(c => c.kind);
    expect(kinds({ theory: '<p>a</p>' })).toEqual(['theory']);
    expect(kinds({ theory: '<p>a</p>', formulas: [], tips: ['t'], commonMistakes: [] })).toEqual(['theory', 'formulas']);
  });
});

describe('questionInfo', () => {
  const info = (q, e) => plain(W.questionInfo(q, e));

  it('savol turlari', () => {
    expect(info({ q: 'I ___ tea.', a: 'like' })).toEqual({ kind: 'input', blanks: 1, segments: ['I ', ' tea.'], options: null });
    expect(info({ q: '___ he ___ here?', a: 'Does/work' })).toMatchObject({ kind: 'blanks', blanks: 2, segments: ['', ' he ', ' here?'] });
    expect(info({ q: 'I / tea / like → ___', a: 'I like tea' }).kind).toBe('sentence');
    expect(info({ q: 'Savol', a: 'x' })).toMatchObject({ blanks: 1, segments: ['Savol', ''] });
  });

  it('savolning o\'z variantlari blok variantlaridan ustun', () => {
    const block = { opts: ['can', 'may'] };
    expect(info({ q: 'It ___ snow.', a: 'might', opts: ['might', 'mights'] }, block)).toMatchObject({ kind: 'choice', options: ['might', 'mights'] });
    expect(info({ q: 'It ___ snow.', a: 'may' }, block)).toMatchObject({ kind: 'choice', options: ['can', 'may'] });
  });

  it('qavsdagi (a/b) faqat javob shulardan biri bo\'lsa tugmaga aylanadi', () => {
    expect(info({ q: 'He ___ (go/goes) home.', a: 'goes' })).toMatchObject({ kind: 'choice', options: ['go', 'goes'] });
    expect(info({ q: 'They ___ (not/eat) meat.', a: "don't eat" })).toMatchObject({ kind: 'input', options: null });
  });

  it('har savolda segmentlar bo\'shliqlarga mos, tugmalar orasida to\'g\'ri javob ham, xato javob ham bor', () => {
    expect(failing(questions, ({ q, exercise }) => {
      const i = info(q, exercise);
      return i.segments.length === i.blanks + 1 && (i.kind === 'blanks') === (i.blanks > 1);
    })).toEqual([]);
    const choices = questions.filter(({ q, exercise }) => info(q, exercise).kind === 'choice');
    expect(choices.length).toBeGreaterThan(100);
    expect(failing(choices, ({ q, exercise }) => {
      const right = info(q, exercise).options.filter(o => check(q, [o]).ok).length;
      return right >= 1 && right < info(q, exercise).options.length;
    })).toEqual([]);
  });
});

describe('checkAnswer: hamma bo\'shliqli savol', () => {
  /* Bir xil javobning turli yozilishi */
  const SPELLINGS = {
    'o\'zi': x => x, 'katta harf': x => x.toUpperCase(), 'ortiqcha bo\'sh joy': x => `  ${x.replace(/ /g, '   ')} `, 'nuqta bilan': x => x + '.',
    'apostrof ’': x => x.replace(/'/g, '’'), 'apostrof ʻ': x => x.replace(/'/g, 'ʻ'), 'apostrof `': x => x.replace(/'/g, '`'),
    'kengaytirilgan inkor': x => x.replace("can't", 'cannot').replace("won't", 'will not').replace(/n't\b/, ' not'),
    'oddiy chiziqcha': x => (x === '—' ? '-' : x),
  };
  it.each(Object.entries(SPELLINGS))('to\'g\'ri javob va alt qabul qilinadi: %s', (_, spell) => {
    expect(failing(questions, ({ q }) => rightAnswers(q).every(a => check(q, a.map(spell)).ok))).toEqual([]);
  });

  it('bo\'sh va begona javob rad etiladi', () => {
    for (const v of [[], [''], ['', '', ''], ['  '], '', null, undefined, ['constructor'], ['zzz', 'zzz']]) {
      expect(failing(questions, ({ q }) => !check(q, v).ok), JSON.stringify(v)).toEqual([]);
    }
  });

  it('boshqa savolning javobi o\'tib ketmaydi', () => {
    const single = questions.filter(({ q }) => !isMulti(q));
    const pool = [...new Set(single.flatMap(({ q }) => split(q.a)))];
    const wrong = [];
    for (const { id, q } of single) {
      const own = rightAnswers(q).map(([a]) => a.toLowerCase().replace(/[.,!?]/g, '').trim());
      for (const a of pool) if (!own.includes(a.toLowerCase().replace(/[.,!?]/g, '').trim()) && check(q, [a]).ok) wrong.push(`${id}: ${q.a} <- ${a}`);
    }
    expect(wrong).toEqual([]);
  });

  it('ko\'p bo\'shliq: yarim, bitta maydonga yozilgan va almashgan javob xato', () => {
    const multi = questions.filter(({ q }) => isMulti(q));
    expect(multi.length).toBeGreaterThan(0);
    expect(failing(multi, ({ q }) => {
      const parts = split(q.a), swapped = [...parts].reverse();
      return !check(q, [parts[0]]).ok && !check(q, [parts[0], '']).ok && !check(q, parts.join(' ')).ok
        && (parts[0].toLowerCase() === swapped[0].toLowerCase() || !check(q, swapped).ok);
    })).toEqual([]);
  });
});

describe('checkAnswer qoidalari', () => {
  it('natijada har bo\'shliq alohida baholanadi va to\'liq javob ko\'rsatiladi', () => {
    const q = { q: '___ he ___ (work)?', a: 'Does/work' };
    expect(check(q, ['Does', 'works'])).toEqual({ ok: false, parts: [true, false], expected: 'Does … work' });
    expect(check(q, ['does', 'work'])).toMatchObject({ ok: true, parts: [true, true] });
    expect(check({ q: 'The man ___ came', a: 'who/that' }, 'x').expected).toBe('who / that');
  });

  it('alt qabul qilinadi, lekin ko\'rsatiladigan javobga qo\'shilmaydi', () => {
    const q = { q: 'I have ___ friends.', a: 'many', alt: ['a lot of'] };
    expect(check(q, 'A lot of')).toEqual({ ok: true, parts: [true], expected: 'many' });
    expect(check({ ...q, alt: undefined }, 'a lot of').ok).toBe(false);
  });

  // [gap, kutilgan javob, yozilgan javob, to'g'rimi]
  it.each([
    ['___ dog is big.', 'its', "it's", false],
    ['___ late.', "it's", 'its', false],
    ['___ late.', "it's", 'it’s', true],
    ['They ___ meat.', "don't eat", 'do not eat', true],
    ['They ___ meat.', "don't eat", "doesn't eat", false],
    ['He ___ come.', "can't", 'cannot', true],
    ['He ___ come.', "can't", 'can', false],
    ['He ___ come.', "won't", 'will not', true],
    ['She ___ now.', 'is reading', "'s reading", true],
    ['She ___ now.', 'is reading', 'has reading', false],
    ['He ___ tired.', 'is', "'s", true],
    ['He ___ late.', 'was', "'s", false],
    ['He ___ finished.', 'had', "'d", true],
    ['If they ___ (have) money.', 'had', "'d", false],
    ['We ___ wear it.', 'have to', "'ve to", false],
    ['___ he going?', 'Is', "'s", false],
    ['He ___ left.', 'must have', "must've", true],
    ['She ___ (not/eat).', "hasn't eaten", "'s not eaten", true],
    ['She ___ (not/eat).', "hasn't eaten", 'is not eaten', false],
    ['They ___ tea.', 'like', 'likes', false],
  ])('%s  %s <- %s: %s', (q, a, given, ok) => {
    expect(check({ q, a }, given).ok).toBe(ok);
  });

  it('faqat apostrof tushib qolsa near=apostrophe, boshqa xatoda yo\'q', () => {
    expect(check({ q: 'They ___ meat.', a: "don't eat" }, 'dont eat')).toMatchObject({ ok: false, near: 'apostrophe' });
    expect(check({ q: '___ late.', a: "it's" }, 'its').near).toBe('apostrophe');
    for (const given of ['dont eats', '', 'eat']) expect(check({ q: 'They ___ meat.', a: "don't eat" }, given)).not.toHaveProperty('near');
    expect(check({ q: '___ dog.', a: 'its' }, "it's")).not.toHaveProperty('near');
  });

  it('artikl kerak emas: chiziqcha tanlanadi, matni tushunarli', () => {
    const q = { q: 'I love ___ music.', a: '—' };
    expect(check(q, '—')).toEqual({ ok: true, parts: [true], expected: W.optionLabel('—') });
    expect(check(q, 'the').ok).toBe(false);
    expect(W.optionLabel('—')).not.toBe('—');
    expect(W.optionLabel('the')).toBe('the');
  });
});

describe('estimateMinutes', () => {
  it('22 darsda butun va real daqiqa', () => {
    const minutes = lessons.map(l => W.estimateMinutes(l));
    expect(minutes.filter(m => !Number.isInteger(m) || m < 10 || m > 45)).toEqual([]);
  });
  it('bo\'sh dars kamida 1 daqiqa, savol qo\'shilsa vaqt oshadi', () => {
    expect(W.estimateMinutes({})).toBe(1);
    const l = lessons[0], more = { ...l, exercises: [...l.exercises, ...l.exercises] };
    expect(W.estimateMinutes(more)).toBeGreaterThan(W.estimateMinutes(l));
  });
  it('so\'z mashqi har so\'zga 10 soniya qo\'shadi', () => {
    const vocabulary = Array(30).fill({}), plain = { vocabulary };
    expect(W.estimateMinutes({ ...plain, practice: true }) - W.estimateMinutes(plain)).toBe(5);
  });
});
