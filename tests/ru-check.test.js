// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

/* Brauzerdagidek oddiy skript sifatida yuklanadi */
const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('../js/ru/ru-check.js', import.meta.url), 'utf8'), box);
const R = box.window.RuCheck;
const json = v => JSON.parse(JSON.stringify(v));
const check = (given, a, more = {}) => json(R.check(given, { a, ...more }));
const heard = (said, a, more = {}) => json(R.heard(said, { a, ...more }));
const LIVE = 'Я живу́ в Ташке́нте.', WORK = 'Я рабо́таю в шко́ле.';

describe('plain, norm, stress', () => {
  it('faqat urg\'u olinadi: й va ё NFD ko\'rinishda ham buzilmaydi', () => {
    expect(R.plain('мо́й чёрный ча́й')).toBe('мой чёрный чай');
    expect(R.plain('мой чёрный'.normalize('NFD'))).toBe('мой чёрный');
  });
  it('norm: registr, ё, tinish, tire va bo\'shliq farqi yo\'qoladi, й va и farqi qoladi', () => {
    expect(R.norm('  Э́то —  Моё   кафе́! ')).toBe('это мое кафе');
    expect(R.norm('по‑ру́сски')).toBe(R.norm('по-русски'));
    expect(R.norm('мой')).not.toBe(R.norm('мои'));
    expect([R.norm(null), R.norm(undefined), R.norm(' ... ')]).toEqual(['', '', '']);
  });
  it('stress: urg\'uli unli belgilanadi, qolgani xavfsiz', () => {
    expect(R.stress('шко́ла')).toBe('шк<span class="ru-st">о́</span>ла');
    expect(R.stress('моё')).toBe('мо<span class="ru-st">ё</span>');
    expect(R.stress('<b>дом</b> & "я"')).toBe('&lt;b&gt;дом&lt;/b&gt; &amp; &quot;я&quot;');
  });
  it('data belgilari {..} va [..] hech qayerda ko\'rinmaydi', () => {
    const s = 'Я живу́ [в] Ташке́нт{е}.';
    expect(R.clean(s)).toBe(LIVE);
    expect([R.plain(s), R.norm(s), R.stress(s)]).toEqual([R.plain(LIVE), R.norm(LIVE), R.stress(LIVE)]);
    expect(R.clean('Toshkent{da}')).toBe('Toshkentda');
    expect(check('я живу в ташкенте', s)).toMatchObject({ ok: true });
    expect(check('я живу', s).diff.right.map(x => x.t).join(' ')).toBe(LIVE);
    expect(json(R.order(s)).sort()).toEqual(json(R.order(LIVE)).sort());
    expect(heard('я живу в ташкенте', s).ok).toBe(true);
    expect([R.clean(null), R.clean(undefined)]).toEqual(['', '']);
  });
  it('latin', () => {
    expect(['Ya jivu', 'papa', 'Я живу в Toshkent', 'privet'].map(R.latin)).toEqual([true, true, true, true]);
    expect(['Я живу', 'Я живу в Tашкeнте', 'c', '', '25'].map(R.latin)).toEqual([false, false, false, false, false]);
  });
});

describe('check: to\'g\'ri javob rad etilmaydi', () => {
  it.each([
    'Я живу́ в Ташке́нте.', 'я живу в ташкенте', 'Я ЖИВУ В ТАШКЕНТЕ!', '  Я  живу\u00A0в   Ташкенте  ', 'Я живу, в Ташкенте…',
    'Я живу в Tашкeнтe', 'Я живу B Ташкенте', '\u200BЯ живу в Ташкенте', 'Я живу́ в Ташке́нте.'.normalize('NFD'),
  ])('%s', given => {
    expect(check(given, LIVE)).toMatchObject({ ok: true, near: false, tip: '' });
    expect(check(given, LIVE).diff.right.every(x => !x.off)).toBe(true);
  });
  it('ё/е, й, tire va chiziqcha', () => {
    expect(check('Это мое кафе', 'Э́то моё кафе́.').ok).toBe(true);
    expect(check('Это мой чай'.normalize('NFD'), 'Э́то мой чай.').ok).toBe(true);
    expect(check('Это Али', 'Э́то — Али́.').ok).toBe(true);
    for (const x of ['по русски', 'по–русски', 'по - русски']) expect(check(`Я говорю ${x}`, 'Я говорю́ по-ру́сски.').ok).toBe(true);
  });
  it.each([
    ['В 5 часов', 'В пять часо́в.'], ['Мне 20 лет', 'Мне два́дцать лет.'], ['150 рублей', 'Сто пятьдеся́т рубле́й.'], ['Сто пятьдесят рублей', '150 рубле́й.'],
    ['в 9:00', 'В де́вять часо́в.'], ['в девять часов', 'В 9:00.'], ['в 2:00', 'В два часа́.'], ['2 книги', 'Две кни́ги.'], ['2 000 сумов', 'Две ты́сячи су́мов.'],
    ['2 тысячи сумов', 'Две ты́сячи су́мов.'], ['2500 сумов', 'Две ты́сячи пятьсо́т су́мов.'], ['Мне 25 лет', 'Мне два́дцать пять лет.'], ['в 9:30', 'В де́вять три́дцать.'],
  ])('son raqamda ham, so\'zda ham: %s', (given, a) => { expect(check(given, a)).toMatchObject({ ok: true, near: false }); });
  describe('tartib son raqamda', () => {
    const ok = [
      ['Сегодня 1 мая', 'Сего́дня пе́рвое ма́я.'], ['Сегодня 1-е мая', 'Сего́дня пе́рвое ма́я.'], ['Я родился 5 июля', 'Я роди́лся пя́того ию́ля.'], ['1-го сентября', 'Пе́рвого сентября́.'], ['1го сентября', 'Пе́рвого сентября́.'],
      ['Урок в половине 8', 'Уро́к в полови́не восьмо́го.'], ['Я родилась в 2021 году', 'Я родила́сь в две ты́сячи два́дцать пе́рвом году́.'], ['в 1995 году', 'В ты́сяча девятьсо́т девяно́сто пя́том году́.'], ['в 95-м году', 'В девяно́сто пя́том году́.'],
      ['Он на 3 этаже', 'Он на тре́тьем этаже́.'], ['Он на 3-м этаже', 'Он на тре́тьем этаже́.'], ['21 марта', 'Два́дцать пе́рвого ма́рта.'], ['30 мая', 'Тридца́того ма́я.'], ['С 1 по 5 мая', 'С пе́рвого по пя́тое ма́я.'],
    ];
    it.each(ok)('%s = %s', (given, a) => {
      expect(check(given, a)).toMatchObject({ ok: true, near: false });
      expect(heard(given, a)).toMatchObject({ ok: true, score: 1 });
    });
    it('sanoq son, boshqa raqam va mos kelmagan qo\'shimcha o\'tmaydi', () => {
      for (const [given, a] of [['Сегодня один мая', 'Сего́дня пе́рвое ма́я.'], ['Сегодня 2 мая', 'Сего́дня пе́рвое ма́я.'], ['20 марта', 'Два́дцать пе́рвого ма́рта.'], ['в две тысячи двадцать один году', 'В две ты́сячи два́дцать пе́рвом году́.'], ['на три этаже', 'На тре́тьем этаже́.']]) {
        expect([given, check(given, a).ok, heard(given, a, { keys: [a.split(' ').at(-1).replace('.', '')] }).ok]).toEqual([given, false, false]);
      }
      expect(check('Я родился 1-е мая', 'Я роди́лся пе́рвого ма́я.').ok).toBe(false);
      expect(check('5-й рублей', 'Пять рубле́й.').ok).toBe(false);
      expect(check('Сейчас половина 7', 'Сейча́с полови́на восьмо́го.').tip).toMatch(/keyingi soat/);
    });
    it('boshqa son aytilsa, keys mos kelsa ham o\'tmaydi', () => {
      expect(heard('я родился 5 мая', 'Я роди́лся пе́рвого ма́я.', { keys: ['мая'] }).ok).toBe(false);
      expect(heard('я родился 1 мая', 'Я роди́лся пе́рвого ма́я.', { keys: ['перв', 'мая'] }).ok).toBe(true);
    });
  });
  it('og\'zaki -ей faqat qiyosda -ее ga teng', () => {
    for (const [given, a] of [['Эта квартира удобней', 'Э́та кварти́ра удо́бнее.'], ['Самарканд красивей чем Москва', 'Самарка́нд краси́вее, чем Москва́.'], ['Метро быстрей', 'Метро́ быстре́е.'], ['Здесь светлей', 'Здесь светле́е.']]) {
      expect(check(given, a)).toMatchObject({ ok: true, near: false });
      expect(heard(given, a)).toMatchObject({ ok: true, score: 1 });
    }
    for (const [given, a] of [['Это синей море', 'Э́то си́нее мо́ре.'], ['Это хорошей кафе', 'Э́то хоро́шее кафе́.'], ['Последней письмо', 'После́днее письмо́.'], ['Я живу в хорошее квартире', 'Я живу́ в хоро́шей кварти́ре.'], ['Я был в красивее городе', 'Я был в краси́вом го́роде.']])
      expect([given, check(given, a).ok]).toEqual([given, false]);
    expect(check('Это более удобней', 'Э́то удо́бнее.').tip).toMatch(/«Бо́лее» ortiqcha/);
  });
  it('soat yarim va bir gapda ikki son', () => {
    for (const x of ['Встреча в пол8', 'Встреча в пол 8', 'Встреча в полвосьмого']) expect(check(x, 'Встре́ча в полвосьмо́го.').ok).toBe(true);
    expect(heard('встреча в пол восьмого', 'Встре́ча в полвосьмо́го.').ok).toBe(true);
    for (const x of ['встреча в пол 7', 'встреча в 8']) expect([x, check(x, 'Встре́ча в полвосьмо́го.').ok]).toEqual([x, false]);
    const a = 'У меня́ пе́рвый день пе́рвого сентября́.';
    expect(check('У меня первый день 1 сентября', a).ok).toBe(true);
    expect(heard('у меня первый день 2 сентября', a).ok).toBe(false);
    expect(heard('у меня первый день 2 сентября', a, { alt: ['У меня́ пе́рвый день.'], keys: ['перв'] }).ok).toBe(false);
    expect(heard('у меня первый день', a, { alt: ['У меня́ пе́рвый день.'], keys: ['перв'] }).ok).toBe(true);
  });
  it('yo\'q narsa bilan doim "не́ было", "не бу́дет"', () => {
    for (const x of ['был', 'была', 'были']) expect(check(`У меня не ${x} времени`, 'У меня́ не́ было вре́мени.')).toMatchObject({ ok: false, near: false, tip: expect.stringMatching(/doim «не́ было»/) });
    expect(check('Завтра не будут урока', 'За́втра не бу́дет уро́ка.').tip).toMatch(/«не бу́дет»/);
    expect(check('Она не был дома', 'Она́ не была́ до́ма.').tip).toMatch(/-ла ayol/);
  });
  it('son boshqa yoki shakli xato bo\'lsa o\'tmaydi', () => {
    for (const [given, a] of [['В 6 часов', 'В пять часо́в.'], ['Два книги', 'Две кни́ги.'], ['Одна дом', 'Оди́н дом.'], ['Две тысяч', 'Две ты́сячи.'], ['2 тысяч', 'Две ты́сячи.'], ['5 рубль', 'Пять рубле́й.'], ['20 5 лет', 'Два́дцать пять лет.']]) {
      expect([given, check(given, a).ok, check(given, a).near]).toEqual([given, false, false]);
    }
    expect(check('Два книги', 'Две кни́ги.').tip).toMatch(/ayol jinsidagi.*Две кни́ги/);
    expect(check('Один книга', 'Одна́ кни́га.').tip).toMatch(/ayol jinsida.*Одна́/);
    expect(check('5 рубль', 'Пять рубле́й.')).toMatchObject({ tip: expect.stringMatching(/5 va undan katta.*Пять рубле́й/), diff: { given: [{ t: '5', off: false }, { t: 'рубль', off: true }] } });
  });
  describe('suhbatda o\'z ismi', () => {
    const turn = { a: 'Здра́вствуйте! Меня́ зову́т Али́.', alt: ['Меня́ зову́т Али́.', 'Я Али́.', 'Здра́вствуйте! Я Али́.', 'Али́.'], keys: ['али'], bot: 'Здра́вствуйте! Я И́горь. А как вас зову́т?' };
    const both = x => [json(R.check(x, turn)).ok, json(R.heard(x, turn)).ok];
    it.each(['Здравствуйте! Меня зовут Дильшод', 'меня зовут малика', 'Здравствуйте! Я Мурат', 'Я Малика Каримова', 'Меня зовут Дильшод Каримов', 'меня зовут али каримов', 'Дильшод', 'Меня зовут Али', 'Меня зовут Игорь'])('%s', x => {
      expect(both(x)).toEqual([true, true]);
    });
    it('salomlashish boshqacha bo\'lsa ham tushunarli', () => { for (const x of ['Привет, я Малика', 'Здравствуйте! Нигора']) expect(R.heard(x, turn).ok).toBe(true); });
    it('faqat "Меня́ зову́т ..." kutilganda ham "Я Мали́ка" tushunarli, takror esa yo\'q', () => {
      const called = { a: 'Меня́ зову́т Али́.', alt: [], keys: ['меня', 'зовут'], bot: 'Здра́вствуйте! Я Ви́ктор. А как вас зову́т?' };
      for (const x of ['Я Малика', 'Привет, я Дильшод', 'Мурат', 'я али']) expect([x, R.heard(x, called).ok]).toEqual([x, true]);
      for (const x of ['Я Виктор', 'Здравствуйте! Я Виктор', 'А как вас зовут', 'я врач']) expect([x, R.heard(x, called).ok]).toEqual([x, false]);
      expect(R.check('Я Малика', called).ok).toBe(false); // yozma to'liq moslik emas, ekranda "Tushunarli" bo'lib chiqadi
    });
    it.each(['Здравствуйте! Я Игорь', 'Здравствуйте', 'А как вас зовут', 'Здравствуйте! Я Игорь. А как вас зовут?', 'я студент', 'я работаю', 'меня зовут', 'я здесь', 'Он Дильшод', 'я родился в Самарканде', 'я каждый день учу слова', 'Извините'])('rad: %s', x => {
      expect(json(R.heard(x, turn)).ok).toBe(false);
    });
    it('suhbatdan tashqarida va boshqa joyda ism erkin emas', () => {
      expect(check('Меня зовут Дильшод', 'Меня́ зову́т Али́.').ok).toBe(false);
      expect(heard('нет я врач', 'Нет, я продаве́ц.', { keys: ['нет', 'продавец'], bot: 'О́чень прия́тно, Али́! Вы студе́нт?' }).ok).toBe(false);
    });
  });
  it('"не был" va "не́ был" teng', () => {
    for (const [given, a] of [['Я не был дома', 'Я не́ был до́ма.'], ['Я не́ был до́ма', 'Я не был до́ма.'], ['Его не было', 'Его́ не́ было.'], ['Мы не́ были дома', 'Мы не́ были до́ма.']]) {
      expect(check(given, a).ok).toBe(true);
      expect(heard(given, a)).toMatchObject({ ok: true, score: 1 });
    }
    expect(check('Я был дома', 'Я не́ был до́ма.').ok).toBe(false);
    expect(heard('я был дома', 'Я не́ был до́ма.').ok).toBe(false);
  });
  it('"я" bilan o\'tgan zamon: alt berilsa ikkala jins ham to\'g\'ri', () => {
    const both = { alt: ['Вчера́ я рабо́тала.'], keys: [] };
    for (const x of ['Вчера я работал', 'Вчера я работала']) {
      expect(check(x, 'Вчера́ я рабо́тал.', both).ok).toBe(true);
      expect(heard(x, 'Вчера́ я рабо́тал.', both).ok).toBe(true);
    }
    expect(check('Вчера я работали', 'Вчера́ я рабо́тал.', both).tip).toMatch(/-л erkak, -ла ayol/);
    expect(check('Вчера я работать', 'Вчера́ я рабо́тал.', both).tip).toMatch(/O'tgan zamon kerak/);
  });
  it('alt va qo\'shimcha savoli', () => {
    expect(check('В Ташкенте я живу', LIVE, { alt: ['В Ташке́нте я живу́.'] }).ok).toBe(true);
    for (const x of ['е', '-е', 'E', 'e', 'Е.']) expect(check(x, 'е').ok).toBe(true);
    const item = { q: 'Я рабо́таю в ба́нк___.', full: 'Я рабо́таю в ба́нке.' };
    for (const x of ['е', 'банке', 'Я работаю в банке']) expect(check(x, 'е', item).ok).toBe(true);
    for (const x of ['и', 'банк', 'банку', 'Я работаю на банке']) expect(check(x, 'е', item).ok).toBe(false);
  });
});

describe('check: xato qabul qilinmaydi, sababi aytiladi', () => {
  it.each([
    ['Я работаю в школи', WORK, /-da ma'nosi kerak: в шко́ле/],
    ['Я работаю в школа', WORK, /-da ma'nosi kerak: в шко́ле/],
    ['Я работаю в школу', WORK, /-da ma'nosi kerak: в шко́ле/],
    ['Я живу в Ташкент', LIVE, /-da ma'nosi kerak: в Ташке́нте/],
    ['Я живу в Россие', 'Я живу́ в Росси́и.', /-ии oladi: в Росси́и/],
    ['Я иду в школе', 'Я иду́ в шко́лу.', /Qayerga\? savoliga.*в шко́лу/],
    ['Я живу на Ташкенте', LIVE, /«в» kerak, «на» emas: в Ташке́нте/],
    ['Я в работе', 'Я на рабо́те.', /«на» kerak, «в» emas: на рабо́те/],
    ['Я живу Ташкенте', LIVE, /«в» tushib qolgan: в Ташке́нте/],
    ['Живу в Ташкенте', LIVE, /So'z yetishmaydi: «Я»/],
    ['Я есть живу в Ташкенте', LIVE, /ortiqcha/],
    ['Я живу тут в Ташкенте', LIVE, /Ortiqcha so'z: «тут»/],
    ['Я в Ташкенте живу', LIVE, /tartibi boshqacha/],
    ['Я живёт в Ташкенте', LIVE, /«я» bilan fe'l -у\/-ю/],
    ['Я жить в Ташкенте', 'Я живу́ в Ташке́нте.', /./],
    ['Я работать в школе', WORK, /lug'atdagi shaklda.*рабо́таю/],
    ['Вы жива в городе', 'Вы живёте в го́роде.', /«вы» bilan fe'l -ете\/-ите/],
    ['Я читаю книга', 'Я чита́ю кни́гу.', /-ni ma'nosi.*«кни́гу»/],
    ['Я в саде', 'Я в саду́.', /istisno.*в саду́/],
    ['Они говорют', 'Они́ говоря́т.', /boshqa guruhdan/],
    ['Али работаю', 'Али́ рабо́тает.', /Bitta odam/],
    ['Это мой книга', 'Э́то моя́ кни́га.', /ayol jinsida.*моя́/],
    ['Это новый книга', 'Э́то но́вая кни́га.', /ayol jinsida.*но́вая/],
    ['Ya jivu v Tashkente', LIVE, /lotincha yozilgan.*Я живу́ в Ташке́нте/],
    ['z ;bde d nfirtynt', LIVE, /Klaviatura inglizchada/],
    ['Men Toshkentda yashayman', LIVE, /Lotin harflari/],
  ])('%s', (given, a, tip) => {
    const r = check(given, a);
    expect(r).toMatchObject({ ok: false, near: false });
    expect(r.tip).toMatch(tip);
    expect(r.diff.right.map(x => x.t).join(' ')).toBe(a);
  });

  it.each([
    ['Это моё мама', 'Э́то моя́ ма́ма.', /ayol jinsida.*моя́/],
    ['Это моя друзья', 'Э́то мои́ друзья́.', /ko'plikda.*мои́/],
    ['Это большой город', 'Э́то больши́е города́.', /ko'plik/],
    ['Мои книга', 'Мои́ кни́ги.', /ko'plik kerak: «кни́ги»/],
    ['Это книгы', 'Э́то кни́ги.', /ы yozilmaydi/],
    ['Ты работает', 'Ты рабо́таешь.', /«ты» bilan fe'l -ешь/],
    ['Ты говорешь', 'Ты говори́шь.', /boshqa guruhdan/],
    ['Я любю чай', 'Я люблю́ чай.', /undosh o'zgaradi/],
    ['Я говорю русский', 'Я говорю́ по-ру́сски.', /по-, oxirida -ски/],
    ['Я хочу купаю хлеб', 'Я хочу́ купа́ть хлеб.', /«хочу́» dan keyin.*-ть/],
    ['Я читаю новая книгу', 'Я чита́ю но́вую кни́гу.', /-ni ma'nosi.*но́вую/],
    ['Я вижу брат', 'Я ви́жу бра́та.', /odam va hayvon/],
    ['Я читаю журнала', 'Я чита́ю журна́л.', /o'zgarmaydi/],
    ['Я вчера работаю', 'Я вчера́ рабо́тал.', /O'tgan zamon/],
    ['Она работал', 'Она́ рабо́тала.', /-ла ayol/],
    ['У меня нет машина', 'У меня́ нет маши́ны.', /нет маши́ны/],
    ['у меня́ нет маши́на', 'У меня́ нет маши́ны.', /«нет» dan keyin.*нет маши́ны/],
    ['Два час', 'Два часа́.', /2, 3, 4 dan keyin/],
    ['Пять рубль', 'Пять рубле́й.', /5 va undan katta/],
    ['Я из Ташкент', 'Я из Ташке́нта.', /«из» dan keyin/],
    ['Я иду в банке', 'Я иду́ в банк.', /-ga ma'nosi/],
    ['Я звоню вы', 'Я звоню́ вам.', /«вы» shakli o'zgaradi: «вам»/],
    ['Я с другу', 'Я с дру́гом.', /«Bilan»/],
    ['Я в метре', 'Я в метро́.', /hech qachon o'zgarmaydi/],
    ['Что это?', 'Кто э́то?', /«Кто» = kim/],
    ['Я нет врач', 'Я не врач.', /«не»/],
    ['Меня есть машина', 'У меня́ есть маши́на.', /«у» bilan boshlanadi/],
  ])('yangi qoidalar: %s', (given, a, tip) => {
    const r = check(given, a);
    expect(r.ok).toBe(false);
    expect(r.tip).toMatch(tip);
  });
  it.each([
    ['Мы идём в Самарканд', 'Мы е́дем в Самарка́нд.', /«е́дем».*Piyoda: идти́, ulovda: е́хать/],
    ['Он едет домой', 'Он идёт домо́й.', /«идёт».*Piyoda/],
    ['Я еду в школу', 'Я иду́ в шко́лу.', /«иду́».*Piyoda/],
    ['Я иду в школу каждый день', 'Я хожу́ в шко́лу ка́ждый день.', /«хожу́».*Hozir bir tomonga.*Doim/],
    ['Я езжу сейчас домой', 'Я е́ду сейча́с домо́й.', /«е́ду».*Hozir bir tomonga/],
    ['Я иду на рынке', 'Я иду́ на ры́нок.', /Qayerga\? savoliga.*на ры́нок/],
    ['Мы едем в России', 'Мы е́дем в Росси́ю.', /Qayerga\? savoliga.*в Росси́ю/],
    ['Я иду дома', 'Я иду́ домо́й.', /Qayerga\? savoliga: «домо́й».*До́ма = uyda/],
    ['Я иду в дом', 'Я иду́ домо́й.', /Qayerga\? savoliga: «домо́й»/],
    ['Я сейчас домой', 'Я сейча́с до́ма.', /Qayerda\? savoliga: «до́ма»/],
    ['Где ты идёшь?', 'Куда́ ты идёшь?', /куда́ = qayerga/],
    ['Это брата книга', 'Э́то кни́га бра́та.', /teskari.*кни́га бра́та/],
    ['Это директора кабинет', 'Э́то кабине́т дире́ктора.', /teskari.*кабине́т дире́ктора/],
    ['Я из Ташкент', 'Я из Ташке́нта.', /«из» dan keyin.*из Ташке́нта/],
    ['Завтра я буду работаю', 'За́втра я бу́ду рабо́тать.', /«бу́ду» dan keyin.*рабо́тать/],
    ['Я буду сделать это', 'Я бу́ду де́лать э́то.', /jarayon fe'li.*де́лать/],
  ])('yo\'l, egalik, kelasi zamon: %s', (given, a, tip) => {
    const r = check(given, a);
    expect(r).toMatchObject({ ok: false, near: false });
    expect(r.tip).toMatch(tip);
  });
  it.each([
    ['Я звоню брат', 'Я звоню́ бра́ту.', /Kimga\?.*бра́ту/],
    ['Я звоню мама', 'Я звоню́ ма́ме.', /Kimga\?.*ма́ме/],
    ['Мама нравится чай', 'Ма́ме нра́вится чай.', /Kimga\?/],
    ['Я иду к врач', 'Я иду́ к врачу́.', /«к» dan keyin.*к врачу́/],
    ['Я нужно работать', 'Мне ну́жно рабо́тать.', /«я» emas, «мне»/],
    ['Я нравится город', 'Мне нра́вится го́род.', /«я» emas, «мне»/],
    ['Мне нужно помощь', 'Мне нужна́ по́мощь.', /ayol jinsida.*нужна́/],
    ['Мне нужен работать', 'Мне ну́жно рабо́тать.', /Fe'l oldida/],
    ['Дайте мне книга', 'Да́йте мне кни́гу.', /-ni ma'nosi.*кни́гу/],
    ['Дай мне воду', 'Да́йте мне во́ду.', /вы.*-те/],
    ['Говорить медленно', 'Говори́те ме́дленно.', /Iltimos yoki buyruq/],
    ['Не откройте окно', 'Не открыва́йте окно́.', /не \+ jarayon fe'li: не открыва́йте/],
    ['Я с друг', 'Я с дру́гом.', /-ом\/-ем/],
    ['Кофе с молоко', 'Ко́фе с молоко́м.', /«Bilan» ma'nosida/],
    ['Я пишу с ручкой', 'Я пишу́ ру́чкой.', /Asbob bilan.*«с» qo'yilmaydi/],
    ['Я пишу карандаш', 'Я пишу́ карандашо́м.', /Nima bilan/],
    ['Я работаю врач', 'Я рабо́таю врачо́м.', /kim bo'lib.*врачо́м/],
    ['Мы говорим о работа', 'Мы говори́м о рабо́те.', /haqida.*о рабо́те/],
    ['Вчера я весь день прочитал', 'Вчера́ я весь день чита́л.', /jarayon yoki takror.*чита́л/],
    ['Я часто купил хлеб', 'Я ча́сто покупа́л хлеб.', /jarayon yoki takror.*покупа́л/],
    ['Я уже делал', 'Я уже́ сде́лал.', /natija fe'li.*сде́лал/],
    ['Завтра я позвонил', 'За́втра я позвоню́.', /kelasi zamon kerak.*позвоню́/],
    ['Я буду куплю хлеб', 'Я куплю́ хлеб.', /«буду» ortiqcha.*куплю́/],
    ['Когда приду домой, буду позвоню', 'Когда́ приду́ домо́й, позвоню́.', /ortiqcha: «позвоню́»/],
    ['Я буду куплю хлеб', 'Я бу́ду покупа́ть хлеб.', /Бу́ду.*jarayon fe'li.*покупа́ть/],
    ['Человек, который он живёт здесь', 'Челове́к, кото́рый живёт здесь.', /«он» ortiqcha/],
    ['Я дома, я болею потому что', 'Я до́ма, потому́ что я боле́ю.', /sababdan oldin/],
    ['Лето мы на море', 'Ле́том мы на мо́ре.', /Qachon\?.*Ле́том/],
  ])('17-24-darslar: %s', (given, a, tip) => {
    const r = check(given, a);
    expect(r).toMatchObject({ ok: false, near: false });
    expect(r.tip).toMatch(tip);
    expect(check(a, a)).toMatchObject({ ok: true, tip: '' });
  });
  it.each([
    ['Я живу в новый доме', 'Я живу́ в но́вом до́ме.', /oldidagi so'z ham.*-ом\/-ем: в но́вом до́ме/],
    ['Я живу в мой доме', 'Я живу́ в моём до́ме.', /-ом\/-ем: в моём до́ме/],
    ['Я живу в новом квартире', 'Я живу́ в но́вой кварти́ре.', /Ayol rodidagi.*в но́вой кварти́ре/],
    ['Я живу в новым доме', 'Я живу́ в но́вом до́ме.', /«bilan» ma'nosida.*-ом\/-ем kerak/],
    ['У мой брат есть машина', 'У моего́ бра́та есть маши́на.', /-ого\/-его: У моего́ бра́та/],
    ['У моего младшей сестры собака', 'У мое́й мла́дшей сестры́ соба́ка.', /Ayol rodidagi.*У мое́й мла́дшей сестры́/],
    ['Я иду с мой другом', 'Я иду́ с мои́м дру́гом.', /-ым\/-им: с мои́м дру́гом/],
    ['Я говорю с новом другом', 'Я говорю́ с но́вым дру́гом.', /Otda -ом.*с но́вым дру́гом/],
    ['Я звоню мой брату', 'Я звоню́ моему́ бра́ту.', /-ому\/-ему: моему́ бра́ту/],
    ['Я звоню новый коллеге', 'Я звоню́ но́вому колле́ге.', /-ому\/-ему: но́вому колле́ге/],
    ['Али выше из Анны', 'Али́ вы́ше, чем А́нна.', /«из» emas, «чем» bilan.*чем А́нна/],
    ['Али выше от Анны', 'Али́ вы́ше А́нны.', /«от» qo'yilmaydi/],
    ['Мой брат старше чем меня', 'Мой брат ста́рше, чем я.', /bosh shaklda.*чем я/],
    ['Это более лучше', 'Э́то лу́чше.', /«Бо́лее» ortiqcha/],
    ['Это очень большой город', 'Э́то са́мый большо́й го́род.', /"Eng" = са́мый/],
    ['Я родился в первое мая', 'Я роди́лся пе́рвого ма́я.', /predlog qo'yilmaydi.*пе́рвого ма́я/],
    ['Я родился первое мая', 'Я роди́лся пе́рвого ма́я.', /Qachon\?.*-ого/],
    ['Сегодня первый май', 'Сего́дня пе́рвое ма́я.', /o'rta rodda.*пе́рвое ма́я/],
    ['Сегодня первое май', 'Сего́дня пе́рвое ма́я.', /oy nomi/],
    ['Сейчас половина семь', 'Сейча́с полови́на восьмо́го.', /keyingi soat.*полови́на восьмо́го/],
    ['Сейчас половина семь', 'Сейча́с полови́на седьмо́го.', /tartib son/],
    ['Я учу в университете', 'Я учу́сь в университе́те.', /-ся \(-сь\) kerak: «учу́сь»/],
    ['Я учусь русский язык', 'Я учу́ ру́сский язы́к.', /kerak emas: «учу́»/],
    ['Мы встречаем в шесть', 'Мы встреча́емся в шесть.', /-ся \(-сь\) kerak/],
    ['Я учуся', 'Я учу́сь.', /Unlidan keyin -сь/],
    ['Я хочу учится', 'Я хочу́ учи́ться.', /-ться/],
    ['Он учиться', 'Он у́чится.', /-тся/],
    ['Я интересуюсь с музыкой', 'Я интересу́юсь му́зыкой.', /«с» qo'yilmaydi: интересу́юсь му́зыкой/],
    ['Я интересуюсь музыка', 'Я интересу́юсь му́зыкой.', /-ой\/-ей oladi: «му́зыкой»/],
    ['Я интересоваюсь музыкой', 'Я интересу́юсь му́зыкой.', /-ова- o'rniga -у-/],
    ['Я иду в врача', 'Я иду́ к врачу́.', /Odam oldiga.*к врачу́/],
    ['Я был в врача', 'Я был у врача́.', /Odam oldida.*у врача́/],
    ['Я работаю в суббота', 'Я рабо́таю в суббо́ту.', /Kun aytilganda.*в суббо́ту/],
    ['Я работаю в понедельнике', 'Я рабо́таю в понеде́льник.', /o'zgarmaydi: в понеде́льник/],
  ])('A2, 25-30-darslar: %s → %s', (given, a, tip) => {
    const r = check(given, a);
    expect(r).toMatchObject({ ok: false, near: false });
    expect(r.tip).toMatch(tip);
    expect(check(a, a)).toMatchObject({ ok: true, tip: '' });
  });
  it('A2 sabablari boshqa xatoga yopishmaydi', () => {
    for (const [given, a, no] of [['Давайте встреча завтра', 'Дава́йте встре́тимся за́втра.', /-ся/], ['Чёрный, не очень дорый, пожалуйста', 'Чёрный, не о́чень до́рого, пожа́луйста.', /rodda/],
      ['Нет, с сестра. Ей нравится', 'Нет, с сестро́й. Ей нра́вится.', /Ей/], ['Я иду в море', 'Я иду́ к мо́рю.', /Odam/], ['Это большом дом', 'Э́то большо́й дом.', /./], ['Это родители', 'Э́то роди́лся.', /-ся/]]) {
      const x = check(given, a);
      expect([given, x.ok]).toEqual([given, false]);
      expect(x.tip).not.toMatch(no);
    }
    expect(check('Я живу в хорошом доме', 'Я живу́ в хоро́шем до́ме.')).toMatchObject({ near: true });
  });
  it('sabab boshqa xatoga yopishmaydi', () => {
    for (const [given, a, no] of [['Он скажет правда', 'Он ска́жет пра́вду.', /Kimga/], ['Они строят дома', 'Они́ стро́ят дом.', /Nima bilan|Kasb/], ['Я долго писал статья', 'Я до́лго писа́л статью́.', /Nima bilan|Kimga/],
      ['Я помочь папе', 'Я помога́ю па́пе.', /jarayon/], ['Я живу с с мамой', 'Я живу́ с ма́мой.', /Asbob/], ['Я буду дома сейчас', 'Я до́ма сейча́с.', /kelasi zamon/]]) {
      const x = check(given, a);
      expect(x.ok).toBe(false);
      expect(x.tip).not.toMatch(no);
    }
  });
  it('tartib boshqa bo\'lsa, egalik deb aytilmaydi', () => {
    for (const [given, a] of [['Это книга новая', 'Э́то но́вая кни́га.'], ['Анна вчера работала', 'А́нна рабо́тала вчера́.'], ['Я в Ташкенте живу', LIVE]]) expect(check(given, a).tip).toMatch(/tartibi boshqacha/);
    expect(check('Он идет дамой', 'Он идёт домо́й.')).toMatchObject({ near: true });
  });
  it('sabab aniq bo\'lmasa, jim turadi', () => {
    for (const [given, a] of [['Это стола', 'Э́то стол.'], ['Это школи', 'Э́то шко́ла.'], 
      ['Книга мама', 'Кни́га ма́мы.'], ['Он хочу', 'Мы хоти́м.']]) {
      const r = check(given, a);
      expect([given, r.ok, r.tip.replace(/^So'z yetishmaydi.*|^Bu yerda boshqa.*/, '')]).toEqual([given, false, '']);
    }
    expect(check('Нет брат дома', 'Нет, брат до́ма.').ok).toBe(true);
  });

  it('near: faqat bitta harflik imlo xatosi', () => {
    for (const x of ['Я жеву в Ташкенте', 'Я живу в Тошкенте', 'Я живу в Ташкнете', 'Я живу в Ташкентте']) expect(check(x, LIVE)).toMatchObject({ ok: false, near: true });
    expect(check('Я живу в Ташкнете', LIVE).tip).toMatch(/Imlo.*Ташке́нте/);
    expect(check('Я говорю порусски', 'Я говорю́ по-ру́сски.')).toMatchObject({ ok: false, near: true });
    expect(check('Где ты живёш?', 'Где ты живёшь?')).toMatchObject({ ok: false, near: true });
    expect(check('Он живёт', 'Она́ живёт.').near).toBe(false);
    expect(check('Я живу в Самарканде', LIVE).near).toBe(false);
  });

  it('diff: faqat mos kelmagan so\'z belgilanadi, matn asl holida', () => {
    expect(check('Я живу на Ташкенте!', LIVE).diff).toEqual({
      given: [{ t: 'Я', off: false }, { t: 'живу', off: false }, { t: 'на', off: true }, { t: 'Ташкенте!', off: false }],
      right: [{ t: 'Я', off: false }, { t: 'живу́', off: false }, { t: 'в', off: true }, { t: 'Ташке́нте.', off: false }],
    });
  });
  it('xatoda javobga eng yaqin variant ko\'rsatiladi', () => {
    const r = check('Мой город Ташкенте', LIVE, { alt: ['Мой го́род — Ташке́нт.'] });
    expect(r.diff.right.map(x => x.t).join(' ')).toBe('Мой го́род — Ташке́нт.');
  });
  it('bo\'sh javob va qo\'shimcha savolidagi sabab', () => {
    for (const x of ['', '  ', '...', null, undefined]) expect(check(x, LIVE)).toMatchObject({ ok: false, near: false, diff: { given: [] } });
    const item = { q: 'Я рабо́таю в ба́нк___.', full: 'Я рабо́таю в ба́нке.' };
    expect(check('и', 'е', item).tip).toMatch(/-da ma'nosi kerak: в ба́нке/);
    expect(check('и', 'е').ok).toBe(false);
  });
  describe('A2, 31-36-darslar', () => {
    it.each([
      ['У меня много друзья', 'У меня́ мно́го друзе́й.', /«мно́го» dan keyin ko'plikning maxsus shakli.*мно́го друзе́й/],
      ['Здесь много студенты', 'Здесь мно́го студе́нтов.', /мно́го студе́нтов/],
      ['Здесь много студент', 'Здесь мно́го студе́нтов.', /мно́го студе́нтов/],
      ['У них нет дети', 'У них нет дете́й.', /«нет» dan keyin ko'plik.*нет дете́й/],
      ['Сколько книги', 'Ско́лько книг?', /Ско́лько книг/],
      ['Подождите несколько минуты', 'Подожди́те не́сколько мину́т.', /не́сколько мину́т/],
      ['Пять дни', 'Пять дней.', /5 va undan katta sondan keyin.*Пять дней/],
      ['Мало время', 'Ма́ло вре́мени.', /Ма́ло вре́мени/],
      ['Много новые книги', 'Мно́го но́вых книг.', /-ых\/-их: Мно́го но́вых книг|ko'plikning maxsus/],
      ['Я жду гости', 'Я жду госте́й.', /-ni ma'nosida odamlar/],
      ['Он пришёл из Москвы', 'Он прие́хал из Москвы́.', /Piyoda: идти́, ulovda: е́хать/],
      ['Она приехала', 'Она́ уе́хала.', /у- — ketish\. При- esa yetib kelish/],
      ['Он вышел в комнату', 'Он вошёл в ко́мнату.', /в- — ichkariga kirish/],
      ['Вчера пришёл мой брат', 'Вчера́ приходи́л мой брат.', /kelib ketdi/],
      ['Кот под стол', 'Кот под столо́м.', /Qayerda\?.*под столо́м/],
      ['Лампа над стола', 'Ла́мпа над столо́м.', /над столо́м/],
      ['Машина за дом', 'Маши́на за до́мом.', /за до́мом/],
      ['Я стою перед школа', 'Я стою́ пе́ред шко́лой.', /«пе́ред» dan keyin.*пе́ред шко́лой/],
      ['Банк между парком и школа', 'Банк ме́жду па́рком и шко́лой.', /ме́жду па́рком и шко́лой/],
      ['Поставь сумку под столом', 'Поста́вь су́мку под стол.', /Qayerga\?.*под стол/],
      ['Книга стоит на столе', 'Кни́га лежи́т на столе́.', /лежи́т — yotibdi/],
      ['Картина лежит на стене', 'Карти́на виси́т на стене́.', /виси́т — osilib/],
      ['Он вышел дома', 'Он вы́шел из до́ма.', /Вы- .*«из» keladi: вы́шел из до́ма/],
      ['Он вышел с дома', 'Он вы́шел из до́ма.', /«из» keladi/],
      ['Он вошёл дом', 'Он вошёл в дом.', /«в» keladi: вошёл в дом/],
      ['Мы дошли в метро', 'Мы дошли́ до метро́.', /«до» keladi: дошли́ до метро́/],
      ['Мы подошли в дому', 'Мы подошли́ к до́му.', /«к» keladi/],
      ['Банк около с домом', 'Банк о́коло до́ма.', /о́коло/],
      ['Он принёс машину', 'Он привёз маши́ну.', /везти́ — ulovda/],
      ['Он принёс сына', 'Он привёл сы́на.', /вести́ — odam yoki hayvonni/],
      ['Он привёз сына', 'Он привёл сы́на.', /вести́ — odam yoki hayvonni/],
      ['Мы перешли в новую квартиру', 'Мы перее́хали в но́вую кварти́ру.', /yangi uyga ko'chish: перее́хать/],
      ['Он принёсл чай', 'Он принёс чай.', /-л siz/],
    ])('%s → sabab', (given, a, why) => {
      const x = check(given, a);
      expect(x.ok).toBe(false); expect(x.near).toBe(false); expect(x.tip).toMatch(why);
    });
    it.each([
      ['А во сколько урока', 'А во ско́лько уро́ки?', /o'zgaradi: ско́лько/],
      ['Я много читает', 'Я мно́го чита́л.', /maxsus/],
      ['Сколько стоят', 'Ско́лько сто́ит?', /maxsus/],
      ['Мы много работаю', 'Мы мно́го рабо́таем.', /maxsus/],
      ['Мы перешли улицу', 'Мы перешли́ че́рез у́лицу.', /keladi/],
      ['Когда улетать рейс', 'Когда́ улети́т рейс?', /bir marta, tugagan/],
      ['Он доехал за часом', 'Он дое́хал за час.', /Qayerga/],
    ])('%s: noto\'g\'ri sabab yopishmaydi', (given, a, bad) => {
      const x = check(given, a);
      expect(x.ok).toBe(false); expect(x.tip).not.toMatch(bad);
    });
    it('-ей = -ее faqat solishtirishda: "в музей" "в музе́е" emas', () => {
      expect(check('Мы были в музей', 'Мы бы́ли в музе́е.')).toMatchObject({ ok: false, tip: expect.stringContaining('в музе́е') });
      expect(check('Это быстрей', 'Э́то быстре́е.').ok).toBe(true);
    });
  });

  describe('A2, 37-44-darslar', () => {
    it.each([
      ['Я был в гостях с друзья', 'Я был в гостя́х с друзья́ми.', /"Bilan".*-ами\/-ями: с друзья́ми/],
      ['Я был в гостях с моими друзей', 'Я был в гостя́х с мои́ми друзья́ми.', /-ами\/-ями: с мои́ми друзья́ми/],
      ['Я пришёл с мои друзьями', 'Я пришёл с мои́ми друзья́ми.', /-ыми\/-ими: с мои́ми друзья́ми/],
      ['Мы идём с детями', 'Мы идём с детьми́.', /детьми́/],
      ['Я был в магазины', 'Я был в магази́нах.', /Qayerda\?.*-ах\/-ях: в магази́нах/],
      ['Он говорит о дети', 'Он говори́т о де́тях.', /"Haqida".*о де́тях/],
      ['Я помогаю родители', 'Я помога́ю роди́телям.', /Kimga\?.*-ам\/-ям/],
      ['Мы идём к друзья', 'Мы идём к друзья́м.', /«к» dan keyin.*к друзья́м/],
      ['По субботы я дома', 'По суббо́там я до́ма.', /По суббо́там/],
      ['Я помогаю моих родителям', 'Я помога́ю мои́м роди́телям.', /-ым\/-им: мои́м роди́телям/],
      ['Я начал сделать отчёт', 'Я на́чал де́лать отчёт.', /«на́чал» dan keyin faqat jarayon/],
      ['Он перестал закурить', 'Он переста́л кури́ть.', /«переста́л» dan keyin faqat jarayon/],
      ['Я забыл делать задание', 'Я забы́л сде́лать зада́ние.', /«забы́л» dan keyin natija/],
      ['Эту дверь нельзя закрыть', 'Э́ту дверь нельзя́ закрыва́ть.', /mumkin emas.*iloji yo'q/],
      ['Я должен сделаю отчёт', 'Я до́лжен сде́лать отчёт.', /«до́лжен» dan keyin fe'l -ть/],
      ['Я положил ключ на столе', 'Я положи́л ключ на стол.', /Qayerga\?.*на стол\./],
      ['Я поставил чашку в шкафу', 'Я поста́вил ча́шку в шкаф.', /Qayerga\?.*в шкаф\./],
      ['Я ложу книгу на стол', 'Я кладу́ кни́гу на стол.', /«Ложи́ть» degan so'z yo'q/],
      ['Не закройте дверь', 'Не закрыва́йте дверь.', /"Qilma\(ng\)"/],
      ['Не включите свет', 'Не включа́йте свет.', /"Qilma\(ng\)"/],
      ['Не забывайте паспорт', 'Не забу́дьте па́спорт.', /"Ehtiyot bo'ling"/],
      ['Я хочу, что ты пришёл', 'Я хочу́, что́бы ты пришёл.', /«что» emas, «что́бы»/],
      ['Я хочу, чтобы ты придёшь', 'Я хочу́, что́бы ты пришёл.', /-л shaklida/],
      ['Я хочу тебя прийти', 'Я хочу́, что́бы ты пришёл.', /Boshqa odam qilishini/],
      ['Я коплю деньги для купить дом', 'Я коплю́ де́ньги, что́бы купи́ть дом.', /«Для» dan keyin fe'l kelmaydi/],
      ['Он взял его телефон', 'Он взял свой телефо́н.', /o'ziniki.*«Его́» boshqa/],
      ['Свой брат пришёл', 'Мой брат пришёл.', /«Свой» gap egasining oldida/],
      ['Я купил себя куртку', 'Я купи́л себе́ ку́ртку.', /себе́ — o'ziga/],
      ['Я чувствую хорошо', 'Я чу́вствую себя́ хорошо́.', /«себя́» shart/],
      ['Мы помогаем друг друга', 'Мы помога́ем друг дру́гу.', /Birinchi «друг» o'zgarmaydi/],
      ['Мы говорим с друг другом', 'Мы говори́м друг с дру́гом.', /predlog o'rtaga tushadi: друг с дру́гом/],
      ['Я ничего знаю', 'Я ничего́ не зна́ю.', /ikki inkor.*не зна́ю/],
      ['Я не говорю с никем', 'Я ни с ке́м не говорю́.', /o'rtasiga tushadi: ни с ке́м/],
      ['Я нигде не иду', 'Я никуда́ не иду́.', /«никуда́»/],
      ['Кто-нибудь звонил тебе', 'Кто́-то звони́л тебе́.', /^-то: aniq bor/],
      ['Мне кто-то звонил?', 'Мне кто́-нибудь звони́л?', /^-нибудь: /],
      ['Кто-тому звонил', 'Кому́-то звони́л.', /-то o'zgarmaydi/],
      ['Я не знаю, если он придёт', 'Я не зна́ю, придёт ли он.', /«е́сли» emas, «ли»/],
    ])('%s → sabab', (given, a, why) => {
      const x = check(given, a);
      expect(x.ok).toBe(false); expect(x.near).toBe(false); expect(x.tip).toMatch(why);
    });
    it.each([
      ['Утром я встал рано', 'У́тром я встаю́ ра́но.', /kelasi/],
      ['Мы поставили диван в гостиную потые', 'Мы поста́вили дива́н в гости́ную потому́.', /Qayerga/],
      ['Я положил ключ на полу', 'Я положи́л ключ на по́лку.', /«полу» esa/],
      ['Он знает, что я пришёл домой', 'Он зна́ет, что я пришёл к дру́гу.', /что́бы/],
    ])('%s: noto\'g\'ri sabab yopishmaydi', (given, a, bad) => {
      const x = check(given, a);
      expect(x.ok).toBe(false); expect(x.tip).not.toMatch(bad);
    });
  });
});

describe('order', () => {
  it('hamma so\'z bor, tartibi qat\'iy va boshida to\'g\'ri emas', () => {
    for (const [a, extra] of [[LIVE, []], [WORK, ['на', 'шко́ла']], ['Он здесь.', []], ['Нет, я не рабо́таю.', ['в']], ['Да, да, да, нет.', []]]) {
      const words = json(R.order(a, extra));
      expect(json(R.order(a, extra))).toEqual(words);
      expect(words.map(R.norm).sort()).toEqual([...R.norm(a).split(' '), ...extra.map(R.norm)].sort());
      expect(R.norm(words.join(' '))).not.toBe(R.norm([a, ...extra].join(' ')));
      expect(R.norm(words.slice(0, words.length - extra.length).join(' '))).not.toBe(R.norm(a));
      expect(words.join('')).not.toMatch(/[.,!?]/);
    }
  });
  it('bosh harf birinchi so\'zni aytib qo\'ymaydi, atoqli ot o\'z holida', () => {
    expect(json(R.order(LIVE))).toEqual(expect.arrayContaining(['я', 'Ташке́нте']));
    expect(json(R.order('Али́ рабо́тает здесь.'))).toContain('Али́');
  });
  it('alt berilsa, boshlang\'ich tartib unga ham teng emas', () => {
    const a = 'За́втра я позвоню́ ему́', alt = ['Я позвоню́ ему́ за́втра', 'Я ему́ за́втра позвоню́', 'За́втра я ему́ позвоню́', 'Я за́втра позвоню́ ему́', 'Я ему́ позвоню́ за́втра', 'Я за́втра ему́ позвоню́'];
    const words = json(R.order(a, ['его́'], alt)).filter(w => R.norm(w) !== 'его').join(' ');
    expect([a, ...alt].map(R.norm)).not.toContain(R.norm(words));
  });
  it('bitta so\'z ham yiqitmaydi', () => { expect(json(R.order('Да.'))).toEqual(['да']); });
});

describe('heard', () => {
  it.each([
    ['я живу в ташкенте', LIVE], ['ну э я живу в Ташкенте', LIVE], ['я живу Ташкенте', LIVE], ['живу в Ташкенте', LIVE], ['я живу в Ташкенти', LIVE],
    ['мне 25 лет', 'Мне два́дцать пять лет.'], ['мне двадцать пять лет', 'Мне 25 лет.'], ['5 рублей', 'Пять рубле́й.'], ['2 часа', 'Два часа́.'],
    ['сейчас 7:00', 'Сейча́с семь часо́в.'], ['это стоит 2 000 рублей', 'Э́то сто́ит две ты́сячи рубле́й.'], ['350 рублей', 'Три́ста пятьдеся́т рубле́й.'],
    ['это мое кафе', 'Э́то моё кафе́.'], ['я говорю порусски', 'Я говорю́ по-ру́сски.'],
  ])('qabul: %s', (said, a) => { expect(heard(said, a)).toMatchObject({ ok: true }); });

  it.each([
    ['', LIVE], ['ну э', LIVE], ['я живу в Самарканде', LIVE], ['я живу на Ташкенте', LIVE], ['я не живу в Ташкенте', LIVE], ['я живу', LIVE],
    ['мне 26 лет', 'Мне два́дцать пять лет.'], ['привет как дела', LIVE],
  ])('rad: %s', (said, a) => { expect(heard(said, a).ok).toBe(false); });

  it('score va missed', () => {
    expect(heard('я живу в ташкенте', LIVE)).toEqual({ ok: true, score: 1, missed: [] });
    expect(heard('я живу', LIVE).missed).toEqual(['в', 'Ташке́нте']);
    expect(heard('я живу на Ташкенте', LIVE).missed).toEqual(['в']);
    expect(heard('', LIVE)).toEqual({ ok: false, score: 0, missed: ['Я', 'живу́', 'в', 'Ташке́нте'] });
    expect(heard('я работаю в школу', WORK).missed).toEqual(['шко́ле']);
  });
  it('suhbatdosh savolini takrorlash javob emas', () => {
    const he = { alt: ['Где он рабо́тает?', 'А где рабо́тает ваш брат?'], keys: [] };
    expect(heard('где вы работаете', 'А где он рабо́тает?', he).ok).toBe(false);
    for (const x of ['где она работает', 'где он работаешь', 'а где он работаю']) expect(heard(x, 'А где он рабо́тает?', he).ok).toBe(false);
    for (const x of ['а где он работает', 'где работает ваш брат', 'ну а где он работаит']) expect(heard(x, 'А где он рабо́тает?', he).ok).toBe(true);
    expect(heard('он работает', 'А где он рабо́тает?', he).ok).toBe(false);
    expect(heard('где он работает', 'А где он рабо́тает?', he).ok).toBe(true);
    const bot = 'Я то́же живу́ в це́нтре. Вы живёте в Ташке́нте?';
    expect(heard('вы живете в ташкенте', 'Да, живём в Ташке́нте.', { keys: ['ташкент'], bot }).ok).toBe(false);
    expect(heard('вы живете в ташкенте да живем в ташкенте', 'Да, живём в Ташке́нте.', { keys: ['ташкент'], bot }).ok).toBe(true);
  });
  it('"7:30" ovozda "полови́на восьмо́го", yozmada emas', () => {
    expect(heard('в 7:30', 'В полови́не восьмо́го.', { keys: [] }).ok).toBe(true);
    expect(heard('сейчас 7:30', 'Сейча́с полови́на восьмо́го.').ok).toBe(true);
    expect(heard('сейчас 19:30', 'Сейча́с полови́на восьмо́го.').ok).toBe(true);
    expect(heard('в 12:30', 'В полови́не пе́рвого.', { keys: ['половин', 'перв'] }).ok).toBe(true);
    for (const x of ['в 8:30', 'в 7:20', 'в 6:30']) expect(heard(x, 'В полови́не восьмо́го.', { keys: [] }).ok).toBe(false);
    expect(check('В 7:30', 'В полови́не восьмо́го.').ok).toBe(false);
  });
  it('"недалеко́" ajratib yozilsa ham o\'tadi, teskari ma\'no o\'tmaydi', () => {
    const near = 'Магази́н нахо́дится недалеко́ от моего́ до́ма.', far = 'Магази́н нахо́дится далеко́ от моего́ до́ма.';
    const said = x => `магазин находится ${x} от моего дома`;
    expect(heard(said('не далеко'), near).ok).toBe(true);
    expect(heard(said('далеко'), near).ok).toBe(false);
    for (const x of ['не далеко', 'недалеко']) expect(heard(said(x), far).ok).toBe(false);
    expect(heard('не дорого', 'Недо́рого.', { keys: ['недорого'] }).ok).toBe(true);
    expect(heard('там не большой парк', 'Там небольшо́й парк.').ok).toBe(true);
    expect(heard('там не большой парк', 'Там большо́й парк.').ok).toBe(false);
    expect(heard('это недорого', 'Э́то не до́рого.').ok).toBe(true);
  });
  it('"ни с ке́м" va "не́ с кем"', () => {
    const none = 'Я ни с ке́м не говорю́.', lack = 'Мне не́ с кем говори́ть.';
    for (const x of ['я ни с кем не говорю', 'я не с кем не говорю']) expect(heard(x, none).ok).toBe(true);
    for (const x of ['я с кем говорю', 'я не с кем говорю', 'я ни с кем говорю']) expect(heard(x, none).ok).toBe(false);
    for (const x of ['мне не с кем говорить', 'мне ни с кем говорить']) expect(heard(x, lack).ok).toBe(true);
    expect(heard('мне ни с кем не говорить', lack).ok).toBe(false);
  });
  it('boshqa joy aytilsa, qolgan so\'zlar mos kelsa ham o\'tmaydi', () => {
    const more = { alt: ['Да, я живу́ здесь.'], keys: ['да'] };
    expect(heard('да я живу в Самарканде', 'Да, я живу́ в це́нтре.', more).ok).toBe(false);
    expect(heard('да живу здесь в центре города', 'Да, я живу́ в це́нтре.', more).ok).toBe(true);
  });
  it('keys o\'zak bo\'yicha, hammasi shart', () => {
    const keys = ['жив', 'ташкент'];
    expect(heard('да я сейчас живу в городе Ташкенте', LIVE, { keys }).ok).toBe(true);
    expect(heard('я живу в Самарканде', LIVE, { keys }).ok).toBe(false);
    expect(heard('в ташкенте', LIVE, { keys }).ok).toBe(false);
    expect(heard('мне 5 лет', 'Мне пять лет.', { keys: ['пять'] }).ok).toBe(true);
    expect(heard('я работаю в банке', LIVE, { keys: ['работ', 'банк'], alt: ['Я рабо́таю в ба́нке.'] }).ok).toBe(true);
  });
});
