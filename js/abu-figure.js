// Abu Shanab on the TV: a 2D puppet that breathes, sways, blinks, looks around and gestures,
// and moves his mouth with the clip that is playing (Web Audio level when it can, a speech rhythm when it can't).
import { onSpeakAudio } from './narrator.js';
import { moodOf } from './abu.js';

const INK = '#16130d', SKIN = '#c98e63', ROBE = '#3f5f8a', FEZ = '#c9372c', FEZD = '#a82c22', SASH = '#d6a64c', CREAM = '#f3ead7', HAIR = '#2b1f15';
const STACHE = 'M150 112 C136 102 116 104 106 114 C98 122 90 116 94 106 C84 110 86 128 104 126 C120 126 138 120 150 120 C162 120 180 126 196 126 C214 128 216 110 206 106 C210 116 202 122 194 114 C184 104 164 102 150 112Z';

const MARKUP = `<svg viewBox="20 -6 260 286" aria-hidden="true">
<ellipse id="ab-shadow" cx="150" cy="268" rx="66" ry="7" fill="#000" opacity=".28"/>
<g id="ab-all">
 <path d="M124 270 Q108 260 132 256 L146 258 L146 270Z M176 270 Q192 260 168 256 L154 258 L154 270Z" fill="${FEZ}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
 <g id="ab-torso">
  <path d="M150 140 C190 140 200 196 204 262 L96 262 C100 196 110 140 150 140Z" fill="${ROBE}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <g stroke="${CREAM}" stroke-width="2.5" opacity=".7"><path d="M128 150 L117 260 M140 144 L135 260 M160 144 L165 260 M172 150 L183 260"/></g>
  <path d="M112 196 L188 196 L190 214 L110 214Z" fill="${SASH}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M140 140 L150 156 L160 140" stroke="${INK}" stroke-width="3" fill="${CREAM}"/>
 </g>
 <path id="ab-armLo" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path id="ab-armL" stroke="${ROBE}" stroke-width="14" fill="none" stroke-linecap="round"/>
 <path id="ab-armRo" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path id="ab-armR" stroke="${ROBE}" stroke-width="14" fill="none" stroke-linecap="round"/>
 <g id="ab-finger"><path id="ab-fingerO" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path id="ab-fingerI" stroke="${SKIN}" stroke-width="5" stroke-linecap="round"/></g>
 <circle id="ab-handL" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
 <circle id="ab-handR" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
 <g id="ab-head">
  <path d="M118 108 Q113 100 120 95 M182 108 Q187 100 180 95" stroke="${INK}" stroke-width="3" fill="${SKIN}"/>
  <circle cx="150" cy="106" r="32" fill="${SKIN}" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="128" cy="116" rx="6" ry="3.5" fill="#d9715a" opacity=".35"/><ellipse cx="172" cy="116" rx="6" ry="3.5" fill="#d9715a" opacity=".35"/>
  <g id="ab-tassel"><path d="M150 24 Q182 18 190 44" stroke="${INK}" stroke-width="3.5" fill="none"/><path d="M185 44 L182 64 M190 44 L190 66 M195 44 L198 64" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>
  <path d="M124 84 L130 26 L170 26 L176 84Z" fill="${FEZ}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="150" cy="26" rx="20" ry="5" fill="${FEZD}" stroke="${INK}" stroke-width="4"/>
  <path d="M126 74 L174 74" stroke="${FEZD}" stroke-width="4"/>
  <g id="ab-eyes">
   <g id="ab-eyeL"><ellipse cx="138" cy="98" rx="6" ry="8" fill="${INK}"/><circle cx="140" cy="95" r="2.2" fill="#fff"/></g>
   <g id="ab-eyeR"><ellipse cx="162" cy="98" rx="6" ry="8" fill="${INK}"/><circle cx="164" cy="95" r="2.2" fill="#fff"/></g>
  </g>
  <path id="ab-browL" stroke="${HAIR}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path id="ab-browR" stroke="${HAIR}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path id="ab-mouth" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse id="ab-tongue" cx="150" rx="6" ry="3" fill="#e2674a"/>
  <g id="ab-stacheG"><path d="${STACHE}" fill="${HAIR}"/></g>
 </g>
</g>
</svg>`;

// arm poses: [control x, control y, hand x, hand y]; shoulders stay put
const SH = { R: [186, 158], L: [114, 162] };
const POSE = {
  rest: { R: [204, 196, 198, 232], L: [96, 196, 102, 232] },
  hips: { R: [218, 180, 194, 206], L: [82, 180, 106, 206] },
  point: { R: [216, 132, 222, 96], L: [96, 196, 102, 232], finger: 1 },
  open: { R: [222, 180, 238, 160], L: [78, 180, 62, 160] },
  explain: { R: [222, 180, 236, 158], L: [96, 196, 102, 232] },
  shrug: { R: [214, 176, 230, 146], L: [86, 176, 70, 146] },
  cheer: { R: [214, 128, 226, 90], L: [86, 128, 74, 90] },
  think: { R: [212, 172, 174, 132], L: [86, 182, 108, 206] },
  wave: { R: [222, 140, 236, 102], L: [96, 196, 102, 232], wave: 1 }
};
// face and gestures per mood: brow raise, brow tilt (inner up +), eye openness, smile (-1..1.4), gestures while talking
const MOOD = {
  happy: { b: 2, t: 0, q: .9, s: 1, g: ['open', 'explain', 'point', 'explain'] },
  sassy: { b: 1, t: -2, q: .75, s: .6, asym: 5, g: ['hips', 'point', 'explain', 'shrug'] },
  cheer: { b: 5, t: 0, q: .55, s: 1.4, hop: 1, g: ['cheer', 'open', 'wave'] },
  shocked: { b: 8, t: 1, q: 1.25, s: 0, o: .35, g: ['open', 'shrug'] },
  sad: { b: 1, t: 5, q: .85, s: -.8, g: ['shrug', 'rest'] },
  think: { b: 1, t: 0, q: .8, s: .2, asym: 4, g: ['think', 'hips'] }
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
// a spring that overshoots a touch, so motion settles like a body and never snaps
function spring(v, k = 70, z = .82) { return { v, x: v, vel: 0, k, z, to(t) { this.v = t; }, step(dt) { const c = 2 * Math.sqrt(this.k) * this.z; this.vel += (this.k * (this.v - this.x) - c * this.vel) * dt; this.x += this.vel * dt; return this.x; } }; }

let el = null, $ = {}, raf = 0, placed = false, compact = false, quietUntil = 0, drag = null, home = null, spot = null, nextCheck = 0, clearFor = 0, last = 0, T = 0, cur = null, curMood = 'happy', visible = false, stage = 'lobby';
const arm = { R: [0, 1, 2, 3].map(i => spring(POSE.rest.R[i], 55)), L: [0, 1, 2, 3].map(i => spring(POSE.rest.L[i], 55)) };
const P = { x: spring(0, 38, .86), y: spring(0, 38, .86) };
const S = { brL: spring(0, 90), brR: spring(0, 90), tilt: spring(0, 90), q: spring(.9, 120), smile: spring(.6, 60), gx: spring(0, 160, .9), gy: spring(0, 160, .9),
  head: spring(0, 40, .7), nod: spring(0, 120, .6), hop: spring(0, 160, .45), finger: spring(0, 120), scale: spring(1, 50, .9) };
let mouth = 0, round = 0, blink = 1, nextBlink = 2, blinkT = -1, nextLook = 1, nextGesture = 0, pose = 'rest', tas = 0, tasV = 0, lastHead = 0, lastHeadV = 0, quietFor = 0, prevLevel = 0;

// ---- audio: Web Audio level when the context is running, a spoken rhythm otherwise ----
let ctx = null, an = null, td = null, fd = null; const routed = new WeakSet();
function ensureCtx() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch {} }
addEventListener('pointerdown', ensureCtx, { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) try { ctx?.suspend(); } catch {} });
addEventListener('keydown', ensureCtx, { capture: true });
function route(a) {
  if (!ctx || ctx.state !== 'running' || routed.has(a)) return;
  try {
    if (!an) { an = ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .5; an.connect(ctx.destination); td = new Float32Array(an.fftSize); fd = new Uint8Array(an.frequencyBinCount); }
    ctx.createMediaElementSource(a).connect(an); routed.add(a);
  } catch {}
}
onSpeakAudio(a => {
  if (!a || !/audio\/abu\//.test(a.src)) return;
  cur = a; route(a);
  const m = moodOf(a.src); if (m) setMood(m);
  nextGesture = 0;
  S.scale.to(1);
});
function level() {
  const talking = cur && !cur.paused && !cur.ended && cur.currentTime > 0;
  if (!talking) return [0, 0, false];
  if (an && routed.has(cur)) {
    an.getFloatTimeDomainData(td); let sum = 0; for (let i = 0; i < td.length; i++) sum += td[i] * td[i];
    const rms = Math.sqrt(sum / td.length), lv = Math.pow(clamp((rms - .012) / .14, 0, 1), .65);
    an.getByteFrequencyData(fd); let num = 0, den = 0; for (let i = 2; i < 120; i++) { num += i * fd[i]; den += fd[i]; }
    const centroid = den ? num / den : 30; // low centroid sounds like "oo", high like "ee"
    return [lv, clamp((40 - centroid) / 25, 0, 1), true];
  }
  const t = cur.currentTime, syl = Math.abs(Math.sin(t * 10.5 + Math.sin(t * 2.3) * 2)), phrase = .55 + .45 * Math.sin(t * 1.7 + 1);
  return [clamp(syl * phrase * 1.1 - .08, 0, 1), .5 + .5 * Math.sin(t * 3.7), true];
}

function setMood(m) { if (!MOOD[m]) return; curMood = m; if (MOOD[m].hop) S.hop.vel -= 120; }
function setPose(p) { pose = p; const P = POSE[p]; for (const side of ['R', 'L']) P[side].forEach((v, i) => arm[side][i].to(v)); S.finger.to(P.finger ? 1 : 0); }
const A = (id, k, v) => $[id].setAttribute(k, v);

function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; T += dt;
  if (!visible) return;
  if (!placed) { placed = true; const [x, y] = spotXY(home); P.x.x = P.x.v = x; P.y.x = P.y.v = y; }
  const md = MOOD[curMood] || MOOD.happy;
  const [lv, rd, talking] = level();
  // mouth: quick to open, a little slower to close, like real speech
  mouth += (lv - mouth) * (lv > mouth ? clamp(dt * 28, 0, 1) : clamp(dt * 16, 0, 1));
  round += (rd - round) * clamp(dt * 10, 0, 1);
  const peak = Math.max(0, lv - prevLevel); prevLevel = lv;
  quietFor = talking ? 0 : quietFor + dt;

  // gestures while he talks, back to a calm pose a moment after
  if (talking && T > nextGesture) { const g = md.g.filter(x => x !== pose); setPose(g[Math.floor(Math.random() * g.length)] || md.g[0]); nextGesture = T + rnd(1.1, 2.4); }
  if (!talking && quietFor > 1.2 && pose !== 'rest' && pose !== 'hips') setPose(Math.random() < .3 ? 'hips' : 'rest');
  if (!talking && quietFor > 1.5 && curMood !== 'happy') curMood = 'happy';

  // blinking and glancing around
  if (blinkT < 0 && T > nextBlink) { blinkT = 0; nextBlink = T + (Math.random() < .2 ? .25 : rnd(2, 5)); }
  if (blinkT >= 0) { blinkT += dt; const p = blinkT / .14; blink = p < .5 ? 1 - p * 1.8 : p < 1 ? .1 + (p - .5) * 1.8 : 1; if (p >= 1) { blinkT = -1; blink = 1; } }
  if (T > nextLook) { const away = Math.random() < (talking ? .25 : .6); S.gx.to(away ? rnd(-2.6, 2.6) : 0); S.gy.to(away ? rnd(-1.2, 1) : 0); nextLook = T + rnd(.8, talking ? 2.2 : 3.2); }

  // face targets
  const emph = peak * 14;
  S.brL.to(md.b + emph); S.brR.to(md.b + (md.asym || 0) + emph); S.tilt.to(md.t); S.q.to(md.q); S.smile.to(talking ? md.s : Math.max(.5, md.s * .7));
  S.head.to((talking ? Math.sin(T * 1.3) * 3 : Math.sin(T * .5) * 2) + (md.asym ? 3 : 0));
  S.nod.to(talking ? mouth * 3.2 : 0);
  S.hop.to(0);
  const brL = Math.min(4.5, S.brL.step(dt)), brR = Math.min(5.5, S.brR.step(dt)), tilt = S.tilt.step(dt), q = S.q.step(dt), sm = S.smile.step(dt), gx = S.gx.step(dt), gy = S.gy.step(dt);
  const head = S.head.step(dt), nod = S.nod.step(dt), hop = S.hop.step(dt), fin = S.finger.step(dt), sc = S.scale.step(dt);

  // body: breathing, a slow sway, a bounce on the words
  const breath = Math.sin(T * 1.6), sway = Math.sin(T * .9) * 1.3 + (talking ? Math.sin(T * 2.1) * 1.2 : 0);
  const bounce = talking ? -mouth * 2.2 : 0;
  const px = P.x.step(dt), py = P.y.step(dt), walk = clamp(Math.hypot(P.x.vel, P.y.vel) / 400, 0, 1);
  el.style.left = px.toFixed(1) + 'px'; el.style.top = py.toFixed(1) + 'px';
  const step = drag ? 0 : -Math.abs(Math.sin(T * 13)) * 9 * walk, lean = drag ? clamp(P.x.vel / 60, -12, 12) : clamp(P.x.vel / 90, -6, 6) * walk;
  A('ab-all', 'transform', `translate(0 ${(hop + bounce + step).toFixed(2)}) rotate(${(sway + lean).toFixed(2)} 150 266)`);
  A('ab-torso', 'transform', `translate(150 262) scale(${(1 + breath * .008).toFixed(4)} ${(1 + breath * .014).toFixed(4)}) translate(-150 -262)`);
  A('ab-shadow', 'rx', (66 + hop * .4).toFixed(1));
  A('ab-head', 'transform', `translate(0 ${(breath * .9 + nod).toFixed(2)}) rotate(${head.toFixed(2)} 150 138)`);

  // arms (with a little wave when waving)
  for (const side of ['R', 'L']) {
    const v = arm[side].map(s => s.step(dt)), [sx, sy] = SH[side];
    let hx = v[2], hy = v[3];
    if (side === 'R' && POSE[pose].wave) hx += Math.sin(T * 9) * 7;
    if (talking && pose !== 'rest') hy += Math.sin(T * 4 + (side === 'R' ? 0 : 1.5)) * 2.5 * mouth;
    const d = `M${sx} ${(sy + breath * .6).toFixed(1)} Q${v[0].toFixed(1)} ${v[1].toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`;
    A('ab-arm' + side, 'd', d); A('ab-arm' + side + 'o', 'd', d);
    A('ab-hand' + side, 'cx', hx.toFixed(1)); A('ab-hand' + side, 'cy', hy.toFixed(1));
    if (side === 'R') { const f = `M${hx.toFixed(1)} ${(hy - 4).toFixed(1)} L${(hx + 2).toFixed(1)} ${(hy - 4 - 22 * fin).toFixed(1)}`; A('ab-fingerO', 'd', f); A('ab-fingerI', 'd', f); $['ab-finger'].style.opacity = fin > .05 ? 1 : 0; }
  }

  // fez tassel swings with the head
  const hv = (head - lastHead) / Math.max(dt, .001), ha = (hv - lastHeadV) / Math.max(dt, .001); lastHead = head; lastHeadV = hv;
  tasV += (-40 * tas - 3 * tasV - ha * .06) * dt + (talking ? -peak * 30 : 0) * dt; tas += tasV * dt;
  A('ab-tassel', 'transform', `rotate(${clamp(tas * 57 - head * .6, -35, 35).toFixed(2)} 150 24)`);

  // eyes, brows
  const ry = 8 * q * blink;
  for (const [id, cx] of [['ab-eyeL', 138], ['ab-eyeR', 162]]) A(id, 'transform', `translate(${gx.toFixed(2)} ${gy.toFixed(2)}) translate(${cx} 98) scale(1 ${(ry / 8).toFixed(3)}) translate(-${cx} -98)`);
  A('ab-browL', 'd', `M126 ${(88 - brL).toFixed(1)} Q137 ${(80 - brL - tilt * .3).toFixed(1)} 146 ${(84 - brL - tilt).toFixed(1)}`);
  A('ab-browR', 'd', `M154 ${(84 - brR - tilt).toFixed(1)} Q163 ${(80 - brR - tilt * .3).toFixed(1)} 174 ${(88 - brR).toFixed(1)}`);

  // mouth: corners follow the smile, the jaw opens with the voice, rounder on "oo" sounds
  const open = Math.max(mouth, talking ? md.o || 0 : 0), w = 10 + sm * 2 - round * 3 * open, cy = 129 - sm * 2.5, top = 129.5 - open * 2.5, bot = 130.5 + sm * 2 + open * 12;
  A('ab-mouth', 'd', `M${(150 - w).toFixed(1)} ${cy.toFixed(1)} Q150 ${top.toFixed(1)} ${(150 + w).toFixed(1)} ${cy.toFixed(1)} Q150 ${bot.toFixed(1)} ${(150 - w).toFixed(1)} ${cy.toFixed(1)}Z`);
  A('ab-tongue', 'cy', (bot - 3 - open * 2).toFixed(1)); A('ab-tongue', 'rx', (w * .45).toFixed(1)); A('ab-tongue', 'ry', (open * 4).toFixed(2));
  $['ab-tongue'].style.opacity = open > .3 ? 1 : 0;
  A('ab-stacheG', 'transform', `translate(150 112) scale(${(1 + sm * .03 + open * .03).toFixed(3)} 1) translate(-150 -112) translate(0 ${(-open * 2.4).toFixed(2)})`);

  // size: full while he talks or between rounds, small in the corner while people answer
  const big = talking || ['lobby', 'intro', 'board', 'final', 'reveal'].includes(stage);
  S.scale.to(big && !compact ? 1 : .6);
  el.style.transform = `scale(${sc.toFixed(3)})`;
  el.classList.toggle('front', !!document.querySelector('.midnight'));
  if (!drag && T > nextCheck) { nextCheck = T + .45; dodge(sc); }
}

// ---- where he stands: a spot the host can drag him to, and stepping aside when words sit behind him ----
const KEY = 'abu-spot-v1', M = 14;
const size = () => [el.offsetWidth || 260, el.offsetHeight || 286];
function spotXY(sp) { const [w, h] = size(); return [M + (innerWidth - w - 2 * M) * sp.fx, M + (innerHeight - h - M) * sp.fy]; }
function loadHome() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && isFinite(v.fx) && isFinite(v.fy)) return { fx: clamp(v.fx, 0, 1), fy: clamp(v.fy, 0, 1) }; } catch {} return { fx: 1, fy: 1 }; }
const SPOTS = [{ fx: 1, fy: 1 }, { fx: 0, fy: 1 }, { fx: 1, fy: .5 }, { fx: 0, fy: .5 }, { fx: 1, fy: 0 }, { fx: 0, fy: 0 }, { fx: .5, fy: 1 }];
const SOLID = /^(BUTTON|INPUT|TEXTAREA|SELECT|A|LABEL|IMG|VIDEO)$/;
// is there something people need to read or press at this point of the screen?
function covered(x, y) {
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
  for (const n of document.elementsFromPoint(x, y)) {
    if (el.contains(n) || n === document.body || n === document.documentElement) continue;
    if (SOLID.test(n.tagName) || n.matches('.ldb:not(.open),.ldpts>span')) return true; // ladder.js: a player's box counts as a whole
    if (n.tagName === 'CANVAS' || n.tagName.toLowerCase() === 'svg') { const r = n.getBoundingClientRect(); if (r.width * r.height < innerWidth * innerHeight * .6) return true; continue; }
    for (const c of n.childNodes) if (c.nodeType === 3 && c.textContent.trim()) return true;
  }
  return false;
}
// how much readable stuff would sit behind him if he stood at x, y (his body only, at his current size)
function score(x, y, sc) {
  const [w, h] = size(), vw = w * sc, vh = h * sc, vx = x + w * .85 * (1 - sc), vy = y + h * (1 - sc);
  let n = 0;
  // his body is narrow at the top (fez) and wider at the robe, so sample a column grid over that shape
  for (let j = 0; j < 8; j++) { const fy = .05 + j * .128, half = fy < .35 ? .14 : .26; for (const fx of [.5 - half, .5 - half / 3, .5 + half / 3, .5 + half]) if (covered(vx + vw * fx, vy + vh * fy)) n++; }
  return n;
}
function goTo(sp) { spot = sp; const [x, y] = spotXY(sp); P.x.to(x); P.y.to(y); }
// spots across the whole screen, tried after the corners when the corners are busy
const GRID = []; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) GRID.push({ fx: i / 6, fy: j / 4 });
function dodge(sc) {
  if (!visible || !spot) return;
  const full = ['lobby', 'intro', 'board', 'final', 'reveal'].includes(stage) ? 1 : .6;
  const [cx, cy] = spotXY(spot), now = score(cx, cy, compact ? .6 : full);
  // go back to the host's spot, at full size, once it has been clear for a moment
  if (spot !== home || compact) {
    const [hx, hy] = spotXY(home);
    clearFor = score(hx, hy, full) === 0 ? clearFor + 1 : 0;
    if (clearFor >= 3) { clearFor = 0; compact = false; goTo(home); return; }
  }
  if (now === 0 || T < quietUntil) return;
  const [ox, oy] = spotXY(spot), near = a => { const [x, y] = spotXY(a); return Math.hypot(x - ox, y - oy); };
  const list = [home, ...SPOTS, ...GRID.slice().sort((a, b) => near(a) - near(b))];
  for (const size of [full, .6]) {
    for (const sp of list) { const [x, y] = spotXY(sp); if (score(x, y, size) === 0) { compact = size < full; if (sp !== spot) { goTo(sp); S.hop.vel -= 60; } return; } }
  }
  // nowhere is completely clear: stand small where the least is behind him, and look again in a few seconds
  let best = spot, bestN = now;
  for (const sp of list) { const [x, y] = spotXY(sp), n = score(x, y, .6); if (n < bestN) { best = sp; bestN = n; } }
  compact = true; if (best !== spot) goTo(best);
  quietUntil = T + 6;
}
function startDrag(e) {
  if (e.button > 0) return;
  e.preventDefault();
  const r = el.getBoundingClientRect();
  drag = { id: e.pointerId, dx: e.clientX - P.x.x, dy: e.clientY - P.y.x, moved: 0 };
  el.classList.add('drag'); try { e.target.setPointerCapture(e.pointerId); } catch {}
  setMood('shocked'); S.hop.vel -= 80;
}
function moveDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const [w, h] = size(), x = clamp(e.clientX - drag.dx, -w * .3, innerWidth - w * .7), y = clamp(e.clientY - drag.dy, 0, innerHeight - h * .5);
  drag.moved += Math.abs(x - P.x.v) + Math.abs(y - P.y.v);
  P.x.to(x); P.y.to(y); P.x.x += (x - P.x.x) * .5; P.y.x += (y - P.y.x) * .5;
}
function endDrag(e) {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  drag = null; el.classList.remove('drag');
  const [w, h] = size();
  home = { fx: clamp((P.x.v - M) / Math.max(1, innerWidth - w - 2 * M), 0, 1), fy: clamp((P.y.v - M) / Math.max(1, innerHeight - h - M), 0, 1) };
  try { localStorage.setItem(KEY, JSON.stringify(home)); } catch {}
  goTo(home); curMood = 'happy'; S.hop.vel -= 120; clearFor = 0;
}

export function mountAbuFigure() {
  if (el) return;
  const st = document.createElement('style');
  st.textContent = `.abu-fig{position:fixed;left:0;top:0;height:min(30vh,300px);aspect-ratio:260/286;z-index:60;pointer-events:none;transform-origin:85% 100%;filter:drop-shadow(0 8px 18px rgba(0,0,0,.35));transition:opacity .45s ease,translate .55s cubic-bezier(.2,.8,.2,1)}
.abu-fig svg{width:100%;height:100%;overflow:visible;touch-action:none}
.abu-fig #ab-all{pointer-events:visiblePainted;cursor:grab}
.abu-fig.drag #ab-all{cursor:grabbing}
.abu-fig.hide{opacity:0;translate:0 40%}
.abu-fig.hide #ab-all{pointer-events:none}
.abu-fig.front{z-index:1200}
@media (max-width:700px){.abu-fig{height:22vh}}`;
  document.head.append(st);
  el = document.createElement('div'); el.className = 'abu-fig hide'; el.innerHTML = MARKUP;
  document.body.append(el);
  el.querySelectorAll('[id^="ab-"]').forEach(n => $[n.id] = n);
  setPose('rest');
  home = loadHome(); spot = home;
  const body = $['ab-all'];
  body.addEventListener('pointerdown', startDrag);
  addEventListener('pointermove', moveDrag);
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  // double-click puts him back in the bottom-right corner
  body.addEventListener('dblclick', () => { home = { fx: 1, fy: 1 }; try { localStorage.removeItem(KEY); } catch {} goTo(home); });
  addEventListener('resize', () => spot && goTo(spot));
  raf = requestAnimationFrame(frame);
}
export function showAbuFigure(on) { if (!el) mountAbuFigure(); visible = !!on; el.classList.toggle('hide', !on); if (on) { last = 0; S.hop.vel -= 90; } }
export function abuFigureStage(phase) { stage = phase || ''; el?.classList.toggle('hide', !visible || stage === 'live'); } // he steps off while a game fills the TV
export const _markup = MARKUP;
