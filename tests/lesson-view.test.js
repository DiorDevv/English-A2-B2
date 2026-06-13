import { describe, it, expect } from 'vitest';

describe('highlightGrammar', () => {
  const KWS = ['was','were','have','has','had','would','will','could','should','must','might','going to','although','despite','however','because','therefore','consequently'];

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
  }

  function highlightGrammar(text) {
    let r = esc(text);
    KWS.forEach(kw => {
      const pattern = new RegExp('\\b(' + escapeRegExp(kw).replace(/\\'/g, "'?").replace(/\\s/g, '\\s+') + '(?:n\\\'t)?)\\b', 'gi');
      r = r.replace(pattern, '<span class="ex-highlight">$1</span>');
    });
    return r;
  }

  it('should highlight "have" in a sentence', () => {
    const result = highlightGrammar('I have seen it.');
    expect(result).toContain('<span class="ex-highlight">have</span>');
  });

  it('should highlight multiple grammar words', () => {
    const result = highlightGrammar('She was going to call.');
    expect(result).toContain('<span class="ex-highlight">was</span>');
    expect(result).toContain('<span class="ex-highlight">going to</span>');
  });

  it('should highlight "would have" combination', () => {
    const result = highlightGrammar('I would have helped.');
    expect(result).toContain('<span class="ex-highlight">would</span>');
    expect(result).toContain('<span class="ex-highlight">have</span>');
  });

  it('should not highlight inside HTML tags', () => {
    const input = '<div>I was there</div>';
    const result = highlightGrammar(input);
    expect(result).toContain('&lt;div&gt;');
    expect(result).toContain('<span class="ex-highlight">was</span>');
  });

  it('should highlight "could" and "should"', () => {
    const result = highlightGrammar('I could go but I should stay.');
    expect(result).toContain('<span class="ex-highlight">could</span>');
    expect(result).toContain('<span class="ex-highlight">should</span>');
  });

  it('should handle empty string', () => {
    expect(highlightGrammar('')).toBe('');
  });

  it('should handle text with no grammar keywords', () => {
    expect(highlightGrammar('Hello world')).toBe('Hello world');
  });
});

describe('escapeRegExp', () => {
  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  it('should escape dots', () => {
    expect(escapeRegExp('a.b')).toBe('a\\.b');
  });

  it('should escape asterisks', () => {
    expect(escapeRegExp('a*b')).toBe('a\\*b');
  });

  it('should escape brackets', () => {
    expect(escapeRegExp('[test]')).toBe('\\[test\\]');
  });

  it('should not modify normal text', () => {
    expect(escapeRegExp('hello world')).toBe('hello world');
  });
});

function normalizeAnswer(s){
  return (s||'').trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!?,;]+$/,'');
}

describe('checkExercise logic', () => {
  function checkExercise(exercises, ei, userAnswers) {
    const ex = exercises[ei];
    let correct = 0;
    const results = [];
    ex.questions.forEach((q, qi) => {
      const val = normalizeAnswer(userAnswers[qi]);
      const accepted = q.a.split('/').map(s => normalizeAnswer(s));
      const isCorrect = accepted.some(a => val === a);
      if (isCorrect) correct++;
      results.push({ correct: isCorrect, expected: q.a, given: userAnswers[qi] });
    });
    const pct = Math.round(correct / ex.questions.length * 100);
    return { correct, total: ex.questions.length, pct, results };
  }

  const sampleExercises = [{
    title: 'SVO tartibida gap tuzing',
    desc: 'Berilgan so\'zlardan to\'g\'ri tartibda gap tuzing.',
    questions: [
      { q: 'I / pizza / like → ___', a: 'I like pizza' },
      { q: 'she / books / reads → ___', a: 'She reads books' },
      { q: 'they / not / speak / Uzbek → ___', a: "They don't speak Uzbek" },
      { q: 'you / do / like / coffee? → ___', a: 'Do you like coffee?' },
      { q: 'he / always / comes / on time → ___', a: 'He always comes on time' },
    ]
  }];

  it('should mark all correct for exact answers', () => {
    const result = checkExercise(sampleExercises, 0, [
      'I like pizza', 'She reads books', "They don't speak Uzbek",
      'Do you like coffee?', 'He always comes on time',
    ]);
    expect(result.correct).toBe(5);
    expect(result.pct).toBe(100);
  });

  it('should mark all wrong for empty answers', () => {
    const result = checkExercise(sampleExercises, 0, ['', '', '', '', '']);
    expect(result.correct).toBe(0);
    expect(result.pct).toBe(0);
  });

  it('should be case-insensitive', () => {
    const result = checkExercise(sampleExercises, 0, [
      'i like pizza', 'she reads books', "they don't speak uzbek",
      'do you like coffee?', 'he always comes on time',
    ]);
    expect(result.correct).toBe(5);
  });

  it('should handle multi-answer via slash separator', () => {
    const exWithMulti = [{
      title: 'test',
      questions: [
        { q: 'color?', a: 'red/blue' },
      ]
    }];
    expect(checkExercise(exWithMulti, 0, ['red']).correct).toBe(1);
    expect(checkExercise(exWithMulti, 0, ['blue']).correct).toBe(1);
    expect(checkExercise(exWithMulti, 0, ['green']).correct).toBe(0);
  });

  it('should handle extra whitespace', () => {
    const result = checkExercise(sampleExercises, 0, [
      '  I like pizza  ', 'She reads books  ', "  They don't speak Uzbek",
      'Do you like coffee?', '  He always comes on time  ',
    ]);
    expect(result.correct).toBe(5);
  });
});

describe('quiz submission logic', () => {
  function submitQuiz(quiz, answers) {
    let correct = 0;
    const details = [];
    quiz.forEach((q, qi) => {
      const ch = answers[qi];
      const isCorrect = ch === q.a;
      if (isCorrect) correct++;
      details.push({ question: q.q.slice(0, 30), chosen: ch, correct: q.a, isCorrect });
    });
    const pct = Math.round(correct / quiz.length * 100);
    return { correct, total: quiz.length, pct, details };
  }

  const sampleQuiz = [
    { q: 'Ingliz tilida gap tartibi qanday?', opts: ['SOV', 'SVO', 'VSO', 'OSV'], a: 1 },
    { q: 'Always qayerda keladi?', opts: ['Oxirida', 'Fe\'ldan oldin', 'Fe\'ldan keyin', 'Boshida'], a: 1 },
    { q: 'He like tea — xato nima?', opts: ['He', 'like', 'tea', 'xato yo\'q'], a: 1 },
    { q: 'Qaysi gap to\'g\'ri?', opts: ['He like', 'He likes', 'He liking', 'He liked'], a: 1 },
    { q: 'She ___ a teacher.', opts: ['am', 'is', 'are', 'be'], a: 1 },
    { q: 'They ___ playing now.', opts: ['is', 'am', 'are', 'be'], a: 2 },
    { q: 'I ___ a student.', opts: ['am', 'is', 'are', 'be'], a: 0 },
    { q: 'We ___ happy.', opts: ['am', 'is', 'are', 'be'], a: 2 },
  ];

  it('should return perfect score for all correct', () => {
    const result = submitQuiz(sampleQuiz, [1, 1, 1, 1, 1, 2, 0, 2]);
    expect(result.correct).toBe(8);
    expect(result.pct).toBe(100);
  });

  it('should return 0 for all wrong', () => {
    const result = submitQuiz(sampleQuiz, [0, 0, 0, 0, 0, 0, 1, 1]);
    expect(result.correct).toBe(0);
    expect(result.pct).toBe(0);
  });

  it('should calculate partial scores', () => {
    const result = submitQuiz(sampleQuiz, [0, 1, 0, 1, 0, 2, 0, 2]);
    expect(result.correct).toBe(5);
    expect(result.pct).toBe(63);
  });

  it('should handle undefined (unanswered) questions', () => {
    const result = submitQuiz(sampleQuiz, [undefined, 1, undefined, 1, undefined, 2, 0, 2]);
    expect(result.correct).toBe(5);
  });
});
