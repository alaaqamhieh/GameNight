// Midnight Conquest battle scene (TV only). Original art and sound, no outside assets.
// 1. The camera tilts down and dives into the contested border while a column of soldiers marches across the map.
// 2. The battlefield: two armies, sized by their troops, face off. 3D dice tumble under a drum roll.
// 3. The dice land, the armies charge and clash, and a soldier falls for every pair lost.
// 4. The result: a banner is planted on a captured land, or the defenders raise their shields.
// Ideas borrowed from open-source work: CSS 3D dice cubes (many MIT CodePen/GitHub dice rollers) and the
// "dive in, resolve, pull back" battle camera that browser strategy games use. All shapes are drawn here.
import { esc } from './shared.js';
import { fx } from './fx.js';
import { TERR, VIEW, mapSVG, onMap } from './conquest-map.js';

export const BATTLE_MS = 9800;          // full scene
const QUICK = 0.55;                      // speed-up used when battles queue up
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- soldiers ----------
// A soldier facing right: helmet with crest, armour, tunic in the army colour, round shield, spear.
const SOLDIER = `<g class="sl">
  <path class="spear" d="M30 6 L33 74" />
  <path class="tip" d="M29 2 L31.6 0 L32.6 8 L29.8 8 Z"/>
  <g class="legs"><path class="lg l1" d="M17 50 L13 74 L18 74 L21 52Z"/><path class="lg l2" d="M22 50 L25 74 L30 74 L26 50Z"/></g>
  <path class="tunic" d="M12 34 Q20 30 28 34 L30 54 Q20 57 10 54 Z"/>
  <path class="armor" d="M13 30 Q20 26 27 30 L27 42 Q20 45 13 42 Z"/>
  <path class="arm" d="M25 33 Q30 38 31 44" />
  <circle class="head" cx="20" cy="21" r="6.2"/>
  <path class="helm" d="M13.4 21 Q13.6 12 20 11.4 Q26.6 12 26.8 21 L24.5 21 Q24 16 20 15.6 Q16 16 15.6 21 Z"/>
  <path class="crest" d="M15 12.5 Q20 5 26 12"/>
  <ellipse class="shield" cx="11" cy="40" rx="8.6" ry="11"/>
  <ellipse class="boss" cx="11" cy="40" rx="2.6" ry="3.2"/>
</g>`;
const soldierSVG = (cls = '') => `<svg class="sold ${cls}" viewBox="-2 -2 44 80" aria-hidden="true">${SOLDIER}</svg>`;

// rows of soldiers: up to 14 figures, the rest shown as a number
function armyHTML(n, side) {
  const shown = Math.max(1, Math.min(14, n)), rows = shown > 8 ? 3 : shown > 3 ? 2 : 1, per = Math.ceil(shown / rows);
  let k = 0, html = '';
  for (let r = 0; r < rows; r++) {
    const cnt = Math.min(per, shown - k);
    html += `<div class="row r${r}" style="--r:${r}">${Array.from({ length: cnt }, (_, i) => `<div class="unit" data-i="${k + i}" style="--i:${i};--d:${(Math.random() * .4).toFixed(2)}s">${soldierSVG(side)}</div>`).join('')}</div>`;
    k += cnt;
  }
  return { html, shown };
}

// ---------- dice: real 3D cubes ----------
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
const face = n => `<svg viewBox="0 0 100 100"><rect x="3" y="3" width="94" height="94" rx="18"/>${PIPS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</svg>`;
// face order on the cube: front 1, back 6, right 3, left 4, top 5, bottom 2; rotation that brings face n to the front
const SHOW = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 2: [90, 0] };
const cube = side => `<div class="cube3 ${side}"><div class="c3"><i class="f1">${face(1)}</i><i class="f6">${face(6)}</i><i class="f3">${face(3)}</i><i class="f4">${face(4)}</i><i class="f5">${face(5)}</i><i class="f2">${face(2)}</i></div></div>`;
function settle(el, n, spins) {
  const [x, y] = SHOW[n], c = el.querySelector('.c3');
  c.style.transition = 'none'; c.style.transform = `rotateX(${x + 360 * spins + 40}deg) rotateY(${y - 360 * spins - 60}deg) rotateZ(25deg)`;
  void c.offsetWidth;
  c.style.transition = ''; c.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
}

// ---------- suspense score: generated with Web Audio ----------
function scoreFor(total) {
  const a = fx.audio?.(); if (!a) return { hit() {}, clash() {}, win() {}, lose() {}, stop() {} };
  const out = a.createGain(); out.gain.value = .55; out.connect(fx.out() || a.destination);
  const t0 = a.currentTime, nodes = [];
  // low drone that swells and opens up
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(220, t0); lp.frequency.exponentialRampToValueAtTime(1400, t0 + total * .55);
  const dg = a.createGain(); dg.gain.setValueAtTime(0, t0); dg.gain.linearRampToValueAtTime(.16, t0 + 1.2); dg.gain.linearRampToValueAtTime(.22, t0 + total * .5); dg.gain.linearRampToValueAtTime(0, t0 + total);
  lp.connect(dg).connect(out);
  for (const [f, det] of [[55, -6], [55, 7], [82.4, 0]]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; o.connect(lp); o.start(t0); o.stop(t0 + total + .1); nodes.push(o); }
  // war drums: slow, then faster towards the clash
  const noise = a.createBuffer(1, a.sampleRate * .3, a.sampleRate), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nd.length, 3);
  const drum = (when, vol = .5, pitch = 90) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(pitch, when); o.frequency.exponentialRampToValueAtTime(38, when + .35);
    g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(.001, when + .45); o.connect(g).connect(out); o.start(when); o.stop(when + .5);
    const s = a.createBufferSource(), sg = a.createGain(), hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; s.buffer = noise; sg.gain.value = vol * .25; s.connect(hp).connect(sg).connect(out); s.start(when);
  };
  let t = .15, gap = .62; const end = total * .55;
  while (t < end) { drum(t0 + t, .42 + t / end * .3, 95); t += gap; gap = Math.max(.12, gap * .88); }
  const metal = when => { for (const f of [1800, 2650, 3900]) { const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.setValueAtTime(f * (0.9 + Math.random() * .2), when); g.gain.setValueAtTime(.05, when); g.gain.exponentialRampToValueAtTime(.0005, when + .22); o.connect(g).connect(out); o.start(when); o.stop(when + .25); }
    const s = a.createBufferSource(), sg = a.createGain(); s.buffer = noise; sg.gain.value = .35; s.connect(sg).connect(out); s.start(when); };
  const chord = (fs, type, vol, len) => fs.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), w = a.currentTime + i * .07; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(vol, w + .06); g.gain.exponentialRampToValueAtTime(.001, w + len); o.connect(g).connect(out); o.start(w); o.stop(w + len + .05); });
  return {
    hit: () => drum(a.currentTime, .7, 70),
    clash: () => { metal(a.currentTime); metal(a.currentTime + .13); drum(a.currentTime, .8, 120); },
    win: () => chord([392, 494, 587, 784], 'sawtooth', .07, 1.6),
    lose: () => chord([147, 175, 220], 'triangle', .14, 1.4),
    stop: () => { out.gain.setTargetAtTime(0, a.currentTime, .08); setTimeout(() => out.disconnect(), 600); }
  };
}

// ---------- camera: tilt down and zoom into the border ----------
let VX, VY, VW, VH;
onMap(() => { [VX, VY, VW, VH] = VIEW.split(' ').map(Number); });
function focusBox(from, to) {
  const [x1, y1] = TERR[from].at, [x2, y2] = TERR[to].at, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const w = Math.max(VW / 4.2, Math.abs(x2 - x1) * 2.4), h = w * VH / VW;
  return [cx - w / 2, cy - h / 2, w, h];
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function animVB(svg, a, b, ms, done) {
  const s = performance.now();
  const step = now => { const k = Math.min(1, (now - s) / ms), e = ease(k); svg.setAttribute('viewBox', a.map((v, i) => (v + (b[i] - v) * e).toFixed(1)).join(' ')); if (k < 1 && svg.isConnected) requestAnimationFrame(step); else done?.(); };
  requestAnimationFrame(step);
}
// soldiers walking along the attack line on the map
function marchOnMap(svg, from, to, n, color, ms) {
  const [x1, y1] = TERR[from].at, [x2, y2] = TERR[to].at, d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'cqx-march sold atk'); g.style.setProperty('--fc', color);
  const count = Math.max(2, Math.min(7, n)), flip = ux < 0 ? -1 : 1, size = Math.max(8, VW / 70);
  g.innerHTML = Array.from({ length: count }, (_, i) => `<g class="mu" data-i="${i}"><g transform="scale(${flip * size / 44} ${size / 44}) translate(-20 -74)">${SOLDIER}</g></g>`).join('');
  svg.append(g);
  const units = [...g.querySelectorAll('.mu')], s = performance.now();
  const step = now => {
    const k = Math.min(1, (now - s) / ms);
    units.forEach((u, i) => {
      const lag = i * .06, p = Math.max(0, Math.min(.86, (k - lag) / (1 - lag) * .86)), side = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * size * .55;
      const bob = Math.abs(Math.sin((now - s) / 120 + i)) * size * .12;
      u.setAttribute('transform', `translate(${(x1 + (x2 - x1) * p - uy * side).toFixed(1)} ${(y1 + (y2 - y1) * p + ux * side - bob).toFixed(1)})`);
      u.style.opacity = k < lag ? 0 : 1;
    });
    if (k < 1 && svg.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- the scene ----------
let playing = null, queue = [];
export const battleBusy = () => !!playing;

// L: the battle record. snap: { own, arm } as they were before the dice. fac(fid) -> faction. color(fid) -> css.
export function playBattle(L, snap, fac, color, onEnd, short = false, stage = null) {
  if (reduce) { onEnd?.(); return 0; }
  if (playing) { queue.push([L, snap, fac, color, onEnd, short, stage]); if (queue.length > 2) queue.splice(0, queue.length - 2); return Math.round(BATTLE_MS * QUICK); }
  const speed = (queue.length || short ? QUICK : 1) * (window.__cqxSlow || 1), T = ms => Math.round(ms * speed), total = T(BATTLE_MS);
  const A = fac(L.att) || {}, D = fac(L.def) || { name: 'Defenders' }, ac = color(L.att), dc = color(L.def);
  const aArmy = armyHTML(L.an ?? 3, 'atk'), dArmy = armyHTML(L.dn ?? 2, 'def');
  // which shown soldiers fall: totals over all rolls, scaled to the soldiers on screen
  const fallA = Math.min(aArmy.shown, L.al >= (L.an ?? 0) ? aArmy.shown : Math.round(L.al * aArmy.shown / Math.max(1, L.an))) || (L.al ? 1 : 0);
  const fallD = L.won ? dArmy.shown : Math.min(dArmy.shown, Math.round(L.dl * dArmy.shown / Math.max(1, L.dn)) || (L.dl ? 1 : 0));
  const pairs = Math.min(L.ad.length, L.dd.length);

  const ov = document.createElement('div');
  ov.className = 'cqx';
  ov.style.setProperty('--ac', ac); ov.style.setProperty('--dc', dc); ov.style.setProperty('--spd', speed);
  ov.innerHTML = `<div class="cqx-cam"><div class="cqx-plane">${mapSVG({ own: snap.own, arm: snap.arm, color, names: true, figs: true, look: snap.look, arrow: { from: L.from, to: L.to, color: ac }, hot: [L.to] })}</div></div>
    <div class="cqx-vig"></div>
    <div class="cqx-title"><span class="where">${esc(TERR[L.from].name)}</span><span class="vs">attacks</span><span class="where">${esc(TERR[L.to].name)}</span></div>
    <div class="cqx-field">
      <div class="cqx-ground"></div>
      <div class="cqx-side a"><div class="lbl"><b>${esc(A.name || '')}</b><small>${L.by ? esc(L.by) + ' · ' : ''}${L.an ?? ''} armies${L.hero ? ' · with the hero' : ''}</small></div><div class="army">${aArmy.html}</div></div>
      <div class="cqx-side d"><div class="lbl"><b>${esc(D.name || '')}</b><small>${L.dn ?? ''} armies</small></div><div class="army">${dArmy.html}</div></div>
      <div class="cqx-dust"></div>
      <div class="cqx-dice"><div class="dset a">${L.ad.map(() => cube('atk')).join('')}</div><div class="dset d">${L.dd.map(() => cube('def')).join('')}</div>${L.rolls > 1 ? `<div class="blitz">Blitz <b>×<span>1</span></b></div>` : ''}</div>
      <div class="cqx-result"></div>
    </div>
    <button class="btn ghost cqx-skip" type="button">Skip</button>`;
  // on the 3D table the miniatures fight on the board itself; the overlay keeps the title, dice, result and score
  const S3 = stage?.(L, snap, T) || null;
  if (S3) ov.classList.add('b3');
  document.body.append(ov);
  const svg = ov.querySelector('.cq-map'), music = scoreFor(total / 1000), timers = [];
  const at = (ms, f) => timers.push(setTimeout(() => ov.isConnected && f(), T(ms)));
  let ended = false;
  const finish = () => {
    if (ended) return; ended = true; timers.forEach(clearTimeout); music.stop(); S3?.end();
    ov.classList.add('out'); setTimeout(() => ov.remove(), 450);
    playing = null; onEnd?.();
    const next = queue.shift(); if (next) setTimeout(() => playBattle(...next), 200);
  };
  playing = { finish };
  ov.querySelector('.cqx-skip').onclick = finish;
  ov.addEventListener('click', e => { if (e.target.closest('.cqx-skip')) return; if (ov.classList.contains('st3')) finish(); });

  // 1. camera dive
  requestAnimationFrame(() => ov.classList.add('st1'));
  const box = focusBox(L.from, L.to);
  if (S3) { S3.dive(T(1500)); at(300, () => S3.march(T(1900))); at(5600, () => S3.clash()); }
  else { animVB(svg, [VX, VY, VW, VH], box, T(1700)); at(300, () => marchOnMap(svg, L.from, L.to, L.an ?? 3, ac, T(1900))); }
  // 2. battlefield and dice
  at(2100, () => { ov.classList.add('st2'); music.hit(); });
  const cubes = [...ov.querySelectorAll('.cube3')];
  at(2400, () => { ov.classList.add('rolling'); cubes.forEach(c => c.querySelector('.c3').classList.add('tumble')); });
  if (L.rolls > 1) { const shown = Math.min(L.rolls, 9); for (let i = 2; i <= shown; i++) at(2400 + (i - 1) * 2000 / shown, () => { const s = ov.querySelector('.blitz span'); if (s) s.textContent = i === shown ? L.rolls : i; music.hit(); }); }
  at(4400, () => {
    ov.classList.remove('rolling'); ov.classList.add('landed');
    cubes.forEach((c, i) => { c.querySelector('.c3').classList.remove('tumble'); const isA = c.classList.contains('atk'), j = isA ? i : i - L.ad.length; settle(c, isA ? L.ad[j] : L.dd[j], 2 + (i % 2)); });
    music.hit();
  });
  // 3. charge and clash
  at(5000, () => ov.classList.add('charge'));
  at(5600, () => { ov.classList.add('clash'); music.clash(); });
  // pair by pair: highlight the dice, a soldier falls on the losing side
  const aUnits = () => [...ov.querySelectorAll('.cqx-side.a .unit')], dUnits = () => [...ov.querySelectorAll('.cqx-side.d .unit')];
  const aSets = [...ov.querySelectorAll('.dset.a .cube3')], dSets = [...ov.querySelectorAll('.dset.d .cube3')];
  let fa = 0, fd = 0;
  for (let p = 0; p < pairs; p++) at(6000 + p * 450, () => {
    const attWins = L.ad[p] > L.dd[p];
    aSets[p]?.classList.add(attWins ? 'win' : 'lose'); dSets[p]?.classList.add(attWins ? 'lose' : 'win');
    music.clash();
    const n = p === pairs - 1 ? null : 1; // last pair drops the rest of the losses
    const drop = (units, done, max, k) => { const left = units.filter(u => !u.classList.contains('down')); const c = k == null ? max - done : Math.min(k, max - done); if (c <= 0) return done; left.slice(-c).forEach((u, i) => setTimeout(() => u.classList.add('down'), i * 70)); return done + Math.max(0, c); };
    if (attWins) fd = drop(dUnits(), fd, fallD, n); else fa = drop(aUnits(), fa, fallA, n);
    if (p === pairs - 1) { fa = drop(aUnits(), fa, fallA, null); fd = drop(dUnits(), fd, fallD, null); S3?.fall(); }
  });
  // 4. result
  at(6000 + pairs * 450 + 300, () => {
    const r = ov.querySelector('.cqx-result');
    const msg = L.won ? `<small>Victory</small><b>${esc(TERR[L.to].name)} falls!</b><span>${esc(A.name || '')} takes it</span>`
      : L.al > L.dl ? `<small>Defence holds</small><b>Attack pushed back</b><span>${esc(A.name || '')} loses ${L.al}</span>`
        : L.dl > L.al ? `<small>Breakthrough</small><b>Defenders lose ${L.dl}</b><span>${esc(TERR[L.to].name)} still stands</span>`
          : `<small>Even fight</small><b>Both lose ${L.al}</b><span>${esc(TERR[L.to].name)} holds for now</span>`;
    r.innerHTML = `${L.won ? `<svg class="flag" viewBox="0 0 60 80"><path class="pole" d="M8 4 V78"/><path class="cloth" d="M10 6 Q30 0 52 8 Q42 16 52 26 Q30 20 10 26 Z"/></svg>` : `<svg class="shieldup" viewBox="0 0 60 70"><path d="M30 4 L54 12 V34 Q54 56 30 66 Q6 56 6 34 V12 Z"/></svg>`}<div>${msg}</div>`;
    ov.classList.add('st3', L.won ? 'won' : 'held');
    L.won ? (music.win(), fx.burst()) : music.lose();
    S3?.result();
  });
  at(BATTLE_MS - 1100, () => { ov.classList.add('pull'); S3 ? S3.pull(T(1000)) : animVB(svg, box, [VX, VY, VW, VH], T(900)); });
  at(BATTLE_MS - 250, finish);
  return total;
}
export function skipBattle() { playing?.finish(); queue = []; }
