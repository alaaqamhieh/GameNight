// The captain games: short races, a different one each night. The first ones across the line lead the teams.
// Each phone works out its own progress and only reports it now and then, so 25 people can race at once.
import { fx } from './fx.js';
import { tapMeter, meterHTML } from './taps.js';
const buzz = p => navigator.vibrate?.(p);
export const CAPGAMES = {
  run: { name: 'Race to the Finish', icon: 'flag', how: 'Tap your phone as fast as you can.' },
  light: { name: 'Stop on Red', icon: 'hand', how: 'Green: tap to run. Red: stop. Tap on red and you go backwards.' },
  feet: { name: 'Left, Right, Left', icon: 'footprints', how: 'Tap left, then right, then left. Take turns or you trip.' },
  nums: { name: 'One to Twenty', icon: 'hash', how: 'Tap the numbers in order, from 1 to 20.' }
};
// a different game every time: goes through all of them before one comes back
export function nextCapGame() {
  const all = Object.keys(CAPGAMES); let seen = []; try { seen = JSON.parse(localStorage.getItem('mr-capgames') || '[]'); } catch {}
  let left = all.filter(k => !seen.includes(k)); if (!left.length) { left = all.filter(k => k !== seen.at(-1)); seen = []; }
  const k = seen.length || left.length < all.length ? left[Math.floor(Math.random() * left.length)] : 'run';
  try { localStorage.setItem('mr-capgames', JSON.stringify([...seen, k])); } catch {} return k;
}
const WAIT = 4;
export const capHTML = g => g === 'nums' ? '<div class="cgbox nums" id="cgbox"><b id="cgbig">4</b><div class="cggrid" id="cggrid"></div><i class="cgbar"><u id="cgfill"></u></i></div>'
  : g === 'feet' ? '<div class="cgbox feet" id="cgbox"><b id="cgbig">4</b><div class="cgfeet"><button data-f="0">LEFT</button><button data-f="1">RIGHT</button></div><i class="cgbar"><u id="cgfill"></u></i></div>'
    : `<div class="cgbox ${g}" id="cgbox"><b id="cgbig">4</b><small id="cgsmall"></small><i class="cgbar"><u id="cgfill"></u></i></div>${g === 'run' ? meterHTML : ''}`;
// n: how many race. clock(): seconds since the step began. tell(kind, value)
export function capPlay(g, n, clock, tell) {
  const box = document.getElementById('cgbox'), big = document.getElementById('cgbig'), small = document.getElementById('cgsmall'), fill = document.getElementById('cgfill'), gap = n > 12 ? 2000 : 900;
  let x = 0, dead = false, on = false, sent = 0, foot = -1, next = 1, frozen = 0, green = true, flip = 0, f = 0;
  const go = d => { x = Math.max(0, Math.min(1, x + d)); fill.style.width = `${x * 100}%`; if (x >= .9999 && !dead) { dead = true; box.classList.add('done'); big.textContent = 'Finished!'; buzz([60, 40, 160]); fx.sound('hold'); tell('fin'); } };
  const hit = () => { box.classList.add('hit'); setTimeout(() => box.classList.remove('hit'), 60); }, bad = () => { buzz([90, 40, 90]); box.classList.add('bad'); setTimeout(() => box.classList.remove('bad'), 350); };
  box.oncontextmenu = e => e.preventDefault();
  if (g === 'nums') { const grid = document.getElementById('cggrid'), a = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - .5); grid.innerHTML = a.map(v => `<button data-c="${v}">${v}</button>`).join('');
    grid.onpointerdown = e => { e.preventDefault(); const b = e.target.closest('button'); if (!b || !on || dead || Date.now() < frozen) return; if (+b.dataset.c === next) { b.classList.add('ok'); next++; hit(); go(.05); if (!dead) big.textContent = `Find ${next}`; } else { frozen = Date.now() + 900; bad(); } }; }
  else if (g === 'feet') box.querySelectorAll('[data-f]').forEach(b => b.onpointerdown = e => { e.preventDefault(); if (!on || dead || Date.now() < frozen) return; const k = +b.dataset.f; if (k === foot) { frozen = Date.now() + 500; go(-.03); bad(); big.textContent = 'You tripped!'; return; } foot = k; hit(); big.textContent = k ? 'Left!' : 'Right!'; go(1 / 70); });
  else { const M = tapMeter(box, () => on && !dead); box.onpointerdown = e => { e.preventDefault(); const t = Date.now(); if (!M.hit(e)) return; if (g === 'light' && !green) { if (t - flip > 250) { go(-.08); bad(); small.textContent = 'Red! You slid back.'; } return; } hit(); go(1 / (g === 'light' ? 60 : 85)); if (g === 'run' && !dead) big.textContent = M.n; }; }
  const step = () => {
    if (dead || !box.isConnected) return; const s = clock() - WAIT, t = Date.now();
    if (s < 0) big.textContent = Math.ceil(-s);
    else if (!on) { on = true; flip = t; box.classList.add('go'); buzz(80); big.textContent = g === 'nums' ? 'Find 1' : g === 'feet' ? 'Left!' : g === 'light' ? 'Run!' : 'Tap!'; }
    if (on && g === 'light' && t - flip > (green ? 1300 + Math.random() * 1500 : 900 + Math.random() * 900)) { green = !green; flip = t; box.classList.toggle('red', !green); big.textContent = green ? 'Run!' : 'STOP!'; small.textContent = ''; buzz(green ? 30 : 60); }
    if (on && t - sent > gap) { sent = t; tell('pos', Math.round(x * 100) / 100); }
    f = requestAnimationFrame(step);
  };
  f = requestAnimationFrame(step);
  return { shove() { if (dead || !on) return; go(-.06); bad(); if (small) small.textContent = 'Somebody tripped you!'; }, stop() { dead = true; cancelAnimationFrame(f); } };
}
