import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, CATEGORIES } from '../public/js/words.js';
import { normalizeWord, hasFinalForm, toDisplay, WORD_LENGTH } from '../public/js/logic.js';

const FINALS = new Set(['ך', 'ם', 'ן', 'ף', 'ץ']);
const HEBREW_ONLY = /^[א-ת]+$/; // בלי ניקוד, גרש, רווח או מקף

test('word list size', () => {
  assert.ok(WORDS.length >= 250 && WORDS.length <= 320, `got ${WORDS.length} words`);
});

test('every category has at least 20 words', () => {
  for (const key of Object.keys(CATEGORIES)) {
    const n = WORDS.filter((x) => x.c === key).length;
    assert.ok(n >= 20, `${key}: ${n}`);
  }
});

test('every word: exactly 5 Hebrew letters, no niqqud/geresh/spaces', () => {
  const bad = WORDS.filter(({ w }) => !HEBREW_ONLY.test(w) || [...w].length !== WORD_LENGTH);
  assert.deepEqual(bad.map((x) => x.w), []);
});

test('final letters only at the end, and the end uses the final form', () => {
  const bad = WORDS.filter(({ w }) => {
    const letters = [...w];
    const midFinal = letters.slice(0, -1).some((ch) => FINALS.has(ch));
    const last = letters.at(-1);
    const missingFinal = hasFinalForm(last) && !FINALS.has(last);
    return midFinal || missingFinal || toDisplay(normalizeWord(w)).join('') !== w;
  });
  assert.deepEqual(bad.map((x) => x.w), []);
});

test('no duplicates (after normalizing final letters)', () => {
  const seen = new Map();
  const dups = [];
  for (const { w } of WORDS) {
    const key = normalizeWord(w);
    if (seen.has(key)) dups.push(w);
    seen.set(key, true);
  }
  assert.deepEqual(dups, []);
});

test('every word has a valid category and an emoji', () => {
  for (const { w, e, c } of WORDS) {
    assert.ok(c in CATEGORIES, `${w}: bad category ${c}`);
    assert.equal(typeof e, 'string', w);
    assert.ok(e.length > 0 && !/[\wא-ת]/.test(e), `${w}: bad emoji ${e}`);
  }
});

test('categories have a name and an emoji', () => {
  for (const [key, { name, emoji }] of Object.entries(CATEGORIES)) {
    assert.ok(name && emoji, key);
  }
});
