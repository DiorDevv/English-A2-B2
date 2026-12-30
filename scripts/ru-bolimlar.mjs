/* Lug'at va Gapirish bo'limlari ro'yxati darslardan yig'iladi: data/ru/lugat.json, data/ru/suhbatlar.json.
   Darsdagi so'z yoki suhbat o'zgarsa: node scripts/ru-bolimlar.mjs. Eskirib qolsa tests/ru-tools.test.js yiqiladi */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const DIR = new URL('../data/ru/', import.meta.url), read = f => JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8'));
export function build() {
  const words = [], talks = [], seen = new Set();
  for (const { id } of read('course.json').stages.flatMap(s => s.lessons).filter(l => l.ready)) {
    const l = read(`lesson-${id}.json`);
    for (const w of l.words || []) {
      const key = w.ru + '|' + w.uz;
      if (seen.has(key)) continue;
      seen.add(key);
      words.push([id, w.ru, w.uz, w.form && w.form !== '-' ? w.form : '', w.ex?.ru || '', w.ex?.uz || '']);
    }
    [].concat(l.talk || []).forEach((t, i) => talks.push({ id: `${id}.${i}`, scene: t.scene, bot: t.bot, n: t.turns.length }));
  }
  const lines = a => '[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]\n';
  return { 'lugat.json': lines(words), 'suhbatlar.json': lines(talks) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const [f, text] of Object.entries(build())) { fs.writeFileSync(new URL(f, DIR), text); console.log(f, text.split('\n').length - 3, 'ta,', Math.round(text.length / 1024), 'ming belgi'); }
