// The most points anyone can get, for the rules cards and the results. Keep in step with doReveal in host.js and results() in live-host.js.
import { fmt, wheelPts } from './shared.js';

const FLAT = { hilo: 1000, emoji: 1000, gibberish: 1000, whos: 1000, clues: 1000, song: 1000, culture: 1000, ballpark: 1200, lock: 1100, groups: 1000, mini: 750, sudoku: 750, target: 600, rope: 550, trails: 500, guard: 500, pong: 500 };
// games where something you can do again and again adds points, so there is no top score
const OPEN = { guard: 'plus 10 for every ball you block', pong: 'plus 60 for every match you win', bumper: '200 for every round you win and 60 for everyone you knock off', soccer: '400 for a win and 80 for every goal' };
const UNIT = { song: 'a song', street: 'a street', spell: 'a word', lock: 'a word', groups: 'a puzzle', wheel: 'a puzzle', trail: 'a puzzle', mini: 'a puzzle', sudoku: 'a puzzle' };

// one question, or the lowest and highest there can be when the question isn't known yet. w: the answer is a whole country, n: how many play
export function qMost(type, Q, { soft = false, n = 2, whole = false } = {}) {
  if (type === 'trivia') return Q ? 1000 * ({ easy: 1, medium: 1.5, hard: 2 }[Q.level] || 1) : [1000, 2000];
  if (type === 'pin') return soft ? 1000 : Q ? (whole ? 1000 : 1500) : [1000, 1500];
  if (type === 'street') return (soft ? 1000 : 1500) + (n > 1 ? 300 : 0);
  if (type === 'spell') return Q ? 600 + 100 * Q.tier : [700, 1000];
  if (type === 'trail') return Q ? Q.words.length * 80 + 550 : null;
  if (type === 'wheel') return Q ? Q.w.reduce((s, w) => s + wheelPts(w), 0) * 25 : null;
  if (type === 'race') return soft ? 600 : 500;
  return FLAT[type] ?? (OPEN[type] ? null : 500);
}
// a whole round: lowest and highest for one question, and the total. isWhole(Q): see geo.js
export function roundMost(type, qs, o = {}, isWhole = () => false) {
  const list = qs?.length ? qs.map(Q => qMost(type, Q, { ...o, whole: isWhole(Q) })) : [qMost(type, null, o)].flat();
  if (list[0] == null) return null;
  return { lo: Math.min(...list), hi: Math.max(...list), k: qs?.length || 0, sum: qs?.length ? list.reduce((a, b) => a + b, 0) : 0 };
}
export const hasTop = type => !OPEN[type];
export function mostTxt(type, m) {
  const b = n => `<b>${fmt(n)}</b>`;
  if (type === 'bumper' || type === 'soccer') return `No top score: ${OPEN[type]}`;
  if (!m) return 'The most you can get is shown when the round starts';
  if (OPEN[type]) return `Most you can get: ${b(m.hi)}, ${OPEN[type]}`;
  const one = m.lo === m.hi ? b(m.hi) : `${b(m.lo)} to ${b(m.hi)}`;
  return `Most you can get: ${m.k === 1 ? b(m.sum) : `${one}${m.k || UNIT[type] || m.lo !== m.hi ? ` ${UNIT[type] || 'a question'}` : ''}${m.k ? `, ${b(m.sum)} in this round` : ''}`}`;
}
