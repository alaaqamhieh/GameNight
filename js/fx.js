// Sounds (synthesized, no files) and confetti
let ctx = null, muted = false;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
addEventListener('pointerdown', () => ac(), { once: true });
function tone(f, d = .12, type = 'sine', vol = .15, when = 0) {
  const c = ac(); if (!c || muted) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05);
}
const SOUNDS = {
  join: () => { tone(660, .1, 'triangle'); tone(990, .14, 'triangle', .12, .08); },
  tick: () => tone(1200, .05, 'square', .05),
  tick2: () => tone(880, .06, 'triangle', .08),
  q: () => { tone(523, .12, 'triangle'); tone(659, .12, 'triangle', .15, .1); tone(784, .2, 'triangle', .15, .2); },
  reveal: () => { tone(784, .15, 'triangle'); tone(1047, .3, 'triangle', .15, .12); },
  wrong: () => { tone(220, .25, 'sawtooth', .08); },
  buzz: () => { tone(140, .4, 'sawtooth', .15); tone(146, .4, 'square', .08); },
  board: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .13, i * .09)),
  final: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .25, 'triangle', .14, i * .12))
};

let canvas, parts = [], raf = 0, until = 0;
const COLORS = ['#f6dd9b', '#e9c46a', '#d4a84b', '#f3ead7', '#fff4d6', '#c99a3e'];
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
let sky, skyOn = false, rockets = [], sparks = [], skyRAF = 0, nextLaunch = 0;
function skyLoop(t) {
  const g = sky.getContext('2d'), d = devicePixelRatio, W = sky.width, H = sky.height;
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  if (skyOn && t > nextLaunch) { nextLaunch = t + 900 + Math.random() * 1600; rockets.push({ x: W * (.1 + Math.random() * .8), y: H, vy: -(H / 70) * (0.8 + Math.random() * .3), ty: H * (.12 + Math.random() * .3), c: COLORS[Math.floor(Math.random() * 5)] }); }
  rockets = rockets.filter(r => { r.y += r.vy; g.fillStyle = '#fff8'; g.fillRect(r.x, r.y, 2 * d, 6 * d);
    if (r.y <= r.ty) { for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, v = (1.5 + Math.random() * 2.5) * d; sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: r.c }); } return false; } return true; });
  sparks = sparks.filter(p => { p.vy += .03 * d; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.life -= .012; g.globalAlpha = Math.max(0, p.life) * .8; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 1.8 * d, 0, 7); g.fill(); return p.life > 0; });
  g.globalAlpha = 1;
  if (skyOn || rockets.length || sparks.length) skyRAF = requestAnimationFrame(skyLoop); else { skyRAF = 0; g.clearRect(0, 0, W, H); }
}

export const fx = {
  sky(on) {
    if (reduce) return;
    if (!sky) { sky = document.createElement('canvas'); sky.className = 'skycanvas'; document.body.prepend(sky); const fit = () => { sky.width = innerWidth * devicePixelRatio; sky.height = innerHeight * devicePixelRatio; }; fit(); addEventListener('resize', fit); }
    skyOn = on; if (on && !skyRAF) skyRAF = requestAnimationFrame(skyLoop);
  },
  sound: k => { try { SOUNDS[k]?.(); } catch {} },
  mute: m => muted = m,
  audio: () => (muted ? null : ac()),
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
