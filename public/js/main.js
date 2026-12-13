// משחק הניחושים – נקודת כניסה: ניתוב בין מסכים וניהול המשחק.
import { WORDS } from './words.js';
import { israelDate, dailyIndex } from './daily.js';
import {
  WORD_LENGTH, MAX_GUESSES, normalizeWord, isCompleteGuess, evaluateGuess, isSolved,
  mergeKeyStates,
} from './logic.js';
import { Board } from './board.js';
import { Keyboard, ENTER, BACKSPACE } from './keyboard.js';

const SCREENS = ['home', 'game', 'end', 'leaderboard'];

export function showScreen(name) {
  for (const id of SCREENS) {
    document.getElementById(`screen-${id}`).hidden = id !== name;
  }
  document.body.classList.toggle('in-game', name === 'game');
  window.scrollTo(0, 0);
}

let toastTimer;
export function toast(message, ms = 1800) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

// ---------- משחק ----------

const board = new Board(document.getElementById('board'));
const keyboard = new Keyboard(document.getElementById('keyboard'), handleKey);

let game = null;

function newGame(word) {
  game = {
    answer: normalizeWord(word.w),
    word,
    guesses: [],
    results: [],
    current: [],
    keyStates: {},
    finished: false,
  };
  board.clear();
  keyboard.setStates({});
}

function handleKey(key) {
  if (!game || game.finished) return;
  const row = game.guesses.length;
  if (key === BACKSPACE) {
    game.current.pop();
  } else if (key === ENTER) {
    submitGuess();
    return;
  } else if (game.current.length < WORD_LENGTH) {
    game.current.push(key);
    board.setTyping(row, game.current, game.current.length - 1);
    return;
  }
  board.setTyping(row, game.current);
}

async function submitGuess() {
  const row = game.guesses.length;
  if (!isCompleteGuess(game.current)) {
    board.shakeRow(row);
    toast('צריך 5 אותיות');
    return;
  }
  const guess = game.current.join('');
  const result = evaluateGuess(guess, game.answer);
  game.guesses.push(guess);
  game.results.push(result);
  game.current = [];
  game.keyStates = mergeKeyStates(game.keyStates, guess, result);
  keyboard.setEnabled(false);
  await board.revealRow(row, guess, result);
  keyboard.setStates(game.keyStates);
  keyboard.setEnabled(true);

  if (isSolved(result)) {
    game.finished = true;
    await board.bounceRow(row);
    toast('כל הכבוד! 🎉', 3000);
  } else if (game.guesses.length === MAX_GUESSES) {
    game.finished = true;
    toast(`המילה הייתה: ${game.word.w}`, 4000);
  }
}

// ---------- ניתוב ----------

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-goto]');
  if (!target) return;
  if (target.dataset.goto === 'game') {
    newGame(WORDS[dailyIndex(israelDate(), WORDS.length)]);
  }
  showScreen(target.dataset.goto);
});

showScreen('home');
