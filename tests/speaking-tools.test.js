// @vitest-environment node
/* AI oynasi, dars suhbati, urg'u mashqi va grammatika tekshiruvi */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadApp, fakeServer, session, closeAll, settle } from './helpers/load-app.js';

afterEach(closeAll);
const lessons = [1, 2, 3, 4].flatMap(m => JSON.parse(readFileSync(new URL(`../data/lessons-month-${m}.json`, import.meta.url))));

const SPEECH = `Element.prototype.scrollIntoView=()=>{};window.__said=[];window.__cancel=0;
window.SpeechSynthesisUtterance=function(t){this.text=t};
Object.defineProperty(window,'speechSynthesis',{value:{speak:u=>__said.push(u.text),cancel:()=>{__cancel++},getVoices:()=>[]}});`;
async function open() {
  const server = fakeServer({ 1: { startLesson: 5 } });
  const app = await loadApp({ server, storage: session(1) });
  app.run(SPEECH);
  app.run('openLesson(2,"gapirish")');
  await app.advance(400);
  return { app, server };
}
const REPLY = { body: { content: [{ text: 'Late answer.' }] } };

describe('ovoz va suhbat', () => {
  it('AI oynasi yopilganda o\'qish to\'xtaydi', async () => {
    const { app } = await open();
    app.run('openTutor();speakText("Hello there.",null);__cancel=0;closeTutor()');
    expect(app.run('__cancel')).toBeGreaterThan(0);
    expect(app.run('isSpeaking')).toBe(false);
  });

  it.each([['darsda qolsa o\'qiladi', '', ['Late answer.']], ['bosh sahifaga o\'tsa o\'qilmaydi', 'dashboard', []], ['boshqa bosqichga o\'tsa o\'qilmaydi', 'lesson-2/test', []]])('kechikkan javob: %s', async (_, hash, said) => {
    const { app, server } = await open();
    let reply;
    server.intercept = c => c.path === '/ai/chat' && new Promise(resolve => { reply = resolve; });
    app.run('autoRead=true;aiMode="chat";renderAI();sendQuickPrompt("savol")');
    await settle();
    if (hash) { app.run(`location.hash=${JSON.stringify(hash)}`); await app.advance(500); }
    reply(REPLY);
    await settle();
    expect(app.run('__said.slice()')).toEqual(said);
  });

  it('suhbat bitta kalitda saqlanadi, eski kalitdagisi ham ko\'rinadi', async () => {
    const { app, server } = await open();
    server.intercept = c => c.path === '/ai/chat' && REPLY;
    app.run(`localStorage.setItem('eng_eng_aiTutorHistory',JSON.stringify([{role:'user',content:'eski savol'}]));openTutor()`);
    expect(app.document.getElementById('tutorChatArea').textContent).toContain('eski savol');
    app.document.getElementById('tutorInput').value = 'yangi savol';
    app.run('sendTutorMessage()');
    await settle();
    expect(app.getJson('eng_aiTutorHistory').map(m => m.content)).toEqual(['eski savol', 'yangi savol', 'Late answer.']);
    expect(app.get('eng_eng_aiTutorHistory')).toBeNull();
  });
});

it('urg\'u chizmasi: nuqtalar bo\'g\'inlarga va urg\'uga mos', async () => {
  const { app } = await open();
  expect(app.run('STRESS_PATTERNS.map(s=>s.sentence+" "+s.pattern.replace(/ /g,""))')).toEqual([
    'I am learning English. ··●·●·',
    'What do you want to do? ●··●·●',
    "I don't understand the question. ·●··●·●·",
    'Can you tell me the time? ●·●··●',
    'She has been working here for years. ·●·●·●·●',
    'I would like to order a coffee. ··●·●··●·',
    'Could you please speak more slowly? ●·●●·●·',
    'It is not as difficult as it seems. ··●·●····●',
    'I really enjoyed the movie last night. ·●··●·●·●●',
    'The more you practice, the better you get. ·●·●··●··●',
  ]);
  app.run('_stressIdx=6;loadIntonation()');
  expect([...app.document.querySelectorAll('.stress strong')].map(x => x.textContent)).toEqual(['Could', 'please', 'speak', 'slow']);
});

/* Darslardagi to'g'ri inglizcha gaplar: misol, dialog, lug'at, tuzatma, namuna javob, to'ldirilgan mashq va test */
function correctSentences() {
  const out = [];
  const add = t => { const s = String(t || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); if (s) out.push(s); };
  const fill = (q, answers) => { let i = 0; return q.replace(/_{2,}\s*(\([^)]*\))?/g, () => { const a = answers[i++] ?? ''; return a === '—' ? '' : a; }); };
  for (const l of lessons) {
    l.examples.forEach(e => add(e.en));
    l.dialogues.forEach(d => add(d.text));
    l.vocabulary.forEach(v => add(v.ex));
    l.commonMistakes.forEach(m => add(m.correction));
    add(l.modelAnswer);
    l.exercises.flatMap(e => e.questions).forEach(q => {
      const parts = q.a.split('/').map(s => s.trim()), blanks = (q.q.match(/_{2,}/g) || []).length;
      if (blanks > 1) add(fill(q.q, parts));
      else parts.concat(q.alt || []).forEach(p => add(blanks && !q.q.includes('→') ? fill(q.q, [p]) : p));
    });
    l.quiz.forEach(q => add(/_{2,}/.test(q.q) ? fill(q.q, [q.opts[q.a]]) : q.opts[q.a]));
  }
  return out;
}

describe('grammatika tekshiruvi', () => {
  it('darslardagi birorta to\'g\'ri gapni xato demaydi', async () => {
    const { app } = await open();
    const list = correctSentences();
    expect(list.length).toBeGreaterThan(1300);
    app.window.__list = list;
    expect(app.run('__list.flatMap(t=>grammarCheck(t).map(e=>t+" => "+e.found))')).toEqual([]);
  });

  it.each([
    'I used to need help.', 'I used to sing.', 'I am used to living here.', 'Are you used to working at night?', 'If he were here, he would help.', 'I wish she were here.', 'He and she were late.', "He and she don't agree.",
    'Next week I will be tired.', 'Tomorrow we need to finish it.', 'The request for help was sent.', 'Tom and she have a car.', "Doesn't he have a car?", 'Does she have a car?',
    'The man next to you is my friend.', 'People who like it have fun.', 'One of the many problems is cost.', 'Someone like you is lucky.', 'Let everyone know.', 'Do what you can to help.',
    'I would of course help.', 'I do not know if I will come.', 'I have a good knowledge of English.', 'Theirs is bigger.', 'I have worked since Monday.', 'You must have nothing.', 'I suggest talking to him.',
    'Thank you for your welcome.', 'Plan A is good.', 'I got an A in maths.', 'It is a useful idea.', 'I sent an SMS.', 'She was the most honest person.', 'We worked more and then rested.', 'I was ill.', 'We waited an hour.',
    'My self-esteem is high.', 'What I do is go to the gym.', 'He is always losing his keys.', 'I would recommend to everyone this book.',
  ])('to\'g\'ri: %s', async text => {
    const { app } = await open();
    app.window.__t = text;
    expect(app.run('grammarCheck(__t).map(e=>e.found)')).toEqual([]);
  });

  it('haqiqiy xatoni topadi va to\'g\'ri tuzatadi', async () => {
    const { app } = await open();
    const fixes = {
      'I used to played football.': 'I used to play', 'I used to went there.': 'I used to go', 'I used to living here.': 'I used to live', 'He were late.': 'He was', 'He don’t know.': "He doesn't",
      "She doesn't goes home.": "She doesn't go", 'She have a car.': 'She has a', 'I is a student.': 'I am', 'They was late.': 'They were', 'You is late.': 'You are', 'He working now.': 'He is working',
      'I can to swim.': 'I can swim', 'I should of gone.': 'should have', 'I enjoy to swim.': 'enjoy swimming', 'It is better then the old one.': 'is better than', 'I have a apple.': 'an apple', 'It is an book.': 'a book',
      'Everybody know him.': 'Everybody knows', 'I have been here since 3 years.': 'have been here for 3 years', 'He gave me advices.': 'advice', 'If I will go, I will call.': 'If I', 'We discuss about it.': 'discuss',
    };
    app.window.__list = Object.keys(fixes);
    const got = app.run('__list.map(t=>grammarCheck(t).map(e=>(e.fix||"").trim()))');
    expect(Object.fromEntries(Object.keys(fixes).map((k, i) => [k, got[i]]))).toEqual(Object.fromEntries(Object.entries(fixes).map(([k, v]) => [k, [v]])));
  });
});
