import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeLetter, normalizeWord, isHebrewLetter, toDisplay, isCompleteGuess,
  evaluateGuess, isSolved, mergeKeyStates, correctIndices, pickHintLetterIndex,
  nextHint, shouldAutoRevealCategory, MAX_HINTS,
} from '../public/js/logic.js';

const C = 'correct', P = 'present', A = 'absent';

test('normalizeLetter: final letters map to regular', () => {
  assert.equal(normalizeLetter('ך'), 'כ');
  assert.equal(normalizeLetter('ם'), 'מ');
  assert.equal(normalizeLetter('ן'), 'נ');
  assert.equal(normalizeLetter('ף'), 'פ');
  assert.equal(normalizeLetter('ץ'), 'צ');
  assert.equal(normalizeLetter('א'), 'א');
});

test('normalizeWord', () => {
  assert.equal(normalizeWord('שולחן'), 'שולחנ');
  assert.equal(normalizeWord(['ך', 'ם']), 'כמ');
});

test('isHebrewLetter', () => {
  assert.ok(isHebrewLetter('א'));
  assert.ok(isHebrewLetter('ת'));
  assert.ok(isHebrewLetter('ץ'));
  assert.ok(!isHebrewLetter('a'));
  assert.ok(!isHebrewLetter('אב'));
  assert.ok(!isHebrewLetter('ָ')); // ניקוד
});

test('toDisplay: final form only in the 5th position', () => {
  assert.deepEqual(toDisplay('שולחנ'), ['ש', 'ו', 'ל', 'ח', 'ן']);
  assert.deepEqual(toDisplay('ךםןףץ'), ['כ', 'מ', 'נ', 'פ', 'ץ']);
  assert.deepEqual(toDisplay(['כ', 'מ', 'נ']), ['כ', 'מ', 'נ']); // באמצע הקלדה
  assert.deepEqual(toDisplay('אבגדה'), ['א', 'ב', 'ג', 'ד', 'ה']);
});

test('isCompleteGuess', () => {
  assert.ok(isCompleteGuess('שולחן'));
  assert.ok(!isCompleteGuess('שולח'));
  assert.ok(!isCompleteGuess('שולחנו'));
  assert.ok(!isCompleteGuess('abcde'));
});

test('evaluateGuess: exact match', () => {
  assert.deepEqual(evaluateGuess('אבגדה', 'אבגדה'), [C, C, C, C, C]);
});

test('evaluateGuess: no common letters', () => {
  assert.deepEqual(evaluateGuess('אבגדה', 'וזחטי'), [A, A, A, A, A]);
});

test('evaluateGuess: repeated guess letter, single in answer (green wins)', () => {
  // א מופיעה רק במקום האחרון בתשובה – רק המקום האחרון ירוק, השאר אפורים
  assert.deepEqual(evaluateGuess('אאאאא', 'גדהוא'), [A, A, A, A, C]);
});

test('evaluateGuess: repeated guess letter, single in answer (only one yellow)', () => {
  assert.deepEqual(evaluateGuess('אאבגד', 'הוזחא'), [P, A, A, A, A]);
});

test('evaluateGuess: duplicate letters in both', () => {
  // תשובה: ב,ב,א,ג,ד  ניחוש: א,א,ב,ב,ב
  assert.deepEqual(evaluateGuess('אאבבב', 'בבאגד'), [P, A, P, P, A]);
});

test('evaluateGuess: two greens consume both copies', () => {
  assert.deepEqual(evaluateGuess('בבבבב', 'אבבגד'), [A, C, C, A, A]);
});

test('evaluateGuess: green + yellow of the same letter', () => {
  // תשובה: א,ב,א,ג,ד  ניחוש: א,א,ה,ה,ה → ראשונה ירוקה, שנייה צהובה
  assert.deepEqual(evaluateGuess('אאההה', 'אבאגד'), [C, P, A, A, A]);
});

test('evaluateGuess: final and regular forms are the same letter', () => {
  assert.deepEqual(evaluateGuess('שולחנ', 'שולחן'), [C, C, C, C, C]);
  assert.deepEqual(evaluateGuess('ןןןןן', 'שולחן'), [A, A, A, A, C]);
  // ם באמצע ניחוש מול מ בתשובה
  assert.deepEqual(evaluateGuess('םאבגד', 'הוזחמ'), [P, A, A, A, A]);
});

test('evaluateGuess: rejects wrong lengths', () => {
  assert.throws(() => evaluateGuess('אבג', 'אבגדה'));
});

test('isSolved', () => {
  assert.ok(isSolved([C, C, C, C, C]));
  assert.ok(!isSolved([C, C, C, C, P]));
});

test('mergeKeyStates: never downgrades, stores regular letters', () => {
  let keys = {};
  keys = mergeKeyStates(keys, 'אבגדן', [P, A, A, A, C]);
  assert.deepEqual(keys, { 'א': P, 'ב': A, 'ג': A, 'ד': A, 'נ': C });
  keys = mergeKeyStates(keys, 'אנבגד', [C, A, A, A, A]);
  assert.equal(keys['א'], C); // צהוב → ירוק
  assert.equal(keys['נ'], C); // ירוק לא יורד לאפור
});

test('correctIndices', () => {
  assert.deepEqual(correctIndices([[C, A, A, A, A], [A, A, C, A, C]]), [0, 2, 4]);
  assert.deepEqual(correctIndices([]), []);
});

test('pickHintLetterIndex: skips known and revealed positions', () => {
  for (let k = 0; k < 50; k++) {
    const i = pickHintLetterIndex([0, 2], [4], Math.random);
    assert.ok(i === 1 || i === 3);
  }
  assert.equal(pickHintLetterIndex([0, 1, 2, 3], [4]), -1);
  assert.equal(pickHintLetterIndex([], [], () => 0), 0);
  assert.equal(pickHintLetterIndex([], [], () => 0.999), 4);
});

test('nextHint: category first, then letter, max 2', () => {
  assert.equal(nextHint({ hintsUsed: 0, categoryRevealed: 'none' }), 'category');
  assert.equal(nextHint({ hintsUsed: 1, categoryRevealed: 'hint' }), 'letter');
  assert.equal(nextHint({ hintsUsed: MAX_HINTS, categoryRevealed: 'hint' }), null);
});

test('nextHint: after auto reveal, both hints are letters', () => {
  assert.equal(nextHint({ hintsUsed: 0, categoryRevealed: 'auto' }), 'letter');
  assert.equal(nextHint({ hintsUsed: 1, categoryRevealed: 'auto' }), 'letter');
  assert.equal(nextHint({ hintsUsed: 2, categoryRevealed: 'auto' }), null);
});

test('nextHint: no letter hint when every position is known', () => {
  assert.equal(nextHint({ hintsUsed: 1, categoryRevealed: 'hint', lettersAvailable: false }), null);
  assert.equal(nextHint({ hintsUsed: 0, categoryRevealed: 'none', lettersAvailable: false }), 'category');
});

test('shouldAutoRevealCategory', () => {
  const base = { solved: false, categoryRevealed: 'none' };
  assert.equal(shouldAutoRevealCategory({ ...base, guessesCount: 3 }), false);
  assert.equal(shouldAutoRevealCategory({ ...base, guessesCount: 4 }), true);
  assert.equal(shouldAutoRevealCategory({ ...base, guessesCount: 5 }), true);
  assert.equal(shouldAutoRevealCategory({ ...base, guessesCount: 4, solved: true }), false);
  assert.equal(shouldAutoRevealCategory({ ...base, guessesCount: 4, categoryRevealed: 'hint' }), false);
  assert.equal(shouldAutoRevealCategory({ ...base, guessesCount: 4, categoryRevealed: 'auto' }), false);
});

test('cleanNickname', async () => {
  const { cleanNickname } = await import('../public/js/logic.js');
  assert.equal(cleanNickname('  מלכת   המילים '), 'מלכת המילים');
  assert.equal(cleanNickname('Dana_99'), 'Dana_99');
  assert.equal(cleanNickname('א'), null);
  assert.equal(cleanNickname('אבגדהוזחטיכלמנסע'), null); // 16
  assert.equal(cleanNickname('אבגדהוזחטיכלמנס'), 'אבגדהוזחטיכלמנס'); // 15
  assert.equal(cleanNickname('<script>'), null);
  assert.equal(cleanNickname('   '), null);
  assert.equal(cleanNickname(null), null);
});
