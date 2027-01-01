import { ic } from './icons.js';
// Shared helpers for host and phones
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const uid = (n = 8) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const fmt = n => Number(n).toLocaleString('en-US');
export const hide = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).split('').reverse().join('');
export const unhide = s => JSON.parse(decodeURIComponent(escape(atob(s.split('').reverse().join('')))));
export const decodeHTML = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };

export { PICK as AVATARS } from './icons.js';
export const TEAM_COLORS = ['#e07a5f', '#d9b25f', '#7fb8a4', '#b7a3e0', '#e7a6b8', '#9cc98a'];
// a new room deals from this pool at random; Abu Shanab has recorded lines for every one of them
export const TEAM_NAMES = ['Team Abu Shalab', 'Chicken Mansaf Team', 'Aura Farmers', 'Sigma Shawarma', 'Delulu Nation', 'Habibi Rizz', '67 Squad', 'Nashama No Cap', 'Touch Grass FC', 'Khalto Approved', 'Side Quest Crew', 'Emotional Damage'];
export const NAME_MAX = 20;
// swap a team's name wherever it is on screen, without redrawing (which would restart animations and clear typing)
export function swapText(root, from, to) { if (!root || !from || from === to) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (n.data.includes(from)) n.data = n.data.split(from).join(to); } }

export const ROUNDS = {
  trivia: { name: 'Trivia Ladder', blurb: 'Fast and right wins.', dur: 20, n: 8 },
  hilo: { name: 'Higher or Lower', blurb: 'Pick the winner.', dur: 12, n: 6 },
  ballpark: { name: 'Ballpark', blurb: 'Closest guess gets the most points.', dur: 25, n: 5 },
  pin: { name: 'Pin Drop', blurb: 'Pin it on the map.', dur: 30, n: 5 },
  emoji: { name: 'Emoji Decode', blurb: 'Decode the emojis.', dur: 40, n: 6 },
  gibberish: { name: 'Gibberish', blurb: 'Say it out loud.', dur: 45, n: 6 },
  lock: { name: 'Letter Lock', blurb: 'Guess the word in 6 tries.', dur: 150, n: 1 },
  groups: { name: 'Four by Four', blurb: 'Find the 4 groups.', dur: 150, n: 1 },
  wheel: { name: 'Letter Wheel', blurb: 'Use the middle letter.', dur: 90, n: 1 },
  stack: { name: 'Stack Up', blurb: 'Tap to stack the tallest tower.', dur: 60, n: 1, arcade: true },
  dash: { name: 'Dash and Duck', blurb: 'Jump and duck. It speeds up.', dur: 60, n: 1, arcade: true },
  tiles: { name: 'Tile Tap', blurb: 'Tap the falling tiles in time.', dur: 60, n: 1, arcade: true },
  flap: { name: 'Flap Through', blurb: 'Tap to fly through the gaps.', dur: 60, n: 1, arcade: true },
  reflex: { name: 'Lightning Reflex', blurb: 'Tap the moment it flashes gold.', dur: 45, n: 1, arcade: true, off: true }, // retired: Alaa didn't like it
  dodge: { name: 'Lane Dodge', blurb: 'Swipe to dodge, grab the coins.', dur: 60, n: 1, arcade: true },
  guard: { name: 'Goal Guard', blurb: 'Guard your goal. Last one standing wins.', dur: 150, n: 1, live: true },
  bumper: { name: 'Bumper Blast', blurb: 'Push everyone off the edge.', dur: 0, n: 1, live: true, rounds: 5 },
  soccer: { name: 'Table Soccer', blurb: 'Two teams, one ball.', dur: 240, n: 1, live: true, off: true }, // retired: Alaa asked to remove it
  race: { name: 'Grand Prix', blurb: 'Drive, boost and stay on the road.', dur: 0, n: 1, live: true },
  rope: { name: 'Pull the Rope', blurb: 'Tap fast to drag them over the line.', dur: 0, n: 1, live: true, rounds: 3 },
  pong: { name: 'Table Tennis', blurb: 'A knockout tournament. Lose and you\'re out.', dur: 0, n: 1, live: true },
  trails: { name: 'Light Trails', blurb: "Steer your line. Don't hit any line.", dur: 0, n: 1, live: true, rounds: 5, off: true },
  trail: { name: 'Theme Trail', blurb: 'Trace the hidden theme words.', dur: 180, n: 1 },
  mini: { name: 'Mini Crossword', blurb: 'A small crossword. Fill every square from the clues.', dur: 120, n: 1 },
  sudoku: { name: 'Sudoku', blurb: 'Fill the grid. Every number once per row, column and box.', dur: 180, n: 1 },
  target: { name: 'Number Target', blurb: 'Combine the numbers to hit the target.', dur: 90, n: 4, off: true }, // retired: Alaa didn't like it
  spell: { name: 'Spelling Bee', blurb: 'Hear it. Spell it.', dur: 40, n: 5 },
  whos: { name: "Who's That?", blurb: 'Guess who it is, spot the lie', dur: 25, n: 6 },
  buzz: { name: 'Buzz In', blurb: 'First to buzz answers.', dur: 0, n: 6, off: true }, // the host had to judge it, so it is retired
  song: { name: 'Guess the Song', blurb: 'Clips get longer. Guess early!', dur: 0, n: 6 },
  clues: { name: 'Clue Climb', blurb: 'Guess early, score big.', dur: 50, n: 5 },
  street: { name: 'Street Scout', blurb: 'Walk around. Where are you?', dur: 90, n: 5 },
  culture: { name: 'Culture Trail', blurb: 'Which country?', dur: 40, n: 5 }
};
// Groups for the round picker, in the order shown. Each round sits in one group.
export const ROUND_CATS = [
  { key: 'know', name: 'Trivia and knowledge', icon: 'circle-help', blurb: 'Answer on your phone. Right and fast scores the most.', types: ['trivia', 'hilo', 'ballpark', 'clues', 'whos', 'buzz'] },
  { key: 'map', name: 'Map and travel', icon: 'globe', blurb: 'Guess the place from a map, a street or a culture.', types: ['pin', 'street', 'culture'] },
  { key: 'words', name: 'Words and spelling', icon: 'type', blurb: 'Letters, words and spelling, at your own pace.', types: ['lock', 'wheel', 'spell'] },
  { key: 'decode', name: 'Say it and hear it', icon: 'ear', blurb: 'Read emojis, say silly sounds out loud, name the song.', types: ['emoji', 'gibberish', 'song'] },
  { key: 'puzzle', name: 'Puzzles', icon: 'puzzle', blurb: 'One bigger puzzle each. Solve it before time runs out.', types: ['mini', 'groups', 'trail', 'target', 'sudoku'] },
  { key: 'arcade', name: 'Quick reflexes', icon: 'gamepad-2', blurb: 'Everyone plays a short action game on their own phone. Best score wins.', types: ['stack', 'dash', 'tiles', 'flap', 'dodge', 'reflex'] },
  { key: 'live', name: 'All at once on the TV', icon: 'users-round', blurb: 'Everyone plays together on the big screen and steers with their phone.', types: ['race', 'bumper', 'rope', 'pong', 'guard', 'soccer', 'trails'] }
];
export const STAGE_PTS = [1000, 800, 600, 450, 300, 200];
export const SONG_CLIPS = [1, 2, 4, 7, 11, 16];
export const EARLY = [1, .85, .7, .6, .5];

// Small drawn badge per round (no emoji)
const ROUND_ICON = { race: 'flag', rope: 'hand', pong: 'circle-dot', mini: 'grid-2x2', guard: 'shield-half', bumper: 'car', soccer: 'goal', trails: 'spline', trail: 'waypoints', stack: 'layers', dash: 'footprints', tiles: 'piano', flap: 'bird', reflex: 'zap', dodge: 'arrow-left-right', sudoku: 'grid-3x3', target: 'calculator', spell: 'volume-2', trivia: 'circle-help', hilo: 'arrow-up-down', ballpark: 'target', pin: 'map-pin', emoji: 'smile', gibberish: 'message-circle', lock: 'lock', groups: 'layout-grid', wheel: 'hexagon', whos: 'users-round', buzz: 'bell', song: 'music', clues: 'list-ordered', street: 'footprints', culture: 'globe' };
export function badge(type, size = 64) {
  return `<span class="rbadge" style="width:${size}px;height:${size}px">${ic(ROUND_ICON[type] || 'star')}</span>`;
}

// ---------- matching ----------
// Arabic: drop harakat and tatweel, fold alef/yaa/taa marbuta variants, Arabic-Indic digits to 0-9.
export function normAr(s) {
  return s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0629/g, '\u0647').replace(/\u0649/g, '\u064A').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A')
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x6F0));
}
export function norm(s) {
  return normAr(String(s || '').toLowerCase()).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9\u0621-\u064A ]/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim();
}
export function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
export function matches(guess, answers) {
  const g = norm(guess).replace(/ /g, ''); if (!g) return false;
  return answers.some(a => {
    const t = norm(a).replace(/ /g, '');
    if (!t) return false;
    if (g === t) return true;
    if (t.length >= 5 && g.includes(t)) return true;
    return lev(g, t) <= Math.max(1, Math.floor(t.length * 0.2));
  });
}

// Typing the gibberish back letter for letter is not an answer, even when it is spelled close to the real phrase.
export function copied(guess, gib, answers) {
  const sq = s => norm(s).replace(/ /g, ''), g = sq(guess);
  return g === sq(gib) && !answers.some(a => sq(a) === g);
}

// ---------- geo ----------
export function km(lat1, lon1, lat2, lon2) {
  const R = 6371, r = Math.PI / 180;
  const a = Math.sin((lat2 - lat1) * r / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lon2 - lon1) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// ---------- scoring ----------
export const speedPts = (ms, dur) => Math.round(500 * Math.max(0, 1 - ms / (dur * 1000)));
export function ballparkPts(g, a) {
  if (!isFinite(g)) return 0;
  if (a >= 1500 && a <= 2100) return Math.max(0, Math.round(1000 - Math.abs(g - a) * 25));
  if (g <= 0) return 0;
  const r = Math.min(g, a) / Math.max(g, a);
  return Math.round(1000 * r * r);
}
// Tough scoring (the default): doing badly earns 0. Friendly (S.soft) keeps the older, kinder points.
export const pinPts = (d, soft) => soft ? Math.round(1000 * Math.exp(-d / 2500)) : d > 2000 ? 0 : Math.round(1000 * Math.exp(-d / 1000));
// Culture Trail: anywhere in the right country is full points. Outside it, closeness to its middle, never more than 600 and 0 past 1,500 km.
export const culturePts = (inside, d) => inside ? 1000 : d > 1500 ? 0 : Math.min(600, pinPts(d));
// Action games: 500 for 1st, stepping down. Tough pays the top half of the room only. place counts from 0, n = how many played.
export const placeScore = (place, n, soft) => {
  if (soft) return Math.max(60, Math.round(500 * (1 - place / Math.max(2, n))));
  const paid = Math.ceil(n / 2); return place < paid ? Math.round(500 * (1 - place / paid)) : 0;
};
// Street Scout: points grow fast as you get close, so the right street beats the right city, which beats the right country.
// About 950 on the spot, 760 at 1 km, 640 at 5 km, 410 at 100 km, 230 at 1,000 km, 0 beyond that (Friendly: 0 on the far side of the world).
export const streetPts = (d, soft) => !soft && d > 1000 ? 0 : Math.round(1000 * Math.max(0, 1 - Math.log10(1 + d / .05) / Math.log10(1 + 20000 / .05)));
export const STREET_BONUS = [300, 200, 100];
export const distTxt = d => d < 1 ? `${Math.max(10, Math.round(d * 100) * 10)} m` : d < 10 ? `${d.toFixed(1)} km` : `${fmt(Math.round(d))} km`;

// Letter Lock: returns string of 'c' (right spot), 'p' (in word), 'x' (absent)
export function lockEval(guess, ans) {
  const res = Array(5).fill('x'), left = {};
  for (let i = 0; i < 5; i++) { if (guess[i] === ans[i]) res[i] = 'c'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
  for (let i = 0; i < 5; i++) if (res[i] !== 'c' && left[guess[i]]) { res[i] = 'p'; left[guess[i]]--; }
  return res.join('');
}
export const wheelPts = w => (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0);

// ---------- team play ----------
// How a team's points are counted in each round. Teams can be uneven, so points are never added up.
// best: rounds where you have to know or work out one answer, so one person cracking it is enough
// buzz: first to buzz, in full
// team: tap-a-choice rounds. One answer per team: teammates see each other's picks live and talk it out (see "team picks" in host.js)
// average: the team total divided by its players, for action games, where everyone's play counts
// Everyone gets the same question, so telling a teammate the answer must never pay: with best a copy adds nothing, and with team everyone sees the picks anyway.
const BEST = ['emoji', 'gibberish', 'clues', 'song', 'spell', 'ballpark', 'pin', 'street', 'culture', 'target'];
// board: one puzzle for the whole team (see team-board.js). Everyone works on it from their own phone
const BOARD = ['lock', 'groups', 'wheel', 'trail', 'mini', 'sudoku'];
const TEAM_BY = { ...Object.fromEntries(BEST.map(k => [k, 'best'])), ...Object.fromEntries(BOARD.map(k => [k, 'board'])), trivia: 'team', hilo: 'team', whos: 'team', buzz: 'buzz' };
export const teamBy = type => TEAM_BY[type] || 'average';
export const teamRule = (type, lockBy, soft) => ({
  best: "Best answer counts: your team gets its top player's points.",
  team: `One answer per team. You see your teammates' picks live. Everyone can lock in. It counts once more than half lock the same answer${lockBy === 'auto' ? '' : ', or when your captain locks'}, and faster scores more.`,
  board: `One puzzle for the whole team. Every move shows up on all your phones.${type === 'lock' ? ' Take turns: after your try, a teammate goes next.' : ''}`,
  buzz: 'A right answer gives your team the full points.',
  average: `Everyone counts: your team's total is divided by its number of players.${soft ? '' : ' The last team gets 0.'}`
})[teamBy(type)];

// Knocked out: you keep playing, earn nothing, and win your way back in. In games with right and wrong answers one right answer does it,
// in a shared team puzzle one right move does, everywhere else it's a finish in the top half. This is the only rule, so the TV and the phones say the same words.
const ONE_RIGHT = ['trivia', 'hilo', 'emoji', 'gibberish', 'clues', 'song', 'whos', 'spell', 'buzz', 'lock'];
export const koWay = type => !type ? 'Win your way back in the next game.' : type === 'lock' ? 'Try a word. If your team gets it, you\'re back in.' : teamBy(type) === 'board' ? 'One right move for your team and you\'re back in.' : ONE_RIGHT.includes(type) ? 'One right answer and you\'re back in.' : 'Finish in the top half and you\'re back in.';
export const koBack = (type, res, id) => { const r = res[id]; if (!r || r.author) return false; if (ONE_RIGHT.includes(type) || teamBy(type) === 'board') return !!r.ok; const all = Object.values(res).filter(x => !x.author); if (r.rk != null) return r.rk < all.length / 2; return r.pts > 0 && all.filter(x => x.pts > r.pts).length < all.length / 2; };
