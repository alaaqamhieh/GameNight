// Shared team puzzles: in team play the whole team works on one board.
// The TV owns every team's board. Phones send moves ('tb'), the boards travel back in the normal room update, and a phone
// shows its own moves at once by replaying the ones the TV hasn't confirmed yet. Both sides use the same apply().
import { lockEval, wheelPts } from './shared.js';

export const TB_TYPES = ['lock', 'groups', 'wheel', 'trail', 'mini', 'sudoku'];
export const TURN_MS = 12000; // Letter Lock: after your try a teammate goes next, unless nobody does for this long
const put = (s, i, c) => s.slice(0, i) + c + s.slice(i + 1);

// n: counts moves. did: { pid: [helpful, wrong] }. ack: last move taken from each phone. last: [pid, kind, value]
export function newBoard(type, q, key) {
  const T = { n: 0, did: {}, ack: {}, last: null, done: 0 };
  if (type === 'mini') Object.assign(T, { v: key.replace(/[^#]/g, ' '), checks: 0, bad: [] });
  if (type === 'sudoku') Object.assign(T, { g: q.puz, miss: 0 });
  if (type === 'groups') Object.assign(T, { found: [], tried: [] });
  if (type === 'lock') T.rows = [];
  if (type === 'trail') Object.assign(T, { found: [], hints: [] });
  if (type === 'wheel') T.words = [];
  return T;
}
// who can't try yet in Letter Lock: milliseconds left. size: teammates with a phone
export function lockWait(T, pid, at, size) { const r = T.rows[T.rows.length - 1]; return r && size > 1 && r[1] === pid ? Math.max(0, TURN_MS - (at - r[2])) : 0; }

// plays one move on a board. Returns true when it changed something. at: ms since the puzzle started
export function apply(T, type, q, key, pid, m, at, size = 1) {
  if (T.done || !Array.isArray(m)) return false;
  const did = T.did[pid] || [0, 0], good = () => { did[0]++; }, bad = () => { did[1]++; }, [k, a, b] = m;
  const end = val => { T.did[pid] = did; T.n++; T.last = [pid, k, val]; return true; };
  if (type === 'mini') {
    if (k === 'l' && Number.isInteger(a) && key[a] && key[a] !== '#' && /^[A-Z ]$/.test(b)) {
      if (T.v[a] === b) return false;
      T.v = put(T.v, a, b); T.bad = T.bad.filter(i => i !== a); if (b !== ' ') (b === key[a] ? good : bad)(); T.done = T.v === key ? 1 : 0; return end(a);
    }
    if (k === 'c') { T.checks++; T.bad = [...T.v].map((x, i) => x !== ' ' && x !== key[i] ? i : -1).filter(i => i >= 0); return end(T.bad.length); }
  }
  if (type === 'sudoku' && k === 'd' && T.g[a] === '0' && /^[1-9]$/.test(String(b))) {
    if (key[a] === String(b)) { T.g = put(T.g, a, String(b)); good(); T.done = T.g.includes('0') ? 0 : 1; return end([a, 1]); }
    T.miss++; bad(); return end([a, 0, +b]);
  }
  if (type === 'groups' && k === 'g' && Array.isArray(a) && new Set(a).size === 4 && a.every(w => q.words.includes(w))) {
    const id = [...a].sort().join('|'), hit = key.findIndex(g => a.every(w => g.includes(w)));
    if (T.found.includes(hit) || T.tried.some(t => [...t[0]].sort().join('|') === id)) return false;
    if (hit >= 0) { T.found.push(hit); good(); } else { T.tried.push([a, pid, key.some(g => a.filter(w => g.includes(w)).length === 3) ? 1 : 0]); bad(); }
    T.done = T.found.length === 4 ? 1 : T.tried.length >= 4 ? 2 : 0; return end(hit);
  }
  if (type === 'lock' && k === 'w' && /^[a-z]{5}$/.test(a) && b === T.rows.length && lockWait(T, pid, at + 1500, size) <= 0) {
    T.rows.push([a, pid, at, lockEval(a, key)]); (a === key ? good : bad)(); T.done = a === key ? 1 : T.rows.length >= 6 ? 2 : 0; return end(a);
  }
  if (type === 'trail' && key[a]) {
    if (k === 'f' && !T.found.includes(a)) { T.found.push(a); good(); T.done = T.found.length === key.length ? 1 : 0; return end(key[a][0]); }
    if (k === 'h' && !T.hints.includes(a) && !T.found.includes(a) && T.hints.length < 3) { T.hints.push(a); return end(a); }
  }
  if (type === 'wheel' && k === 'w' && key.includes(a) && !T.words.some(w => w[0] === a)) { T.words.push([a, pid]); good(); return end(a); }
  return false;
}
// the board in the shape the scoring and the TV's progress signs already use for one player's puzzle
export function progress(T, type, q, key) {
  if (type === 'mini') { const f = [...T.v].filter(c => c !== ' ' && c !== '#').length; return { filled: f, right: [...T.v].filter((c, i) => c !== '#' && c === key[i]).length, checks: T.checks, solved: T.done === 1 }; }
  if (type === 'sudoku') return { filled: [...T.g].filter((c, i) => c !== '0' && q.puz[i] === '0').length, mistakes: T.miss, solved: T.done === 1 };
  if (type === 'groups') return { found: T.found.length, mistakes: T.tried.length };
  if (type === 'lock') return { rows: T.rows.map(r => r[3]), tries: T.rows.length, solved: T.done === 1 };
  if (type === 'trail') return { found: T.found.length, span: T.found.some(k => key[k][2]), hints: T.hints.length };
  return { words: T.words.map(w => w[0]) };
}
// what one player did for the team, for the results
export function didTxt(T, type, pid) {
  const [ok, no] = T.did[pid] || [0, 0], n = (x, one, many = one + 's') => `${x} ${x === 1 ? one : many}`;
  const two = (a, b) => [ok || !no ? a : '', no ? b : ''].filter(Boolean).join(', ');
  if (type === 'mini') return two(n(ok, 'right letter'), `${no} wrong`);
  if (type === 'sudoku') return two(n(ok, 'number'), n(no, 'slip'));
  if (type === 'groups') { const w = T.tried.find(t => t[1] === pid); return two(n(ok, 'group'), w ? `tried ${w[0].join(', ')}` : ''); }
  if (type === 'lock') return T.rows.filter(r => r[1] === pid).map(r => r[0].toUpperCase()).join(', ');
  if (type === 'trail') return ok ? n(ok, 'word') : 'used a hint';
  const mine = T.words.filter(w => w[1] === pid).map(w => w[0]).sort((a, b) => wheelPts(b) - wheelPts(a));
  return mine.length ? `${n(mine.length, 'word')}, best ${mine[0].toUpperCase()}` : '';
}
// the line on the phones about a teammate's latest move
export function lastTxt(T, type, name) {
  const [, k, v] = T.last || []; if (!T.last) return '';
  if (type === 'mini') return k === 'c' ? `${name} checked: ${v ? `${v} wrong` : 'all right so far'}` : `${name} is filling in letters`;
  if (type === 'sudoku') return v[1] ? `${name} placed a number` : `${name} tried a ${v[2]}. Nope`;
  if (type === 'groups') { const t = T.tried[T.tried.length - 1]; return v >= 0 ? `${name} found a group!` : `${name} tried ${t[0].join(', ')}. ${t[2] ? 'One away!' : 'Not a group'}`; }
  if (type === 'lock') return `${name} tried ${v.toUpperCase()}`;
  if (type === 'trail') return k === 'h' ? `${name} used a hint` : `${name} found ${v}`;
  return `${name} found ${v.toUpperCase()}`;
}
