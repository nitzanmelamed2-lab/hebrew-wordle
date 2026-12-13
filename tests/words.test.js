import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, CATEGORIES, WIKI_TITLES, wordEmoji, isPluralForm } from '../public/js/words.js';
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

test('every word has a valid category; emoji is optional but never text', () => {
  for (const { w, e, c } of WORDS) {
    assert.ok(c in CATEGORIES, `${w}: bad category ${c}`);
    assert.equal(typeof e, 'string', w);
    assert.ok(!/[\w\u05D0-\u05EA]/.test(e), `${w}: bad emoji ${e}`);
  }
});

test('wordEmoji falls back to the category emoji', () => {
  assert.equal(wordEmoji({ w: 'אבטיח', e: '🍉', c: 'food' }), '🍉');
  assert.equal(wordEmoji({ w: 'חומוס', e: '', c: 'food' }), CATEGORIES.food.emoji);
  for (const word of WORDS) assert.ok(wordEmoji(word).length > 0, word.w);
});

test('plural forms are at most 20% of the list', () => {
  const plural = WORDS.filter(({ w }) => isPluralForm(w)).length;
  assert.ok(plural / WORDS.length <= 0.2, `${plural}/${WORDS.length} plural`);
});

test('isPluralForm', () => {
  assert.ok(isPluralForm('פילים'));
  assert.ok(isPluralForm('כוסות'));
  assert.ok(!isPluralForm('שמיים'));
  assert.ok(!isPluralForm('אבטיח'));
});

test('categories have a name and an emoji', () => {
  for (const [key, { name, emoji }] of Object.entries(CATEGORIES)) {
    assert.ok(name && emoji, key);
  }
});

test('every WIKI_TITLES key is a word in the list', () => {
  const words = new Set(WORDS.map((x) => x.w));
  const missing = Object.keys(WIKI_TITLES).filter((w) => !words.has(w));
  assert.deepEqual(missing, []);
  assert.equal(WORDS.filter((x) => x.wiki).length, Object.keys(WIKI_TITLES).length);
});
