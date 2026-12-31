// The show before the show: players make an entrance on the TV as they join, and Start opens with the curtain, not a menu.
import { esc } from './shared.js';
import { buddy } from './juice.js';
import { fx } from './fx.js';
import { ic } from './icons.js';
import { sound as snd } from './show.js';

const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const LINES = ['is in the building', 'came to win', 'is already trash talking', 'did not come to make friends', 'has entered the arena', 'looks way too confident', 'wants the crown', 'is feeling dangerous', 'brought snacks and revenge', 'trained all year for this', 'just raised the pressure', 'is here for the drama'];
let bag = [], queue = [], busy = 0;
const line = () => { if (!bag.length) bag = LINES.slice().sort(() => Math.random() - .5); return bag.pop(); };

// moving lights behind the screen; on for the show moments, off while people play
export function beams(on) {
  let b = document.querySelector('.beams');
  if (!b) { if (!on) return; b = document.createElement('div'); b.className = 'beams'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i><i></i><i></i><i></i>'; document.body.prepend(b); }
  b.classList.toggle('on', !!on);
}

export function enter(p) { queue.push(p); if (!busy) nextIn(); }
export function clearEntrances() { queue = []; document.querySelector('.entr')?.remove(); }
function nextIn() {
  document.querySelector('.entr')?.remove();
  if (!queue.length) { busy = 0; return; }
  busy = 1; const many = queue.length > 2, ps = queue.splice(0, many ? 5 : 1), el = document.createElement('div');
  el.className = 'entr' + (many ? ' many' : ''); el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="entr-b">${ps.map((p, i) => `<span style="--i:${i}">${buddy(p, 'happy')}</span>`).join('')}</div><div class="entr-t"><b>${esc(many ? ps.map(p => p.name).join(', ') : ps[0].name)}</b><small>${many ? 'have entered the arena' : line()}</small></div>`;
  document.body.append(el); snd.hit(.45);
  setTimeout(nextIn, many ? 2300 : 1900);
}

// about ten seconds: how many players, how many teams, one winner, then the name of the show
export function opening({ app, players, teams, done }) {
  clearEntrances();
  if (reduce) return done();
  const beats = [[600, `<small>Tonight</small>`], [1900, `<b>${players.length}</b><small>${players.length === 1 ? 'player' : 'players'}</small>`], teams > 1 && [3600, `<b>${teams}</b><small>teams</small>`], [teams > 1 ? 5300 : 3600, '<b>1</b><small>winner</small>']].filter(Boolean);
  const T = beats[beats.length - 1][0] + 1900, ids = []; let over = false;
  const show = players.slice(0, 30);
  app.innerHTML = `<main class="opening"><div class="op-w" id="opw"></div><div class="op-crew" style="--n:${Math.max(8, Math.ceil(show.length / (show.length > 14 ? 2 : 1)))}">${show.map((p, i) => `<span style="--i:${i}">${buddy(p)}</span>`).join('')}</div><button class="btn ghost op-skip" data-next>${ic('skip-forward')}Skip</button></main>`;
  beams(true);
  const at = (ms, f) => ids.push(setTimeout(() => { if (!over) f(); }, ms));
  const put = (html, cls = '') => { const w = document.getElementById('opw'); if (w) w.innerHTML = `<div class="op-b ${cls}">${html}</div>`; };
  const end = () => { if (over) return; over = true; ids.forEach(clearTimeout); try { snd.stopRiser(); } catch {} done(); };
  snd.heart(.2);
  beats.forEach(([ms, html], i) => at(ms, () => { put(html); snd.hit(.5 + i * .2); snd.riser(i / beats.length); }));
  at(T, () => { snd.stopRiser(); put('<b class="op-name">Midnight Rounds</b><small>Let the show begin</small>', 'big'); document.querySelector('.op-crew')?.classList.add('jump'); snd.hit(1.2); snd.crowd(5, .2); fx.confetti(2500); });
  at(T + 3800, end);
  app.querySelector('.op-skip').onclick = end;
  return end;
}
