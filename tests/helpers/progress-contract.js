/* POST /api/v1/progress kelishuvi: yo'q yoki null maydon tegilmaydi (faqat currentLesson:null tozalaydi),
   [] va {} almashtiradi, noto'g'ri tur 400 beradi va hech narsa yozilmaydi.
   Jadval ikki joyda sinaladi: haqiqiy backend router'ida va frontend testlaridagi soxta serverda. */
export const SAVED = {
  progress: { done: [1, 2], stats: { scores: { 1: 90 } }, speakHistory: [{ id: '5' }], currentLesson: { id: 2, title: 'Present Simple' } },
  done: [1, 2], xp: 50, achievements: ['first_lesson'],
};
const progress = patch => ({ ...SAVED, progress: { ...SAVED.progress, ...patch } });

export const ACCEPTED = [
  { name: 'bo\'sh so\'rov hech narsani o\'zgartirmaydi', body: {}, after: SAVED },
  { name: 'faqat xp va achievements: qolgan maydonlar joyida', body: { xp: 70, achievements: ['first_speak'] }, after: { ...SAVED, xp: 70, achievements: ['first_lesson', 'first_speak'] } },
  { name: 'faqat stats: qolgan maydonlar joyida', body: { stats: { scores: { 3: 60 } } }, after: progress({ stats: { scores: { 3: 60 } } }) },
  { name: 'faqat speakHistory: qolgan maydonlar joyida', body: { speakHistory: [{ id: '6' }] }, after: progress({ speakHistory: [{ id: '6' }] }) },
  { name: 'done:null tegilmaydi', body: { done: null }, after: SAVED },
  { name: 'stats:null tegilmaydi', body: { stats: null }, after: SAVED },
  { name: 'speakHistory:null tegilmaydi', body: { speakHistory: null }, after: SAVED },
  { name: 'currentLesson:null joriy darsni tozalaydi', body: { currentLesson: null }, after: progress({ currentLesson: null }) },
  { name: 'done:[] faqat done\'ni bo\'shatadi, tugatilgan darslar jadvali qoladi', body: { done: [] }, after: progress({ done: [] }) },
  { name: 'stats:{} faqat stats\'ni bo\'shatadi', body: { stats: {} }, after: progress({ stats: {} }) },
  { name: 'speakHistory:[] faqat speakHistory\'ni bo\'shatadi', body: { speakHistory: [] }, after: progress({ speakHistory: [] }) },
  { name: 'currentLesson:{} almashtiradi', body: { currentLesson: {} }, after: progress({ currentLesson: {} }) },
  { name: 'done takrorli va chegaradan tashqari id\'lar bilan: jadvalga 1..22 bir martadan', body: { done: [3, 3, 1, 22, 0, 23, 2.5, '4'] }, after: { ...progress({ done: [3, 3, 1, 22, 0, 23, 2.5, '4'] }), done: [1, 2, 3, 22] } },
  { name: 'manfiy xp yozilmaydi', body: { xp: -1 }, after: SAVED },
];

export const REJECTED = [
  ['done', 'x'], ['done', 0], ['done', {}],
  ['speakHistory', 'x'], ['speakHistory', {}],
  ['stats', 's'], ['stats', []], ['stats', false],
  ['currentLesson', 5], ['currentLesson', []],
];
