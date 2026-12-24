// Animated "watch how it's played" demos for the round intros, on the TV and on phones.
// Each demo is a small phone screen that plays itself: a hand moves to where you tap, drag or swipe, and
// the screen reacts the way the real one does. Quick reflex games run the real game on its own.
// Everything is drawn here with shapes and text; nothing is copied from another game.
import { ic } from './icons.js';
import { mountArcade, ARCADE } from './arcade.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// One line that tells people what the game is like, in everyday words.
export const LIKE = {
  trivia: 'Like a quiz night: the quicker you get it right, the more you score.',
  hilo: 'Two things, one quick choice: which number is bigger?',
  ballpark: 'Like guessing the sweets in a jar. Nobody needs to be exact; closest wins.',
  pin: 'Like a treasure hunt on a world map. Drop your pin where you think it is.',
  street: "Like being dropped somewhere on Earth. Look around the street and guess where you are.",
  culture: 'Like a travel riddle. Each hint narrows it down to one country.',
  emoji: 'Like a text from a friend who only uses emojis. What are they saying?',
  gibberish: 'Read the silly words out loud, fast, and you will hear a real phrase.',
  song: 'Name the tune. The clip gets longer, but guessing early is worth more.',
  whos: 'Clues about the people in this room. Guess who each one is about, or spot their lie.',
  clues: 'Guess the answer from clues that get easier. Guessing early scores more.',
  spell: 'A spelling bee: you hear the word, then type it.',
  lock: 'Guess the hidden word. Colors tell you which letters are right.',
  wheel: 'Make as many words as you can from seven letters. Every word uses the middle one.',
  groups: 'Sixteen words hide four groups of four. Find what links each group.',
  trail: 'Like a crossword where every word fits one theme, and you trace the words through a grid of letters.',
  mini: 'A tiny crossword: short words, quick clues, done in a few minutes.',
  sudoku: 'A number puzzle: every number appears once in each row, column and box.',
  stack: 'Tap at the right moment to drop each block. Stack higher, score higher.',
  dash: 'An endless runner: jump the crates, duck the bats. It keeps speeding up.',
  tiles: 'Tap the dark tiles before they slip past the bottom.',
  flap: 'Tap to flap and fly through the gaps. It gets faster.',
  dodge: 'Swipe between three lanes to dodge cars and grab coins.',
  guard: 'Like air hockey with a ring of goals. Keep the ball out of yours.',
  bumper: 'Like bumper cars on a shrinking island. Drag the knob to drive, tap Boost to ram, and push everyone else off.',
  race: 'A race around a twisty circuit. Hold to go, let go before the sharp corners or you spin out.',
  rope: 'Tug of war. Tap as fast as you can to pull the rope over to your side.',
  pong: 'Ping pong, one on one. Slide to move your paddle. The winner stays on and the next person steps up.',
  trails: 'Like a snake game for everyone at once. Steer your line and don\'t crash into any line.'
};

// ---------- scripted phone screens ----------
const kb = () => `<div class="dm-kb">${['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map(r => `<div>${[...r].map(l => `<i data-k="${l}">${l}</i>`).join('')}</div>`).join('')}</div>`;
const field = (ph = 'Type here') => `<div class="dm-field" data-f><span class="dm-ph">${ph}</span></div><b class="dm-send" data-send>Send</b>`;
const typeIn = (d, text) => d.typeText('[data-f]', text);

const SCENES = {
  choice: (opts, pick, right, q) => ({
    html: `<p class="dm-q">${esc(q)}</p><div class="dm-opts">${opts.map((o, i) => `<b data-o="${i}">${esc(o)}</b>`).join('')}</div>`,
    async run(d) { await d.wait(900); await d.tap(`[data-o="${pick}"]`, el => el.classList.add('on')); await d.wait(700); d.$(`[data-o="${right}"]`).classList.add('ok'); d.pop('+820', `[data-o="${right}"]`); await d.wait(1600); }
  }),
  typed: (q, ans, pts = '+760') => ({
    html: `<p class="dm-q">${q}</p>${field()}${kb()}`,
    async run(d) { await d.wait(700); await d.tap('[data-f]'); await typeIn(d, ans); await d.tap('[data-send]', el => el.classList.add('on')); d.pop(pts, '[data-f]'); await d.wait(1500); }
  })
};

const SCRIPTS = {
  trivia: () => SCENES.choice(['Pacific', 'Atlantic', 'Indian', 'Arctic'], 0, 0, 'Which is the largest ocean?'),
  hilo: () => SCENES.choice(['Elephant', 'Giraffe'], 0, 0, 'Which one is heavier?'),
  whos: () => SCENES.choice(['Sara', 'Omar', 'Lina', 'Sami'], 2, 2, 'Night owl · Has ridden a camel · Hits snooze'),
  ballpark: () => SCENES.typed('How many keys on a piano?', '90', '+600'),
  emoji: () => SCENES.typed('<span class="dm-emo">' + ic('sun') + ic('flower-2') + '</span> What two words?', 'SUNFLOWER'),
  gibberish: () => SCENES.typed('Say it out loud: <b>Hap Ee Burr Th Dei</b>', 'HAPPY BIRTHDAY'),
  song: () => SCENES.typed('Clip 1 of 6 is playing on the TV', 'TITLE', '+900'),
  clues: () => SCENES.typed('Clue 1: It has a trunk', 'ELEPHANT', '+900'),
  culture: () => SCENES.typed('Hint 1: Home of the maple leaf flag', 'CANADA', '+900'),
  spell: () => SCENES.typed(`<span class="dm-emo">${ic('volume-2')}</span> Listen, then spell the word`, 'GARDEN', '+650'),
  pin: () => ({
    html: `<p class="dm-q">Where is the Eiffel Tower?</p><div class="dm-map" data-map>${ic('globe')}<i class="dm-pin" hidden>${ic('map-pin')}</i></div><b class="dm-send" data-lock>Lock in pin</b>`,
    async run(d) { await d.wait(700); await d.tapAt('[data-map]', .48, .36, () => { const p = d.$('.dm-pin'); p.hidden = false; p.style.left = '48%'; p.style.top = '36%'; }); await d.wait(400); await d.tap('[data-lock]', el => el.classList.add('on')); d.pop('+940', '[data-map]'); await d.wait(1500); }
  }),
  street: () => ({
    html: `<div class="dm-street" data-st><i class="dm-road"></i><i class="dm-house a"></i><i class="dm-house b"></i><i class="dm-house c"></i></div><b class="dm-send" data-mapb>Open the map</b>`,
    async run(d) { await d.wait(600); await d.drag(['[data-st]', .75, .5], ['[data-st]', .25, .5], () => d.$('[data-st]').classList.add('pan')); await d.wait(500); await d.tap('[data-mapb]', el => el.classList.add('on')); await d.wait(600); d.$('[data-st]').innerHTML = `<div class="dm-map in">${ic('globe')}<i class="dm-pin">${ic('map-pin')}</i></div>`; await d.tapAt('[data-st]', .55, .4); d.pop('+880', '[data-st]'); await d.wait(1500); }
  }),
  lock: () => {
    const rows = [['PLANT', 'xyxgx'], ['SHINE', 'gggxg'], ['SHAKE', 'ggggg']];
    return {
      html: `<div class="dm-lock">${rows.map((_, r) => `<div data-r="${r}">${'<i></i>'.repeat(5)}</div>`).join('')}</div>${kb()}`,
      async run(d) { for (let r = 0; r < rows.length; r++) { const [w, m] = rows[r]; for (let k = 0; k < 5; k++) { await d.tap(`[data-k="${w[k]}"]`, null, 240); d.$(`[data-r="${r}"] i:nth-child(${k + 1})`).textContent = w[k]; } await d.wait(250); [...m].forEach((c, k) => d.$(`[data-r="${r}"] i:nth-child(${k + 1})`).classList.add('m-' + c)); await d.wait(700); } d.pop('+780', '.dm-lock'); await d.wait(1500); }
    };
  },
  wheel: () => ({
    html: `<div class="dm-word" data-w></div><div class="dm-wheel">${[...'STARLEP'].map((l, i) => `<i data-l="${i}" class="${i === 6 ? 'mid' : ''}">${l}</i>`).join('')}</div><b class="dm-send" data-send>Enter</b><p class="dm-found" data-found></p>`,
    async run(d) { const words = [[6, 5, 2, 3], [0, 4, 5, 6, 1]]; for (const w of words) { d.$('[data-w]').textContent = ''; for (const i of w) await d.tap(`[data-l="${i}"]`, el => { d.$('[data-w]').textContent += el.textContent; }, 280); await d.tap('[data-send]'); d.$('[data-found]').textContent += (d.$('[data-found]').textContent ? ' · ' : '') + d.$('[data-w]').textContent; d.pop('+' + (w.length * 40), '[data-w]'); await d.wait(600); } await d.wait(1200); }
  }),
  groups: () => {
    const W = ['APPLE', 'MARS', 'RED', 'PLUM', 'ROSE', 'JUPITER', 'RUBY', 'KIWI', 'VENUS', 'CHERRY', 'MANGO', 'EARTH', 'BRICK', 'PEAR', 'SATURN', 'BLOOD'];
    return {
      html: `<div class="dm-groups">${W.map((w, i) => `<i data-g="${i}">${w}</i>`).join('')}</div><b class="dm-send" data-send>Submit</b>`,
      async run(d) { for (const i of [1, 6, 8, 11]) await d.tap(`[data-g="${i}"]`, el => el.classList.add('on'), 350); await d.tap('[data-send]'); [1, 6, 8, 11].forEach(i => d.$(`[data-g="${i}"]`).classList.add('done')); d.$('.dm-groups').insertAdjacentHTML('afterbegin', '<p class="dm-row">Planets: MARS, JUPITER, VENUS, EARTH</p>'); [1, 6, 8, 11].forEach(i => d.$(`[data-g="${i}"]`).remove()); d.pop('+150', '.dm-groups'); await d.wait(1800); }
    };
  },
  trail: () => {
    const G = ['SNOW', 'TFLA', 'ORMK', 'EWIX'];
    return {
      html: `<p class="dm-q">Theme: Winter</p><div class="dm-trail">${G.join('').split('').map((l, i) => `<i data-t="${i}">${l}</i>`).join('')}<svg class="dm-line" viewBox="0 0 4 4"><polyline points="" /></svg></div><p class="dm-found" data-found></p>`,
      async run(d) { const path = [0, 1, 2, 3]; const pl = d.$('.dm-line polyline'); const pts = []; await d.drag(...path.map(i => [`[data-t="${i}"]`, .5, .5]), (k) => { const i = path[k]; d.$(`[data-t="${i}"]`).classList.add('on'); pts.push(`${i % 4 + .5},${Math.floor(i / 4) + .5}`); pl.setAttribute('points', pts.join(' ')); }); path.forEach(i => d.$(`[data-t="${i}"]`).classList.add('found')); d.$('[data-found]').textContent = 'Found: SNOW'; d.pop('+80', '.dm-trail'); await d.wait(1800); }
    };
  },
  mini: () => {
    const sol = 'CATAREPEN';
    return {
      html: `<div class="dm-mini">${[...sol].map((_, i) => `<i data-m="${i}">${[0, 1, 2].includes(i) ? `<sup>${i + 1}</sup>` : i === 3 ? '<sup>4</sup>' : i === 6 ? '<sup>5</sup>' : ''}</i>`).join('')}</div><p class="dm-q small" data-clue><b>1 Across</b> Pet that purrs</p>${kb()}`,
      async run(d) { await d.tap('[data-m="0"]', el => el.classList.add('sel')); for (const [k, ch] of [[0, 'C'], [1, 'A'], [2, 'T']]) { await d.tap(`[data-k="${ch}"]`, null, 260); const c = d.$(`[data-m="${k}"]`); c.insertAdjacentText('beforeend', ch); d.$$('.dm-mini .sel').forEach(x => x.classList.remove('sel')); d.$(`[data-m="${Math.min(2, k + 1)}"]`).classList.add('sel'); } await d.wait(300); await d.tap('[data-m="2"]', () => { d.$('[data-clue]').innerHTML = '<b>3 Down</b> Writing tool with ink'; }); for (const [k, ch] of [[5, 'E'], [8, 'N']]) { await d.tap(`[data-k="${ch}"]`, null, 260); d.$(`[data-m="${k}"]`).insertAdjacentText('beforeend', ch); } d.pop('+40', '.dm-mini'); await d.wait(1500); }
    };
  },
  sudoku: () => ({
    html: `<div class="dm-sdk">${'1.3.  .4.1  2..3  .3.2'.replace(/\s+/g, '').split('').map((c, i) => `<i data-s="${i}" class="${c !== '.' ? 'gv' : ''}">${c !== '.' ? c : ''}</i>`).join('')}</div><div class="dm-nums">${[1, 2, 3, 4].map(n => `<b data-n="${n}">${n}</b>`).join('')}</div>`,
    async run(d) { for (const [cell, n] of [[1, 2], [3, 4], [4, 3]]) { await d.tap(`[data-s="${cell}"]`, el => { d.$$('.dm-sdk .sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); }, 300); await d.tap(`[data-n="${n}"]`, () => { d.$(`[data-s="${cell}"]`).textContent = n; }, 300); } d.pop('3 to go', '.dm-sdk'); await d.wait(1500); }
  })
};

// ---------- the TV half of the all-at-once games ----------
const LIVE_TV = {
  guard(c, t, held) { c.clearRect(0, 0, 200, 140); c.strokeStyle = '#ffffff22'; c.lineWidth = 2; c.beginPath(); c.arc(100, 70, 56, 0, 7); c.stroke(); const a = -Math.PI / 2 + Math.sin(t * 1.1) * .5; c.strokeStyle = '#d9b25f'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(100, 70, 58, a - .3, a + .3); c.stroke(); c.strokeStyle = '#7fc8a9'; c.beginPath(); c.arc(100, 70, 58, Math.PI / 2 - .3 + Math.sin(t) * .4, Math.PI / 2 + .3 + Math.sin(t) * .4); c.stroke(); const bx = 100 + Math.sin(t * 2.1) * 40, by = 70 + Math.cos(t * 1.7) * 40; c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 5, 0, 7); c.fill(); return Math.sin(t * 1.1) > 0 ? 1 : -1; },
  bumper(c, t) { c.clearRect(0, 0, 200, 140); const R = 58 - (t % 8) * 2; c.fillStyle = '#2b2540'; c.beginPath(); c.arc(100, 70, R, 0, 7); c.fill(); c.strokeStyle = '#d9b25f'; c.setLineDash([6, 4]); c.lineWidth = 2; c.stroke(); c.setLineDash([]); const k = (t % 4) / 4, x1 = 70 + k * 40, x2 = 130 + (k > .6 ? (k - .6) * 120 : 0); c.fillStyle = '#d9b25f'; c.beginPath(); c.arc(x1, 70, 9, 0, 7); c.fill(); c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(x2, 70, 9, 0, 7); c.fill(); return 'right'; },
  race(c, t) { c.fillStyle = '#4c9140'; c.fillRect(0, 0, 200, 140); const pt = u => { u = ((u % 1) + 1) % 1; const a = u * 6.2832; return [100 + 80 * Math.cos(a) * (1 - .25 * Math.sin(a) ** 8), 70 + 48 * Math.sin(a)]; }; c.lineJoin = c.lineCap = 'round'; for (const [w, col] of [[22, '#16130d'], [16, '#34353b']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 90; i++) { const [x, y] = pt(i / 90); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } const u = (t % 6) / 6, [x, y] = pt(u), [x2, y2] = pt(u + .01); c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); c.fillStyle = '#e07a5f'; c.strokeStyle = '#16130d'; c.lineWidth = 2; c.fillRect(-7, -4, 14, 8); c.strokeRect(-7, -4, 14, 8); c.restore(); const bend = Math.abs(Math.cos(u * 6.2832)) > .8; return bend ? 'off' : 'hold'; },
  rope(c, t) { c.fillStyle = '#5a7f4f'; c.fillRect(0, 0, 200, 140); c.fillStyle = '#2d3a4f'; c.fillRect(88, 0, 24, 140); const off = Math.sin(t * .8) * 22; c.strokeStyle = '#a8763e'; c.lineWidth = 5; c.beginPath(); c.moveTo(20 + off, 70); c.lineTo(180 + off, 70); c.stroke(); c.fillStyle = '#d9b25f'; c.beginPath(); c.moveTo(100 + off, 60); c.lineTo(108 + off, 70); c.lineTo(100 + off, 80); c.lineTo(92 + off, 70); c.fill(); for (const [x, col] of [[45, '#e07a5f'], [155, '#7fb8a4']]) { c.fillStyle = col; c.fillRect(x + off - 6, 58, 12, 22); } return Math.floor(t * 6) % 2 ? 'tap' : 'up'; },
  pong(c, t) { c.fillStyle = '#b98f5a'; c.fillRect(0, 0, 200, 140); c.fillStyle = '#3f8f5a'; c.fillRect(70, 10, 60, 120); c.fillStyle = '#16130d'; c.fillRect(64, 68, 72, 4); const bx = 100 + Math.sin(t * 2.3) * 24, by = 70 + Math.sin(t * 1.6) * 52; c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 3.5, 0, 7); c.fill(); c.fillStyle = '#e07a5f'; c.beginPath(); c.arc(100 + Math.sin(t * 2.3 - .3) * 24, 128, 7, 0, 7); c.fill(); c.fillStyle = '#7fb8a4'; c.beginPath(); c.arc(100 + Math.sin(t * 2.3 + .2) * 24, 12, 7, 0, 7); c.fill(); return Math.cos(t * 2.3 - .3) > 0 ? 1 : -1; },
  trails(c, t) { c.fillStyle = '#0b0b0f'; c.fillRect(0, 0, 200, 140); const pts = (off, col, dir) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let s = 0; s < Math.min(t % 6, 6) * 20; s++) { const u = s / 20; const x = 30 + u * 25 + off, y = 70 + Math.sin(u * 1.3 * dir) * 35 * dir; if (s % 37 > 33) { c.moveTo(x, y); continue; } s ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }; pts(0, '#d9b25f', 1); pts(10, '#7fc8a9', -1); return Math.cos((t % 6) * 1.3) > 0 ? 1 : -1; }
};

// ---------- the player that runs a scene ----------
export function mountDemo(type, el, { small = false } = {}) {
  if (!el) return () => {};
  let alive = true;
  const arcade = !!ARCADE[type] && !ARCADE[type].off, live = !!LIVE_TV[type];
  if (!arcade && !live && !SCRIPTS[type]) return () => {};
  el.innerHTML = `<div class="dm ${small ? 'sm' : ''} ${live ? 'dmlive' : ''}">${live ? `<div class="dm-tv"><canvas width="200" height="140"></canvas><small>TV</small></div>` : ''}<div class="dm-phone"><div class="dm-scr"></div><span class="dm-hand">${ic('pointer')}</span></div><p class="dm-cap">Watch how it's played</p></div>`;
  const root = el.querySelector('.dm'), scr = root.querySelector('.dm-scr'), hand = root.querySelector('.dm-hand');
  const $ = s => scr.querySelector(s), $$ = s => [...scr.querySelectorAll(s)];
  const posIn = (target, fx = .5, fy = .5) => { const e = typeof target === 'string' ? $(target) : target; if (!e) return null; const r = e.getBoundingClientRect(), p = root.querySelector('.dm-phone').getBoundingClientRect(); return [r.left - p.left + r.width * fx, r.top - p.top + r.height * fy]; };
  const moveHand = async (xy, ms = 380) => { if (!xy || !alive) return; hand.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.3,1)`; hand.style.transform = `translate(${xy[0]}px,${xy[1]}px)`; await wait(ms); };
  const ripple = xy => { const r = document.createElement('i'); r.className = 'dm-rip'; r.style.left = xy[0] + 'px'; r.style.top = xy[1] + 'px'; root.querySelector('.dm-phone').appendChild(r); setTimeout(() => r.remove(), 500); };
  const d = {
    $, $$, wait: ms => alive ? wait(ms) : Promise.reject('stop'),
    async tapAt(sel, fx, fy, fn, ms = 380) { const xy = posIn(sel, fx, fy); await moveHand(xy, ms); if (!alive) throw 'stop'; hand.classList.add('down'); ripple(xy); fn?.(typeof sel === 'string' ? $(sel) : sel); await wait(140); hand.classList.remove('down'); },
    tap(sel, fn, ms) { return d.tapAt(sel, .5, .55, fn, ms); },
    async drag(...pts) { const fn = typeof pts[pts.length - 1] === 'function' ? pts.pop() : null; await moveHand(posIn(pts[0][0], pts[0][1], pts[0][2])); hand.classList.add('down'); for (let k = 0; k < pts.length; k++) { await moveHand(posIn(pts[k][0], pts[k][1], pts[k][2]), k ? 260 : 120); if (!alive) throw 'stop'; fn?.(k); } hand.classList.remove('down'); },
    async typeText(sel, text) { const f = $(sel); f.classList.add('on'); f.innerHTML = ''; for (const ch of text) { const key = ch === ' ' ? null : $(`[data-k="${ch}"]`); if (key) await d.tap(key, null, 200); f.textContent += ch; } },
    pop(text, sel) { const xy = posIn(sel, .5, .2); if (!xy) return; const p = document.createElement('b'); p.className = 'dm-pts'; p.textContent = text; p.style.left = xy[0] + 'px'; p.style.top = xy[1] + 'px'; root.querySelector('.dm-phone').appendChild(p); setTimeout(() => p.remove(), 1400); }
  };

  if (arcade) {
    // the real game, playing itself; the hand shows each tap or swipe
    scr.innerHTML = `<canvas class="dm-arc"></canvas>`;
    const cv = scr.querySelector('canvas'); let game = null;
    requestAnimationFrame(() => { if (!alive) return; game = mountArcade(type, cv, { seed: 7, quiet: true }); loopArcade(); });
    const fire = (t, x, y, extra = {}) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(t, { clientX: r.left + x * r.width, clientY: r.top + y * r.height, bubbles: true, pointerType: 'touch', buttons: t === 'pointerup' ? 0 : 1, ...extra })); };
    const tapCv = async (x, y) => { await moveHand(posIn(cv, x, y), 60); hand.classList.add('down'); ripple(posIn(cv, x, y)); fire('pointerdown', x, y); fire('pointerup', x, y); await wait(90); hand.classList.remove('down'); };
    const swipeCv = async (x, y0, y1) => { await moveHand(posIn(cv, x, y0), 60); hand.classList.add('down'); fire('pointerdown', x, y0); for (let k = 1; k <= 4; k++) { fire('pointermove', x + (y1 === null ? k * .06 : 0), y1 === null ? y0 : y0 + (y1 - y0) * k / 4); await wait(16); } await moveHand(posIn(cv, x, y1 ?? y0), 120); fire('pointerup', x, y1 ?? y0); hand.classList.remove('down'); };
    // the game says what a good player would do; the hand does it, a beat late so it looks human
    async function loopArcade() {
      await wait(700);
      while (alive) {
        const act = game?.bot?.();
        if (act?.tap) await tapCv(act.tap[0], act.tap[1]);
        else if (act?.swipe === 'up') await swipeCv(.5, .65, .45);
        else if (act?.swipe === 'down') await swipeCv(.5, .45, .65);
        await wait(act ? 90 : 30);
      }
    }
    return () => { alive = false; game?.stop(); };
  }

  if (live) {
    const c = root.querySelector('.dm-tv canvas').getContext('2d');
    const btns = type === 'bumper' ? `<div class="dm-stick"><b class="dm-knob" data-a="right"></b></div>`
      : type === 'race' ? `<div class="dm-lr"><b data-a="hold" style="grid-column:1/-1">${ic('gauge')}</b></div>`
      : type === 'rope' ? `<div class="dm-lr"><b data-a="tap" style="grid-column:1/-1">${ic('hand')}</b></div>`
      : `<div class="dm-lr"><b data-a="-1">${ic('arrow-left')}</b><b data-a="1">${ic('arrow-right')}</b></div>`;
    scr.innerHTML = `<p class="dm-q small">${type === 'guard' ? 'Hold a button to move your paddle' : type === 'bumper' ? 'Drag the knob to drive. Push further to go faster' : type === 'race' ? 'Hold to go. Let go on the tight ends' : type === 'rope' ? 'Tap Pull as fast as you can' : type === 'pong' ? 'Slide to move your paddle' : 'Hold left or right to steer'}</p>${btns}`;
    let t = 0, last = performance.now(), cur = null;
    const tick = async now => {
      if (!alive) return; t += (now - last) / 1000; last = now;
      const want = String(LIVE_TV[type](c, t));
      if (want !== cur) { cur = want; const b = $(`[data-a="${want}"]`); $$('[data-a]').forEach(x => x.classList.remove('on')); if (b) { moveHand(posIn(b), 220).then(() => { hand.classList.add('down'); b.classList.add('on'); }); } }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { alive = false; };
  }

  const make = SCRIPTS[type];
  (async () => {
    while (alive) {
      const s = make(); scr.innerHTML = s.html; hand.style.transition = 'none'; hand.style.transform = 'translate(70%,110%)';
      try { await s.run(d); } catch (e) { if (e !== 'stop') console.warn('demo', e); }
      if (!alive) break; await wait(400);
    }
  })();
  return () => { alive = false; };
}
