// Quick Fire: the opening run of tiny games, a few seconds each. One line to read, one thing to do.
// makeRun() builds the list on the TV, view() draws one on the phone, score() turns what a phone sent into 0..1.
import { esc, shuffle, pick } from './shared.js';
import { ic } from './icons.js';

const HUES = ['#c4391f', '#1c7a5a', '#3d5fc4', '#8a3fa8', '#b8700f', '#0f7f8c', '#b02e62'];
const INKS = [['Red', '#ff4d3d'], ['Green', '#35c46a'], ['Blue', '#4d8dff'], ['Yellow', '#ffd23d']];
const EASY = [
  ['How many days are in a leap year?', '366', '365', '364', '367'], ['Which animal is the tallest?', 'Giraffe', 'Elephant', 'Horse', 'Camel'], ['What is the capital of Canada?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
  ['What is the capital of Jordan?', 'Amman', 'Irbid', 'Aqaba', 'Beirut'], ['What are chickpeas mashed into?', 'Hummus', 'Labneh', 'Baba ghanoush', 'Tabbouleh'], ['How many sides does a hexagon have?', '6', '5', '7', '8'],
  ['Which planet is closest to the sun?', 'Mercury', 'Venus', 'Mars', 'Earth'], ['How many legs does a spider have?', '8', '6', '10', '12'], ['Which is the largest ocean?', 'Pacific', 'Atlantic', 'Indian', 'Arctic'],
  ['What colour do yellow and blue make?', 'Green', 'Orange', 'Purple', 'Brown'], ['How many minutes are in two hours?', '120', '100', '90', '140'], ['Which of these is a dessert?', 'Kunafa', 'Falafel', 'Mansaf', 'Fattoush'],
  ['What leaf is on the Canadian flag?', 'Maple', 'Oak', 'Birch', 'Palm'], ['How many continents are there?', '7', '5', '6', '8'], ['Petra is in which country?', 'Jordan', 'Egypt', 'Lebanon', 'Greece'], ['Which bird cannot fly?', 'Penguin', 'Eagle', 'Parrot', 'Owl']
];
const SHAPES = ['star', 'moon', 'heart', 'leaf', 'crown', 'zap'];
const opts = (right, wrong) => { const o = shuffle([right, ...wrong].map(String)); return [o, o.indexOf(String(right))]; };
// t: kind, say: the one line, s: seconds. ans stays on the TV.
const MAKE = {
  tap: () => ({ say: 'Tap as fast as you can!', s: 6, icon: 'hand' }),
  quiz: () => { const [q, ...a] = pick(EASY), [o, ans] = opts(a[0], a.slice(1)); return { say: q, s: 8, icon: 'circle-help', o, ans }; },
  ink: () => { const [w, c] = shuffle(INKS), o = INKS.map(x => x[0]); return { say: 'Tap the COLOUR, not the word', s: 5, icon: 'eye', word: w[0], ink: c[1], o, ans: o.indexOf(c[0]) }; },
  still: () => ({ say: 'Do NOT touch your phone', s: 5, icon: 'hand' }),
  count: () => { const n = 7 + Math.floor(Math.random() * 9), k = pick(SHAPES), [o, ans] = opts(n, shuffle([n - 2, n - 1, n + 1, n + 2]).slice(0, 3)); return { say: 'How many are on the TV?', s: 7, icon: k, many: k, count: n, o, ans }; },
  odd: () => { const [a, b] = shuffle(SHAPES), ans = Math.floor(Math.random() * 16); return { say: 'Tap the odd one out', s: 6, icon: b, grid: [a, b], at: ans, ans }; },
  five: () => ({ say: 'Tap after exactly 5 seconds', s: 9, icon: 'timer' }),
  few: () => ({ say: 'Pick the side FEWER people pick', s: 7, icon: 'users-round', o: ['Left', 'Right'] }),
  sum: () => { const a = 6 + Math.floor(Math.random() * 14), b = 5 + Math.floor(Math.random() * 14), [o, ans] = opts(a + b, shuffle([a + b - 10, a + b - 1, a + b + 1, a + b + 2, a + b + 10]).slice(0, 3)); return { say: `${a} + ${b} = ?`, s: 6, icon: 'zap', o, ans }; }
};
// opens with tapping, closes on the crowd game; two quiz questions, everything else once
export function makeRun() {
  const mid = shuffle(['quiz', 'ink', 'still', 'count', 'odd', 'five', 'sum']), q0 = [];
  return ['tap', ...mid, 'few'].map((t, i) => { let m = MAKE[t](); for (let k = 0; t === 'quiz' && q0.includes(m.say) && k < 9; k++) m = MAKE[t](); q0.push(m.say); return { t, hue: HUES[i % HUES.length], ...m }; });
}
export const publicPart = m => { const { ans, ...r } = m; return r; };
// got: { pid: {v, at} }, at = how much of the time was left (0..1). Returns { pid: 0..1 } and a line for the TV.
export function score(m, got, ids, name) {
  const out = {}, val = id => got[id]?.v, L = ids.filter(id => got[id] != null), list = a => a.slice(0, 3).map(name).join(', ') + (a.length > 3 ? ` and ${a.length - 3} more` : '');
  if (m.t === 'tap') { const top = Math.max(1, ...L.map(val)), best = L.find(id => val(id) === top); L.forEach(id => out[id] = val(id) / top); return { out, big: best ? `${name(best)} is fastest` : 'Nobody tapped', line: best ? `${top} taps in 6 seconds` : '' }; }
  if (m.t === 'still') { const bad = L.filter(id => val(id) === 0); ids.forEach(id => out[id] = val(id) === 1 ? 1 : 0); return { out, big: bad.length ? `${bad.length} couldn't resist` : 'Nobody moved!', line: bad.length ? list(bad) : 'Impressive' }; }
  if (m.t === 'five') { const off = id => Math.abs(val(id) - 5), s = L.filter(id => val(id) > 0).sort((a, b) => off(a) - off(b)); s.forEach(id => out[id] = Math.max(0, 1 - off(id) / 2)); return { out, big: s.length ? `${name(s[0])} was closest` : 'Nobody tapped', line: s.length ? `${val(s[0]).toFixed(2)} seconds` : '' }; }
  if (m.t === 'few') { const n = [0, 1].map(x => L.filter(id => val(id) === x).length), w = n[0] === n[1] ? null : n[0] < n[1] ? 0 : 1; L.forEach(id => out[id] = w == null ? .5 : val(id) === w ? 1 : 0); return { out, big: w == null ? 'A perfect split' : `${m.o[w]} wins`, line: `Left ${n[0]}, Right ${n[1]}` }; }
  const right = L.filter(id => val(id) === m.ans).sort((a, b) => got[b].at - got[a].at); right.forEach(id => out[id] = .7 + .3 * got[id].at);
  return { out, big: m.t === 'odd' ? right.length ? `${name(right[0])} was fastest` : 'Nobody saw it' : m.o[m.ans], line: `${right.length} of ${ids.length} got it${right.length && m.t !== 'odd' ? `. Fastest: ${name(right[0])}` : ''}` };
}
// what the TV shows while a tiny game runs
export function tvArt(m) {
  if (m.t === 'ink') return `<div class="bzword" style="color:${m.ink}">${m.word}</div>`;
  if (m.t === 'count') { const spots = shuffle(Array.from({ length: 24 }, (_, i) => i)).slice(0, m.count); return `<div class="bzmany">${Array.from({ length: 24 }, (_, i) => `<i style="--r:${Math.round(Math.random() * 60 - 30)}deg">${spots.includes(i) ? ic(m.many) : ''}</i>`).join('')}</div>`; }
  return `<div class="bzicon">${ic(m.icon)}</div>`;
}
// the phone. tell(v) sends the one result; left() is the seconds that remain.
export function view(m) {
  if (m.t === 'tap') return '<button class="bzpad" id="bzpad"><b id="bzn">0</b></button>';
  if (m.t === 'still') return '<button class="bzpad" id="bzpad"><b>Tap me</b><small>Go on. Just once.</small></button>';
  if (m.t === 'five') return '<button class="bzpad" id="bzpad"><b>Now!</b><small>Tap when 5 seconds have passed</small></button>';
  if (m.t === 'odd') return `<div class="bzgrid">${Array.from({ length: 16 }, (_, i) => `<button data-bz="${i}" aria-label="Shape ${i + 1}">${ic(m.grid[i === m.at ? 1 : 0])}</button>`).join('')}</div>`;
  return `${m.t === 'ink' ? `<div class="bzword" style="color:${m.ink}">${m.word}</div>` : ''}<div class="bzopts">${m.o.map((x, i) => `<button data-bz="${i}">${esc(x)}</button>`).join('')}</div>`;
}
export function play(root, m, left, tell, buzz) {
  let done = false; const once = v => { if (done) return; done = true; tell(v); }, pad = root.querySelector('#bzpad'), t0 = performance.now() - Math.max(0, m.s - left()) * 1000, alive = () => root.isConnected;
  root.querySelectorAll('[data-bz]').forEach(b => b.onclick = () => { if (done) return; b.classList.add('on'); root.classList.add('locked'); buzz(25); once(+b.dataset.bz); });
  if (m.t === 'tap') { let n = 0, last = 0; pad.onpointerdown = e => { e.preventDefault(); const t = Date.now(); if (done || t - last < 45) return; last = t; n++; pad.querySelector('b').textContent = n; pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 50); }; setTimeout(() => alive() && once(Math.min(n, 120)), Math.max(0, left() * 1000)); }
  if (m.t === 'still') { pad.onpointerdown = e => { e.preventDefault(); if (done) return; pad.innerHTML = '<b>Caught!</b>'; pad.classList.add('bad'); buzz([80, 40, 200]); once(0); }; setTimeout(() => alive() && once(1), Math.max(0, left() * 1000)); }
  if (m.t === 'five') pad.onpointerdown = e => { e.preventDefault(); if (done) return; const s = Math.round((performance.now() - t0) / 10) / 100; pad.innerHTML = `<b>${s.toFixed(2)}</b><small>seconds</small>`; buzz(40); once(s); };
}
