// Quick Fire: the opening run of tiny games, a few seconds each. One line to read, one thing to do.
// makeRun() builds the list on the TV, view() draws one on the phone, score() turns what a phone sent into 0..1.
import { esc, shuffle, pick } from './shared.js';
import { ic } from './icons.js';
import { tapMeter, meterHTML } from './taps.js';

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
const MANY = { star: 'stars', moon: 'moons', heart: 'hearts', leaf: 'leaves', crown: 'crowns', zap: 'lightning bolts' };
// t: kind, say: the one line, tip: how it works, s: seconds. ans stays on the TV.
const MAKE = {
  tap: () => ({ say: 'Tap as fast as you can!', tip: 'Every tap counts. Most taps wins.', s: 6, icon: 'hand' }),
  quiz: () => { const [q, ...a] = pick(EASY), [o, ans] = opts(a[0], a.slice(1)); return { say: q, tip: 'Right and fast wins.', s: 8, icon: 'circle-help', o, ans }; },
  ink: () => { const [w, c] = shuffle(INKS), o = INKS.map(x => x[0]); return { say: 'What colour are the letters?', tip: "Don't read the word. Look at its colour.", s: 6, icon: 'eye', word: w[0], ink: c[1], o, ans: o.indexOf(c[0]) }; },
  still: () => ({ say: "Don't touch the button!", tip: 'Hold your phone and do nothing for 5 seconds.', s: 5, icon: 'hand' }),
  count: () => { const n = 5 + Math.floor(Math.random() * 8), [k, x, y] = shuffle(SHAPES), [o, ans] = opts(n, shuffle([n - 2, n - 1, n + 1, n + 2]).slice(0, 3)); return { say: `How many ${MANY[k]} are on the TV?`, tip: `Count only the ${MANY[k]}. Answer on your phone.`, s: 9, icon: k, many: [k, x, y], count: n, o, ans }; },
  odd: () => { const [a, b] = shuffle(SHAPES), ans = Math.floor(Math.random() * 16); return { say: 'Find the one that is different', tip: 'Look at your phone. One shape is not like the others.', s: 7, icon: b, grid: [a, b], at: ans, ans }; },
  five: () => ({ say: 'Tap when 5 seconds have passed', tip: 'Count in your head from GO. Closest to 5.00 wins.', s: 9, icon: 'timer' }),
  few: () => ({ say: 'Pick the side FEWER people will pick', tip: 'Left or right? Only the smaller side scores.', s: 8, icon: 'users-round', o: ['Left', 'Right'] }),
  sum: () => { const a = 6 + Math.floor(Math.random() * 14), b = 5 + Math.floor(Math.random() * 14), [o, ans] = opts(a + b, shuffle([a + b - 10, a + b - 1, a + b + 1, a + b + 2, a + b + 10]).slice(0, 3)); return { say: `${a} + ${b} = ?`, tip: 'Right and fast wins.', s: 7, icon: 'zap', o, ans }; }
};
// opens with tapping, closes on the crowd game; two quiz questions, everything else once
export function makeRun() {
  const mid = shuffle(['quiz', 'ink', 'still', 'count', 'odd', 'five', 'sum']), q0 = [];
  return ['tap', ...mid, 'few'].map((t, i) => { let m = MAKE[t](); for (let k = 0; t === 'quiz' && q0.includes(m.say) && k < 9; k++) m = MAKE[t](); q0.push(m.say); return { t, hue: HUES[i % HUES.length], ...m }; });
}
export const publicPart = m => { const { ans, ...r } = m; return r; };
// got: { pid: {v, at} }, at = how much of the time was left (0..1). Returns { pid: 0..1 }, the answer and a line for the TV,
// rows = the people to show with what they did, v = what everyone did and rk = their place, for their own phone.
export function score(m, got, ids, name) {
  const out = {}, val = id => got[id]?.v, L = ids.filter(id => got[id] != null), v = {}, rk = {}, list = a => a.slice(0, 3).map(name).join(', ') + (a.length > 3 ? ` and ${a.length - 3} more` : '');
  L.forEach(id => v[id] = val(id));
  const place = s => s.forEach((id, i) => rk[id] = i && val(id) === val(s[i - 1]) ? rk[s[i - 1]] : i + 1), end = r => ({ out, v, rk, of: L.length, ...r });
  if (m.t === 'tap') { const s = L.filter(id => val(id) > 0).sort((a, b) => val(b) - val(a)), top = Math.max(1, val(s[0]) || 0), avg = s.length ? Math.round(s.reduce((a, id) => a + val(id), 0) / s.length) : 0; L.forEach(id => out[id] = val(id) / top); place(s); return end({ big: s.length ? `${name(s[0])}: ${top} taps` : 'Nobody tapped', line: s.length > 1 ? `The room averaged ${avg} taps in 6 seconds` : '', rows: s.map(id => [id, `${val(id)}`]) }); }
  if (m.t === 'still') { const bad = L.filter(id => val(id) === 0), good = L.filter(id => val(id) === 1); good.forEach(id => out[id] = 1); return end({ big: bad.length ? `${bad.length} touched it!` : 'Nobody touched it!', line: bad.length ? `${good.length} of ${ids.length} kept still. Caught:` : 'Points for everyone', rows: bad.map(id => [id, 'Caught']), sad: 1 }); }
  if (m.t === 'five') { const off = id => Math.abs(val(id) - 5), s = L.filter(id => val(id) > 0).sort((a, b) => off(a) - off(b)); s.forEach(id => out[id] = Math.max(0, 1 - off(id) / 2)); place(s); return end({ big: s.length ? `${name(s[0])}: ${val(s[0]).toFixed(2)} seconds` : 'Nobody tapped', line: s.length ? 'Closest to 5.00' : '', rows: s.map(id => [id, val(id).toFixed(2)]) }); }
  if (m.t === 'few') { const n = [0, 1].map(x => L.filter(id => val(id) === x)), w = n[0].length === n[1].length ? null : n[0].length < n[1].length ? 0 : 1; L.forEach(id => out[id] = w == null ? .5 : val(id) === w ? 1 : 0); return end({ win: w, big: w == null ? 'A perfect tie!' : `${m.o[w]} wins`, line: `${n[0].length} picked left, ${n[1].length} picked right${w == null ? '. Half points for everyone' : `. The smaller side scores`}`, rows: (w == null ? L : n[w]).map(id => [id, '']) }); }
  const right = L.filter(id => val(id) === m.ans).sort((a, b) => got[b].at - got[a].at); right.forEach(id => out[id] = .7 + .3 * got[id].at); place(right);
  const A = m.o?.[m.ans], big = m.t === 'count' ? `${A} ${MANY[m.many[0]]}` : m.t === 'sum' ? m.say.replace('?', A) : m.t === 'odd' ? 'There it is!' : A;
  return end({ ans: m.ans, big, line: `${m.t === 'ink' ? `The word said ${m.word}, but the letters were ${A.toLowerCase()}. ` : ''}${right.length ? `${right.length} of ${ids.length} got it. Fastest first:` : 'Nobody got it'}`, rows: right.map(id => [id, '']) });
}
// one person's result, for their own phone: [headline, detail]
export function mine(m, r, id) {
  const v = r.v?.[id], ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), k = r.rk?.[id], pl = k ? `${ord(k)} of ${r.of}` : '';
  if (v == null) return ['Too late', m.t === 'tap' || m.t === 'five' ? r.big : `Answer: ${r.big}`];
  if (m.t === 'tap') return [`${v} taps`, `${pl}${pl ? '. ' : ''}Best: ${r.big}`];
  if (m.t === 'five') return [`${v.toFixed(2)} seconds`, `${v === 5 ? 'Perfect!' : `${Math.abs(v - 5).toFixed(2)} too ${v < 5 ? 'early' : 'late'}.`} ${pl}`];
  if (m.t === 'still') return v ? ['You kept still', 'Well done'] : ['Caught!', 'You touched the button'];
  if (m.t === 'few') return [r.win == null ? 'A tie' : v === r.win ? 'Good choice!' : 'Too crowded', `You picked ${m.o[v].toLowerCase()}. ${r.big}`];
  const A = m.t === 'odd' ? '' : r.big;
  return v === r.ans ? ['Correct!', `${A}${A ? '. ' : ''}You were ${ord(k)} to get it`] : ['Not this time', m.t === 'odd' ? 'It was another one. See the TV' : `You said ${m.o[v]}. It was ${m.o[r.ans]}`];
}
// what the TV shows while a tiny game runs
export function tvArt(m) {
  if (m.t === 'ink') return `<div class="bzword" style="color:${m.ink}">${m.word}</div>`;
  if (m.t === 'count') { // the shapes to count, mixed with a few of two other kinds
    const extra = Math.min(24 - m.count, 9), cells = shuffle([...Array(m.count).fill(m.many[0]), ...Array.from({ length: extra }, (_, i) => m.many[1 + i % 2]), ...Array(24 - m.count - extra).fill('')]);
    return `<div class="bzmany">${cells.map(k => `<i class="${k === m.many[0] ? 'hit' : ''}" style="--r:${Math.round(Math.random() * 60 - 30)}deg">${k ? ic(k) : ''}</i>`).join('')}</div>`;
  }
  return `<div class="bzicon">${ic(m.icon)}</div>`;
}
// what the TV shows with the answer
export function tvAnswer(m, ans) {
  if (m.t === 'ink') return `<div class="bzword small" style="color:${m.ink}">${m.word}</div>`;
  if (m.t === 'odd') return `<div class="bzodd">${Array.from({ length: 16 }, (_, i) => `<i class="${i === ans ? 'hit' : ''}">${ic(m.grid[i === ans ? 1 : 0])}</i>`).join('')}</div>`;
  return '';
}
// the phone. tell(v) sends the one result; left() is the seconds that remain.
export function view(m) {
  if (m.t === 'tap') return '<button class="bzpad" id="bzpad"><b id="bzn">0</b></button>' + meterHTML;
  if (m.t === 'still') return '<button class="bzpad" id="bzpad"><b>Tap me</b><small>Go on. Nobody will know.</small></button>';
  if (m.t === 'five') return '<button class="bzpad" id="bzpad"><b>Tap at 5</b><small>Count in your head</small></button>';
  if (m.t === 'odd') return `<div class="bzgrid">${Array.from({ length: 16 }, (_, i) => `<button data-bz="${i}" aria-label="Shape ${i + 1}">${ic(m.grid[i === m.at ? 1 : 0])}</button>`).join('')}</div>`;
  return `${m.t === 'ink' ? `<div class="bzword" style="color:${m.ink}">${m.word}</div>` : ''}<div class="bzopts">${m.o.map((x, i) => `<button data-bz="${i}">${esc(x)}</button>`).join('')}</div>`;
}
export function play(root, m, left, tell, buzz) {
  let done = false; const once = v => { if (done) return; done = true; tell(v); }, pad = root.querySelector('#bzpad'), t0 = performance.now() - Math.max(0, m.s - left()) * 1000, alive = () => root.isConnected;
  root.querySelectorAll('[data-bz]').forEach(b => b.onclick = () => { if (done) return; b.classList.add('on'); root.classList.add('locked'); buzz(25); once(+b.dataset.bz); });
  if (m.t === 'tap') { let n = 0; const M = tapMeter(pad, () => !done); pad.onpointerdown = e => { e.preventDefault(); if (!M.hit(e)) return; n++; pad.querySelector('b').textContent = n; pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 50); }; setTimeout(() => alive() && once(Math.min(n, 120)), Math.max(0, left() * 1000)); }
  if (m.t === 'still') { pad.onpointerdown = e => { e.preventDefault(); if (done) return; pad.innerHTML = '<b>Caught!</b>'; pad.classList.add('bad'); buzz([80, 40, 200]); once(0); }; setTimeout(() => alive() && once(1), Math.max(0, left() * 1000)); }
  if (m.t === 'five') pad.onpointerdown = e => { e.preventDefault(); if (done) return; const s = Math.round((performance.now() - t0) / 10) / 100; pad.innerHTML = `<b>${s.toFixed(2)}</b><small>seconds</small>`; buzz(40); once(s); };
}
