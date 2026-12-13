import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nextPracticeStats, summarizeToday, rankToday, topToday, rankPractice, placeOf, barPercent,
} from '../public/js/stats.js';

test('nextPracticeStats: first game, win and loss', () => {
  assert.deepEqual(nextPracticeStats(null, true), { gamesPlayed: 1, wins: 1, currentStreak: 1, bestStreak: 1 });
  assert.deepEqual(nextPracticeStats(undefined, false), { gamesPlayed: 1, wins: 0, currentStreak: 0, bestStreak: 0 });
});

test('nextPracticeStats: streak grows, best updates only when beaten', () => {
  const old = { gamesPlayed: 9, wins: 7, currentStreak: 1, bestStreak: 5 };
  assert.deepEqual(nextPracticeStats(old, true), { gamesPlayed: 10, wins: 8, currentStreak: 2, bestStreak: 5 });
  const hot = { gamesPlayed: 5, wins: 4, currentStreak: 3, bestStreak: 3 };
  assert.deepEqual(nextPracticeStats(hot, true), { gamesPlayed: 6, wins: 5, currentStreak: 4, bestStreak: 4 });
  assert.deepEqual(nextPracticeStats(hot, false), { gamesPlayed: 6, wins: 4, currentStreak: 0, bestStreak: 3 });
  assert.equal(old.gamesPlayed, 9, 'does not mutate input');
});

const scores = [
  { uid: 'a', solved: true, attempts: 4, hintsUsed: 0, timeSec: 100, createdAtMs: 3 },
  { uid: 'b', solved: true, attempts: 3, hintsUsed: 2, timeSec: 50, createdAtMs: 2 },
  { uid: 'c', solved: true, attempts: 3, hintsUsed: 1, timeSec: 400, createdAtMs: 1 },
  { uid: 'd', solved: false, attempts: 6, hintsUsed: 0, timeSec: 30, createdAtMs: 4 },
  { uid: 'e', solved: true, attempts: 3, hintsUsed: 1, timeSec: 400, createdAtMs: 0 },
];

test('summarizeToday counts only solvers in distribution', () => {
  assert.deepEqual(summarizeToday(scores), { played: 5, solved: 4, distribution: [0, 0, 3, 1, 0, 0] });
  assert.deepEqual(summarizeToday([]), { played: 0, solved: 0, distribution: [0, 0, 0, 0, 0, 0] });
});

test('rankToday: attempts, then hints, then time, then earlier; failures excluded', () => {
  assert.deepEqual(rankToday(scores).map((s) => s.uid), ['e', 'c', 'b', 'a']);
  assert.equal(placeOf(rankToday(scores), 'b'), 3);
  assert.equal(placeOf(rankToday(scores), 'd'), 0);
});

test('topToday: first three solvers, fewer when not enough', () => {
  assert.deepEqual(topToday(scores).map((s) => s.uid), ['e', 'c', 'b']);
  assert.deepEqual(topToday(scores, 1).map((s) => s.uid), ['e']);
  assert.deepEqual(topToday(scores.slice(3)).map((s) => s.uid), ['e']);
  assert.deepEqual(topToday([]), []);
});

test('rankPractice: best streak, then wins, then fewer games; zero streaks hidden', () => {
  const players = [
    { uid: 'a', bestStreak: 3, wins: 5, gamesPlayed: 9 },
    { uid: 'b', bestStreak: 7, wins: 7, gamesPlayed: 8 },
    { uid: 'c', bestStreak: 3, wins: 5, gamesPlayed: 6 },
    { uid: 'd', bestStreak: 0, wins: 0, gamesPlayed: 2 },
    { uid: 'e', bestStreak: 3, wins: 6, gamesPlayed: 20 },
  ];
  assert.deepEqual(rankPractice(players).map((p) => p.uid), ['b', 'e', 'c', 'a']);
});

test('barPercent', () => {
  const d = [0, 1, 10, 5, 0, 0];
  assert.equal(barPercent(10, d), 100);
  assert.equal(barPercent(5, d), 50);
  assert.equal(barPercent(1, d), 10);
  assert.equal(barPercent(0, d), 0);
  assert.equal(barPercent(0, [0, 0, 0, 0, 0, 0]), 0);
  assert.equal(barPercent(1, [1, 100, 0, 0, 0, 0]), 8);
});
