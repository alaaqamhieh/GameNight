// Sounds (synthesized in the browser, no audio files) and confetti
let ctx = null, master = null, muted = false, noiseBuf = null;
const VOL_KEY = 'gn-vol';
let vol = (() => { try { const v = parseFloat(localStorage.getItem(VOL_KEY)); return isNaN(v) ? .8 : Math.max(0, Math.min(1, v)); } catch { return .8; } })();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume(); return ctx;
}
// iPhones keep sound locked until a tap, and lock it again after the screen sleeps: unlock on every tap if needed,
// with a silent blip so Safari treats the sound as started by the person
// iPhones mute web sound when the ring switch is on silent; as a 'playback' session it plays like a video does
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
// On a phone that is only a controller, a 'playback' session makes iPhones show the game as a music player on the
// lock screen. Phones use 'ambient' instead (the lock screen stays clear; sounds then follow the silent switch),
// and the sound engine sleeps whenever the page is hidden.
let phone = false;
function quietMedia() { try { if (navigator.mediaSession) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } } catch {} }
const touchy = matchMedia('(pointer: coarse)').matches;
// on phones, a clear button until the first tap turns sound on
let gate = null;
function showGate() {
  if (!touchy || gate || unlock.done) return;
  gate = document.createElement('button'); gate.className = 'soundgate'; gate.type = 'button';
  gate.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.7"/></svg>Tap for sound';
  gate.onclick = () => { unlock(); tone(880, .12, 'sine', .12); gate.remove(); };
  document.body.append(gate);
}
if (typeof document === 'undefined') {} else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showGate); else setTimeout(showGate, 0);
const unlock = () => { const c = ac(); if (!c || c.state === 'running' && unlock.done) return; try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); unlock.done = true; gate?.remove(); } catch {} };
['pointerdown', 'touchend', 'keydown'].forEach(e => addEventListener(e, unlock, { passive: true }));
typeof document !== 'undefined' && document.addEventListener('visibilitychange', () => { if (document.hidden) { try { ctx?.suspend(); } catch {} quietMedia(); } else if (ctx?.state === 'suspended') ctx.resume().catch(() => {}); });
typeof addEventListener !== 'undefined' && addEventListener('pagehide', () => { try { ctx?.suspend(); } catch {} quietMedia(); });
const live = () => { const c = ac(); return c && !muted && vol > 0 ? c : null; };
function tone(f, d = .12, type = 'sine', v = .15, when = 0, f2 = 0) {
  const c = live(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(master); o.start(t); o.stop(t + d + .05);
}
// filtered noise: thuds, snaps, footsteps, paper
function noise(d = .08, v = .2, when = 0, { type = 'lowpass', f = 900, q = .8, f2 = 0 } = {}) {
  const c = live(); if (!c) return;
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + when;
  s.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl).connect(g).connect(master); s.start(t, Math.random() * .5); s.stop(t + d + .05);
}
// brass-like note: two detuned saws through a filter that opens then closes
function brass(f, d = .5, v = .1, when = 0) {
  const c = live(); if (!c) return;
  const t = c.currentTime + when, fl = c.createBiquadFilter(), g = c.createGain();
  fl.type = 'lowpass'; fl.Q.value = 2; fl.frequency.setValueAtTime(f * 1.2, t); fl.frequency.linearRampToValueAtTime(f * 5, t + .08); fl.frequency.exponentialRampToValueAtTime(f * 1.5, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  fl.connect(g).connect(master);
  for (const k of [1, 1.006]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * k; o.connect(fl); o.start(t); o.stop(t + d + .05); }
}
const drum = (v = .35, when = 0, f = 110) => { tone(f, .35, 'sine', v, when, f * .45); noise(.12, v * .5, when, { f: 500 }); };
const vary = (f, p = .06) => f * (1 + (Math.random() * 2 - 1) * p);
const last = {};
const gap = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return true; last[k] = n; return false; };
const SOUNDS = {
  join: () => { tone(660, .1, 'triangle'); tone(990, .14, 'triangle', .12, .08); },
  tick: () => tone(1200, .05, 'square', .05),
  tick2: () => tone(880, .06, 'triangle', .08),
  q: () => { tone(523, .12, 'triangle'); tone(659, .12, 'triangle', .15, .1); tone(784, .2, 'triangle', .15, .2); },
  reveal: () => { tone(784, .15, 'triangle'); tone(1047, .3, 'triangle', .15, .12); },
  wrong: () => { tone(220, .25, 'sawtooth', .08); },
  buzz: () => { tone(140, .4, 'sawtooth', .15); tone(146, .4, 'square', .08); },
  board: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .13, i * .09)),
  final: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .25, 'triangle', .14, i * .12)),
  // Conquest: one short, distinct cue per event, with a little pitch variety so repeats don't grate
  place: () => { if (gap('place', 70)) return; const f = vary(170, .1); tone(f, .14, 'sine', .22, 0, f * .55); noise(.05, .16, 0, { f: vary(1400), q: 1.5 }); },
  unplace: () => { if (gap('place', 70)) return; tone(vary(120), .1, 'sine', .14, 0, 90); },
  capture: () => { noise(.06, .25, 0, { type: 'highpass', f: 2500 }); brass(392, .22, .09, .02); brass(523, .45, .1, .2); },
  hold: () => { drum(.3); brass(262, .9, .07, .05); brass(330, .9, .06, .05); brass(392, 1, .07, .05); },
  turn: () => { const c = live(); if (!c) return; brass(110, 1.1, .12); brass(165, .9, .06, .12); },
  myturn: () => { tone(784, .5, 'sine', .11); tone(1175, .55, 'sine', .1, .1); tone(1568, .8, 'sine', .09, .22); tone(2349, .9, 'sine', .03, .22); },
  // fireworks: a deep thump with a hiss, and a crackle
  boom: () => { tone(vary(70), .9, 'sine', .3, 0, 38); noise(1.1, .16, 0, { f: vary(600), f2: 120 }); },
  pop: () => { for (let i = 0; i < 9; i++) noise(.03, .09, .05 + i * .05 + Math.random() * .04, { type: 'highpass', f: vary(3500) }); },
  // crowd: a swell of noise shaped like voices cheering, louder with more cheers
  cheer: (n = 1) => { if (gap('cheer', 180)) return; const v = Math.min(.22, .06 + n * .015); noise(.9, v, 0, { type: 'bandpass', f: vary(1100), q: .6, f2: vary(1500) }); noise(.7, v * .7, .08, { type: 'bandpass', f: vary(700), q: .9 }); },
  nudge: () => { tone(1175, .25, 'sine', .07); tone(1568, .35, 'sine', .06, .14); },
  march: () => [0, .16, .32, .48].forEach((w, i) => noise(.06, .14, w, { f: vary(700 - i * 40), q: 1.2 })),
  card: () => noise(.28, .12, 0, { type: 'bandpass', f: 1800, q: .7, f2: 4200 }),
  out: () => { drum(.4); drum(.3, .28, 90); brass(196, .5, .08, .3); brass(147, .9, .08, .6); },
  event: () => { tone(98, 1.6, 'sine', .22, 0, 92); tone(196, 1.2, 'sine', .08, .01); tone(294, .9, 'triangle', .05, .02); noise(.9, .05, 0, { type: 'bandpass', f: 900, q: 3 }); },
  truce: () => [[392, 0], [494, .12], [587, .24]].forEach(([f, w]) => tone(f, 1.1, 'triangle', .09, w)),
  broken: () => { noise(.35, .35, 0, { type: 'highpass', f: 1800 }); tone(220, .5, 'sawtooth', .07, 0, 110); drum(.35, .05, 80); },
  capital: () => { drum(.4); drum(.35, .22); brass(262, .4, .1, .3); brass(330, .4, .09, .3); brass(392, 1.3, .11, .6); brass(523, 1.3, .08, .6); },
  hurry: () => { if (gap('hurry', 800)) return; tone(660, .07, 'square', .05); tone(660, .07, 'square', .05, .18); },
  win: () => { [0, .12, .24, .36, .48].forEach((w, i) => drum(.18 + i * .03, w, 120)); [[392, .6], [523, .75], [659, .9], [784, 1.6]].forEach(([f, w], i) => brass(f, i === 3 ? 1.6 : .3, .1, w)); setTimeout(() => SOUNDS.final(), 2300); }
};

let canvas, parts = [], raf = 0, until = 0;
const COLORS = ['#f6dd9b', '#d9b25f', '#d4a84b', '#f3ead7', '#fff4d6', '#c99a3e'];
function ensure() {
  if (canvas) return;
  canvas = document.createElement('canvas'); canvas.className = 'confetti';
  document.body.append(canvas);
  const fit = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; };
  fit(); addEventListener('resize', fit);
}
function spawn(n, burst) {
  const W = canvas.width, H = canvas.height, d = devicePixelRatio;
  for (let i = 0; i < n; i++) parts.push(burst
    ? { x: W / 2, y: H * .55, vx: (Math.random() - .5) * 26 * d, vy: (-Math.random() * 22 - 8) * d, r: Math.random() * 6 + 4, c: COLORS[i % 6], a: Math.random() * 6, va: (Math.random() - .5) * .4, life: 1 }
    : { x: Math.random() * W, y: -20, vx: (Math.random() - .5) * 4 * d, vy: (Math.random() * 3 + 2) * d, r: Math.random() * 6 + 4, c: COLORS[i % 6], a: Math.random() * 6, va: (Math.random() - .5) * .3, life: 1 });
}
function loop() {
  const g = canvas.getContext('2d'), d = devicePixelRatio; g.clearRect(0, 0, canvas.width, canvas.height);
  if (Date.now() < until) spawn(6, false);
  parts = parts.filter(p => p.y < canvas.height + 40 && p.life > 0);
  for (const p of parts) {
    p.vy += .35 * d; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
    if (p.vy > 6 * d) p.vy = 6 * d;
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r * d / 2, -p.r * d / 4, p.r * d, p.r * d / 2); g.restore();
  }
  if (parts.length || Date.now() < until) raf = requestAnimationFrame(loop); else { raf = 0; g.clearRect(0, 0, canvas.width, canvas.height); }
}
function go() { if (!raf) raf = requestAnimationFrame(loop); }

// Background fireworks for festive screens (lobby, intros, board, final)
let skyRate = 1, sky, skyOn = false, rockets = [], sparks = [], skyRAF = 0, nextLaunch = 0;
function skyLoop(t) {
  const g = sky.getContext('2d'), d = devicePixelRatio, W = sky.width, H = sky.height;
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  if (skyOn && t > nextLaunch) { nextLaunch = t + (900 + Math.random() * 1600) / skyRate; rockets.push({ x: W * (.1 + Math.random() * .8), y: H, vy: -(H / 70) * (0.8 + Math.random() * .3), ty: H * (.12 + Math.random() * .3), c: COLORS[Math.floor(Math.random() * 5)] }); }
  rockets = rockets.filter(r => { r.y += r.vy; g.fillStyle = '#fff8'; g.fillRect(r.x, r.y, 2 * d, 6 * d);
    if (r.y <= r.ty) { for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, v = (1.5 + Math.random() * 2.5) * d; sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: r.c }); } return false; } return true; });
  sparks = sparks.filter(p => { p.vy += .03 * d; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.life -= .012; g.globalAlpha = Math.max(0, p.life) * .8; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 1.8 * d, 0, 7); g.fill(); return p.life > 0; });
  g.globalAlpha = 1;
  if (skyOn || rockets.length || sparks.length) skyRAF = requestAnimationFrame(skyLoop); else { skyRAF = 0; g.clearRect(0, 0, W, H); }
}

export const fx = {
  phoneMode() { phone = true; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {} quietMedia(); },
  sky(on) {
    if (reduce) return;
    if (!sky) { sky = document.createElement('canvas'); sky.className = 'skycanvas'; document.body.prepend(sky); const fit = () => { sky.width = innerWidth * devicePixelRatio; sky.height = innerHeight * devicePixelRatio; }; fit(); addEventListener('resize', fit); }
    skyOn = on; if (on && !skyRAF) skyRAF = requestAnimationFrame(skyLoop);
  },
  // midnight finale: fireworks in front of everything, launched much faster, for ms
  finale(ms = 30000) { if (reduce) return; fx.sky(true); skyRate = 6; sky.classList.add('front'); clearTimeout(fx._fin); fx._fin = setTimeout(() => { skyRate = 1; sky.classList.remove('front'); }, ms); },
  sound: (k, a) => { try { SOUNDS[k]?.(a); } catch {} },
  mute: m => muted = m,
  // a rising blip for each answer that comes in, a whoosh for a screen wipe, a drum roll into a hit for a reveal
  blip: n => { const f = 392 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + Math.floor(n / 5) % 3); tone(f, .09, 'triangle', .09); },
  whoosh: slow => { noise(slow ? .5 : .32, .13, 0, { type: 'bandpass', f: 500, q: .7, f2: 3600 }); if (slow) drum(.32, .1, 90); },
  roll: (s = 1.1) => { for (let t = 0; t < s; t += .055) noise(.05, .04 + .1 * t / s, t, { type: 'bandpass', f: 320, q: .8 }); drum(.42, s, 105); brass(523, .5, .08, s); brass(659, .7, .07, s + .02); },
  knock: (when = 0) => { tone(200, .12, 'square', .05, when, 90); },
  audio: () => live(),
  out: () => (ac(), master),
  vol: () => vol,
  setVol(v) { vol = Math.max(0, Math.min(1, +v || 0)); try { localStorage.setItem(VOL_KEY, String(vol)); } catch {} if (master) master.gain.setTargetAtTime(vol, ctx.currentTime, .03); },
  confetti(ms = 4000) { if (reduce) return; ensure(); until = Date.now() + ms; go(); },
  burst() { if (reduce) return; ensure(); spawn(120, true); go(); }
};

// Gold theme: gentle twinkling sparkles behind every screen.
(function sparkles() {
  if (typeof document === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'sparkles'; cv.setAttribute('aria-hidden', 'true');
  const start = () => document.body.prepend(cv); document.body ? start() : addEventListener('DOMContentLoaded', start);
  const g = cv.getContext('2d'); let W, H, P = [];
  const fit = () => { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); P = Array.from({ length: Math.round(W * H / 14000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .5, vy: -(Math.random() * .2 + .04), a: Math.random() * 6.3, s: Math.random() * .015 + .005 })); };
  fit(); addEventListener('resize', fit);
  (function loop() { g.clearRect(0, 0, W, H); g.fillStyle = '#f6dd9b';
    for (const p of P) { p.y += p.vy; p.a += p.s; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      const t = .25 + .75 * Math.abs(Math.sin(p.a)); g.globalAlpha = t * .9; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1; requestAnimationFrame(loop); })();
})();
