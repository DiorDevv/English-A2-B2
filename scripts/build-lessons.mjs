#!/usr/bin/env node
/* data/lessons.json is only a fallback copy: edit data/lessons-month-1…4.json, then run
     node scripts/build-lessons.mjs           rebuild lessons.json
     node scripts/build-lessons.mjs --check   exit 1 if lessons.json is out of date */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = name => fileURLToPath(new URL(`../data/${name}.json`, import.meta.url));
const TARGET = file('lessons');

const lessons = [1, 2, 3, 4].flatMap(month => {
  const list = JSON.parse(fs.readFileSync(file(`lessons-month-${month}`), 'utf8'));
  const stray = list.find(l => l.month !== month);
  if (stray) throw new Error(`lessons-month-${month}.json: ${stray.id}-darsning oyi ${stray.month}`);
  return list;
});
lessons.forEach((l, i) => {
  if (l.id !== i + 1) throw new Error(`${i + 1}-dars o'rnida id ${l.id} turibdi`);
});

const json = JSON.stringify(lessons, null, 2);
if (process.argv.includes('--check')) {
  if (fs.readFileSync(TARGET, 'utf8') !== json) {
    console.error('data/lessons.json eskirgan: node scripts/build-lessons.mjs ni ishga tushiring');
    process.exit(1);
  }
  console.log('data/lessons.json oy fayllariga mos');
} else {
  fs.writeFileSync(TARGET, json);
  const questions = lessons.reduce((n, l) => n + l.exercises.reduce((m, e) => m + e.questions.length, 0), 0);
  const quiz = lessons.reduce((n, l) => n + l.quiz.length, 0);
  const words = lessons.reduce((n, l) => n + l.vocabulary.length, 0);
  console.log(`data/lessons.json: ${lessons.length} dars, ${questions} mashq savoli, ${quiz} test savoli, ${words} so'z`);
}
