// The midnight fireworks show: many kinds of shells, salvos, flashes, and sounds that match each burst.
// All sound is made in the browser (no audio files). mount(el) draws inside el; rate sets how busy the sky is.
import { fx } from './fx.js';

const PAL = [['#ffd36b', '#fff1c1'], ['#ff5a4e', '#ffc2b8'], ['#4fd1a5', '#c8ffe9'], ['#6fa8ff', '#d4e5ff'], ['#c77dff', '#f0d9ff'], ['#ffffff', '#fff4d6'], ['#ff8a3d', '#ffd9b8'], ['#3fe0ff', '#d0f8ff']];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- sound ----------
let nbuf = null;
function out() { return fx.audio() ? fx.out() : null; }
function panNode(c, pan) { const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = Math.max(-1, Math.min(1, pan)); return p; }
function noiseSrc(c) {
  if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(); s.buffer = nbuf; s.loop = true; return s;
}
const S = {
  // a shell climbing: a thin rising whistle
  whistle(pan = 0, d = 1.1) {
    const m = out(); if (!m) return; const c = m.context, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), p = panNode(c, pan);
    o.type = 'sine'; o.frequency.setValueAtTime(700 + Math.random() * 300, t); o.frequency.exponentialRampToValueAtTime(2400 + Math.random() * 800, t + d);
    lfo.frequency.value = 22; lg.gain.value = 30; lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .08); g.gain.linearRampToValueAtTime(.025, t + d * .8); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(p).connect(m); o.start(t); lfo.start(t); o.stop(t + d + .05); lfo.stop(t + d + .05);
  },
  // the burst: a deep thump, a sharp crack and a rolling tail, placed left or right
  boom(pan = 0, big = 1) {
    const m = out(); if (!m) return; const c = m.context, t = c.currentTime + Math.random() * .03, p = panNode(c, pan); p.connect(m);
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(90 * (1.2 - big * .25), t); o.frequency.exponentialRampToValueAtTime(32, t + .8);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.55 * big, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1); o.connect(g).connect(p); o.start(t); o.stop(t + 1.2);
    const n = noiseSrc(c), f = c.createBiquadFilter(), ng = c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(180, t + 1.6);
    ng.gain.setValueAtTime(.0001, t); ng.gain.exponentialRampToValueAtTime(.4 * big, t + .005); ng.gain.exponentialRampToValueAtTime(.0001, t + 1.9 * big);
    n.connect(f).connect(ng).connect(p); n.start(t, Math.random()); n.stop(t + 2.2);
  },
  // glitter: lots of tiny snaps spread over a second or two
  crackle(pan = 0, n = 40, d = 1.6) {
    const m = out(); if (!m) return; const c = m.context, t0 = c.currentTime + .25, p = panNode(c, pan); p.connect(m);
    for (let i = 0; i < n; i++) { const t = t0 + Math.random() * d, s = noiseSrc(c), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'highpass'; f.frequency.value = 2500 + Math.random() * 4000; g.gain.setValueAtTime(.09 + Math.random() * .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + .02 + Math.random() * .02);
      s.connect(f).connect(g).connect(p); s.start(t, Math.random()); s.stop(t + .06); }
  },
  // a party blower: a buzzy note that bends up, then wobbles
  horn(pan = 0, f = 0, d = 0) {
    const m = out(); if (!m) return; const c = m.context, t = c.currentTime, p = panNode(c, pan); f ||= [392, 440, 494, 523, 587][Math.random() * 5 | 0]; d ||= .7 + Math.random() * .8;
    const fl = c.createBiquadFilter(), g = c.createGain(); fl.type = 'bandpass'; fl.frequency.value = f * 3; fl.Q.value = 1.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .06); g.gain.setValueAtTime(.09, t + d * .8); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    fl.connect(g).connect(p).connect(m);
    for (const k of [1, 1.01, 2.003]) { const o = c.createOscillator(), w = c.createOscillator(), wg = c.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * k * .8, t); o.frequency.exponentialRampToValueAtTime(f * k, t + .12); w.frequency.value = 6; wg.gain.value = f * k * .02; w.connect(wg).connect(o.frequency);
      o.connect(fl); o.start(t); w.start(t); o.stop(t + d + .05); w.stop(t + d + .05); }
  },
  // a crowd: bands of noise that swell like many voices
  crowd(d = 4, v = .16) {
    const m = out(); if (!m) return; const c = m.context, t = c.currentTime;
    for (const [fq, q, pan] of [[520, .9, -.5], [900, .8, .3], [1400, .9, -.1], [2300, 1.2, .5]]) {
      const s = noiseSrc(c), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), p = panNode(c, pan);
      f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q; lfo.frequency.value = 3 + Math.random() * 4; lg.gain.value = v * .35; lfo.connect(lg).connect(g.gain);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.setValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d);
      s.connect(f).connect(g).connect(p).connect(m); s.start(t, Math.random()); lfo.start(t); s.stop(t + d + .1); lfo.stop(t + d + .1);
    }
  },
  // the final minute: a heartbeat, and a low hum that climbs as midnight nears (frac 0 to 1)
  heart(frac = 0) {
    const m = out(); if (!m) return; const c = m.context, t = c.currentTime;
    for (const [w, v] of [[0, .5], [.22, .32]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(62, t + w); o.frequency.exponentialRampToValueAtTime(38, t + w + .25);
      g.gain.setValueAtTime(.0001, t + w); g.gain.exponentialRampToValueAtTime(v * (.5 + frac * .6), t + w + .015); g.gain.exponentialRampToValueAtTime(.0001, t + w + .3); o.connect(g).connect(m); o.start(t + w); o.stop(t + w + .35); }
  },
  drone: null,
  riser(frac) {
    const m = out(); if (!m) return; const c = m.context, t = c.currentTime;
    if (!S.drone) { const g = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.Q.value = 6; f.connect(g).connect(m);
      const os = [1, 1.5, 2.01].map(k => { const o = c.createOscillator(); o.type = 'sawtooth'; o.connect(f); o.start(); return [o, k]; }); S.drone = { g, f, os }; }
    const d = S.drone, base = 55 * Math.pow(2, frac * 2);
    d.os.forEach(([o, k]) => o.frequency.setTargetAtTime(base * k, t, .3)); d.f.frequency.setTargetAtTime(200 + frac * 2400, t, .3); d.g.gain.setTargetAtTime(.012 + frac * .07, t, .3);
  },
  stopRiser() { const d = S.drone; if (!d) return; const t = d.g.context.currentTime; d.g.gain.setTargetAtTime(0, t, .05); d.os.forEach(([o]) => o.stop(t + .4)); S.drone = null; },
  // each of the last ten seconds: a big drum and a cymbal-like wash
  hit(big = 1) {
    const m = out(); if (!m) return; const c = m.context, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + .5); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.6 * big, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
    o.connect(g).connect(m); o.start(t); o.stop(t + .8);
    const s = noiseSrc(c), f = c.createBiquadFilter(), ng = c.createGain(); f.type = 'highpass'; f.frequency.value = 5000; ng.gain.setValueAtTime(.12 * big, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .9);
    s.connect(f).connect(ng).connect(m); s.start(t, Math.random()); s.stop(t + 1);
  }
};
export const sound = S;

// ---------- fireworks ----------
const rnd = (a, b) => a + Math.random() * (b - a);
export function mount(el, { rate = 1, sound = true } = {}) {
  const cv = document.createElement('canvas'); cv.className = 'showcanvas'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); const fl = document.createElement('div'); fl.className = 'showflash'; fl.setAttribute('aria-hidden', 'true'); cv.after(fl);
  const g = cv.getContext('2d'); let W = 0, H = 0, d = 1;
  const fit = () => { d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
  let shells = [], sparks = [], flash = 0, next = 0, alive = true, finaleUntil = 0, R = rate, wave = 0;
  const sc = () => Math.min(W, H) / 700; // size scale for the screen
  const launch = (x, kind, size = 1, pal) => {
    x ??= rnd(.08, .92) * W; pal ??= PAL[Math.random() * PAL.length | 0]; kind ??= ['peony', 'peony', 'ring', 'willow', 'crossette', 'glitter', 'palm', 'chrys'][Math.random() * 8 | 0];
    const ty = rnd(.1, .42) * H, vy = -Math.sqrt(2 * .09 * (H - ty)) * rnd(.98, 1.02);
    shells.push({ x, y: H + 10, vx: rnd(-.6, .6), vy, kind, size, pal, trail: [] });
    if (sound && Math.random() < .55) S.whistle((x / W) * 2 - 1, Math.min(1.6, (H - ty) / 420));
  };
  const burst = s => {
    const k = s.kind, z = sc() * s.size, [c1, c2] = s.pal, pan = (s.x / W) * 2 - 1;
    const add = (n, sp, o) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd(-.05, .05), v = sp * (o.ring ? 1 : Math.cbrt(Math.random())) * z;
      sparks.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: o.fade, c: Math.random() < .25 ? c2 : c1, r: o.r || 2.2, grav: o.grav ?? .045, drag: o.drag ?? .975, tw: o.tw, split: o.split, trail: o.trail ? [] : null }); } };
    if (k === 'ring') { add(70, 5.4, { ring: 1, fade: .011, r: 2.4 }); add(40, 3, { fade: .016 }); }
    else if (k === 'willow') add(110, 4.2, { fade: .0055, grav: .03, drag: .985, r: 1.8, trail: 1 });
    else if (k === 'crossette') add(16, 5.2, { fade: .02, r: 3, split: 1 });
    else if (k === 'glitter') { add(90, 4.6, { fade: .008, tw: 1, r: 1.9 }); if (sound) S.crackle(pan, 46, 1.9); }
    else if (k === 'palm') add(12, 6.2, { fade: .009, r: 3.6, grav: .05, trail: 1 });
    else if (k === 'chrys') add(140, 5, { fade: .01, r: 1.6, trail: 1 });
    else add(120, 5.2, { fade: .012, r: 2.3 });
    flash = Math.min(.55, flash + .12 * s.size);
    if (sound) { S.boom(pan, Math.min(1.3, .7 + s.size * .35)); if (k === 'crossette' || Math.random() < .25) S.crackle(pan, 16, 1); }
  };
  const frame = t => {
    if (!alive) return;
    if (!W) fit();
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${R > 4 ? .22 : .18})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    const fin = Date.now() < finaleUntil;
    if (R > 0 && t > next) {
      const busy = fin ? 9 : R;
      next = t + rnd(700, 1700) / busy;
      if (fin && Math.random() < .35) { // a salvo: several shells side by side
        const n = 3 + (Math.random() * 4 | 0), pal = PAL[Math.random() * PAL.length | 0], kind = ['peony', 'ring', 'glitter', 'chrys'][Math.random() * 4 | 0];
        for (let i = 0; i < n; i++) setTimeout(() => alive && launch(W * (.12 + .76 * i / (n - 1)), kind, 1.1, pal), i * 90);
      } else launch(undefined, undefined, fin ? rnd(1, 1.6) : rnd(.8, 1.2));
    }
    shells = shells.filter(s => { s.vy += .09; s.x += s.vx; s.y += s.vy; s.trail.push([s.x, s.y]); if (s.trail.length > 8) s.trail.shift();
      g.strokeStyle = '#ffe9b3aa'; g.lineWidth = 2; g.beginPath(); s.trail.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      if (s.vy >= -.6) { burst(s); return false; } return true; });
    const born = [];
    sparks = sparks.filter(p => { p.vy += p.grav; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.life -= p.fade;
      if (p.split && p.life < .62 && !p.done) { p.done = 1; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; born.push({ x: p.x, y: p.y, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6, life: .9, fade: .02, c: p.c, r: 1.8, grav: .04, drag: .97 }); } if (sound && Math.random() < .3) S.crackle((p.x / W) * 2 - 1, 6, .3); return false; }
      const a = Math.max(0, p.life); if (p.tw && Math.random() < .5) return a > 0;
      g.globalAlpha = a; g.fillStyle = p.c;
      if (p.trail) { p.trail.push([p.x, p.y]); if (p.trail.length > 6) p.trail.shift(); g.strokeStyle = p.c; g.lineWidth = p.r; g.beginPath(); p.trail.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); return a > 0 && p.y < H + 20; });
    sparks.push(...born);
    g.globalAlpha = 1;
    fl.style.opacity = flash > .01 ? (flash * .45).toFixed(3) : '0'; flash *= .86;
    requestAnimationFrame(frame);
  };
  if (!reduce) requestAnimationFrame(frame);
  return {
    rate(r) { R = r; },
    // the midnight finale: a huge opening salvo, then non-stop shells, crowd and horns for ms
    finale(ms = 60000) {
      if (reduce) return;
      finaleUntil = Date.now() + ms; R = Math.max(R, 3);
      for (let i = 0; i < 9; i++) setTimeout(() => alive && launch(W * (.06 + .88 * i / 8), i % 2 ? 'ring' : 'peony', 1.5, PAL[i % PAL.length]), 40 + i * 60);
      if (!sound) return;
      S.crowd(7, .2); [0, .12, .3, .45, .6].forEach((w, i) => setTimeout(() => S.horn(rnd(-.8, .8)), w * 1000 + i * 40));
      wave = setInterval(() => { if (!alive || Date.now() > finaleUntil) { clearInterval(wave); return; } if (Math.random() < .5) S.crowd(rnd(2.5, 5), rnd(.08, .16)); for (let i = 0, n = Math.random() * 3 | 0; i < n; i++) setTimeout(() => S.horn(rnd(-.9, .9)), rnd(0, 1500)); }, 2600);
      setTimeout(() => { if (!alive) return; for (let i = 0; i < 14; i++) setTimeout(() => alive && launch(undefined, ['glitter', 'chrys', 'willow'][i % 3], 1.7), i * 110); }, Math.max(0, ms - 6000)); // closing wave
    },
    burst(n = 1) { for (let i = 0; i < n; i++) launch(); },
    stop() { alive = false; clearInterval(wave); removeEventListener('resize', fit); cv.remove(); fl.remove(); }
  };
}
