// כל הגישה ל-localStorage עוברת כאן. אם האחסון חסום (גלישה פרטית וכו') – המשחק ממשיך בלי שמירה.

const PREFIX = 'hw.';
const RECENT_PRACTICE_MAX = 40;

function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* אחסון לא זמין – מתעלמים */
  }
}

function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* מתעלמים */
  }
}

// ---------- כינוי ----------
export const getNickname = () => read('nickname', '');
export const setNickname = (name) => write('nickname', name);

// ---------- מצב משחק (לכל מצב בנפרד: daily / practice) ----------
export const loadGame = (mode) => read(`game.${mode}`);
export const saveGame = (mode, state) => write(`game.${mode}`, state);
export const clearGame = (mode) => remove(`game.${mode}`);

// ---------- מילים אחרונות בתרגול (כדי לא לחזור עליהן) ----------
export const getRecentPractice = () => read('practice.recent', []);
export function pushRecentPractice(index) {
  const list = [index, ...getRecentPractice().filter((i) => i !== index)];
  write('practice.recent', list.slice(0, RECENT_PRACTICE_MAX));
}

// ---------- סטטיסטיקת תרגול מקומית (מתעדכנת מ-Firestore אחרי כל משחק, כשיש חיבור) ----------
const EMPTY_STATS = { gamesPlayed: 0, wins: 0, currentStreak: 0, bestStreak: 0 };
export const getPracticeStats = () => ({ ...EMPTY_STATS, ...read('practice.stats', {}) });
export const setPracticeStats = (stats) => write('practice.stats', stats);

// ---------- אתגר יומי שכבר נשמר בענן מהזהות הזו (גם אם המצב המקומי נמחק) ----------
export const getRemoteDailyDone = () => read('daily.remoteDone', '');
export const setRemoteDailyDone = (date) => write('daily.remoteDone', date);
