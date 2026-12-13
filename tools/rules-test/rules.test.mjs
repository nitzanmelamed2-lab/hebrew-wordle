// בדיקות firestore.rules מול אמולטור Firestore.
// הרצה: cd tools/rules-test && npm install && npm test   (דורש Java)
import { test, before, after, beforeEach, describe } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where,
  serverTimestamp, Timestamp,
} from 'firebase/firestore';

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-hebrew-wordle',
    firestore: {
      rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8'),
    },
  });
});

after(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const ALICE = 'alice-uid';
const BOB = 'bob-uid';

/** תאריך ישראל של היום, כמו ב-public/js/daily.js */
function israelDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(now);
}
function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const db = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

function score(overrides = {}) {
  return {
    nickname: 'ניצן',
    date: israelDate(),
    attempts: 4,
    hintsUsed: 1,
    timeSec: 95,
    solved: true,
    uid: ALICE,
    createdAt: serverTimestamp(),
    ...overrides,
  };
}
const scoreRef = (firestore, data, id) =>
  doc(firestore, 'daily_scores', id ?? `${data.date}_${data.uid}`);

describe('daily_scores', () => {
  test('יצירה תקינה מצליחה', async () => {
    const data = score();
    await assertSucceeds(setDoc(scoreRef(db(ALICE), data), data));
  });

  test('הפסד עם 6 ניסיונות מצליח', async () => {
    const data = score({ solved: false, attempts: 6, hintsUsed: 2 });
    await assertSucceeds(setDoc(scoreRef(db(ALICE), data), data));
  });

  test('תאריך של אתמול (משחק שהתחיל לפני חצות) מצליח', async () => {
    const data = score({ date: shiftDate(israelDate(), -1) });
    await assertSucceeds(setDoc(scoreRef(db(ALICE), data), data));
  });

  test('כינוי באורך 15 תווים עם רווח באמצע מצליח', async () => {
    const data = score({ nickname: 'אבגדה וזחטי כלמ' });
    assert15(data.nickname);
    await assertSucceeds(setDoc(scoreRef(db(ALICE), data), data));
  });

  test('קריאה ושאילתה בלי התחברות מצליחות', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const data = score({ createdAt: Timestamp.now() });
      await setDoc(scoreRef(ctx.firestore(), data), data);
    });
    const anon = db(null);
    await assertSucceeds(getDocs(query(collection(anon, 'daily_scores'), where('date', '==', israelDate()))));
    await assertSucceeds(getDoc(doc(anon, 'daily_scores', `${israelDate()}_${ALICE}`)));
  });

  const bad = {
    'לא מחובר': [null, {}],
    'uid של מישהו אחר': [ALICE, { uid: BOB }],
    'attempts=0': [ALICE, { attempts: 0 }],
    'attempts=7': [ALICE, { attempts: 7 }],
    'attempts לא שלם': [ALICE, { attempts: 3.5 }],
    'hintsUsed=3': [ALICE, { hintsUsed: 3 }],
    'hintsUsed שלילי': [ALICE, { hintsUsed: -1 }],
    'timeSec=0': [ALICE, { timeSec: 0 }],
    'timeSec=90000': [ALICE, { timeSec: 90000 }],
    'solved כמחרוזת': [ALICE, { solved: 'true' }],
    'הפסד עם 3 ניסיונות': [ALICE, { solved: false, attempts: 3 }],
    'כינוי של תו אחד': [ALICE, { nickname: 'א' }],
    'כינוי של 16 תווים': [ALICE, { nickname: 'אבגדהוזחטיכלמנסע' }],
    'כינוי עם <': [ALICE, { nickname: '<script>' }],
    'כינוי עם רווח בסוף': [ALICE, { nickname: 'ניצן ' }],
    'כינוי שאינו מחרוזת': [ALICE, { nickname: 12345 }],
    'createdAt מהלקוח': [ALICE, { createdAt: Timestamp.fromDate(new Date('2026-01-01')) }],
    'תאריך בפורמט שגוי': [ALICE, { date: '13.12.2026' }],
    'תאריך עתידי': [ALICE, { date: shiftDate(israelDate(), 3) }],
    'תאריך ישן': [ALICE, { date: shiftDate(israelDate(), -3) }],
    'תאריך לא קיים': [ALICE, { date: '2026-02-31' }],
  };
  for (const [name, [uid, overrides]] of Object.entries(bad)) {
    test(`נכשל: ${name}`, async () => {
      const data = score(overrides);
      await assertFails(setDoc(scoreRef(db(uid), data), data));
    });
  }

  test('נכשל: שדה נוסף', async () => {
    const data = { ...score(), word: 'שלום' };
    await assertFails(setDoc(scoreRef(db(ALICE), data), data));
  });

  test('נכשל: שדה חסר', async () => {
    const { hintsUsed, ...data } = score();
    await assertFails(setDoc(scoreRef(db(ALICE), data), data));
  });

  test('נכשל: מזהה מסמך שלא תואם לתאריך ול-uid', async () => {
    const data = score();
    await assertFails(setDoc(scoreRef(db(ALICE), data, `${shiftDate(data.date, -1)}_${ALICE}`), data));
    await assertFails(setDoc(scoreRef(db(ALICE), data, 'my-score'), data));
  });

  test('נכשל: עדכון, כתיבה חוזרת ומחיקה', async () => {
    const data = score();
    const firestore = db(ALICE);
    await assertSucceeds(setDoc(scoreRef(firestore, data), data));
    await assertFails(updateDoc(scoreRef(firestore, data), { attempts: 1 }));
    await assertFails(setDoc(scoreRef(firestore, data), score({ attempts: 1 })));
    await assertFails(deleteDoc(scoreRef(firestore, data)));
  });
});

function assert15(s) {
  if ([...s].length !== 15) throw new Error(`expected 15 chars, got ${[...s].length}`);
}

describe('players', () => {
  const player = (overrides = {}) => ({
    nickname: 'ניצן',
    gamesPlayed: 1,
    wins: 1,
    currentStreak: 1,
    bestStreak: 1,
    updatedAt: serverTimestamp(),
    ...overrides,
  });
  const ref = (firestore, uid = ALICE) => doc(firestore, 'players', uid);

  /** מסמך קיים (בלי כללים) */
  async function seed(data) {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(ref(ctx.firestore()), { ...data, updatedAt: Timestamp.now() });
    });
  }

  test('יצירה אחרי ניצחון ראשון ואחרי הפסד ראשון מצליחה', async () => {
    await assertSucceeds(setDoc(ref(db(ALICE)), player()));
    await assertSucceeds(setDoc(ref(db(BOB), BOB), player({ wins: 0, currentStreak: 0, bestStreak: 0 })));
  });

  test('קריאה ושאילתה בלי התחברות מצליחות', async () => {
    await seed(player());
    await assertSucceeds(getDoc(ref(db(null))));
    await assertSucceeds(getDocs(collection(db(null), 'players')));
  });

  test('ניצחון שמעלה את השיא מצליח', async () => {
    await seed(player({ gamesPlayed: 5, wins: 4, currentStreak: 3, bestStreak: 3 }));
    await assertSucceeds(setDoc(ref(db(ALICE)), player({ gamesPlayed: 6, wins: 5, currentStreak: 4, bestStreak: 4 })));
  });

  test('ניצחון מתחת לשיא מצליח', async () => {
    await seed(player({ gamesPlayed: 9, wins: 7, currentStreak: 1, bestStreak: 5 }));
    await assertSucceeds(setDoc(ref(db(ALICE)), player({ gamesPlayed: 10, wins: 8, currentStreak: 2, bestStreak: 5 })));
  });

  test('הפסד מצליח', async () => {
    await seed(player({ gamesPlayed: 5, wins: 4, currentStreak: 3, bestStreak: 3 }));
    await assertSucceeds(setDoc(ref(db(ALICE)), player({ gamesPlayed: 6, wins: 4, currentStreak: 0, bestStreak: 3 })));
  });

  test('שינוי כינוי מצליח', async () => {
    await seed(player({ gamesPlayed: 5, wins: 4, currentStreak: 3, bestStreak: 3 }));
    await assertSucceeds(setDoc(ref(db(ALICE)), player({ nickname: 'נ.מ', gamesPlayed: 5, wins: 4, currentStreak: 3, bestStreak: 3 })));
  });

  test('נכשל: יצירה עם נתונים מנופחים', async () => {
    await assertFails(setDoc(ref(db(ALICE)), player({ gamesPlayed: 5, wins: 5, currentStreak: 5, bestStreak: 5 })));
    await assertFails(setDoc(ref(db(ALICE)), player({ wins: 1, currentStreak: 1, bestStreak: 3 })));
  });

  test('נכשל: מסמך של משתמש אחר / לא מחובר', async () => {
    await assertFails(setDoc(ref(db(BOB), ALICE), player()));
    await assertFails(setDoc(ref(db(null), ALICE), player()));
  });

  const badUpdates = {
    'קפיצה של שני משחקים': { gamesPlayed: 7, wins: 6, currentStreak: 5, bestStreak: 5 },
    'שיא מנופח': { gamesPlayed: 6, wins: 5, currentStreak: 4, bestStreak: 9 },
    'רצף מנופח בהפסד': { gamesPlayed: 6, wins: 4, currentStreak: 3, bestStreak: 3 },
    'ניצחון בלי הגדלת רצף': { gamesPlayed: 6, wins: 5, currentStreak: 3, bestStreak: 3 },
    'הורדת שיא': { gamesPlayed: 6, wins: 4, currentStreak: 0, bestStreak: 1 },
    'מספר שלילי': { gamesPlayed: 6, wins: 4, currentStreak: -1, bestStreak: 3 },
  };
  for (const [name, next] of Object.entries(badUpdates)) {
    test(`נכשל בעדכון: ${name}`, async () => {
      await seed(player({ gamesPlayed: 5, wins: 4, currentStreak: 3, bestStreak: 3 }));
      await assertFails(setDoc(ref(db(ALICE)), player(next)));
    });
  }

  test('נכשל: שדה נוסף, updatedAt מהלקוח, מחיקה', async () => {
    await seed(player());
    const firestore = db(ALICE);
    const win = player({ gamesPlayed: 2, wins: 2, currentStreak: 2, bestStreak: 2 });
    await assertFails(setDoc(ref(firestore), { ...win, admin: true }));
    await assertFails(setDoc(ref(firestore), { ...win, updatedAt: Timestamp.now() }));
    await assertFails(deleteDoc(ref(firestore)));
  });
});

describe('שאר הנתיבים', () => {
  test('אוסף אחר חסום לקריאה ולכתיבה', async () => {
    await assertFails(getDoc(doc(db(ALICE), 'secrets', 'x')));
    await assertFails(setDoc(doc(db(ALICE), 'secrets', 'x'), { a: 1 }));
    await assertFails(setDoc(doc(db(ALICE), 'players', ALICE, 'sub', 'x'), { a: 1 }));
  });
});
