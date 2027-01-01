// On the phone, in the lobby: look through every game night game, see how it plays, and practise the ones you can.
// The same picture cards are used when a team takes its turn to pick the next game.
import { $, $$, esc, ROUNDS, ROUND_CATS } from './shared.js';
import { thumb } from './thumbs.js';
import { HOWTO, howHTML } from './howto.js';
import { mountDemo, LIKE } from './demo.js';
import { isArcade, mountArcade } from './arcade.js';
import { ic } from './icons.js';

const playable = k => ROUNDS[k] && !ROUNDS[k].off;
export function gameCats(only) {
  const seen = new Set();
  return ROUND_CATS.map(c => ({ ...c, types: c.types.filter(k => playable(k) && (!only || only.includes(k)) && !seen.has(k) && seen.add(k)) })).filter(c => c.types.length);
}
const card = (k, attr) => `<button class="bcard" ${attr}="${k}">${thumb(k, ROUNDS[k].name)}<b>${esc(ROUNDS[k].name)}</b></button>`;
export const rowsHTML = (attr, only) => gameCats(only).map(c => `<section class="brow"><h3>${esc(c.name)}</h3><div class="bcards">${c.types.map(k => card(k, attr)).join('')}</div></section>`).join('');

export function browseHTML() {
  return `<details class="browse"><summary>${ic('layout-grid')}<span>Look through the games<small>See how each one plays, and practise while you wait</small></span></summary>${rowsHTML('data-look')}</details>`;
}

// a sheet over the phone screen: what the game is like, a short moving demo, the steps, and a practice run where there is one
let stopDemo = null, arc = null;
function close() { stopDemo?.(); stopDemo = null; arc?.stop?.(); arc = null; $('#bsheet')?.remove(); }
export function openGame(k, { color = '#d9b25f', pick = null, soft = false } = {}) {
  close();
  const v = ROUNDS[k], practice = isArcade(k), like = LIKE[k];
  document.body.insertAdjacentHTML('beforeend', `<div class="bsheet" id="bsheet" role="dialog" aria-label="${esc(v.name)}"><div class="bsheet-in">
    <button class="bclose" aria-label="Close">${ic('x')}</button>
    <div class="bhead">${thumb(k, v.name)}<div><h2>${esc(v.name)}</h2><p>${esc(like || v.blurb)}</p></div></div>
    ${practice ? `<p class="kicker">Practice run, it doesn't count</p><canvas id="bprac" class="arc" aria-label="Practice ${esc(v.name)}"></canvas>` : like ? `<div class="i2-demo sm" id="bdemo"></div>` : ''}
    ${HOWTO[k] ? howHTML(k, true, soft) : ''}
    ${pick ? `<button class="btn big" id="bpick">${ic('check')}Pick ${esc(v.name)}</button>` : ''}
  </div></div>`);
  $('#bsheet .bclose').onclick = close;
  $('#bsheet').onclick = e => { if (e.target.id === 'bsheet') close(); };
  if (practice) arc = mountArcade(k, $('#bprac'), { seed: 7 + Math.floor(Math.random() * 90), color });
  else if (like) stopDemo = mountDemo(k, $('#bdemo'), { small: true });
  if (pick) $('#bpick').onclick = () => { close(); pick(k); };
}
export function wireBrowse(root, opts = {}) {
  $$('[data-look]', root).forEach(b => b.onclick = () => openGame(b.dataset.look, opts));
}
export const closeBrowse = close;
