// Puzzle makers for the logic rounds. Every puzzle is generated fresh, so nothing is copied from anywhere.

const rnd = n => Math.floor(Math.random() * n);
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Sudoku ----------
// size 6 uses 2x3 boxes, size 9 uses 3x3 boxes. Grids are strings, '0' = empty.
export const SUDOKU_LEVELS = { easy: { n: 6, keep: 16, dur: 240, label: 'Easy (6 by 6)' }, medium: { n: 9, keep: 38, dur: 360, label: 'Medium (9 by 9)' }, hard: { n: 9, keep: 30, dur: 480, label: 'Hard (9 by 9)' } };
export const boxOf = n => n === 6 ? [2, 3] : n === 4 ? [2, 2] : [3, 3];

function sudokuPeers(n) {
  const [br, bc] = boxOf(n), peers = [];
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n, s = new Set();
    for (let k = 0; k < n; k++) { s.add(r * n + k); s.add(k * n + c); }
    const r0 = r - r % br, c0 = c - c % bc;
    for (let y = 0; y < br; y++) for (let x = 0; x < bc; x++) s.add((r0 + y) * n + c0 + x);
    s.delete(i); peers.push([...s]);
  }
  return peers;
}
// counts solutions up to `limit`; fills `out` with the first one found
function solveCount(g, n, peers, limit = 2, out = null, random = false) {
  let count = 0;
  const go = () => {
    let best = -1, bestOpts = null;
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue;
      const used = new Set(peers[i].map(p => g[p]));
      const opts = []; for (let v = 1; v <= n; v++) if (!used.has(v)) opts.push(v);
      if (!opts.length) return false;
      if (!bestOpts || opts.length < bestOpts.length) { best = i; bestOpts = opts; if (opts.length === 1) break; }
    }
    if (best < 0) { count++; if (out && count === 1) out.splice(0, out.length, ...g); return count >= limit; }
    for (const v of random ? shuf(bestOpts) : bestOpts) { g[best] = v; if (go()) { g[best] = 0; return true; } }
    g[best] = 0; return false;
  };
  go(); return count;
}
export function makeSudoku(level = 'easy') {
  const L = SUDOKU_LEVELS[level] || SUDOKU_LEVELS.easy, n = L.n, peers = sudokuPeers(n);
  const full = []; solveCount(new Array(n * n).fill(0), n, peers, 1, full, true);
  const g = [...full];
  let filled = n * n;
  for (const i of shuf([...g.keys()])) {
    if (filled <= L.keep) break;
    const v = g[i]; g[i] = 0;
    if (solveCount([...g], n, peers, 2) !== 1) g[i] = v; else filled--;
  }
  return { n, puz: g.join(''), sol: full.join(''), dur: L.dur, level };
}

// ---------- Number Target ----------
// Six numbers and a target made from some of them, so there is always an exact answer.
export const TARGET_LEVELS = { easy: { use: 3, lo: 12, hi: 80, big: 1 }, medium: { use: 4, lo: 60, hi: 250, big: 1 }, hard: { use: 5, lo: 150, hi: 600, big: 2 } };
const OPS = ['+', '-', '×', '÷'];
export const applyOp = (a, op, b) => op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : (b && a % b === 0 ? a / b : NaN);
export function makeTarget(level = 'medium') {
  const L = TARGET_LEVELS[level] || TARGET_LEVELS.medium;
  for (let tries = 0; tries < 4000; tries++) {
    const bigs = shuf([10, 15, 20, 25, 50, 75]).slice(0, L.big), smalls = Array.from({ length: 6 - L.big }, () => 1 + rnd(9));
    const nums = shuf([...bigs, ...smalls]);
    let pool = shuf(nums.slice()).slice(0, L.use).map(v => ({ v, e: String(v), steps: [] }));
    const steps = [];
    let ok = true;
    while (pool.length > 1) {
      const [a, b] = [pool.splice(rnd(pool.length), 1)[0], pool.splice(rnd(pool.length), 1)[0]];
      const [x, y] = a.v >= b.v ? [a, b] : [b, a];
      const op = OPS[rnd(4)], v = applyOp(x.v, op, y.v);
      if (!Number.isInteger(v) || v <= 0 || (op === '×' && (x.v === 1 || y.v === 1)) || (op === '÷' && y.v === 1)) { ok = false; break; }
      steps.push(`${x.v} ${op} ${y.v} = ${v}`);
      pool.push({ v });
    }
    const t = pool[0]?.v;
    if (!ok || t < L.lo || t > L.hi || nums.includes(t)) continue;
    return { nums, target: t, steps, level };
  }
  return { nums: [2, 3, 4, 5, 6, 25], target: 106, steps: ['25 × 4 = 100', '100 + 6 = 106'], level };
}
export function targetPts(v, target, ms, dur) {
  const d = Math.abs(v - target);
  if (!isFinite(d)) return 0;
  if (d === 0) return 400 + Math.round(200 * Math.max(0, 1 - ms / (dur * 1000)));
  return d <= 3 ? 250 : d <= 10 ? 150 : d <= 25 ? 60 : 0;
}

// ---------- Mini crossword ----------
// g: rows of letters with '#' for black squares. Works with letters hidden too ('.' for a white square).
export function miniLayout(g) {
  const R = g.length, C = g[0].length, open = (r, c) => r >= 0 && c >= 0 && r < R && c < C && g[r][c] !== '#';
  const num = [], across = [], down = []; let n = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (!open(r, c)) continue;
    const sa = !open(r, c - 1) && open(r, c + 1) && open(r, c + 2), sd = !open(r - 1, c) && open(r + 1, c) && open(r + 2, c);
    if (!sa && !sd) continue;
    num[r * C + c] = ++n;
    if (sa) { const cells = []; for (let k = c; open(r, k); k++) cells.push(r * C + k); across.push({ n, cells, word: cells.map(i => g[Math.floor(i / C)][i % C]).join('') }); }
    if (sd) { const cells = []; for (let k = r; open(k, c); k++) cells.push(k * C + c); down.push({ n, cells, word: cells.map(i => g[Math.floor(i / C)][i % C]).join('') }); }
  }
  return { R, C, num, across, down };
}
