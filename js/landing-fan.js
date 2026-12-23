// The fan of game cards on the start screen. Tap to flip to the next game; it also turns by itself.
import { ic } from './icons.js';
const GAMES = [
  ['venetian-mask', 'Mafia', 'Find the hidden Mafia', '#e2674a'],
  ['swords', 'Conquest', 'Take over the map', '#7fa6e3'],
  ['paintbrush', 'Sketch Relay', 'Draw, guess, pass it on', '#5fae9a'],
  ['music', 'Guess the Song', 'Name that tune first', '#d9b25f'],
  ['layout-grid', 'Mini Crossword', 'A five-minute puzzle', '#f3ead7'],
  ['drama', 'Charades', 'Act it out in teams', '#c98bb9'],
  ['fingerprint', "Who's That?", 'Guess who it is', '#9cc58a']
];
export function mountFan() {
  document.querySelectorAll('.landing [data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)));
  const fan = document.getElementById('fan'); if (!fan) return;
  fan.innerHTML = GAMES.map(([i, n, s, c]) => `<button class="fcard" type="button" style="--c:${c}" aria-label="${n}: ${s}"><span class="pat"></span>${ic(i)}<span><b>${n}</b><small>${s}</small></span></button>`).join('');
  const cards = [...fan.children], n = cards.length, mid = Math.floor(n / 2);
  let top = 0, t = 0;
  const lay = () => cards.forEach((el, k) => {
    const o = ((k - top + n) % n) - mid;
    el.style.zIndex = 20 - Math.abs(o) * 2;
    el.style.transform = `rotate(${o * 9}deg) translateY(${Math.abs(o) * 10}px)`;
    el.classList.toggle('front', o === 0);
  });
  const next = () => { top = (top + 1) % n; lay(); };
  const auto = () => { clearInterval(t); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) t = setInterval(next, 3200); };
  cards.forEach(el => el.onclick = () => { next(); auto(); });
  lay(); auto();
}
