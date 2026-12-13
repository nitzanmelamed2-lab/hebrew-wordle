// משחק הניחושים – נקודת כניסה. בשלב זה: ניתוב בסיסי בין מסכים.

const SCREENS = ['home', 'game', 'end', 'leaderboard'];

export function showScreen(name) {
  for (const id of SCREENS) {
    document.getElementById(`screen-${id}`).hidden = id !== name;
  }
  window.scrollTo(0, 0);
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-goto]');
  if (target) showScreen(target.dataset.goto);
});

showScreen('home');
