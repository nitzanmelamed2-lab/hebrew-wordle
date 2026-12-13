// כל הגישה ל-Firebase עוברת כאן: אתחול, התחברות אנונימית, שמירה וקריאה מ-Firestore.
// main.js טוען את הקובץ ב-import() דינמי, כך שאם gstatic חסום או שאין רשת – המשחק עובד בלי ענן.
// מבנה המסמכים חייב להתאים ל-firestore.rules (שינוי כאן = שינוי שם ובבדיקות tools/rules-test).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {
  getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {
  getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, updateDoc, runTransaction,
  collection, query, where, orderBy, limit, onSnapshot, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import { nextPracticeStats, LEADERBOARD_SIZE } from './stats.js';

// הגדרות ציבוריות של הפרויקט (לא סוד – ההגנה היא ב-firestore.rules)
const firebaseConfig = {
  apiKey: 'AIzaSyAWL56L9y5SuOkxsgv5tWCHs5njGUDhJiY',
  authDomain: 'hebrew-wordle.firebaseapp.com',
  projectId: 'hebrew-wordle',
  storageBucket: 'hebrew-wordle.firebasestorage.app',
  messagingSenderId: '468829460707',
  appId: '1:468829460707:web:d5c5be097121e299dd4dd6',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// פיתוח מקומי מול האמולטורים: http://localhost:8000/?emulator
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
if (isLocal && new URLSearchParams(location.search).has('emulator')) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

// ---------- התחברות אנונימית ----------

let userPromise = null;

/** מחזיר את המשתמש (מתחבר אנונימית בפעם הראשונה; הזהות נשמרת בדפדפן). */
export function signIn() {
  userPromise ??= new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, (user) => {
      if (user) {
        stop();
        resolve(user);
      } else {
        signInAnonymously(auth).catch((error) => {
          stop();
          userPromise = null; // לנסות שוב בפעם הבאה
          reject(error);
        });
      }
    }, (error) => {
      userPromise = null;
      reject(error);
    });
  });
  return userPromise;
}

export async function getUid() {
  return (await signIn()).uid;
}

/** true אם השגיאה היא דחייה של כללי האבטחה (אין טעם לנסות שוב). */
export const isPermissionError = (error) => error?.code === 'permission-denied';

// ---------- אתגר יומי ----------

const scoreRef = (date, uid) => doc(db, 'daily_scores', `${date}_${uid}`);

/** האם כבר נשמרה תוצאה יומית לתאריך הזה מהזהות הזו. */
export async function hasDailyScore(date) {
  const uid = await getUid();
  return (await getDoc(scoreRef(date, uid))).exists();
}

/**
 * שמירת תוצאה יומית – פעם אחת לכל שחקן ביום (מזהה מסמך ייחודי + create בלבד בכללים).
 * @returns 'saved' | 'exists'
 */
export async function saveDailyScore({ date, nickname, attempts, hintsUsed, timeSec, solved }) {
  const uid = await getUid();
  const ref = scoreRef(date, uid);
  if ((await getDoc(ref)).exists()) return 'exists';
  await setDoc(ref, {
    nickname, date, attempts, hintsUsed, timeSec, solved, uid,
    createdAt: serverTimestamp(),
  });
  return 'saved';
}

/** האזנה חיה לתוצאות של תאריך. callback מקבל מערך תוצאות. מחזיר פונקציה לביטול. */
export function watchDailyScores(date, callback, onError) {
  const q = query(collection(db, 'daily_scores'), where('date', '==', date));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => {
      const data = d.data();
      return { ...data, createdAtMs: data.createdAt?.toMillis?.() ?? Date.now() };
    }));
  }, onError);
}

// ---------- תרגול ----------

const playerRef = (uid) => doc(db, 'players', uid);

/** עדכון סטטיסטיקת התרגול בענן אחרי משחק. מחזיר את הסטטיסטיקה החדשה. */
export async function recordPracticeResult(won, nickname) {
  const uid = await getUid();
  const ref = playerRef(uid);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const next = nextPracticeStats(snap.exists() ? snap.data() : null, won);
    tx.set(ref, { nickname, ...next, updatedAt: serverTimestamp() });
    return next;
  });
}

/** עדכון הכינוי בלוח התרגול (רק אם כבר יש מסמך שחקן). */
export async function updatePlayerNickname(nickname) {
  const uid = await getUid();
  const ref = playerRef(uid);
  const snap = await getDoc(ref);
  if (!snap.exists() || snap.data().nickname === nickname) return;
  await updateDoc(ref, { nickname, updatedAt: serverTimestamp() });
}

/** האזנה חיה לטבלת שיאי הרצף בתרגול. */
export function watchPracticeLeaders(callback, onError) {
  const q = query(collection(db, 'players'), orderBy('bestStreak', 'desc'), limit(LEADERBOARD_SIZE));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
  }, onError);
}
