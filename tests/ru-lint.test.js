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
