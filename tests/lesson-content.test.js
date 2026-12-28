// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadApp, fakeServer, session, closeAll } from './helpers/load-app.js';

const data = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const lessons = [1, 2, 3, 4].flatMap(m => data(`lessons-month-${m}`));
/* Hamma mashq savoli, xato xabarida topish oson bo'lsin uchun 'dars.blok.savol' raqami bilan */
const questions = lessons.flatMap(l => l.exercises.flatMap((e, ei) =>
  e.questions.map((q, qi) => ({ id: `${l.id}.${ei + 1}.${qi + 1}`, lesson: l, exercise: e, q }))));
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
  it('22 dars, 290 mashq savoli, 176 test savoli', () => {
    expect([lessons.length, questions.length, quiz.length]).toEqual([22, 290, 176]);
    expect(lessons.map(l => l.id)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
  });

  it('lessons.json oy fayllari bilan bir xil', () => {
    expect(data('lessons')).toEqual(lessons);
  });

  it('har mashq va test savolida izoh (why) bor', () => {
    expect(failing([...questions, ...quiz], ({ q }) => typeof q.why === 'string' && q.why.trim().length > 10)).toEqual([]);
  });

  it('har savolning rule raqami shu darsdagi nazariya bo\'lagiga tushadi', () => {
    const sections = Object.fromEntries(lessons.map(l => [l.id, W.splitTheory(l.theory).length]));
    const inRange = (rule, l) => Number.isInteger(rule) && rule >= 1 && rule <= sections[l.id];
    expect(failing(questions, ({ q, exercise, lesson }) => inRange(exercise.rule, lesson) && inRange(q.rule ?? exercise.rule, lesson))).toEqual([]);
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

  it('290 savol: segmentlar bo\'shliqlarga mos, tugmalar orasida to\'g\'ri javob ham, xato javob ham bor', () => {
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

describe('checkAnswer: 290 mashq savoli', () => {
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
    expect(minutes.filter(m => !Number.isInteger(m) || m < 10 || m > 40)).toEqual([]);
  });
  it('bo\'sh dars kamida 1 daqiqa, savol qo\'shilsa vaqt oshadi', () => {
    expect(W.estimateMinutes({})).toBe(1);
    const l = lessons[0], more = { ...l, exercises: [...l.exercises, ...l.exercises] };
    expect(W.estimateMinutes(more)).toBeGreaterThan(W.estimateMinutes(l));
  });
});
