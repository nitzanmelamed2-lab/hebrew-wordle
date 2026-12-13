// סטטיסטיקה ודירוג – פונקציות טהורות (בלי DOM, בלי Firebase). נבדקות ב-tests/stats.test.js.
import { MAX_GUESSES } from './logic.js';

export const LEADERBOARD_SIZE = 20;

/** הצעד הבא בסטטיסטיקת התרגול – אותו חישוב שהכללים ב-firestore.rules מאפשרים. */
export function nextPracticeStats(old, won) {
  const s = {
    gamesPlayed: old?.gamesPlayed ?? 0,
    wins: old?.wins ?? 0,
    currentStreak: old?.currentStreak ?? 0,
    bestStreak: old?.bestStreak ?? 0,
  };
  s.gamesPlayed += 1;
  if (won) {
    s.wins += 1;
    s.currentStreak += 1;
    s.bestStreak = Math.max(s.bestStreak, s.currentStreak);
  } else {
    s.currentStreak = 0;
  }
  return s;
}

/** סיכום תוצאות היום: כמה שיחקו, כמה פתרו, והתפלגות הפותרים לפי מספר ניסיונות (1–6). */
export function summarizeToday(scores) {
  const distribution = Array(MAX_GUESSES).fill(0);
  let solved = 0;
  for (const s of scores) {
    if (!s.solved) continue;
    if (Number.isInteger(s.attempts) && s.attempts >= 1 && s.attempts <= MAX_GUESSES) {
      distribution[s.attempts - 1] += 1;
      solved += 1;
    }
  }
  return { played: scores.length, solved, distribution };
}

/** סדר לוח "היום": רק פותרים; פחות ניסיונות, אחר כך פחות רמזים, אחר כך פחות זמן, ואז מי שהקדים. */
export function compareToday(a, b) {
  return a.attempts - b.attempts
    || a.hintsUsed - b.hintsUsed
    || a.timeSec - b.timeSec
    || (a.createdAtMs ?? 0) - (b.createdAtMs ?? 0);
}

export function rankToday(scores) {
  return scores.filter((s) => s.solved).sort(compareToday);
}

/** n המובילים של היום (ברירת מחדל: 3). */
export function topToday(scores, n = 3) {
  return rankToday(scores).slice(0, n);
}

/** סדר לוח "תרגול": שיא רצף, ואז יותר ניצחונות, ואז פחות משחקים. */
export function rankPractice(players) {
  return players
    .filter((p) => p.bestStreak > 0)
    .sort((a, b) => b.bestStreak - a.bestStreak || b.wins - a.wins || a.gamesPlayed - b.gamesPlayed);
}

/** המקום (מ-1) של uid ברשימה מדורגת, או 0 אם אינו בה. */
export function placeOf(ranked, uid) {
  return ranked.findIndex((s) => s.uid === uid) + 1;
}

/** גובה יחסי של עמודה בגרף ההתפלגות (0–100), עם מינימום קטן כדי שעמודה לא ריקה תיראה. */
export function barPercent(count, distribution) {
  const max = Math.max(...distribution, 0);
  if (!max || !count) return 0;
  return Math.max(8, Math.round((count / max) * 100));
}
