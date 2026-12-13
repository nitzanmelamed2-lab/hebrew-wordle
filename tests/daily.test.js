import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  israelDate, dayNumber, dailyIndex, seededPermutation, mulberry32,
  formatShareDate, randomPracticeIndex,
} from '../public/js/daily.js';

test('israelDate: winter midnight (UTC+2)', () => {
  assert.equal(israelDate(new Date('2026-12-13T21:59:59Z')), '2026-12-13');
  assert.equal(israelDate(new Date('2026-12-13T22:00:00Z')), '2026-12-14');
});

test('israelDate: summer midnight (UTC+3)', () => {
  assert.equal(israelDate(new Date('2026-07-01T20:59:59Z')), '2026-07-01');
  assert.equal(israelDate(new Date('2026-07-01T21:00:00Z')), '2026-07-02');
});

test('israelDate: year boundary', () => {
  assert.equal(israelDate(new Date('2026-12-31T22:30:00Z')), '2027-01-01');
});

test('dayNumber', () => {
  assert.equal(dayNumber('2026-01-01'), 0);
  assert.equal(dayNumber('2026-01-02'), 1);
  assert.equal(dayNumber('2027-01-01'), 365);
  assert.equal(dayNumber('2025-12-31'), -1);
  assert.equal(dayNumber('2026-03-29'), 87); // מעבר לשעון קיץ לא משפיע
  assert.throws(() => dayNumber('13/12/2026'));
});

test('mulberry32 is deterministic and in [0,1)', () => {
  const a = mulberry32(42), b = mulberry32(42);
  for (let i = 0; i < 100; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test('seededPermutation is a permutation', () => {
  const p = seededPermutation(300, 7);
  assert.equal(p.length, 300);
  assert.deepEqual([...p].sort((x, y) => x - y), Array.from({ length: 300 }, (_, i) => i));
});

test('dailyIndex: deterministic and in range', () => {
  assert.equal(dailyIndex('2026-12-13', 300), dailyIndex('2026-12-13', 300));
  for (let d = 0; d < 1000; d++) {
    const date = new Date(Date.UTC(2025, 0, 1) + d * 86400000).toISOString().slice(0, 10);
    const i = dailyIndex(date, 300);
    assert.ok(Number.isInteger(i) && i >= 0 && i < 300, `${date} → ${i}`);
  }
});

test('dailyIndex: no repeats within a full cycle', () => {
  const n = 300;
  const seen = new Set();
  for (let d = 0; d < n; d++) {
    const date = new Date(Date.UTC(2026, 0, 1) + d * 86400000).toISOString().slice(0, 10);
    seen.add(dailyIndex(date, n));
  }
  assert.equal(seen.size, n);
});

test('dailyIndex: consecutive days differ', () => {
  assert.notEqual(dailyIndex('2026-12-13', 300), dailyIndex('2026-12-14', 300));
});

test('formatShareDate', () => {
  assert.equal(formatShareDate('2026-12-13'), '13.12.2026');
  assert.equal(formatShareDate('2027-01-05'), '5.1.2027');
});

test('randomPracticeIndex respects exclude', () => {
  for (let k = 0; k < 100; k++) {
    const i = randomPracticeIndex(3, [0, 2]);
    assert.equal(i, 1);
  }
  const all = randomPracticeIndex(2, [0, 1], () => 0.6);
  assert.equal(all, 1);
});
