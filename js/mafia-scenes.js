// Mafia scenery, morning papers, blood and music, one look per theme. Everything is drawn here in SVG
// and played with Web Audio: original art and sound, no outside files.
import { fx } from './fx.js';

// a small seeded random, so each theme's town looks the same every time
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const f1 = n => Math.round(n * 10) / 10;

// lit windows that go dark one by one through the night (CSS staggers them with --d)
function windows(R, x, y, w, h, cols, rows, cls = 'win') {
  let s = ''; const gw = w / cols, gh = h / rows;
  const tall = /tall|arch/.test(cls), ww = Math.min(gw * (tall ? .32 : .5), 22), wh = Math.min(gh * (tall ? .6 : .5), tall ? 40 : 22);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (R() > .35) s += `<rect class="${cls}" x="${f1(x + i * gw + (gw - ww) / 2)}" y="${f1(y + j * gh + (gh - wh) / 2)}" width="${f1(ww)}" height="${f1(wh)}" ${tall ? 'rx="5"' : ''} style="--d:${f1(R() * 9)}s"/>`;
  return s;
}

function noir() {
  const R = rng(41); let back = '', front = '';
  for (let x = -20; x < 1620; x += 60 + R() * 70) { const w = 50 + R() * 90, h = 160 + R() * 260; back += `<rect class="bld b2" x="${f1(x)}" y="${f1(560 - h)}" width="${f1(w)}" height="${f1(h + 40)}"/>` + windows(R, x, 560 - h, w, h, 3 + (R() * 3 | 0), 6 + (R() * 6 | 0), 'win w2'); }
  for (let x = -40; x < 1640; x += 110 + R() * 120) { const w = 90 + R() * 120, h = 110 + R() * 200; front += `<rect class="bld" x="${f1(x)}" y="${f1(620 - h)}" width="${f1(w)}" height="${f1(h + 40)}"/>` + windows(R, x, 620 - h, w, h, 3 + (R() * 4 | 0), 4 + (R() * 5 | 0)); }
  // a water tower, a neon sign, a streetlamp and rain
  const tower = `<g class="bld"><rect x="1170" y="170" width="70" height="60" rx="8"/><path d="M1170 170 L1205 140 L1240 170Z"/><path d="M1178 230v70M1232 230v70M1178 300h54" stroke-width="5" class="lineb"/></g>`;
  const neon = `<g class="neon"><rect x="250" y="300" width="150" height="54" rx="6"/><text x="325" y="337">HOTEL</text></g><g class="neon n2"><rect x="980" y="380" width="120" height="44" rx="6"/><text x="1040" y="410">JAZZ</text></g>`;
  const lamp = `<g class="lamp"><path class="lineb" d="M760 720 V520 Q760 500 790 500 H810" stroke-width="7"/><circle class="bulb" cx="812" cy="508" r="9"/><ellipse class="glow" cx="812" cy="640" rx="120" ry="70"/></g>`;
  const rain = Array.from({ length: 90 }, () => { const x = R() * 1700, y = R() * 700 - 100; return `<line class="drop" x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x - 7)}" y2="${f1(y + 28)}" style="--d:${f1(R() * 1.2)}s"/>`; }).join('');
  return { sky: 'noir', body: `<g class="far">${back}${tower}</g><g class="near">${front}${neon}</g><rect class="street" x="0" y="620" width="1600" height="200"/>${lamp}<g class="rain">${rain}</g><rect class="fog" x="0" y="480" width="1600" height="260"/>` };
}

function village() {
  const R = rng(7); let trees = '', houses = '';
  for (let x = -30; x < 1650; x += 26 + R() * 30) { const h = 120 + R() * 150, w = 50 + R() * 30, y = 470 + R() * 30; trees += `<path class="pine" d="M${f1(x)} ${f1(y - h)} L${f1(x + w / 2)} ${f1(y)} L${f1(x - w / 2)} ${f1(y)}Z"/>`; }
  for (const [x, s] of [[180, 1], [360, .8], [560, 1.15], [880, .9], [1080, 1.1], [1300, .85], [1470, 1]]) {
    const w = 120 * s, h = 80 * s, y = 640 - h;
    houses += `<g class="house"><rect x="${x}" y="${y}" width="${f1(w)}" height="${f1(h)}"/><path d="M${x - 12} ${y} L${f1(x + w / 2)} ${f1(y - 60 * s)} L${f1(x + w + 12)} ${y}Z"/><rect class="chim" x="${f1(x + w * .7)}" y="${f1(y - 55 * s)}" width="${f1(14 * s)}" height="${f1(40 * s)}"/>${windows(R, x, y, w, h * .8, 2, 1)}</g>`;
  }
  const wolf = `<g class="wolf"><path d="M1240 452 l18 -10 l8 -22 l6 16 l14 -6 l-6 18 l22 6 l-6 10 l-30 4 l-20 12 l-10 22 h-10 l4 -24 l-30 2 l-6 22 h-9 l2 -26 q-14 -6 -10 -20 q12 -8 33 -4Z"/></g>`;
  const flies = Array.from({ length: 26 }, () => `<circle class="fly" cx="${f1(R() * 1600)}" cy="${f1(520 + R() * 160)}" r="2.6" style="--d:${f1(R() * 6)}s"/>`).join('');
  return { sky: 'village', body: `<path class="hill h2" d="M0 520 Q300 420 650 500 T1600 470 V800 H0Z"/><g class="far">${trees}</g>${wolf}<path class="hill" d="M0 610 Q400 560 800 600 T1600 590 V800 H0Z"/><g class="near">${houses}</g>${flies}<rect class="fog" x="0" y="520" width="1600" height="240"/>` };
}

function desert() {
  const R = rng(19); let city = '', palms = '';
  // domes and towers of an old city on the horizon
  for (let x = 120; x < 1500; x += 70 + R() * 90) {
    const w = 70 + R() * 80, h = 80 + R() * 110, y = 560 - h;
    city += `<g class="bld"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>${R() > .45 ? `<path d="M${f1(x + w * .1)} ${f1(y)} Q${f1(x + w / 2)} ${f1(y - w * .9)} ${f1(x + w * .9)} ${f1(y)}Z"/><path class="lineb" d="M${f1(x + w / 2)} ${f1(y - w * .55)} v-18" stroke-width="3"/>` : ''}${windows(R, x, y, w, h, 3, 2, 'win arch')}</g>`;
    if (R() > .7) city += `<g class="bld"><rect x="${f1(x + w + 4)}" y="${f1(y - 120)}" width="16" height="${f1(h + 120)}"/><circle cx="${f1(x + w + 12)}" cy="${f1(y - 124)}" r="11"/></g>`;
  }
  for (const [x, s] of [[90, 1.1], [300, .8], [1250, 1], [1460, 1.2]]) {
    palms += `<g class="palm" transform="translate(${x} 700) scale(${s})"><path class="lineb" d="M0 0 Q14 -90 4 -170" stroke-width="10" fill="none"/>${[-70, -35, 0, 35, 70, 110, -110].map(a => `<path d="M4 -170 q${f1(Math.cos(a * Math.PI / 180) * 60)} ${f1(-30 + Math.abs(a) * .35)} ${f1(Math.cos(a * Math.PI / 180) * 110)} ${f1(10 + Math.abs(a) * .6)} q${f1(-Math.cos(a * Math.PI / 180) * 50)} -20 ${f1(-Math.cos(a * Math.PI / 180) * 110)} ${f1(-10 - Math.abs(a) * .6)}Z"/>`).join('')}</g>`;
  }
  const lanterns = Array.from({ length: 9 }, (_, i) => `<g class="lant" style="--d:${f1(i * .7)}s" transform="translate(${180 + i * 150} ${430 + (i % 2) * 30})"><path class="lineb" d="M0 -60V-14" stroke-width="2"/><path d="M-11 -14 h22 l-4 26 h-14Z"/></g>`).join('');
  const sand = Array.from({ length: 40 }, () => `<circle class="grain" cx="${f1(R() * 1600)}" cy="${f1(560 + R() * 220)}" r="1.8" style="--d:${f1(R() * 5)}s"/>`).join('');
  return { sky: 'desert', body: `<path class="dune d3" d="M0 560 Q400 520 800 555 T1600 540 V800 H0Z"/><g class="far">${city}</g>${lanterns}<path class="dune d2" d="M0 650 Q350 590 760 640 T1600 620 V800 H0Z"/><path class="dune" d="M0 730 Q500 660 1000 720 T1600 700 V800 H0Z"/><g class="near">${palms}</g>${sand}` };
}

function manor() {
  const R = rng(29);
  const body = `<g class="bld"><rect x="420" y="300" width="760" height="380"/><path d="M400 300 L800 150 L1200 300Z"/><rect x="360" y="230" width="110" height="450"/><path d="M350 230 L415 120 L480 230Z"/><rect x="1130" y="230" width="110" height="450"/><path d="M1120 230 L1185 120 L1250 230Z"/><rect x="760" y="110" width="80" height="120"/><path d="M750 110 L800 40 L850 110Z"/></g>`;
  const wins = windows(R, 430, 320, 740, 330, 9, 4, 'win tall') + windows(R, 370, 250, 90, 400, 1, 6, 'win tall') + windows(R, 1140, 250, 90, 400, 1, 6, 'win tall');
  const trees = [[150, 1], [1450, 1.1], [260, .7]].map(([x, s]) => `<g class="tree" transform="translate(${x} 700) scale(${s})"><path class="lineb" fill="none" stroke-width="9" d="M0 0 V-200 M0 -120 L-60 -190 M0 -150 L50 -230 M-60 -190 L-90 -200 M-60 -190 L-55 -240 M50 -230 L90 -250 M50 -230 L40 -280 M0 -200 L-20 -260"/></g>`).join('');
  const bats = Array.from({ length: 7 }, (_, i) => `<path class="bat" style="--d:${f1(i * 1.3)}s;--y:${f1(80 + R() * 160)}px" d="M0 0 q8 -10 16 -2 q6 -8 10 2 q4 -10 10 -2 q8 -8 16 2 q-12 2 -16 8 q-6 -4 -10 0 q-4 -4 -10 0 q-4 -6 -16 -8Z"/>`).join('');
  return { sky: 'manor', body: `<path class="hill h2" d="M0 650 Q800 590 1600 650 V800 H0Z"/>${body}<g class="near">${wins}</g>${trees}<g class="bats">${bats}</g><path class="hill" d="M0 700 Q800 660 1600 700 V800 H0Z"/><rect class="fog" x="0" y="540" width="1600" height="260"/>` };
}

const BUILD = { noir, village, desert, manor }, cache = {};
// the scene behind the TV: sky (by time of day), moon or sun, stars, then the theme's town
export function sceneSVG(theme, time) {
  const s = cache[theme] ||= (BUILD[theme] || noir)();
  const R = rng(3), stars = Array.from({ length: 60 }, () => `<circle class="star" cx="${f1(R() * 1600)}" cy="${f1(R() * 380)}" r="${f1(.8 + R() * 1.6)}" style="--d:${f1(R() * 4)}s"/>`).join('');
  const orb = theme === 'desert' ? `<g class="orb"><circle cx="1260" cy="150" r="58"/><circle class="cut" cx="1288" cy="132" r="54"/></g>` : `<g class="orb"><circle class="halo" cx="1260" cy="150" r="140"/><circle cx="1260" cy="150" r="62"/></g>`;
  return `<svg class="mscene sk-${s.sky} t-${time}" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect class="sky" width="1600" height="800"/><g class="stars">${stars}</g>${orb}${s.body}<rect class="vig" width="1600" height="800"/></svg>`;
}

// a stylized ink splash behind a fallen player's picture (blood on), or a wilted rose (blood off)
export function splashSVG(seed = 1) {
  const R = rng(seed * 97 + 13), pts = [];
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = 70 + R() * 45 + (R() > .8 ? 30 : 0); pts.push([100 + Math.cos(a) * r, 100 + Math.sin(a) * r]); }
  const mid = (a, b) => `${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`;
  const d = `M${mid(pts[pts.length - 1], pts[0])}` + pts.map((p, i) => `Q${f1(p[0])} ${f1(p[1])} ${mid(p, pts[(i + 1) % pts.length])}`).join('') + 'Z';
  const drops = Array.from({ length: 9 }, () => { const a = R() * Math.PI * 2, r = 130 + R() * 50; return `<circle cx="${f1(100 + Math.cos(a) * r)}" cy="${f1(100 + Math.sin(a) * r)}" r="${f1(3 + R() * 9)}"/>`; }).join('');
  const drips = Array.from({ length: 4 }, () => { const x = 50 + R() * 100, l = 40 + R() * 70; return `<path class="drip" style="--l:${f1(l)}" d="M${f1(x - 5)} 160 Q${f1(x)} ${f1(170 + l)} ${f1(x + 5)} 160Z"/>`; }).join('');
  return `<svg class="msplash" viewBox="-60 -60 320 340" aria-hidden="true"><path d="${d}"/>${drops}${drips}</svg>`;
}
export const roseSVG = () => `<svg class="mrose" viewBox="0 0 120 160" aria-hidden="true"><path class="stem" d="M60 150 Q52 110 64 70" fill="none"/><path class="leaf" d="M58 116 q-26 -6 -30 -24 q22 2 30 24Z"/><path class="bloom" d="M64 70 q-26 -6 -24 -30 q8 -20 26 -14 q16 -10 24 8 q6 26 -26 36Z"/><path class="petal" d="M78 92 q14 8 10 22 q-12 -2 -10 -22Z"/></svg>`;

// ---------- ambient music: a quiet loop per theme ----------
// noir: slow minor-seventh chords and rain hiss; village: wind and a low drone with an owl;
// desert: a plucked melody in a Hijaz-flavoured scale over a drone; manor: a music-box waltz in a minor key.
let amb = null;
export function music(theme, on) {
  const a = fx.audio?.(); if (amb) { amb.stop(); amb = null; } if (!on || !a) return;
  const out = a.createGain(); out.gain.value = 0; out.connect(a.destination); out.gain.setTargetAtTime(.5 * (fx.vol?.() ?? 1), a.currentTime, 1.5);
  const nodes = [], timers = [];
  const noise = (lvl, freq, q = .7) => { const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; s.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const g = a.createGain(); g.gain.value = lvl; s.connect(f).connect(g).connect(out); s.start(); nodes.push(s); return g; };
  const tone = (freq, t, dur, lvl, type = 'sine', att = .02) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05); };
  const drone = (freq, lvl) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = freq; g.gain.value = lvl; o.connect(g).connect(out); o.start(); nodes.push(o); };
  const loop = (ms, f) => { f(); timers.push(setInterval(f, ms)); };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  if (theme === 'noir') {
    noise(.05, 3000, .4);
    const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62]]; let i = 0;
    loop(4000, () => { const t = a.currentTime + .05, c = chords[i++ % chords.length]; c.forEach((m, k) => tone(hz(m), t + k * .06, 3.8, .035, 'triangle', .3)); tone(hz(c[0] - 12), t, 1.2, .07, 'sine', .01); tone(hz(c[0] - 12 + 7), t + 2, 1.2, .05); });
  } else if (theme === 'village') {
    const w = noise(.09, 500, .5); drone(hz(38), .05); drone(hz(45), .03);
    loop(9000, () => { const t = a.currentTime + 2 + Math.random() * 4; tone(520, t, .5, .05, 'sine', .08); tone(440, t + .6, .9, .045, 'sine', .08); w.gain.setTargetAtTime(.04 + Math.random() * .1, a.currentTime, 2); });
  } else if (theme === 'desert') {
    noise(.04, 900, .6); drone(hz(50), .05); drone(hz(57), .025);
    const sc = [62, 63, 66, 67, 69, 70, 72, 74]; let st = 2;
    loop(600, () => { if (Math.random() < .35) return; st = Math.max(0, Math.min(sc.length - 1, st + (Math.random() * 3 | 0) - 1)); const t = a.currentTime + .02; tone(hz(sc[st]), t, .9, .05, 'triangle', .005); if (Math.random() < .2) tone(hz(sc[st]), t + .15, .5, .03, 'triangle', .005); });
  } else {
    noise(.03, 700, .5);
    const mel = [69, 72, 76, 74, 72, 71, 69, 0, 64, 68, 71, 69, 68, 66, 64, 0]; let i = 0;
    loop(420, () => { const m = mel[i++ % mel.length], t = a.currentTime + .02; if (m) tone(hz(m + 12), t, 1.4, .035, 'sine', .004); if (i % 3 === 1) tone(hz((i % 48 < 24 ? 45 : 40)), t, .9, .04, 'sine', .01); });
  }
  amb = { stop: () => { out.gain.setTargetAtTime(0, a.currentTime, .6); timers.forEach(clearInterval); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch {} }); out.disconnect(); }, 2500); } };
}
// a short sting for the big moments
export function sting(kind) {
  const a = fx.audio?.(); if (!a) return;
  const g = a.createGain(); g.gain.value = .25 * (fx.vol?.() ?? 1); g.connect(a.destination);
  const t = a.currentTime;
  const hit = (f, s, d, type = 'sawtooth', l = .3) => { const o = a.createOscillator(), e = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; o.type = type; o.frequency.setValueAtTime(f, t + s); e.gain.setValueAtTime(0, t + s); e.gain.linearRampToValueAtTime(l, t + s + .02); e.gain.exponentialRampToValueAtTime(.0001, t + s + d); o.connect(lp).connect(e).connect(g); o.start(t + s); o.stop(t + s + d + .1); };
  if (kind === 'death') { hit(110, 0, 2.2); hit(116.5, 0, 2.2); hit(55, 0, 2.6, 'sine', .5); }
  else if (kind === 'saved') { [523, 659, 784].forEach((f, i) => hit(f, i * .12, 1.2, 'triangle', .15)); }
  else if (kind === 'gavel') { hit(90, 0, .25, 'square', .5); hit(90, .35, .25, 'square', .5); hit(70, .7, .6, 'square', .6); }
  else if (kind === 'accuse') { hit(330, 0, .18, 'square', .12); }
  else if (kind === 'vote') { hit(200, 0, .12, 'triangle', .2); }
  setTimeout(() => g.disconnect(), 4000);
}
