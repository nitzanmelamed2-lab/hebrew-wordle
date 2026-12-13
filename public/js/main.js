// משחק הניחושים – נקודת כניסה: ניתוב בין מסכים וניהול המשחק.
import { WORDS, CATEGORIES, wordEmoji } from './words.js';
import { israelDate, dailyIndex, randomPracticeIndex, secondsUntilIsraelMidnight } from './daily.js';
import {
  WORD_LENGTH, MAX_GUESSES, MAX_HINTS, normalizeWord, isCompleteGuess, evaluateGuess,
  isSolved, mergeKeyStates, correctIndices, pickHintLetterIndex, nextHint,
  shouldAutoRevealCategory, toDisplay, cleanNickname,
} from './logic.js';
import { Board } from './board.js';
import { Keyboard, ENTER, BACKSPACE } from './keyboard.js';
import { emojiElement } from './emoji.js';
import * as storage from './storage.js';
import { fetchWordSummary } from './wiki.js';
import { buildShareText, copyText } from './share.js';
import { launchConfetti } from './confetti.js';

const SCREENS = ['home', 'game', 'end', 'leaderboard'];
const MODE_TITLE = { daily: 'אתגר יומי', practice: 'תרגול' };
const HINT_CONFIRM_MS = 3000;
const END_DELAY_MS = 700;

const $ = (id) => document.getElementById(id);

let countdownTimer = null;
let revealToken = 0;

// ---------- כלים כלליים ----------

export function showScreen(name) {
  for (const id of SCREENS) $(`screen-${id}`).hidden = id !== name;
  document.body.classList.toggle('in-game', name === 'game');
  document.body.classList.toggle('on-home', name === 'home');
  if (name !== 'end') clearInterval(countdownTimer);
  if (name === 'home') updateHome();
  window.scrollTo(0, 0);
}

let toastTimer;
export function toast(message, ms = 1800) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

// ---------- מצב משחק ----------
// state נשמר ב-localStorage (בלי השורה שבהקלדה):
// { mode, date, wordIndex, guesses[], results[][], hintsUsed, categoryRevealed,
//   revealedLetters[], startedAt, finishedAt, finished, solved }

const board = new Board($('board'));
const keyboard = new Keyboard($('keyboard'), handleKey);

let state = null;
let current = [];
let busy = false; // בזמן אנימציית חשיפה
let hintConfirmTimer = null;

const word = () => WORDS[state.wordIndex];
const answer = () => normalizeWord(word().w);
const save = () => storage.saveGame(state.mode, state);

function createState(mode, wordIndex) {
  return {
    mode,
    date: israelDate(),
    wordIndex,
    guesses: [],
    results: [],
    hintsUsed: 0,
    categoryRevealed: 'none',
    revealedLetters: [],
    startedAt: Date.now(),
    finishedAt: null,
    finished: false,
    solved: false,
  };
}

function keyStates() {
  let states = {};
  state.guesses.forEach((g, i) => { states = mergeKeyStates(states, g, state.results[i]); });
  const ans = [...answer()];
  for (const i of state.revealedLetters) {
    states = mergeKeyStates(states, ans[i], ['correct']);
  }
  return states;
}

function timeSec() {
  const end = state.finishedAt ?? Date.now();
  return Math.max(1, Math.round((end - state.startedAt) / 1000));
}

// ---------- התחלת משחק ----------

function startDaily() {
  const today = israelDate();
  const saved = storage.loadGame('daily');
  // משחק שהתחיל לפני חצות ממשיך עם התאריך שלו; משחק שהסתיים – רק אם הוא של היום
  if (saved && WORDS[saved.wordIndex] && (!saved.finished || saved.date === today)) {
    state = saved;
  } else {
    state = createState('daily', dailyIndex(today, WORDS.length));
    save();
  }
  openGame();
}

function startPractice() {
  const saved = storage.loadGame('practice');
  if (saved && !saved.finished && WORDS[saved.wordIndex]) {
    state = saved;
  } else {
    const exclude = [dailyIndex(israelDate(), WORDS.length), ...storage.getRecentPractice()];
    const index = randomPracticeIndex(WORDS.length, exclude);
    storage.pushRecentPractice(index);
    state = createState('practice', index);
    save();
  }
  openGame();
}

function openGame() {
  if (state.finished) {
    showEnd();
    return;
  }
  current = [];
  busy = false;
  $('game-heading').textContent = MODE_TITLE[state.mode];
  board.clear();
  state.guesses.forEach((g, r) => board.setResult(r, g, state.results[r]));
  keyboard.setStates(keyStates());
  keyboard.setEnabled(true);
  renderHints();
  showScreen('game');
}

// ---------- הקלדה וניחוש ----------

function handleKey(key) {
  if (!state || state.finished || busy || $('screen-game').hidden) return;
  const row = state.guesses.length;
  if (key === ENTER) {
    submitGuess();
  } else if (key === BACKSPACE) {
    current.pop();
    board.setTyping(row, current);
  } else if (current.length < WORD_LENGTH) {
    current.push(key);
    board.setTyping(row, current, current.length - 1);
  }
}

async function submitGuess() {
  const row = state.guesses.length;
  if (!isCompleteGuess(current)) {
    board.shakeRow(row);
    toast('צריך 5 אותיות');
    return;
  }
  const guess = current.join('');
  const result = evaluateGuess(guess, answer());
  current = [];
  state.guesses.push(guess);
  state.results.push(result);
  const solved = isSolved(result);
  const over = solved || state.guesses.length === MAX_GUESSES;
  if (over) {
    state.finished = true;
    state.solved = solved;
    state.finishedAt = Date.now();
  }
  save(); // שומרים לפני האנימציה – רענון באמצע לא מאפשר לנחש שוב

  busy = true;
  await board.revealRow(row, guess, result);
  keyboard.setStates(keyStates());
  busy = false;

  if (over) {
    finishGame();
    return;
  }
  if (shouldAutoRevealCategory({
    guessesCount: state.guesses.length, solved, categoryRevealed: state.categoryRevealed,
  })) {
    state.categoryRevealed = 'auto';
    save();
    renderHints();
    toast('קיבלת עזרה: הנושא 🎁', 2500);
  }
}

async function finishGame() {
  busy = true;
  if (state.solved) {
    await board.bounceRow(state.guesses.length - 1);
    if (state.mode === 'practice') recordPractice(true);
  } else {
    toast(`המילה הייתה: ${word().w}`, 2500);
    if (state.mode === 'practice') recordPractice(false);
  }
  setTimeout(() => {
    busy = false;
    showEnd({ celebrate: state.solved });
  }, state.solved ? END_DELAY_MS : END_DELAY_MS * 2.5);
}

function recordPractice(won) {
  const s = storage.getPracticeStats();
  s.gamesPlayed += 1;
  if (won) {
    s.wins += 1;
    s.currentStreak += 1;
    s.bestStreak = Math.max(s.bestStreak, s.currentStreak);
  } else {
    s.currentStreak = 0;
  }
  storage.setPracticeStats(s);
}

// ---------- רמזים ----------

function lettersAvailable() {
  return pickHintLetterIndex(correctIndices(state.results), state.revealedLetters) !== -1;
}

function renderHints() {
  const cat = CATEGORIES[word().c];
  const catEl = $('hint-category');
  const shown = state.categoryRevealed !== 'none';
  const key = `${state.mode}:${state.wordIndex}`;
  if (shown && (catEl.hidden || catEl.dataset.key !== key)) {
    catEl.dataset.key = key;
    catEl.replaceChildren(emojiElement(cat.emoji), document.createTextNode(`נושא: ${cat.name}`));
  }
  catEl.hidden = !shown;

  const lettersEl = $('hint-letters');
  lettersEl.hidden = state.revealedLetters.length === 0;
  if (!lettersEl.hidden) {
    const ans = toDisplay(answer());
    lettersEl.replaceChildren(...ans.map((ch, i) => {
      const slot = document.createElement('span');
      const on = state.revealedLetters.includes(i);
      slot.className = on ? 'hint-slot revealed' : 'hint-slot';
      slot.textContent = on ? ch : '';
      if (on) slot.setAttribute('aria-label', `אות ${i + 1}: ${ch}`);
      return slot;
    }));
  }

  const next = nextHint({
    hintsUsed: state.hintsUsed,
    categoryRevealed: state.categoryRevealed,
    lettersAvailable: lettersAvailable(),
  });
  const btn = $('hint-btn');
  btn.classList.remove('confirm');
  btn.disabled = !next;
  $('hint-label').textContent = next === 'category' ? 'רמז: נושא' : next === 'letter' ? 'רמז: אות' : 'אין רמזים';
  $('hint-badge').textContent = String(MAX_HINTS - state.hintsUsed);
}

function onHintClick() {
  if (!state || state.finished || busy) return;
  const btn = $('hint-btn');
  // לחיצה ראשונה – בקשת אישור, כי רמז נספר בתוצאה
  if (!btn.classList.contains('confirm')) {
    btn.classList.add('confirm');
    $('hint-label').textContent = 'בטוח? לחצו שוב';
    clearTimeout(hintConfirmTimer);
    hintConfirmTimer = setTimeout(renderHints, HINT_CONFIRM_MS);
    return;
  }
  clearTimeout(hintConfirmTimer);
  const next = nextHint({
    hintsUsed: state.hintsUsed,
    categoryRevealed: state.categoryRevealed,
    lettersAvailable: lettersAvailable(),
  });
  if (next === 'category') {
    state.categoryRevealed = 'hint';
  } else if (next === 'letter') {
    const i = pickHintLetterIndex(correctIndices(state.results), state.revealedLetters);
    state.revealedLetters.push(i);
    keyboard.setStates(keyStates());
  } else {
    return;
  }
  state.hintsUsed += 1;
  save();
  renderHints();
}

$('hint-btn').addEventListener('click', onHintClick);

// ---------- מסך סיום ----------

function showEnd({ celebrate = false } = {}) {
  const w = word();
  const cat = CATEGORIES[w.c];
  const n = state.guesses.length;
  $('end-emoji').replaceChildren(emojiElement(state.solved ? '🥳' : '😢'));
  $('end-title').textContent = state.solved ? 'כל הכבוד!' : 'לא הפעם…';
  if (state.solved) {
    $('end-subtitle').textContent = n === 1 ? 'פתרת בניסיון הראשון! 🤯' : `פתרת ב-${n} ניסיונות`;
  } else {
    $('end-subtitle').textContent = state.mode === 'daily'
      ? 'מחר יש מילה חדשה – ובתרגול אפשר לשחק כבר עכשיו'
      : 'רוצים לנסות מילה אחרת?';
  }
  $('end-word').textContent = w.w;
  $('end-category').textContent = `${cat.emoji} ${cat.name}`;
  $('end-attempts').textContent = state.solved ? `${n}/6` : 'X/6';
  $('end-hints').textContent = String(state.hintsUsed);
  $('end-time').textContent = formatTime(timeSec());

  const streakEl = $('end-streak');
  streakEl.hidden = state.mode !== 'practice';
  if (state.mode === 'practice') {
    const s = storage.getPracticeStats();
    streakEl.textContent = `🔥 רצף ניצחונות: ${s.currentStreak} · שיא: ${s.bestStreak}`;
  }

  startCountdown();
  renderReveal(w);
  showScreen('end');
  if (celebrate) launchConfetti();
}

/** תמונה והסבר מוויקיפדיה; אם אין – אימוג'י גדול ומונפש של המילה. */
async function renderReveal(w) {
  const token = ++revealToken;
  const media = $('reveal-media');
  const extract = $('reveal-extract');
  const credit = $('reveal-credit');
  media.className = 'reveal-media loading';
  media.replaceChildren();
  extract.hidden = true;
  credit.hidden = true;

  const showEmoji = () => {
    media.className = 'reveal-media';
    media.replaceChildren(emojiElement(wordEmoji(w), { remote: true }));
  };

  const summary = await fetchWordSummary(w);
  if (token !== revealToken) return; // בינתיים נפתח מסך סיום אחר

  if (summary?.image) {
    const img = new Image();
    img.className = 'reveal-photo';
    img.alt = summary.title;
    img.decoding = 'async';
    img.addEventListener('load', () => { media.className = 'reveal-media'; }, { once: true });
    img.addEventListener('error', showEmoji, { once: true });
    img.src = summary.image;
    media.replaceChildren(img);
  } else {
    showEmoji();
  }

  if (summary) {
    extract.textContent = summary.extract;
    extract.hidden = !summary.extract;
    const link = document.createElement('a');
    link.href = summary.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = `לערך "${summary.title}"`;
    credit.replaceChildren(document.createTextNode('מתוך ויקיפדיה · '), link);
    credit.hidden = false;
  }
}

function startCountdown() {
  clearInterval(countdownTimer);
  const el = $('end-next');
  el.hidden = state.mode !== 'daily';
  if (el.hidden) return;
  const tick = () => {
    const sec = secondsUntilIsraelMidnight();
    const h = Math.floor(sec / 3600);
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    el.textContent = `⏳ המילה הבאה בעוד ${h}:${m}:${s}`;
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

$('share-btn').addEventListener('click', async () => {
  const ok = await copyText(buildShareText(state));
  toast(ok ? 'התוצאה הועתקה – אפשר להדביק 📋' : 'לא הצלחתי להעתיק 😕', 2200);
});

// ---------- מסך פתיחה ----------

const nicknameInput = $('nickname');
const nicknameForm = $('nickname-form');

function initHome() {
  const saved = storage.getNickname();
  nicknameInput.value = saved;
  // ביקור ראשון: ההוראות פתוחות
  $('how-to').open = !saved;
  $('how-to-emoji').replaceChildren(emojiElement('🤔'));
  const helpText = $('nickname-help').textContent;
  nicknameInput.addEventListener('input', () => {
    nicknameForm.classList.remove('invalid');
    $('nickname-help').textContent = helpText;
  });
  nicknameInput.addEventListener('change', () => {
    const name = cleanNickname(nicknameInput.value);
    if (name) storage.setNickname(name);
  });
  nicknameForm.addEventListener('submit', (event) => {
    event.preventDefault();
    nicknameInput.blur();
  });
}

/** בודק שיש כינוי תקין לפני משחק. מחזיר true אם אפשר להתחיל. */
function ensureNickname() {
  const name = cleanNickname(nicknameInput.value);
  if (name) {
    nicknameInput.value = name;
    storage.setNickname(name);
    return true;
  }
  nicknameForm.classList.remove('invalid');
  void nicknameForm.offsetWidth;
  nicknameForm.classList.add('invalid');
  $('nickname-help').textContent = 'כדי להתחיל צריך כינוי: בין 2 ל-15 תווים (אותיות, ספרות, רווח)';
  nicknameInput.focus();
  return false;
}

function updateHome() {
  const saved = storage.loadGame('daily');
  const doneToday = saved?.finished && saved.date === israelDate();
  $('btn-daily').textContent = doneToday ? 'אתגר יומי ✓ – לתוצאה' : 'אתגר יומי';
}

// ---------- ניתוב ----------

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'daily' || action === 'practice') {
    if (!$('screen-home').hidden && !ensureNickname()) return;
    return action === 'daily' ? startDaily() : startPractice();
  }
  const target = event.target.closest('[data-goto]');
  if (target) showScreen(target.dataset.goto);
});

initHome();
showScreen('home');
