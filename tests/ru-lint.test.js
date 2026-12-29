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

/* A2-DASTUR.md: qoida qaysi darsda ochilsa, undan oldingi darsda ishlatilgani aytiladi, o'sha darsdan boshlab jim */
describe('ru-lint: A2 grammatikasi', () => {
  const levels = [['0a', '0b', ...Array.from({ length: 24 }, (_, i) => i + 1)], Array.from({ length: 24 }, (_, i) => i + 25)];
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
    [41, ['Я хочу́, что́бы ты был до́ма.', 'Он чита́ет, что́бы знать.']],
    [42, ['Он взял свой стол.', 'Он купи́л себе́ стол.', 'Мы зна́ем друг дру́га.', 'Они́ говоря́т друг с дру́гом.']],
    [43, ['Я ничего́ не зна́ю.', 'Я не зна́ю никого́.', 'Он ни с ке́м не говори́т.', 'Я никуда́ не иду́.']],
    [44, ['Кто́-то звони́л.', 'Купи́ что́-нибудь.', 'Он куда́-то идёт.']],
    [45, ['Друг, с кото́рым я рабо́таю.', 'Дом, кото́рый я купи́л.']],
    [46, ['Пока́ он чита́ет, я пишу́.', 'Он чита́ет, хотя́ хо́чет спать.', 'По́сле того́ как он был до́ма.', 'Пе́ред тем как спать, я чита́ю.']],
  ])('%i-dars qoidasi', (id, texts) => {
    const of = list => list.filter(x => x.includes(` — ${id}-dars: `)).join(' ');
    for (const s of texts) expect(of(early(id - 1, [s])), s).not.toBe('');
    expect(of(early(id, texts))).toBe('');
  });
  it('yolg\'on signal yo\'q: 1-24 va 25-dars shakllari, tayyor iboralar', () => {
    expect(early(25, ['Я был до́ма.', 'В моём но́вом до́ме хоро́шая ку́хня.', 'В про́шлом ме́сяце.', 'Сего́дня мно́го рабо́ты.', 'Он пришёл домо́й.', 'Мы прие́хали.', 'Здесь пять столо́в.', 'Сейча́с семь часо́в.', 'Он гото́в.', 'Почему́ ему́ ну́жно домо́й?',
      'Там его́ брат.', 'Со мной домо́й.', 'Ма́ма сказа́ла, что́бы я купи́л хлеб.', 'Пока́!', 'Э́то после́днее окно́.', 'Я в музе́е.', 'Запиши́ но́мер.', 'Я зна́ю э́ту систе́му.', 'Спаси́бо за рабо́ту.', 'Кто э́то?'])).toEqual([]);
    expect([early(28, ['С днём рожде́ния!', 'С Но́вым го́дом!']), early(33, ['Он передо мно́й.']), early(40, ['Бу́дьте как до́ма!'])].flat()).toEqual([]);
  });
  it('A1 da uchragan yoki so\'z qilib berilgan shakl istisno, A1 darsining o\'zida A2 qoidasi so\'ralmaydi', () => {
    const a1 = { ...lesson(20), chain: [{ steps: [{ ru: 'Мне нра́вится чай.' }] }] };
    expect(early(25, ['Ей нра́вятся кни́ги.'])).toHaveLength(1);
    expect(early(25, ['Ей нра́вятся кни́ги.'], [a1])).toEqual([]);
    expect(early(26, ['Он ху́же.', 'Дом нахо́дится здесь.'], [lesson(25, { ru: 'находи́ться', form: 'нахо́дится', g: 'v' })])).toEqual([]);
    expect(early(24, ['Я учу́сь с мои́м дру́гом.'])).toEqual([]);
  });
});
