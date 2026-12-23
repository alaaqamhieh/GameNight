// Worked examples for the puzzle rounds people may never have played.
// Shown big on the TV while the round is explained: a few frames, each with one plain sentence.
import { esc } from './shared.js';

const cell = (ch, cls = '', num = '') => `<i class="${cls}">${num ? `<sup>${num}</sup>` : ''}${ch || ''}</i>`;

// ---------- Mini crossword: rows CAT / ARE / PEN, columns CAP / ARE / TEN ----------
function miniFrame(fill, hl, clue, done) {
  const sol = ['CAT', 'ARE', 'PEN'], nums = { '0,0': 1, '0,1': 2, '0,2': 3, '1,0': 4, '2,0': 5 };
  let g = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const on = fill.some(([rr, cc]) => rr === r && cc === c), h = hl && (hl[0] === 'r' ? hl[1] === r : hl[1] === c);
    g += cell(on ? sol[r][c] : '', `${h ? 'hl' : ''} ${done ? 'ok' : ''}`, nums[r + ',' + c]);
  }
  return `<div class="ex-mini">${g}</div>${clue ? `<p class="ex-clue"><b>${clue[0]}</b> ${esc(clue[1])}</p>` : ''}`;
}
const row = r => [0, 1, 2].map(c => [r, c]), col = c => [0, 1, 2].map(r => [r, c]);

// ---------- Groups ----------
const GW = { Fruit: ['APPLE', 'MANGO', 'PEAR', 'PLUM'], Planets: ['MARS', 'VENUS', 'EARTH', 'SATURN'], 'Have keys': ['PIANO', 'LAPTOP', 'DOOR', 'CAR'], Sports: ['SOCCER', 'TENNIS', 'GOLF', 'POLO'] };
const GORDER = ['MARS', 'PIANO', 'APPLE', 'GOLF', 'VENUS', 'DOOR', 'MANGO', 'POLO', 'CAR', 'PEAR', 'EARTH', 'TENNIS', 'LAPTOP', 'SATURN', 'PLUM', 'SOCCER'];
function groupsFrame(found, picked = [], bad = false) {
  const left = GORDER.filter(w => !found.some(g => GW[g].includes(w)));
  return `<div class="ex-groups">${found.map(g => `<div class="ex-gdone"><b>${g}</b><span>${GW[g].join(', ')}</span></div>`).join('')}<div class="ex-gwall">${left.map(w => `<i class="${picked.includes(w) ? (bad ? 'bad' : 'on') : ''}">${w}</i>`).join('')}</div></div>`;
}

// ---------- Letter Lock: the word is PLANT ----------
function lockFrame(rows) {
  const blank = 6 - rows.length;
  return `<div class="ex-lock">${rows.map(([w, m]) => `<div>${[...w].map((ch, i) => `<i class="m-${m[i]}">${ch}</i>`).join('')}</div>`).join('')}${'<div><i></i><i></i><i></i><i></i><i></i></div>'.repeat(Math.max(0, Math.min(2, blank)))}</div>
    <p class="ex-key"><span class="m-g">Green</span> right spot <span class="m-y">Gold</span> in the word, wrong spot <span class="m-x">Gray</span> not in the word</p>`;
}

// ---------- Word wheel: STARLE around P ----------
function wheelFrame(word, verdict, found) {
  const out = [...'STARLE'];
  return `<div class="ex-wheel"><div class="ex-hex">${out.map((l, i) => `<i style="--a:${i * 60}deg">${l}</i>`).join('')}<i class="mid">P</i></div>
    <div class="ex-try ${verdict || ''}">${word ? esc(word) : '&nbsp;'}</div><p class="ex-found">${found.map(esc).join(' · ') || '&nbsp;'}</p></div>`;
}

// ---------- Sudoku, 4 by 4 ----------
const SOL = ['1234', '3412', '2143', '4321'];
function sudokuFrame(blanks, hl, fillNow) {
  let g = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const key = r + ',' + c, empty = blanks.includes(key), inHl = hl && ((hl[0] === 'r' && hl[1] === r) || (hl[0] === 'c' && hl[1] === c) || (hl[0] === 'b' && Math.floor(r / 2) * 2 + Math.floor(c / 2) === hl[1]));
    g += `<i class="${inHl ? 'hl' : ''} ${key === fillNow ? 'new' : ''} ${c === 1 ? 'br' : ''} ${r === 1 ? 'bb' : ''}">${empty ? '' : SOL[r][c]}</i>`;
  }
  return `<div class="ex-sudoku">${g}</div>`;
}

export const EXAMPLES = {
  mini: [
    ['A mini crossword is a small grid. Every row and every column is a word.', () => miniFrame([], null)],
    ['Read a clue and type the answer. 1 Across is the top row.', () => miniFrame(row(0), ['r', 0], ['1 Across', 'Pet that purrs'])],
    ['Words cross, so they share letters. The C of CAT also starts 1 Down.', () => miniFrame([...row(0), [1, 0], [2, 0]], ['c', 0], ['1 Down', 'Hat with a brim at the front'])],
    ['Keep going until every square is filled in.', () => miniFrame([...row(0), ...row(1), [2, 0]], ['r', 1], ['4 Across', 'You ___ my best friend'])],
    ['Solved! On your phone, tap a square and type. Tap it again to switch between across and down.', () => miniFrame([...row(0), ...row(1), ...row(2)], null, null, true)]
  ],
  groups: [
    ['Sixteen words hide four groups of four. Find what links each group.', () => groupsFrame([])],
    ['Pick four that share something, then press Submit.', () => groupsFrame([], ['APPLE', 'MANGO', 'PEAR', 'PLUM'])],
    ['Right! They were all fruit, so they lock in.', () => groupsFrame(['Fruit'])],
    ['Watch for tricks. Piano has keys, not a planet. A wrong pick costs one of your four mistakes.', () => groupsFrame(['Fruit'], ['MARS', 'VENUS', 'EARTH', 'PIANO'], true)],
    ['Find all four groups to win the bonus.', () => groupsFrame(['Fruit', 'Planets', 'Have keys', 'Sports'])]
  ],
  lock: [
    ['Guess the hidden five-letter word. You get six tries.', () => lockFrame([])],
    ['The colours tell you how close you are. A is right, and T is in the word somewhere else.', () => lockFrame([['STARE', 'xygxx']])],
    ['Use the clues for your next guess. Four letters are right now.', () => lockFrame([['STARE', 'xygxx'], ['PLANE', 'ggggx']])],
    ['All green: you cracked it. Fewer tries score more.', () => lockFrame([['STARE', 'xygxx'], ['PLANE', 'ggggx'], ['PLANT', 'ggggg']])]
  ],
  wheel: [
    ['Make words from these seven letters. Every word must use the middle letter.', () => wheelFrame('', '', [])],
    ['PALE works: four letters, and it has the P.', () => wheelFrame('PALE', 'ok', ['PALE'])],
    ['TEAR does not count. It has no P in it.', () => wheelFrame('TEAR', 'no', ['PALE'])],
    ['Longer words score more. PEARL is worth more than PALE.', () => wheelFrame('PEARL', 'ok', ['PALE', 'PEARL'])],
    ['Use all seven letters for a big bonus: PLASTER.', () => wheelFrame('PLASTER', 'ok big', ['PALE', 'PEARL', 'PLASTER'])]
  ],
  sudoku: [
    ['Fill the empty squares so each number appears once in every row, column and box.', () => sudokuFrame(['0,3', '1,1', '2,2', '3,0', '3,3'], null)],
    ['This row already has 1, 2 and 3, so the empty square must be 4.', () => sudokuFrame(['0,3', '1,1', '2,2', '3,0', '3,3'], ['r', 0])],
    ['Check the column too. This column needs a 4 as well.', () => sudokuFrame(['1,1', '2,2', '3,0', '3,3'], ['c', 1], '0,3')],
    ['Each 2 by 2 box also holds every number once. The game uses bigger grids, with the same rule.', () => sudokuFrame(['2,2', '3,0', '3,3'], ['b', 0], '1,1')],
    ['Fill every square to solve it. A wrong number costs a few points.', () => sudokuFrame([], null)]
  ]
};

export function mountExample(type, el) {
  const frames = EXAMPLES[type]; if (!el || !frames) return () => {};
  let i = 0, alive = true, t = 0;
  el.innerHTML = `<div class="ex"><p class="ex-tag">Example</p><div class="ex-stage"></div><p class="ex-cap"></p><div class="ex-dots">${frames.map(() => '<i></i>').join('')}</div></div>`;
  const stage = el.querySelector('.ex-stage'), cap = el.querySelector('.ex-cap'), dots = [...el.querySelectorAll('.ex-dots i')];
  const show = () => {
    if (!alive) return;
    const [text, html] = frames[i];
    stage.innerHTML = html(); cap.textContent = text;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    stage.animate?.([{ opacity: .3 }, { opacity: 1 }], { duration: 260 });
    clearTimeout(t); t = setTimeout(() => { i = (i + 1) % frames.length; show(); }, i === frames.length - 1 ? 6000 : 4600);
  };
  el.querySelector('.ex').onclick = () => { i = (i + 1) % frames.length; show(); };
  show();
  return () => { alive = false; clearTimeout(t); };
}
