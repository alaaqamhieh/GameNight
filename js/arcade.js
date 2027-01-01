// Quick reflex games played on each phone. All art is drawn here with shapes, all sounds are made with simple tones.
// Each game runs in a 360 by 540 play area that is scaled to the phone.

import { placeScore } from './shared.js';
export const ARCADE = {
  stack: { name: 'Stack Up', how: 'Tap to drop the sliding block on the tower. Anything hanging over the edge is cut off. Build as high as you can.', unit: 'floors' },
  dash: { name: 'Dash and Duck', how: 'Swipe up to jump over crates. Swipe down to duck under bats. It keeps getting faster.', unit: 'm' },
  tiles: { name: 'Tile Tap', how: 'Tap each tile as it falls, lowest one first. Miss one or tap an empty lane and the run ends.', unit: 'tiles' },
  flap: { name: 'Flap Through', how: 'Tap to fly up, let go to fall. Slip through the gaps between the lantern posts.', unit: 'gaps' },
  reflex: { name: 'Lightning Reflex', how: 'Wait for the screen to flash gold, then tap as fast as you can. Five flashes. Tapping too early costs time.', unit: 'ms', lower: true },
  dodge: { name: 'Lane Dodge', how: 'Tap left or right, or swipe, to change lanes. Dodge the falling rocks and grab the coins.', unit: 'pts' }
};
export const isArcade = t => !!ARCADE[t];
const W = 360, H = 540, GOLD = '#d9b25f', CREAM = '#f3ead7', TEAL = '#7fc8a9', RED = '#ff6b6b', NIGHT = '#0f0d14', PLUM = '#8f7bd6';
// a seeded random source, so every player gets the same course
let RNG = Math.random;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = (a, b) => a + RNG() * (b - a);

// tiny tone maker, so every tap can make a sound without any audio files
let AC = null;
let quietN = 0; // demos that play themselves make no sound
function tone(freq, ms = 90, type = 'triangle', vol = .08) {
  if (quietN > 0) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); clearTimeout(tone.t); tone.t = setTimeout(() => { try { AC.suspend(); } catch {} }, 2500);
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + ms / 1000);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + ms / 1000);
  } catch {}
}
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function sky(c, t = 0) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1730'); g.addColorStop(1, NIGHT); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffffff22'; for (let i = 0; i < 26; i++) { const x = (i * 97 + t * 4) % W, y = (i * 53) % (H * .6); c.fillRect(x, y, 2, 2); }
}
function buddy(c, x, y, w, h, col = GOLD) { // our little lantern runner
  c.fillStyle = col; rr(c, x, y, w, h, Math.min(12, w / 2)); c.fill();
  c.fillStyle = '#16130d'; const ey = y + Math.min(14, h * .35);
  c.beginPath(); c.arc(x + w * .62, ey, 3, 0, 7); c.arc(x + w * .86, ey, 3, 0, 7); c.fill();
  c.fillStyle = '#fff6'; rr(c, x + 4, y + 4, 6, Math.max(4, h * .4), 3); c.fill();
}

// ---------- the games ----------
const GAMES = {
  stack() {
    const BH = 26; let blocks, cur, speed, score, chunks, cam, over, perfect;
    return {
      init() { blocks = [{ x: 80, w: 200 }]; speed = 150; score = 0; chunks = []; cam = 0; over = false; perfect = 0; next(); },
      step(dt) {
        if (!over) { cur.x += cur.dir * speed * dt; if (cur.x < -20 || cur.x + cur.w > W + 20) { cur.dir *= -1; cur.x = Math.max(-20, Math.min(W + 20 - cur.w, cur.x)); } }
        chunks.forEach(k => { k.vy += 900 * dt; k.y += k.vy * dt; }); chunks = chunks.filter(k => k.y < H + 400);
        const want = Math.max(0, blocks.length * BH - 260); cam += (want - cam) * Math.min(1, dt * 6);
      },
      down() {
        if (over) return;
        const top = blocks[blocks.length - 1], a = Math.max(cur.x, top.x), b = Math.min(cur.x + cur.w, top.x + top.w);
        if (b - a <= 2) { over = true; chunks.push({ x: cur.x, w: cur.w, y: yOf(blocks.length), vy: 0 }); tone(140, 300, 'sawtooth'); return; }
        if (Math.abs(cur.x - top.x) < 5) { cur.x = top.x; perfect++; tone(SCALE[Math.min(9, 4 + perfect)], 140); }
        else { perfect = 0; const cut = cur.x < top.x ? { x: cur.x, w: top.x - cur.x } : { x: top.x + top.w, w: cur.x + cur.w - top.x - top.w }; chunks.push({ ...cut, y: yOf(blocks.length), vy: 0 }); cur = { ...cur, x: a, w: b - a }; tone(SCALE[score % 5], 90); }
        blocks.push({ x: cur.x, w: cur.w }); score++; speed = Math.min(420, speed * 1.045); next();
      },
      bot() { if (over) return null; const top = blocks[blocks.length - 1]; return Math.abs(cur.x - top.x) < 7 ? { tap: [.5, .55] } : null; },
      draw(c, t) {
        sky(c, t);
        const col = i => `hsl(${42 - (i * 7) % 120},${60 + (i % 3) * 8}%,${58 + (i % 2) * 6}%)`;
        c.save(); c.translate(0, cam);
        blocks.forEach((b, i) => { c.fillStyle = col(i); c.fillRect(b.x, yOf(i), b.w, BH - 2); });
        if (!over) { c.fillStyle = col(blocks.length); c.fillRect(cur.x, yOf(blocks.length), cur.w, BH - 2); }
        chunks.forEach(k => { c.fillStyle = '#ffffff55'; c.fillRect(k.x, k.y, k.w, BH - 2); });
        c.restore();
        if (perfect > 1) { c.fillStyle = TEAL; c.font = '700 16px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.fillText(`Perfect x${perfect}`, W / 2, 120); }
      },
      get score() { return score; }, get over() { return over; }
    };
    function yOf(i) { return H - 40 - (i + 1) * BH; }
    function next() { const top = blocks[blocks.length - 1]; cur = { x: RNG() < .5 ? -10 : W - top.w + 10, w: top.w, dir: RNG() < .5 ? 1 : -1 }; }
  },

  dash() {
    const G = 440, PX = 60; let p, obs, speed, dist, over, gap, duckHeld, duckUntil, t0;
    return {
      init() { p = { y: G - 44, vy: 0, h: 44 }; obs = []; speed = 260; dist = 0; over = false; gap = 1.2; duckHeld = false; duckUntil = 0; t0 = 0; },
      step(dt) {
        if (over) return; t0 += dt;
        const ducking = (duckHeld || t0 < duckUntil) && p.y >= G - 44 - 1;
        p.h = ducking ? 24 : 44;
        p.vy += 2600 * dt; p.y += p.vy * dt; if (p.y > G - p.h) { p.y = G - p.h; p.vy = 0; }
        speed = Math.min(860, speed + 15 * dt); dist += speed * dt;
        gap -= dt; if (gap <= 0) { const bat = dist > 600 && RNG() < .38; obs.push(bat ? { x: W + 20, y: G - 66, w: 34, h: 20, bat: true } : { x: W + 20, w: rnd(22, 34), h: rnd(28, 48), bat: false }); gap = rnd(.75, 1.5) * 300 / speed + .35; }
        obs.forEach(o => { o.x -= speed * dt; if (!o.bat) o.y = G - o.h; }); obs = obs.filter(o => o.x > -60);
        const box = { x: PX + 4, y: p.y + 3, w: 26, h: p.h - 4 };
        if (obs.some(o => box.x < o.x + o.w && box.x + box.w > o.x && box.y < o.y + o.h && box.y + box.h > o.y)) { over = true; tone(120, 320, 'sawtooth'); }
      },
      liveSwipe: true,
      bot() { if (over) return null; const o = obs.find(q => q.x + q.w > PX); if (!o) return null; const d = o.x - PX; if (!o.bat && d > 30 && d < 40 + speed * .2 && p.y >= G - p.h - 1) return { swipe: 'up' }; if (o.bat && d > 0 && d < 30 + speed * .18 && p.h > 30) return { swipe: 'down' }; return null; },
      jump() { if (!over && p.y >= G - p.h - 1) { p.vy = -900; tone(SCALE[3], 70); } },
      down() {},
      tap() { this.jump(); },
      up() { duckHeld = false; },
      swipe(d) { if (over) return; if (d === 'down') { duckHeld = true; duckUntil = t0 + .45; p.vy = Math.max(p.vy, 900); tone(SCALE[0], 50, 'sine', .04); } if (d === 'up') this.jump(); },
      draw(c, t, X = {}) {
        sky(c, dist / 40);
        c.fillStyle = '#ffffff10'; c.beginPath(); c.arc(290, 90, 34, 0, 7); c.fill();
        c.fillStyle = '#231f2e'; c.fillRect(0, G, W, H - G); c.fillStyle = GOLD; c.fillRect(0, G, W, 2);
        c.fillStyle = '#ffffff22'; for (let i = 0; i < 12; i++) { const x = (i * 60 - dist * .9 % 60 + 60) % (W + 60) - 30; c.fillRect(x, G + 18 + (i % 3) * 22, 14, 2); }
        obs.forEach(o => {
          if (o.bat) { c.fillStyle = PLUM; c.beginPath(); const fl = Math.sin(t * 18) * 6; c.moveTo(o.x, o.y + 10); c.lineTo(o.x + 12, o.y + fl); c.lineTo(o.x + 17, o.y + 10); c.lineTo(o.x + 22, o.y + fl); c.lineTo(o.x + 34, o.y + 10); c.lineTo(o.x + 17, o.y + 20); c.fill(); }
          else { c.fillStyle = '#9b6b3d'; c.fillRect(o.x, o.y, o.w, o.h); c.strokeStyle = '#6b4526'; c.lineWidth = 2; c.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2); c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + o.w, o.y + o.h); c.stroke(); }
        });
        for (const gh of X.ghosts || []) { const gx = PX + (gh.v[0] - dist); if (gx < -40 || gx > W + 40) continue; c.globalAlpha = .3; buddy(c, gx, gh.v[1], 32, 44, gh.color); c.globalAlpha = .55; c.fillStyle = gh.color; c.font = '600 11px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.fillText(gh.name, gx + 16, gh.v[1] - 8); c.globalAlpha = 1; }
        buddy(c, PX, p.y, 32, p.h, X.color);
        if (!over && dist < 500) { c.fillStyle = '#ffffff88'; c.font = '600 14px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.fillText('Swipe up to jump  ·  Swipe down to duck', W / 2, 40); }
      },
      get pos() { return over ? null : [Math.round(dist), Math.round(p.y)]; },
      get score() { return Math.floor(dist / 10); }, get over() { return over; }
    };
  },

  tiles() {
    const TH = 120, LW = W / 4; let tiles, speed, score, over, spawnY, note, flash;
    return {
      init() { tiles = []; speed = 190; score = 0; over = false; note = 0; flash = null; spawnY = 0; for (let i = 0; i < 6; i++) tiles.push({ lane: (RNG() * 4) | 0, y: H * .3 - i * TH, hit: false }); },
      step(dt) {
        if (over) return;
        speed = Math.min(1000, speed + 14 * dt);
        tiles.forEach(k => k.y += speed * dt);
        const top = Math.min(...tiles.map(k => k.y)); if (top > -TH) tiles.push({ lane: (RNG() * 4) | 0, y: top - TH, hit: false });
        const miss = tiles.find(k => !k.hit && k.y > H); if (miss) { over = true; flash = { lane: miss.lane, y: H - TH }; tone(130, 320, 'sawtooth'); }
        tiles = tiles.filter(k => k.y < H + TH * 2);
      },
      bot() { if (over) return null; const low = tiles.filter(k => !k.hit).sort((a, b) => b.y - a.y)[0]; return low && low.y > H * .4 ? { tap: [(low.lane * LW + LW / 2) / W, Math.min(.97, (low.y + TH / 2) / H)] } : null; },
      down(x, y) {
        if (over) return;
        const lane = Math.min(3, Math.floor(x / LW)), low = tiles.filter(k => !k.hit).sort((a, b) => b.y - a.y)[0];
        if (low && low.lane === lane && y > low.y - 40 && y < low.y + TH + 40) { low.hit = true; score++; tone(SCALE[[0, 2, 4, 3, 5, 4, 2, 1, 0, 4, 6, 5][note++ % 12]], 160, 'sine', .12); }
        else { over = true; flash = { lane, y: y - TH / 2 }; tone(130, 320, 'sawtooth'); }
      },
      draw(c) {
        c.fillStyle = '#f3ead7'; c.fillRect(0, 0, W, H);
        c.strokeStyle = '#00000018'; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(i * LW, 0); c.lineTo(i * LW, H); c.stroke(); }
        tiles.forEach(k => { c.fillStyle = k.hit ? '#16130d22' : '#16130d'; rr(c, k.lane * LW + 2, k.y + 2, LW - 4, TH - 4, 8); c.fill(); if (!k.hit) { c.fillStyle = GOLD; c.fillRect(k.lane * LW + 2, k.y + TH - 10, LW - 4, 6); } });
        if (flash) { c.fillStyle = RED + 'aa'; c.fillRect(flash.lane * LW, flash.y, LW, TH); }
      },
      get score() { return score; }, get over() { return over; }
    };
  },

  flap() {
    const BX = 90, PW = 54; let b, posts, speed, score, over, started, dist, nextAt;
    return {
      init() { b = { y: H / 2, vy: 0 }; posts = []; speed = 165; score = 0; over = false; started = false; dist = 0; nextAt = 120; },
      step(dt, t) {
        if (over) { b.vy += 1500 * dt; b.y = Math.min(H - 30, b.y + b.vy * dt); return; }
        if (!started) { b.y = H / 2 + Math.sin(t * 3) * 8; return; }
        b.vy += 1500 * dt; b.y += b.vy * dt; speed = Math.min(430, speed + 9 * dt); dist += speed * dt;
        if (dist >= nextAt) { const GAP = Math.max(128, 172 - score * 2); posts.push({ x: W + 10, g: rnd(100, H - 100 - GAP), gap: GAP, passed: false }); nextAt += Math.max(220, 290 - score * 3); }
        posts.forEach(p => { p.x -= speed * dt; if (!p.passed && p.x + PW < BX) { p.passed = true; score++; tone(SCALE[score % 8 + 2], 90); } }); posts = posts.filter(p => p.x > -PW);
        const r = 13;
        if (b.y < r || b.y > H - 30 - r || posts.some(p => BX + r > p.x && BX - r < p.x + PW && (b.y - r < p.g || b.y + r > p.g + p.gap))) { over = true; tone(120, 320, 'sawtooth'); }
      },
      down() { if (over) return; started = true; b.vy = -430; tone(SCALE[5], 50, 'sine', .05); },
      bot() { if (over) return null; if (!started) return { tap: [.5, .5] }; const p = posts.find(q => q.x + PW > BX - 14), aim = p ? p.g + p.gap * .62 : H / 2; return b.y > aim && b.vy > -60 ? { tap: [.5, .5] } : null; },
      draw(c, t, X = {}) {
        sky(c, t * 10);
        posts.forEach(p => {
          const GAP = p.gap;
          for (const [y, h] of [[0, p.g], [p.g + GAP, H - 30 - p.g - GAP]]) { const g = c.createLinearGradient(p.x, 0, p.x + PW, 0); g.addColorStop(0, '#3a3150'); g.addColorStop(1, '#241e33'); c.fillStyle = g; c.fillRect(p.x, y, PW, h); }
          c.fillStyle = GOLD; c.fillRect(p.x - 4, p.g - 10, PW + 8, 10); c.fillRect(p.x - 4, p.g + GAP, PW + 8, 10);
          c.fillStyle = '#d9b25f44'; c.beginPath(); c.arc(p.x + PW / 2, p.g - 18, 14, 0, 7); c.arc(p.x + PW / 2, p.g + GAP + 18, 14, 0, 7); c.fill();
        });
        c.fillStyle = '#231f2e'; c.fillRect(0, H - 30, W, 30); c.fillStyle = GOLD; c.fillRect(0, H - 30, W, 2);
        for (const gh of X.ghosts || []) { const gx = BX + (gh.v[0] - dist); if (gx < -30 || gx > W + 30) continue; c.globalAlpha = .32; c.fillStyle = gh.color; c.beginPath(); c.arc(gx, gh.v[1], 14, 0, 7); c.fill(); c.globalAlpha = .55; c.font = '600 11px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.fillText(gh.name, gx, gh.v[1] - 20); c.globalAlpha = 1; }
        c.save(); c.translate(BX, b.y); c.rotate(Math.max(-.5, Math.min(.9, b.vy / 700)));
        c.fillStyle = X.color || GOLD; c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill();
        c.fillStyle = CREAM; c.beginPath(); c.ellipse(-6, 4 + Math.sin(t * 20) * 3, 9, 5, -.4, 0, 7); c.fill();
        c.fillStyle = '#16130d'; c.beginPath(); c.arc(6, -4, 3, 0, 7); c.fill(); c.fillStyle = '#f08a4b'; c.beginPath(); c.moveTo(13, 0); c.lineTo(21, 3); c.lineTo(13, 6); c.fill();
        c.restore();
        if (!started && !over) { c.fillStyle = CREAM; c.font = '600 16px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.fillText('Tap to fly', W / 2, H / 2 + 60); }
      },
      get pos() { return started && !over ? [Math.round(dist), Math.round(b.y)] : null; },
      get score() { return score; }, get over() { return over; }
    };
  },

  reflex() {
    const N = 5; let st, until, goAt, times, msg, over, last;
    return {
      init() { st = 'ready'; times = []; msg = 'Tap to begin'; over = false; last = 0; },
      step(dt, t) {
        if (st === 'wait' && t >= until) { st = 'go'; goAt = performance.now(); tone(880, 120, 'square', .06); }
        if (st === 'show' && t >= until) { if (times.length >= N) { over = true; st = 'done'; } else { st = 'wait'; until = t + rnd(1.2, 3.4); } }
        last = t;
      },
      down() {
        if (over) return;
        if (st === 'ready') { st = 'wait'; until = last + rnd(1.2, 3.4); return; }
        if (st === 'wait') { times.push(600); msg = 'Too soon! +600 ms'; st = 'show'; until = last + 1; tone(140, 200, 'sawtooth'); return; }
        if (st === 'go') { const ms = Math.round(performance.now() - goAt); times.push(ms); msg = `${ms} ms`; st = 'show'; until = last + .9; tone(SCALE[6], 90); }
      },
      draw(c) {
        c.fillStyle = st === 'go' ? GOLD : st === 'wait' ? '#2a1420' : NIGHT; c.fillRect(0, 0, W, H);
        c.textAlign = 'center'; c.fillStyle = st === 'go' ? '#16130d' : CREAM;
        c.font = `800 ${st === 'go' ? 56 : 30}px Schibsted Grotesk,system-ui`;
        c.fillText(st === 'go' ? 'TAP!' : st === 'wait' ? 'Wait for gold' : st === 'done' ? `Average ${avg()} ms` : st === 'show' ? msg : '', W / 2, H / 2);
        c.font = '600 15px Schibsted Grotesk,system-ui'; c.fillStyle = st === 'go' ? '#16130d' : '#f3ead799';
        c.fillText(`Flash ${Math.min(N, times.length + (st === 'show' || st === 'done' ? 0 : 1))} of ${N}`, W / 2, H / 2 + 40);
        times.forEach((ms, i) => { c.fillStyle = ms >= 600 ? RED : TEAL; c.fillRect(W / 2 - 100 + i * 42, H - 70, 32, 6); });
      },
      get score() { return times.length ? avg() : 0; }, get over() { return over; }
    };
    function avg() { return Math.round(times.reduce((a, b) => a + b, 0) / Math.max(1, times.length)); }
  },

  dodge() {
    const LX = [W / 6, W / 2, W * 5 / 6], PY = H - 70; let lane, px, items, speed, coins, time, over, gap;
    return {
      init() { lane = 1; px = LX[1]; items = []; speed = 240; coins = 0; time = 0; over = false; gap = .6; },
      step(dt) {
        if (over) return; time += dt; speed = Math.min(720, speed + 14 * dt);
        px += (LX[lane] - px) * Math.min(1, dt * 16);
        gap -= dt; if (gap <= 0) { const l = (RNG() * 3) | 0; items.push({ l, y: -30, coin: RNG() < .3 }); if (time > 12 && RNG() < .35) items.push({ l: (l + 1 + ((RNG() * 2) | 0)) % 3, y: -30, coin: false }); gap = rnd(.45, .9) * 260 / speed + .2; }
        items.forEach(o => o.y += speed * dt);
        for (const o of items) if (!o.done && Math.abs(o.y - PY) < 30 && Math.abs(LX[o.l] - px) < 34) { o.done = true; if (o.coin) { coins++; tone(SCALE[7 + coins % 3], 80, 'sine', .1); } else { over = true; tone(120, 320, 'sawtooth'); } }
        items = items.filter(o => o.y < H + 40 && !(o.coin && o.done));
      },
      down(x) { if (over) return; lane = Math.max(0, Math.min(2, lane + (x < W / 2 ? -1 : 1))); tone(SCALE[lane + 2], 40, 'sine', .04); },
      bot() { if (over) return null; const danger = l => items.some(o => !o.coin && !o.done && o.l === l && o.y > PY - 240 && o.y < PY + 10); if (!danger(lane)) return null; const ok = [lane - 1, lane + 1].filter(l => l >= 0 && l <= 2 && !danger(l)); return ok.length ? { tap: [ok[0] < lane ? .2 : .8, .7] } : null; },
      swipe(d) { if (over) return; if (d === 'left') lane = Math.max(0, lane - 1); if (d === 'right') lane = Math.min(2, lane + 1); },
      draw(c, t, X = {}) {
        sky(c, t * 6); c.strokeStyle = '#ffffff14'; c.setLineDash([16, 18]); c.lineDashOffset = -t * speed;
        for (const x of [W / 3, W * 2 / 3]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } c.setLineDash([]);
        items.forEach(o => {
          if (o.coin) { c.fillStyle = GOLD; c.beginPath(); c.arc(LX[o.l], o.y, 12, 0, 7); c.fill(); c.fillStyle = '#16130d55'; c.fillRect(LX[o.l] - 2, o.y - 6, 4, 12); }
          else { c.fillStyle = '#6d6478'; c.beginPath(); c.moveTo(LX[o.l] - 22, o.y + 14); c.lineTo(LX[o.l] - 14, o.y - 14); c.lineTo(LX[o.l] + 10, o.y - 18); c.lineTo(LX[o.l] + 22, o.y + 8); c.lineTo(LX[o.l] + 4, o.y + 18); c.fill(); }
        });
        for (const gh of X.ghosts || []) { const gx = LX[gh.v[0]] ?? null; if (gx === null) continue; c.globalAlpha = .28; buddy(c, gx - 18, PY - 20, 36, 40, gh.color); c.globalAlpha = 1; }
        buddy(c, px - 18, PY - 20, 36, 40, X.color);
      },
      get pos() { return over ? null : [lane]; },
      get score() { return coins * 5 + Math.floor(time); }, get over() { return over; }
    };
  }
};

// Runs a game on a canvas. Every run that ends reports its score; tap again to play another run.
export function mountArcade(kind, cv, { onScore, onEnd, best = () => null, seed = 0, color = GOLD, ghosts = () => [], onPos, canStart = () => true, stopAt = () => 0, quiet = false } = {}) {
  if (quiet) quietN++;
  const c = cv.getContext('2d'); RNG = seed ? mulberry(seed) : Math.random; let g = GAMES[kind](); g.init(); let state = 'intro', posAt = 0, t = 0, last = performance.now(), raf = 0, endedAt = 0, sx = 0, sy = 0, swiped = false;
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.width * H / W * d); };
  fit();
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const begin = () => { RNG = seed ? mulberry(seed) : Math.random; g = GAMES[kind](); g.init(); state = 'play'; };
  cv.onpointerdown = e => {
    e.preventDefault(); const [x, y] = pos(e); sx = x; sy = y;
    if ((state === 'intro' || state === 'over') && !canStart()) return;
    if (state === 'intro') { begin(); if (kind === 'flap' || kind === 'reflex') g.down(x, y); return; }
    if (state === 'over') { if (performance.now() - endedAt > 700) begin(); return; }
    swiped = false; g.down(x, y);
  };
  // games that read swipes act as soon as the finger has moved far enough, not when it lifts
  cv.onpointermove = e => { if (state !== 'play' || !g.liveSwipe || swiped || !(e.buttons || e.pointerType === 'touch')) return; const [x, y] = pos(e), dx = x - sx, dy = y - sy; if (Math.hypot(dx, dy) > 22) { swiped = true; g.swipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); } };
  cv.onpointerup = e => { const [x, y] = pos(e); g.up?.(x, y); const dx = x - sx, dy = y - sy; if (state !== 'play') return; if (g.liveSwipe) { if (!swiped && Math.hypot(dx, dy) <= 22) g.tap?.(); return; } if (Math.hypot(dx, dy) > 40) g.swipe?.(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); };
  cv.onpointercancel = () => g.up?.();
  let lastScore = -1;
  const loop = now => {
    const dt = Math.min(.033, (now - last) / 1000); last = now; t += dt;
    const stop = stopAt(); if (state === 'play' && stop && Date.now() > stop) { state = 'over'; endedAt = now; onEnd?.(g.score); }
    if (state === 'play') { g.step(dt, t); if (g.score !== lastScore) { lastScore = g.score; onScore?.(g.score); } if (now - posAt > 250 && g.pos) { posAt = now; onPos?.(g.pos); } if (g.over) { state = 'over'; endedAt = performance.now(); onEnd?.(g.score); } }
    const d = cv.width / W; c.setTransform(d, 0, 0, d, 0, 0);
    const X = { color, ghosts: state === 'play' ? ghosts() : [] }, open = canStart();
    if (state === 'intro') { g.draw(c, t, X); veil(c, open ? 'Tap to start' : "Time's up", open ? ARCADE[kind].how : 'Watch the TV for the results'); }
    else { g.draw(c, t, X); if (state === 'over') { const b = best(); veil(c, `${g.score} ${ARCADE[kind].unit}`, `${b !== null ? `Your best: ${b} ${ARCADE[kind].unit}. ` : ''}${open ? 'Tap to play again' : "Time's up, so that was your last run."}`); } }
    if (kind !== 'reflex' && state === 'play') { c.fillStyle = kind === 'tiles' ? '#16130d' : CREAM; c.font = '800 30px Schibsted Grotesk,system-ui'; c.textAlign = 'center'; c.fillText(g.score, W / 2, 46); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  addEventListener('resize', fit);
  return { bot: () => state === 'play' ? g.bot?.() : { tap: [.5, .5] }, get playing() { return state === 'play'; }, stop() { cancelAnimationFrame(raf); removeEventListener('resize', fit); cv.onpointerdown = cv.onpointerup = cv.onpointermove = null; if (quiet) quietN--; } };
}
function veil(c, big, small) {
  c.fillStyle = '#0b0b0fcc'; c.fillRect(0, 0, W, H);
  c.fillStyle = GOLD; c.textAlign = 'center'; c.font = '800 34px Schibsted Grotesk,system-ui'; c.fillText(big, W / 2, H / 2 - 30);
  c.fillStyle = CREAM; c.font = '500 15px Schibsted Grotesk,system-ui';
  const words = small.split(' '); let line = '', y = H / 2 + 10;
  for (const w of words) { if (c.measureText(line + w).width > W - 60) { c.fillText(line, W / 2, y); line = ''; y += 22; } line += w + ' '; }
  c.fillText(line, W / 2, y);
}
// points by rank, see placeScore: the best gets 500. Tough pays the top half only, and a run that scored nothing earns nothing
export function arcadeRanks(scores, lower, soft) {
  const ids = Object.keys(scores).filter(k => scores[k] > 0 || (!lower && scores[k] === 0));
  const sorted = ids.sort((a, b) => lower ? scores[a] - scores[b] : scores[b] - scores[a]);
  const out = {}; sorted.forEach((id, i) => {
    const place = soft ? i : sorted.findIndex(x => scores[x] === scores[id]); // the same score shares a place
    out[id] = !soft && !scores[id] ? 0 : placeScore(place, sorted.length, soft);
  });
  return out;
}
