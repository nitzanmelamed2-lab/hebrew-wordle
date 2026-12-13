// תצוגת המונה החי ולוח המובילים. מקבל נתונים מוכנים (main.js מנהל את ההאזנה ל-Firebase).
import {
  summarizeToday, rankToday, topToday, rankPractice, placeOf, barPercent, LEADERBOARD_SIZE,
} from './stats.js';

const MEDALS = ['🥇', '🥈', '🥉'];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // תמיד textContent – כינויים הם קלט של משתמשים
  return node;
}

export function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

const playersText = (n) => (n === 1 ? 'שחקן אחד' : `${n} שחקנים`);

/**
 * כרטיס "היום": כמה פתרו + התפלגות לפי ניסיונות.
 * @param {HTMLElement} container
 * @param {Array|null} scores  null = עוד לא נטען / אין חיבור → הכרטיס מוסתר
 * @param {{ myUid?: string, mine?: number, heading?: string }} options  mine = מספר הניסיונות שלי (להדגשה)
 */
export function renderTodayCard(container, scores, { myUid = '', mine = 0, heading = '' } = {}) {
  if (!scores) {
    container.hidden = true;
    return;
  }
  const { played, solved, distribution } = summarizeToday(scores);
  const parts = [];
  if (heading) parts.push(el('p', 'today-heading', heading));

  const title = el('h3');
  if (solved === 0) {
    title.textContent = 'עוד אף אחד לא פתר היום 🚀';
  } else {
    title.append('🎯 היום פתרו ', el('span', 'today-count', playersText(solved)));
  }
  parts.push(title);
  parts.push(el('p', 'today-sub', solved === 0
    ? 'זה הזמן להיות ראשונים!'
    : `מתוך ${played} ששיחקו · מתעדכן בזמן אמת`));

  if (solved > 0) {
    const list = el('ol', 'dist');
    list.setAttribute('aria-label', 'התפלגות לפי מספר ניסיונות');
    distribution.forEach((count, i) => {
      const item = el('li');
      item.setAttribute('aria-label', `${i + 1} ניסיונות: ${count}`);
      const bar = el('span', 'dist-bar', String(count));
      bar.style.setProperty('--w', `${barPercent(count, distribution)}%`);
      if (count) bar.classList.add('filled');
      if (mine === i + 1) bar.classList.add('mine');
      item.append(el('span', 'dist-label', String(i + 1)), bar);
      list.append(item);
    });
    parts.push(list);
  }

  const top = topToday(scores);
  if (top.length) {
    parts.push(el('h4', 'today-top-title', '🏆 המובילים היום'));
    const podium = el('ol', 'lb-list today-top');
    podium.append(...top.map((s, i) => row(i + 1, s.nickname, todayDetail(s), s.uid === myUid, false, true)));
    parts.push(podium);
  }

  const place = placeOf(rankToday(scores), myUid);
  if (place > top.length) parts.push(el('p', 'today-place', `🏅 המקום שלך היום: ${place} מתוך ${solved}`));

  container.replaceChildren(...parts);
  container.hidden = false;
}

function row(rank, name, detail, isMe, gap = false, compact = false) {
  const item = el('li', 'lb-row');
  if (compact) item.classList.add('compact');
  if (isMe) item.classList.add('me');
  if (gap) item.classList.add('gap');
  // השורה שלי מסומנת רק בהדגשה – בלי תוספת גלויה שחותכת את הכינוי; לקוראי מסך – טקסט נסתר
  const nameEl = el('span', 'lb-name', name);
  if (isMe) nameEl.append(el('span', 'visually-hidden', ' (השורה שלך)'));
  item.append(
    el('span', 'lb-rank', MEDALS[rank - 1] ?? String(rank)),
    nameEl,
    el('span', 'lb-detail', detail),
  );
  if (isMe) item.setAttribute('aria-current', 'true');
  return item;
}

const todayDetail = (s) => [
  `${s.attempts}/6`,
  s.hintsUsed ? `💡${s.hintsUsed}` : '',
  `⏱ ${formatTime(s.timeSec)}`,
].filter(Boolean).join(' · ');

/** לוח "היום": טופ 20 פותרים; אם אני מחוץ לטופ – השורה שלי בנפרד בסוף. */
export function renderTodayBoard({ list, note, status }, scores, myUid) {
  note.textContent = 'פחות ניסיונות, אחר כך פחות רמזים, ואז הזמן הקצר.';
  const ranked = rankToday(scores);
  const rows = ranked.slice(0, LEADERBOARD_SIZE)
    .map((s, i) => row(i + 1, s.nickname, todayDetail(s), s.uid === myUid));
  const place = placeOf(ranked, myUid);
  if (place > LEADERBOARD_SIZE) {
    const me = ranked[place - 1];
    rows.push(row(place, me.nickname, todayDetail(me), true, true));
  }
  list.replaceChildren(...rows);

  const mineAny = scores.find((s) => s.uid === myUid);
  if (!ranked.length) {
    status.textContent = 'עוד אין פותרים היום – אולי תהיו ראשונים? 🚀';
  } else if (!mineAny) {
    status.textContent = 'עוד לא שיחקת היום.';
  } else if (!mineAny.solved) {
    status.textContent = 'היום לא הצלחת – מחר יש מילה חדשה 💪';
  } else {
    status.textContent = '';
  }
}

/** לוח "תרגול": שיאי רצף הניצחונות. */
export function renderPracticeBoard({ list, note, status }, players, myUid, myBest) {
  note.textContent = 'שיא רצף ניצחונות ברציפות במצב תרגול.';
  const ranked = rankPractice(players);
  list.replaceChildren(...ranked.map((p, i) => row(
    i + 1,
    p.nickname,
    `🔥 ${p.bestStreak} · ${p.wins} ניצחונות`,
    p.uid === myUid,
  )));
  if (!ranked.length) {
    status.textContent = 'עוד אין שיאים – משחק תרגול אחד ואת/ה בפנים!';
  } else if (!placeOf(ranked, myUid)) {
    status.textContent = myBest ? `השיא שלך: 🔥 ${myBest}` : 'נצחו בתרגול כדי להיכנס ללוח.';
  } else {
    status.textContent = '';
  }
}

export function renderBoardMessage({ list, status }, message) {
  list.replaceChildren();
  status.textContent = message;
}
