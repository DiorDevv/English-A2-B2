// @vitest-environment node
/* scripts/ru-lint.mjs: dars tartibi course.json dan, lug'at hamma daraja bo'ylab yig'iladi. Soxta A2 vaqtinchalik papkada */
import { describe, it, expect, afterAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LINT = fileURLToPath(new URL('../scripts/ru-lint.mjs', import.meta.url)), dirs = [];
afterAll(() => dirs.forEach(d => rmSync(d, { recursive: true })));
const word = (ru, ex) => ({ ru, uz: 'x', g: 'm', ex: { ru: ex, uz: 'x' } });
const lesson = (id, ...words) => ({ id, title: 'Дом', words });
/* levels: har darajadagi dars raqamlari; null = course.json da A2 yo'q */
function lint(id, lessons, levels = [[24], [25, 26]]) {
  const dir = mkdtempSync(join(tmpdir(), 'ru-lint-'));
  dirs.push(dir);
  writeFileSync(join(dir, 'course.json'), JSON.stringify({ stages: levels.map(ids => ({ lessons: ids.map(x => ({ id: x })) })) }));
  lessons.forEach(l => writeFileSync(join(dir, `lesson-${l.id}.json`), JSON.stringify(l)));
  return execFileSync(process.execPath, [LINT, String(id)], { env: { ...process.env, RU_DATA: dir }, encoding: 'utf8' });
}
const L24 = lesson(24, word('лимо́н', 'Лимо́н.')), L25 = lesson(25, word('гара́ж', 'Гара́ж.')), L26 = lesson(26, word('ковёр', 'Лимо́н, гара́ж, ковёр.'));

describe('ru-lint: A1 dan A2 ga', () => {
  it('A1 va oldingi A2 so\'zlari tanish; takror kiritilgani va hali o\'tilmagani aytiladi', () => {
    expect(lint(26, [L24, L25, L26])).toMatch(/26-dars.*toza/);
    expect(lint(25, [L24, lesson(25, word('лимо́н', 'Ковёр.')), L26])).toMatch(/ковер ×1[\s\S]*лимо́н: 24-darsda bor/);
  });
  it('tartib course.json dan: 26 oldin qo\'yilsa, 25 ning so\'zi unga hali notanish', () => {
    expect(lint(26, [L24, L25, L26], [[24], [26, 25]])).toMatch(/гараж ×1/);
  });
  it('course.json ga hali qo\'shilmagan daraja oxirida, raqami bo\'yicha; yo\'q fayl aytiladi', () => {
    const levels = [['0a', '0b', ...Array.from({ length: 24 }, (_, i) => i + 1)], []];
    expect(lint(26, [L24, L25, L26], levels)).toMatch(/26-dars.*toza/);
    expect(lint(26, [L24, L26], levels)).toMatch(/oldingi 1 ta dars fayli yo'q[\s\S]*гараж ×1/);
  });
});

describe('ru-lint: yangi kurs (1.1 ...)', () => {
  it("tartib kurs-yangi.json dan; eski darsning so'zi tanish emas; jadvaldagi ibora tanish; qoida yangi rejadagi darsda ochiladi", () => {
    const dir = mkdtempSync(join(tmpdir(), 'ru-lint-')), put = (f, x) => writeFileSync(join(dir, f), JSON.stringify(x));
    dirs.push(dir);
    put('course.json', { stages: [{ lessons: [{ id: 24 }] }] });
    put('kurs-yangi.json', { stages: [{ lessons: [{ id: '1.1' }, { id: '2.1' }, { id: '2.2' }] }] });
    put('lesson-24.json', L24); put('lesson-1.1.json', lesson('1.1', word('гара́ж', 'Гара́ж.')));
    put('lesson-2.1.json', { ...lesson('2.1', word('ковёр', 'Гара́ж, ковёр.')), theory: { warm: [{ uz: 'x', ru: 'Лимо́н.' }], sections: [{ title: 'x', blocks: [{ table: { head: ['a', 'b'], rows: [['Ви́лка', 'x']] } }, { dialog: [{ who: 'Siz', ru: 'Ви́лка. Я рабо́таю. Я говорю́.', uz: 'x' }] }, { daftar: 'ло́жка → qoshiq' }] }] } });
    const run = (...a) => execFileSync(process.execPath, [LINT, ...a], { env: { ...process.env, RU_DATA: dir }, encoding: 'utf8' }), out = run('2.1');
    expect(out).toMatch(/2\.1-dars/); expect(out).not.toMatch(/24-dars|вилка|гараж ×|— 2\.1-dars/);
    expect(out).toMatch(/лимон ×1 {2}nazariya\.oldingi/); expect(out).toMatch(/ложка ×1 {2}nazariya\.1\.daftar/); expect(out).toMatch(/— 2\.2-dars: говорю/);
    const all = run(); // raqamsiz: ikkala kurs ham
    for (const id of ['24', '1\\.1', '2\\.1']) expect(all).toMatch(new RegExp(`\\n?${id}-dars`));
  });
});

/* A2-DASTUR.md, B1-DASTUR.md: qoida qaysi darsda ochilsa, undan oldingi darsda ishlatilgani aytiladi, o'sha darsdan boshlab jim */
describe('ru-lint: A2 va B1 grammatikasi', () => {
  const range = (a, n) => Array.from({ length: n }, (_, i) => a + i), levels = [['0a', '0b', ...range(1, 24)], range(25, 24), range(49, 20)];
  const NOUNS = lesson(5, { ru: 'кни́га', g: 'f' }, { ru: 'ба́нка', g: 'f' }, { ru: 'окно́', g: 'n' });
  const early = (id, texts, before = []) => {
    const out = lint(id, [NOUNS, ...before, { ...lesson(id), chain: [{ steps: texts.map(ru => ({ ru })) }] }], levels);
    return (out.split("c) Hali o'tilmagan grammatika")[1] || '').split('\n').filter(x => /-dars: /.test(x)).map(x => x.trim());
  };
  it.each([
    [26, ['Э́тот дом деше́вле.', 'Фильм интере́снее.', 'Са́мый большо́й дом.']],
    [27, ['Я живу́ у моего́ дру́га.', 'Она́ у мое́й сестры́.']],
    [28, ['Пя́тый эта́ж.', 'Сего́дня 5 ма́я.', 'Тре́тья кни́га.']],
    [29, ['Я иду́ с мои́м дру́гом.', 'Я звоню́ но́вому сосе́ду.', 'Я иду́ к мое́й ма́ме.', 'Я с мое́й сестро́й.', 'Мое́й ма́ме нра́вится чай.']],
    [30, ['Я учу́сь.', 'Мы встреча́емся.', 'Она́ улыба́ется.']],
    [31, ['Мно́го помидо́ров.', 'Нет враче́й.', 'Мно́го книг.', 'Не́сколько ба́нок.', 'Мно́го но́вых домо́в.', 'Нет мои́х книг.']],
    [32, ['Он уже́ ушёл.', 'Она́ прилете́ла.', 'Они́ приезжа́ют.']],
    [33, ['Кни́га под столо́м.', 'Парк за до́мом.', 'Он в шкафу́.', 'Парк ме́жду до́мом и шко́лой.']],
    [34, ['Он вы́шел из до́ма.', 'Она́ вошла́ в банк.', 'Мы перее́хали.', 'Он подошёл.', 'Я дойду́.', 'Он захо́дит.']],
    [35, ['Он привёз стол.', 'Я несу́ стол.', 'Он ведёт сы́на.', 'Она́ отнесла́ стол.']],
    [37, ['Я был в магази́нах.', 'Он говори́т с колле́гами.', 'Мы ра́ды гостя́м.']],
    [38, ['Мне на́до бы́ло рабо́тать.', 'Он до́лжен был прийти́.', 'Я не успе́л купи́ть хлеб.', 'За́втра на́до бу́дет рабо́тать.']],
    [39, ['Я положи́л кни́гу на стол.', 'Он пове́сил карти́ну.', 'Поста́вь стул.', 'Я кладу́ кни́гу.']],
    [40, ['Пусть он сде́лает.', 'Не забу́дьте кни́гу.']],
    [41, ['Я хочу́, что́бы ты был до́ма.', 'Он чита́ет, что́бы знать.']],
    [42, ['Он взял свой стол.', 'Он купи́л себе́ стол.', 'Мы зна́ем друг дру́га.', 'Они́ говоря́т друг с дру́гом.']],
    [43, ['Я ничего́ не зна́ю.', 'Я не зна́ю никого́.', 'Он ни с ке́м не говори́т.', 'Я никуда́ не иду́.']],
    [44, ['Кто́-то звони́л.', 'Купи́ что́-нибудь.', 'Он куда́-то идёт.']],
    [45, ['Друг, с кото́рым я рабо́таю.', 'Дом, кото́рый я купи́л.']],
    [47, ['Я сего́дня за́нят.', 'Она́ дово́льна.', 'Я гото́в к экза́мену.', 'Так как был дождь, я до́ма.', 'Он не то́лько врач.']],
    [50, ['Мне пришло́сь рабо́тать.', 'Мне придётся ждать.', 'Мне хо́чется спать.', 'Ему́ удало́сь купи́ть.', 'Мне не́когда.']],
    [51, ['Чем бо́льше, тем лу́чше.', 'Чем бо́льше я чита́ю, тем лу́чше.', 'Всё доро́же и доро́же.', 'Как мо́жно быстре́е.', 'Э́то в два ра́за деше́вле.']],
    [52, ['Дава́йте перенесём встре́чу.', 'Он отмени́л встре́чу.']],
    [53, ['Из-за дождя́ я до́ма.', 'Благодаря́ дру́гу.', 'Несмотря́ на дождь.']],
    [54, ['Я сде́лал за неде́лю.', 'Он прие́хал на неде́лю.', 'Я взял кни́гу на два дня.', 'Мы сде́лаем за три часа́.', 'К суббо́те бу́дет.']],
    [57, ['Он бежи́т домо́й.', 'Она́ плывёт.', 'Мы обошли́ о́зеро.', 'Сходи́ в апте́ку.', 'Мы съе́здили в го́ры.']],
    [58, ['То есть вы врач.', 'Как бу́дто он зна́ет.', 'Для того́ что́бы знать.', 'Для того́, что́бы знать.']],
    [59, ['Я с двумя́ друзья́ми.', 'О́коло трёх.', 'Рабо́таю с девяти́ до пяти́.', 'Я живу́ здесь всю зи́му.', 'Они́ пришли́ вдвоём.', 'Всем нра́вится.']],
    [61, ['Всё сде́лано.', 'Дом постро́ен.', 'Биле́ты ку́плены.', 'Дом стро́ится.']],
    [62, ['Вме́сто ча́я вода́.']],
    [63, ['Челове́к, рабо́тающий здесь.', 'Прие́хавший гость.', 'Сде́ланная рабо́та.', 'Чита́я кни́гу, он ест.', 'Прочита́в кни́гу, он спит.']],
    [64, ['Говоря́т, что он врач.', 'Он спроси́л, прие́ду ли я.', 'Он я́кобы врач.']],
    [65, ['Я дочита́л кни́гу.', 'Он переде́лал рабо́ту.', 'Она́ заговори́ла.', 'Мы посиде́ли час.']],
    [46, ['Пока́ он чита́ет, я пишу́.', 'Он чита́ет, хотя́ хо́чет спать.', 'По́сле того́ как он был до́ма.', 'Пе́ред тем как спать, я чита́ю.']],
  ])('%i-dars qoidasi', (id, texts) => {
    const of = list => list.filter(x => x.includes(` — ${id}-dars: `)).join(' ');
    for (const s of texts) expect(of(early(id - 1, [s])), s).not.toBe('');
    if (id === 63) return; // o'z darsida: pastdagi test
    expect(of(early(id, texts))).toBe('');
  });
  it('yolg\'on signal yo\'q: 1-24 va 25-dars shakllari, tayyor iboralar', () => {
    expect(early(25, ['Я был до́ма.', 'В моём но́вом до́ме хоро́шая ку́хня.', 'В про́шлом ме́сяце.', 'Сего́дня мно́го рабо́ты.', 'Он пришёл домо́й.', 'Мы прие́хали.', 'Здесь пять столо́в.', 'Сейча́с семь часо́в.', 'Он гото́в.', 'Почему́ ему́ ну́жно домо́й?',
      'Там его́ брат.', 'Со мной домо́й.', 'Ма́ма сказа́ла, что́бы я купи́л хлеб.', 'Пока́!', 'Э́то после́днее окно́.', 'Я в музе́е.', 'Запиши́ но́мер.', 'Я зна́ю э́ту систе́му.', 'Спаси́бо за рабо́ту.', 'Кто э́то?'])).toEqual([]);
    expect([early(28, ['С днём рожде́ния!', 'С Но́вым го́дом!']), early(33, ['Он передо мно́й.']), early(40, ['Бу́дьте как до́ма!'])].flat()).toEqual([]);
  });
  it('sifatdosh va ravishdosh 63-darsdan keyin ham faqat o\'qiladi: qoida misolida jim, zanjir va suhbatda aytiladi', () => {
    const s = 'Прочита́в кни́гу, он спит.', read = { ...lesson(66), rules: [{ examples: [{ ru: s }] }] };
    expect(lint(66, [NOUNS, read], levels)).not.toContain('sifatdosh');
    for (const id of [63, 66]) expect(early(id, [s])[0]).toContain('sifatdosh');
  });
  it('B1 da yolg\'on signal yo\'q; A2 da uchragan shakl va A2 darsining o\'zi so\'ralmaydi', () => {
    expect(early(49, ['На бу́дущей неде́ле я в настоя́щем теа́тре.', 'Де́ти чита́ют кни́ги.', 'Он опозда́л на час.', 'Мой брат на два го́да ста́рше меня́.', 'Я пью чай два ра́за в день.', 'Э́то совреме́нный дом.', 'Встре́ча в пя́тницу на три часа́.', 'Он за столо́м.', 'Я хоте́л бы чай.'])).toEqual([]);
    expect(early(48, ['Е́сли бы я знал.', 'Всё сде́лано.'])).toEqual([]);
    expect(early(49, ['Я на пять дней здесь.'])).toHaveLength(1);
    expect(early(49, ['Я на пять дней здесь.'], [{ ...lesson(36), chain: [{ steps: [{ ru: 'Но́мер на пять дней.' }] }] }])).toEqual([]);
  });
  it('A1 da uchragan yoki so\'z qilib berilgan shakl istisno, A1 darsining o\'zida A2 qoidasi so\'ralmaydi', () => {
    const a1 = { ...lesson(20), chain: [{ steps: [{ ru: 'Мне нра́вится чай.' }] }] };
    expect(early(25, ['Ей нра́вятся кни́ги.'])).toHaveLength(1);
    expect(early(25, ['Ей нра́вятся кни́ги.'], [a1])).toEqual([]);
    expect(early(26, ['Он ху́же.', 'Дом нахо́дится здесь.'], [lesson(25, { ru: 'находи́ться', form: 'нахо́дится', g: 'v' })])).toEqual([]);
    expect(early(24, ['Я учу́сь с мои́м дру́гом.'])).toEqual([]);
  });
});
